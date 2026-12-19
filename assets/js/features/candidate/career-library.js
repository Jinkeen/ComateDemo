'use strict';
function initCareerLibrary({projects, addProject}) {
  const $ = id => document.getElementById(id);
  const {jobs} = window.candidateEvidence;
  const types = {
    projects:'项目经历', portfolio:'作品集', social:'社交平台', discovery:'职业发现', award:'荣誉'
  };
  const hints = {
    portfolio:['作品名称','例如：AI 产品案例集','作品链接（选填）'],
    social:['平台与账号','例如：GitHub · 用户名','主页链接（选填）'],
    discovery:['这次发现了什么？','例如：我喜欢把模糊问题拆成可测试的假设','相关链接（选填）'],
    award:['荣誉名称','例如：设计大赛一等奖','证明链接（选填）']
  };
  const key = 'comate.candidate.wang.materials.v1';
  const job = $('ev-job'), modal = $('material-modal'), type = $('material-type');
  let tab = 'projects', items = careerMaterials, editing = null, previous = null, available = true;
  const node = (tag, text='', cls='') => {
    const n = document.createElement(tag);
    n.textContent = text;
    n.className = cls;
    return n;
  };
  function button(text, fn) {
    const b = node('button',text);
    b.type = 'button';
    b.onclick = fn;
    return b;
  }
  function urlOK(url) {
    if (!url) return true;
    try { return ['http:', 'https:'].includes(new URL(url).protocol); }
    catch { return false; }
  }
  try {
    previous = localStorage.getItem(key);
    if (previous !== null) {
      const list = JSON.parse(previous);
      if (!Array.isArray(list) || !list.every(m => m && Object.hasOwn(hints,m.type) &&
          [m.id,m.title,m.note,m.url].every(x => typeof x === 'string') &&
          (m.role === 'all' || Object.hasOwn(jobs,m.role)) && typeof m.visible === 'boolean' && urlOK(m.url))) throw Error();
      items = list;
    }
  } catch { available = false; }
  function link(m) {
    if (!m.url) return node('span',m.title);
    const a = node('a',m.title+' ↗');
    a.href = m.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }
  function selectTrait(i) {
    [...$('trait-buttons').children].forEach((b,k) => b.setAttribute('aria-pressed',String(i === k)));
    $('trait-quote').textContent = '“'+exampleTraits[i].quote+'”';
  }
  exampleTraits.forEach(({name},i) => $('trait-buttons').append(button(name,()=>selectTrait(i))));
  selectTrait(0);

  // Use only the current projects; show exactly which skill brought each one forward.
  function preview() {
    const {title,skills} = jobs[job.value];
    $('preview-role').textContent = title;
    const ranked = projects().map(p => {
      const matches = skills.filter(s => p.skills.includes(s));
      const score = matches.reduce((sum,s) => sum + skills.length - skills.indexOf(s),0);
      return {p,matches,score};
    }).filter(row => row.score).sort((a,b) => b.score - a.score);
    const relevant = skills.filter(s => ranked.some(row => row.matches.includes(s)));
    $('preview-skills').replaceChildren(...relevant.slice(0,4).map(s => node('span',s)));
    const host = $('preview-stories');
    host.replaceChildren(node('h3','代表项目'));
    if (!ranked.length) host.append(node('p','还没有与该岗位方向对应的项目。'));
    for (const {p,matches} of ranked.slice(0,2)) {
      const card = node('details');
      card.append(node('summary',p.title),node('small','关联能力 · '+matches.join('、')),node('p',p.action));
      host.append(card,node('p',p.result,'featured-result'));
    }
    const visible = items.filter(m => m.visible && (m.role === 'all' || m.role === job.value));
    const extra = $('preview-materials');
    extra.replaceChildren();
    let primary = null;
    for (const type of Object.keys(hints)) {
      const group = visible.filter(m => m.type === type);
      if (!group.length) continue;
      const section = node('div','','preview-row');
      section.append(node('small',types[type]));
      const list = node('div');
      for (const m of group) {
        const item = node('div');
        const label = link(m);
        if (!primary && type === 'portfolio' && m.url) {
          primary = label;
          label.id = 'portfolio';
        }
        item.append(label);
        if (m.note) item.append(node('small',m.note));
        list.append(item);
      }
      section.append(list);
      extra.append(section);
    }
    $('share-profile').hidden = !primary;
    $('all-awards').replaceChildren(...visible.filter(m => m.type === 'award').map(m => node('span',m.title)));
    $('all-awards').parentElement.hidden = !$('all-awards').childElementCount;
  }
  job.addEventListener('change', preview);
  function choose(id) {
    tab = id;
    for (const b of $('library-tabs').children) b.setAttribute('aria-pressed',String(b.dataset.type === id));
    $('library-projects').hidden = id !== 'projects';
    $('material-list').hidden = id === 'projects';
    $('library-status').textContent = '';
    if (id === 'projects') return;
    const list = $('material-list');
    list.replaceChildren();
    const entries = items.filter(m => m.type === id);
    if (!entries.length) {
      list.append(node('p',id === 'discovery' ? '把一次复盘、一个新发现记在这里。默认仅自己可见。' :
        '还没有'+types[id]+'，点击「新增」记录第一条。','library-empty'));
    }
    for (const m of entries) {
      const row = node('article','','material-row');
      const text = node('div');
      const meta = m.visible ? (m.role === 'all' ? '全部岗位' : jobs[m.role].title) : '仅自己可见';
      text.append(link(m),node('small',meta));
      if (m.note) text.append(node('p',m.note));
      const edit = button('编辑',()=>open(m));
      edit.setAttribute('aria-label','编辑'+m.title);
      row.append(text,edit);
      list.append(row);
    }
  }
  function refresh() {
    // The general card must never expose a portfolio restricted to a specific role.
    const portfolio = items.find(m => m.visible && m.role === 'all' && m.type === 'portfolio' && m.url);
    const cardLink = $('fingerprint-portfolio');
    cardLink.hidden = !portfolio;
    if (portfolio) cardLink.href = portfolio.url;
    else cardLink.removeAttribute('href');
    for (const b of $('library-tabs').children) {
      const id = b.dataset.type;
      const total = id === 'projects' ? projects().length : items.filter(m => m.type === id).length;
      b.replaceChildren(types[id],node('span',total));
    }
    choose(tab);
    preview();
  }
  for (const [id,label] of Object.entries(types)) {
    const b = button(label,()=>choose(id));
    b.dataset.type = id;
    $('library-tabs').append(b);
    if (id !== 'projects') type.add(new Option(label,id));
  }
  $('material-role').add(new Option('全部岗位','all'));
  for (const [id,item] of Object.entries(jobs)) $('material-role').add(new Option(item.title,id));
  function formLabels() {
    const [title,hint,linkLabel] = hints[type.value];
    $('material-heading').textContent = (editing ? '编辑' : '新增')+types[type.value];
    $('title-hint').textContent = title;
    $('material-title').placeholder = hint;
    $('link-field').firstChild.textContent = linkLabel;
    $('note-hint').textContent = type.value === 'discovery' ? '发生了什么？（选填）' : '补充说明（选填）';
  }
  type.onchange = () => {
    formLabels();
    if (type.value === 'discovery') $('material-public').checked = false;
  };
  function open(item=null) {
    editing = item;
    $('material-error').textContent = '';
    type.value = item?.type || tab;
    formLabels();
    $('material-title').value = item?.title || '';
    $('material-link').value = item?.url || '';
    $('material-note').value = item?.note || '';
    $('material-role').value = item?.role || 'all';
    $('material-public').checked = item?.visible ?? (type.value !== 'discovery');
    $('material-delete').hidden = !item;
    modal.showModal();
    $('material-title').focus();
  }
  function save(next,target) {
    const json = JSON.stringify(next);
    try {
      if (!available || localStorage.getItem(key) !== previous) {
        $('material-error').textContent = '素材库已变化或存储不可用。请先复制内容，刷新后再试。';
        return;
      }
      localStorage.setItem(key,json);
      previous = json;
    } catch {
      $('material-error').textContent = '本机存储不可用，素材未保存。';
      return;
    }
    items = next;
    tab = target;
    modal.close();
    refresh();
    $('library-status').textContent = '已更新，仅保存在本机浏览器。';
  }
  $('map-add').onclick = () => tab === 'projects' ? addProject() : open();
  modal.querySelector('.modal-close').onclick = () => modal.close();
  $('material-form').onsubmit = event => {
    event.preventDefault();
    const entry = {
      id:editing?.id || crypto.randomUUID(), type:type.value, title:$('material-title').value.trim(),
      note:$('material-note').value.trim(),url:$('material-link').value.trim(),
      role:$('material-role').value,visible:$('material-public').checked
    };
    if (!entry.title || !urlOK(entry.url)) {
      $('material-error').textContent = '请填写标题。链接可留空，填写时需以 https:// 或 http:// 开头。';
      return;
    }
    save(editing ? items.map(m => m.id === entry.id ? entry : m) : [entry,...items],entry.type);
  };
  $('material-delete').onclick = () => {
    if (editing && confirm('从素材库删除「'+editing.title+'」？')) save(items.filter(m => m.id !== editing.id),tab);
  };
  return {refresh,showProjects:()=>choose('projects')};
}
