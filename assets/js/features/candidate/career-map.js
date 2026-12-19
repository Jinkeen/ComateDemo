(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  function button(cls, text, handler) {
    const b = el('button',cls,text);
    b.type = 'button';
    b.onclick = handler;
    return b;
  }
  const panel = document.querySelector('[data-panel="projects"]');
  const storageKey = 'comate.candidate.wang.career-map.v1';
  const modal = $('project-modal');
  const tags = $('project-skills');
  const canvas = $('map-canvas');
  const initial = careerProjects;
  const norm = value => value.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
  function unique(list) {
    const out = new Map();
    for (const s of list) if (s.trim() && !out.has(norm(s))) out.set(norm(s),s.trim());
    return [...out.values()];
  }
  const valid = x => typeof x==='string' && x.trim().length>0;
  let projects=initial, previous=null, unavailable=false;
  try {
    previous=localStorage.getItem(storageKey);
    if (previous!==null) {
      const saved=JSON.parse(previous);
      if (!Array.isArray(saved) || saved.some(p=>!p || ![p.id,p.title,p.action,p.result,p.meta].every(valid) ||
          !Array.isArray(p.skills) || !p.skills.length || !p.skills.every(valid))) throw Error();
      projects=saved;
    }
  } catch { unavailable=true; }
  let mode='graph', selected='', active='', editing=null;
  let groups;
  const library = initCareerLibrary({ projects: () => projects, addProject: () => edit() });
  // A project can contribute at most one occurrence of each skill or skill pair.
  function network() {
    groups=new Map();
    for (const project of projects) {
      const names=unique(project.skills);
      for (const name of names) {
        if (!groups.has(name)) groups.set(name,{name,projects:[],links:new Map()});
        const n=groups.get(name);
        n.projects.push(project);
        for (const other of names) if (other!==name) n.links.set(other,(n.links.get(other)||0)+1);
      }
    }
    const popular=[...groups.values()].sort((a,b)=>b.projects.length-a.projects.length);
    $('skill-highlights').replaceChildren(...popular.slice(0,6).map(({name})=>
      button('',name,()=>{mode='graph';select(name,true);})));
  }
  function renderProjects() {
    panel.querySelectorAll('.project-wrap,.project-item,.project-empty').forEach(e=>e.remove());
    if (!projects.length) panel.append(el('p','project-empty','添加项目，看看自己用过哪些能力。'));
    for (const p of projects) {
      const b=button('project-item','',()=>edit(p));
      b.dataset.source=p.id; b.dataset.project=p.title; b.dataset.result=p.result;
      const top=el('div','project-top');
      top.append(el('small','',p.meta),el('i','','编辑'));
      b.append(top,el('strong','',p.title));
      for (const [k,text] of [['挑战',p.challenge],['行动',p.action],['结果',p.result]]) {
        if (!text) continue;
        const row=el('p',k==='结果'?'project-result':'');
        row.append(el('b','',k),' '+text); b.append(row);
      }
      const wrap=el('div','project-wrap');
      wrap.append(b,button('show-on-map','在星图中查看 ↗',()=>highlight(p,true)));
      panel.append(wrap);
    }
    library.refresh();
    renderCareerFingerprint(projects, groups, norm);
    document.dispatchEvent(new Event('career-projects-updated'));
  }
  function focusGraph() {
    $('profile-details').close();
    $('career-map').scrollIntoView({block:'start'});
    (canvas.querySelector('[aria-pressed="true"]') || canvas.querySelector('button') || $('map-add')).focus({preventScroll:true});
  }
  function highlight(p,scroll=false) {
    library.showProjects();
    selected='';active=active===p.id && !scroll?'':p.id;
    mode='graph'; render();
    if (scroll || matchMedia('(max-width: 980px)').matches) focusGraph();
  }
  function select(name,scroll=false) {
    library.showProjects();
    active='';selected=selected===name && !scroll?'':name;
    render();
    if (scroll) focusGraph();
    else (canvas.querySelector('[aria-pressed="true"]')||[...canvas.querySelectorAll('button')].find(b=>b.dataset.name===name))?.focus({preventScroll:true});
  }
  function renderDetail() {
    const box=$('map-projects');
    const current=projects.find(p=>p.id===active);
    const matches=current?[current]:(groups.get(selected)?.projects || projects);
    $('map-focus').textContent=selected?selected+' · '+matches.length+' 个关联项目':
      current?'已选项目 · '+current.skills.length+' 项能力':'';
    $('map-reset').hidden=!active&&!selected;
    box.replaceChildren();
    for (const p of matches) {
      const card=el('article','map-story');
      if (p.id===active) card.classList.add('marked');
      const heading=button('story-title',p.title,()=>highlight(p));
      heading.setAttribute('aria-pressed',String(active===p.id));
      heading.title='在星图中查看这个项目';
      const lead=el('div','story-lead');
      const controls=el('div','map-controls');
      controls.append(button('story-edit','提取能力',()=>extract(p)),button('story-edit','编辑',()=>edit(p)));
      lead.append(heading,controls);
      card.append(lead);
      if (selected || active===p.id) card.append(el('p','story-action',p.action));
      card.append(el('p','story-result',p.result));
      if (p.reviewed?.length) {
        const sources=el('details','skill-origins');
        sources.append(el('summary','','已确认的 AI 依据 · '+p.reviewed.length));
        for (const r of p.reviewed) sources.append(el('p','',r.name+' · “'+r.quote+'”'));
        card.append(sources);
      }
      const labels=el('div','story-labels');
      for(const skill of p.skills){
        const chip=button('',skill,()=>{ select(skill,true); });
        chip.setAttribute('aria-pressed',String(selected===skill));
        labels.append(chip);
      }
      card.append(labels);box.append(card);
    }
    if (!projects.length) box.append(button('story-edit','＋ 记录第一段项目经历',()=>edit()));
  }
  // The first position anchors both the main skill and the colour field.
  function positions(count,small) {
    if (count===1) return [[50,46]];
    if (count===2) return [[26,46],[74,46]];
    if (count===3) return [[50,22],[24,68],[76,68]];
    if (count===7) return small
      ? [[50,45],[24,14],[17,44],[24,74],[76,14],[83,44],[76,74]]
      : [[50,46],[30,16],[14,46],[30,76],[70,16],[86,46],[70,76]];
    const points=[[50,46]];
    for(let i=1;i<count;i++){
      const a=Math.PI*2*(i-1)/(count-1)+Math.PI;
      points.push([50+36*Math.cos(a),46+32*Math.sin(a)]);
    }
    return points;
  }
  function mapGraph(nodes,chosen) {
    const pos=positions(nodes.length,canvas.clientWidth<450);
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox','0 0 100 100');
    svg.setAttribute('preserveAspectRatio','none');
    const hub=nodes.length>=4;
    const filtered=Boolean(selected||chosen);
    canvas.style.setProperty('--focus-x',pos[0][0]+'%');
    canvas.style.setProperty('--focus-y',pos[0][1]+'%');
    canvas.classList.toggle('focused', filtered);
    for(let i=0;i<nodes.length;i++)for(let j=0;j<i;j++){
      const a=nodes[i],b=nodes[j],weight=a.links.get(b.name);
      if(!weight) continue;
      const lit=selected ? a.name===selected||b.name===selected :
        chosen?.skills.includes(a.name)&&chosen.skills.includes(b.name);
      if(filtered && !lit) continue;
      const [x1,y1]=pos[i], [x2,y2]=pos[j];
      const bend = hub && j===0 ? .14 : .09;
      const cx=(x1+x2)/2+(y2-y1)*bend, cy=(y1+y2)/2-(x2-x1)*bend;
      const path=document.createElementNS(svg.namespaceURI,'path');
      path.setAttribute('d',`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`);
      path.setAttribute('vector-effect','non-scaling-stroke');
      path.setAttribute('stroke-width',Math.min(1.7, .8+weight*.2));
      if(lit || (hub && j===0)) path.classList.add('linked');
      svg.append(path);
    }
    canvas.append(svg);
    nodes.forEach((n,i)=>{
      const b=skillButton(n,'map-node',chosen);
      b.style.left=pos[i][0]+'%';b.style.top=pos[i][1]+'%';
      b.style.setProperty('--scale',String(Math.min(3,n.projects.length-1)));
      b.classList.toggle('hub',i===0 && hub && (!chosen || chosen.skills.includes(n.name)));
      canvas.append(b);
    });
    // Cut the connections at the rings. Percent centres follow the canvas on resize.
    svg.style.maskImage = [...canvas.querySelectorAll('.node-dot')].map((dot,i)=>{
      const [x,y]=pos[i];
      const radius=dot.offsetWidth/2;
      return `radial-gradient(circle at ${x}% ${y}%, transparent ${radius}px, black ${radius+1}px)`;
    }).join(',');
  }
  function skillButton(node,cls,chosen) {
    const {name,projects:items}=node;
    const b=button(cls,'',()=>select(name));
    b.dataset.name=name;
    b.setAttribute('aria-label',name+'，关联 '+items.length+' 个项目');
    b.setAttribute('aria-pressed',String(selected===name || Boolean(chosen?.skills.includes(name))));
    b.title=name+' · '+items.map(p=>p.title).join('、');
    const related=groups.get(selected)?.links.has(name);
    if (related) b.classList.add('related');
    if ((selected && selected!==name&&!related)||(chosen&&!chosen.skills.includes(name))) b.classList.add('dim');
    b.append(el('span','node-dot',items.length),el('span','node-text',name));
    return b;
  }
  function render() {
    const sorted=[...groups.values()].sort((a,b)=>b.projects.length-a.projects.length || b.links.size-a.links.size);
    const chosen=projects.find(p=>p.id===active);
    const cap=canvas.clientWidth<450?7:9;
    const graph=mode==='graph';
    const shown=[...sorted].sort((a,b)=>priority(b)-priority(a)).slice(0,cap);
    function priority(n){
      if(n.name===selected)return 3;
      if(chosen?.skills.includes(n.name))return 2;
      return groups.get(selected)?.links.has(n.name)?1:0;
    }
    $('map-graph').setAttribute('aria-pressed',String(graph));
    $('map-list').setAttribute('aria-pressed',String(!graph));
    canvas.replaceChildren();
    canvas.className=graph?'sky':'map-list';
    document.querySelector('.atlas-key').hidden=!graph||!shown.length;
    const discovery=$('map-discovery');
    discovery.replaceChildren();
    const bridge=sorted.find(n=>n.projects.length>1);
    if (chosen || selected) {
      const jump=button('bridge','',()=>{
        library.showProjects();
        $('map-focus').focus({preventScroll:true});
        $('career-library').scrollIntoView({block:'start'});
      });
      const count=groups.get(selected)?.projects.length;
      jump.append(el('strong','',chosen?'查看项目与能力':'查看 '+count+' 个关联项目'),
        el('span','',chosen?chosen.title:'已筛选 · '+selected),el('b','','↓'));
      discovery.append(jump);
    }
    if (bridge && !active && !selected) {
      const examples=bridge.projects.slice(0,2).map(p=>p.title);
      const note=button('bridge','',()=>select(bridge.name,true));
      note.append(el('strong','',bridge.name+' · '+bridge.projects.length+' 个项目'),
        el('span','',examples.join('、') + (bridge.projects.length>2?' 等':'')),el('b','','↗'));
      discovery.append(note);
    }
    if (!shown.length) canvas.append(el('p','map-empty','每加一段项目，就能在这里看到用过的能力。'));
    else if (graph) {
      mapGraph(shown,chosen);
      if (shown.length<sorted.length) canvas.append(button('see-all','全部 '+sorted.length+' 项 ↗',()=>view('list')));
    } else {
      sorted.forEach(n=>canvas.append(skillButton(n,'skill-row',chosen)));
    }
    renderDetail();
  }
  function view(name) {mode=name;render();}
  $('map-list').onclick=()=>view('list');
  $('map-graph').onclick=()=>view('graph');
  $('map-reset').onclick=()=>{active='';selected='';render();};

  function skills() {
    const existing=new Map([...groups.keys()].map(s=>[norm(s),s]));
    return unique(tags.value.split(/[,，、;；\n]/)).map(s=>existing.get(norm(s))||s);
  }
  function refreshOptions(){
    const current=skills();
    $('skill-options').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(current.includes(b.textContent))));
  }
  function edit(p=null) {
    editing=p;
    $('project-heading').textContent=p?'编辑项目经历':'添加项目';
    $('project-name').value=p?.title||'';
    $('project-action').value=p?.action||'';
    $('project-result').value=p?.result||'';
    tags.value=p?.skills.join('，')||'';
    $('project-error').textContent='';
    $('project-remove').hidden=!p;
    $('skill-options').replaceChildren(...[...groups.keys()].map(name=>button('',name,()=>{
      const list=skills();
      tags.value=(list.includes(name)?list.filter(s=>s!==name):list.concat(name)).join('，');
      refreshOptions();
    })));
    refreshOptions();
    modal.showModal();
    $('project-name').focus();
  }
  function commit(next,focus,errorNode=$('project-error')) {
    const json=JSON.stringify(next);
    let persisted=false;
    try{
      if (!unavailable) {
        if (localStorage.getItem(storageKey)!==previous) {
          errorNode.textContent='另一页更新了项目，请复制要保留的内容，刷新后再试。';return false;
        }
        localStorage.setItem(storageKey,json);
        previous=json; persisted=true;
      }
    }catch{ unavailable=true; }
    projects=next;
    selected='';active=focus;
    network();renderProjects();render();modal.close();
    $('map-msg').textContent=persisted?'已更新，项目仅保存在本机浏览器。':'本地存储不可用，修改仅在当前页面保留。';
    library.showProjects();
    focusGraph();return true;
  }
  function extract(p) {
    openSkillExtraction(projects,p,(matches,status)=>{
      const dictionary=new Map([...groups.keys()].map(s=>[norm(s),s]));
      const next=projects.map(item=>{
        const chosen=matches.get(item.id);
        if (!chosen?.length) return item;
        const reviewed=[...(item.reviewed||[])];
        for(const {name,quote} of chosen) {
          const k=norm(name);
          if (!dictionary.has(k))dictionary.set(k,name);
          const row={name:dictionary.get(k),quote};
          const i=reviewed.findIndex(r=>norm(r.name)===k);
          if (i<0) reviewed.push(row);else reviewed[i]=row;
        }
        return {...item,skills:unique([...item.skills,...reviewed.map(v=>v.name)]),reviewed};
      });
      const full=next.find(item=>item.skills.length>8);
      if (full) {status.textContent='「'+full.title+'」合并后超过 8 项，请少选几项。';return false;}
      return commit(next,p?.id||'',status);
    });
  }
  $('map-ai').onclick=()=>extract();
  $('project-form').onsubmit=e=>{
    e.preventDefault();
    const p={id:editing?.id||crypto.randomUUID(),meta:editing?.meta||'我的项目',challenge:editing?.challenge||'',
      title:$('project-name').value.trim(),action:$('project-action').value.trim(),
      result:$('project-result').value.trim(),skills:skills()};
    const fail=msg=>{$('project-error').textContent=msg;};
    if (!p.title||!p.action||!p.result)return fail('请补全项目名称、行动和成果。');
    if (!p.skills.length || p.skills.length>8 || p.skills.some(s=>[...s].length>12))return fail('请填写 1 至 8 项能力，每项最多 12 个字。');
    if (projects.some(t=>t.id!==p.id&&norm(t.title)===norm(p.title)))return fail('已有同名项目，请直接编辑原项目或补充名称。');
    if(editing?.reviewed && p.action===editing.action && p.result===editing.result) {
      p.reviewed=editing.reviewed.filter(r=>p.skills.includes(r.name));
    }
    commit(editing?projects.map(old=>old.id===p.id?p:old):[p,...projects],p.id);
  };
  $('project-remove').onclick=()=>{
    if (editing && confirm('从本机移除「'+editing.title+'」及其能力关联？其他项目不受影响。'))
      commit(projects.filter(p=>p.id!==editing.id),'');
  };
  tags.oninput=refreshOptions;
  $('add-project').onclick=()=>edit();
  modal.querySelector('.modal-close').onclick=()=>modal.close();
  $('manage-tags').onclick=()=>{
    selected='';active='';view('list');focusGraph();
    $('map-msg').textContent='点一项能力，编辑关联项目即可调整该项目的能力。';
  };
  let lastWidth;
  new ResizeObserver(()=>{
    if (lastWidth!==canvas.clientWidth) {lastWidth=canvas.clientWidth;render();}
  }).observe(canvas);
  network();renderProjects();render();
})();
