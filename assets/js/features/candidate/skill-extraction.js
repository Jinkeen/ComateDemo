// This dialog owns temporary selections. Only explicit confirmation updates the map.
function openSkillExtraction(projects,one,apply) {
  const $=id=>document.getElementById(id);
  const dialog=$('skills-review'),stage=$('ai-stage'),status=$('ai-status');
  const node=(tag,text,cls='')=>{
    const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;
  };
  const button=(text,fn,cls='')=>{
    const n=node('button',text,cls);n.type='button';n.onclick=fn;return n;
  };
  function check(title,checked=false){
    const label=node('label','','extract-choice');
    const input=document.createElement('input');input.type='checkbox';input.checked=checked;
    label.append(input,node('span',title));return {label,input};
  }
  const say=text=>status.textContent=text;
  const abort=new AbortController();
  const close=()=>{abort.abort();dialog.close();};
  $('ai-close').onclick=close;
  dialog.addEventListener('close',()=>abort.abort(),{once:true});
  stage.replaceChildren();say('');
  dialog.showModal();
  if(!projects.length)return say('先添加一段项目经历，再来提取能力。');
  if(location.protocol!=='http:'||!['localhost','127.0.0.1'].includes(location.hostname)){
    stage.append(node('p','请在项目目录运行 node profile-ai.mjs，然后从本机服务打开名片。不同地址的本地编辑记录相互独立。'));
    const link=node('a','打开本机 AI 版名片 ↗');
    link.href='http://127.0.0.1:8798/candidate/profile.html';link.target='_blank';link.rel='noreferrer';stage.append(link);
    return;
  }
  const choices=projects.map(p=>({p,...check(p.title,one?one.id===p.id:projects.length<=10)}));
  function selection(){
    stage.replaceChildren(node('p','只发送所选项目的行动和成果，不含 PDF、联系方式、项目标题和其他档案。请先核对内容。'));
    const list=node('div','','extract-list');
    for(const {p,label} of choices){
      const row=node('div','','extract-row'),detail=node('details','');
      detail.append(node('summary','预览发送内容'),node('p',p.action),node('p',p.result));
      row.append(label,detail);list.append(row);
    }
    const go=button('发送给 DeepSeek',start,'primary');
    const total=node('span','');
    const update=()=>{
      const count=choices.filter(c=>c.input.checked).length;
      total.textContent='选中 '+count+' 项 · 每次最多 10 项';go.disabled=count<1||count>10;
    };
    const all=button('全选 / 取消',()=>{
      const yes=choices.slice(0,10).some(c=>!c.input.checked);
      choices.forEach((c,i)=>c.input.checked=yes&&i<10);update();
    });
    list.onchange=update;
    const row=node('div','','extract-actions');
    row.append(all,total);update();
    stage.append(row,list,go);say('');
    dialog.scrollTop=0;
    async function start(){
      const picked=choices.filter(c=>c.input.checked).map(c=>c.p);
      if(!picked.length||picked.length>10)return;
      stage.querySelectorAll('input,button').forEach(n=>n.disabled=true);
      say('正在逐项提取，稍后可以核对建议和原文…');
      try{
        const r=await fetch('/api/skills',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({projects:picked.map(({action,result})=>({action,result}))}),
          signal:AbortSignal.any([abort.signal,AbortSignal.timeout(60000)])});
        const data=await r.json();
        if(abort.signal.aborted)return;
        if(!r.ok||!Array.isArray(data.matches)||data.matches.length!==picked.length) {
          selection();say(data.error||'响应格式不完整，请重试。');return;
        }
        review(picked,data.matches);
      }catch{
        if(!abort.signal.aborted){selection();say('连接失败或超时。原有能力没有改变，请重试。');}
      }
    }
  }
  function review(picked,matches){
    say('');stage.replaceChildren(node('p','逐项勾选你认可的建议。保留已有能力，同名只补原文。可关闭放弃本次结果。'));
    const list=node('div','','extract-list'), rows=[];
    picked.forEach((project,i)=>{
      const block=node('section','','extract-row');
      block.append(node('strong',project.title));
      for(const item of matches[i]){
        const existing=project.skills.includes(item.name);
        const control=check(item.name+(existing?' · 已有':' · 新建议'));
        control.label.lastChild.append(node('small',item.quote));
        rows.push({id:project.id,item,input:control.input});block.append(control.label);
      }
      if(!matches[i].length)block.append(node('p','未找到能对上原文的建议。'));
      list.append(block);
    });
    const save=button('确认加入星图',()=>{
      const accepted=new Map();
      for(const {id,item,input} of rows)if(input.checked){
        if(!accepted.has(id))accepted.set(id,[]);
        accepted.get(id).push(item);
      }
      if(!accepted.size)return say('请勾选要保留的建议。');
      if(apply(accepted,status))close();
    },'primary');
    save.disabled=true;
    list.onchange=()=>{
      const count=rows.filter(r=>r.input.checked).length;
      save.disabled=!count;save.textContent='确认加入星图（'+count+'）';say('');
    };
    stage.append(list,button('重选项目',selection),save);
    dialog.scrollTop=0;
  }
  function offline(){
    stage.replaceChildren(node('p','请在项目根目录的 .env 中设置 DEEPSEEK_API_KEY，保存后点下方重新检测。密钥仅由本机服务读取。'),
      button('重新检测',checkStatus,'primary'));
    say('尚未连接 DeepSeek，当前星图来自简历整理。');
  }
  async function checkStatus(){
    say('正在检查本机服务…');
    try {
      const response=await fetch('/api/skills/status',{cache:'no-store',signal:abort.signal});
      const data=await response.json();
      if (!abort.signal.aborted) data.ready?selection():offline();
    }catch{
      if (!abort.signal.aborted){
        stage.replaceChildren(node('p','请用 node profile-ai.mjs 启动服务，打开 http://127.0.0.1:8798/candidate/profile.html'));
        say('未连接到 CoMate 本机服务。');
      }
    }
  }
  checkStatus();
}
