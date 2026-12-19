(() => {
  const { needs, jobs, records, save, remove } = window.candidateEvidence;
  const el = id => document.getElementById(id);
  const node = (tag, value) => {
    const part = document.createElement(tag);
    part.textContent = value;
    return part;
  };
  const job = el('ev-job');
  const need = el('ev-need');
  const dialog = el('ev-dialog');
  let view = 'heat';
  let quotes = [];
  let attempts = 0;
  let reviewing = false;
  function project(id) { return document.querySelector('[data-source="' + id + '"]'); }
  function heading(id) { return project(id)?.querySelector('strong')?.textContent || '岗位复盘'; }
  function options(select, entries) {
    select.replaceChildren(...entries.map(([id, label]) => new Option(label, id)));
  }
  function savedCard(record, editable) {
    const card = document.createElement('details');
    card.className = 'ev-record';
    card.append(node('summary', record.title), node('small', '本人确认 · 对话自述 · ' + needs[record.need].label));
    record.quotes.forEach(q => card.append(node('blockquote', q)));
    if (editable) {
      const button = node('button', '从名片移除');
      button.onclick = () => { remove(record.id); refresh(); };
      card.append(button);
    }
    return card;
  }
  function refresh() {
    const saved = records();
    el('ev-insights').replaceChildren(...saved.map(r => savedCard(r, true)));
    const info = needs[need.value];
    const host = el('ev-sources');
    host.replaceChildren();
    document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
    if (view === 'heat') host.append(node('small', '深紫：直接相关　浅紫：部分相关'));
    for (const [id, phrase, relevance] of info.snippets) {
      const source = project(id);
      if (!source) continue;
      const paragraph = [...source.querySelectorAll('p')].find(p => p.textContent.includes(phrase));
      if (!paragraph) continue;
      const card = document.createElement('article');
      card.append(node('small', heading(id) + ' · ' + relevance));
      if (view === 'heat') {
        const line = document.createElement('p');
        const original = paragraph.textContent.replace(/^行动\s*/, '');
        const start = original.indexOf(phrase);
        const mark = node('mark', phrase);
        mark.className = relevance === '直接相关' ? 'ev-direct' : 'ev-related';
        line.append(original.slice(0, start), mark, original.slice(start + phrase.length));
        card.append(line);
      } else card.append(node('p', phrase));
      const details = document.createElement('details');
      details.append(node('summary', '核对项目原文'), ...[...source.querySelectorAll('p')].map(p => node('p', p.textContent)));
      card.append(details);
      host.append(card);
    }
    saved.filter(r => r.need === need.value).forEach(r => host.append(savedCard(r, false)));
    if (!host.querySelector('article, details')) host.append(node('p','暂无对应项目原文，可以补充一段自己的经历。'));
    el('ev-gap').textContent = info.gap;
  }
  function chooseJob() {
    options(need, jobs[job.value].needs.map(id => [id, needs[id].label]));
    refresh();
  }
  function message(who, text) {
    const row = document.createElement('p');
    row.append(node('small', who), document.createTextNode(text));
    el('ev-thread').append(row);
    el('ev-thread').scrollTop = el('ev-thread').scrollHeight;
  }
  function start() {
    const info = needs[need.value];
    quotes = [];
    attempts = 0;
    reviewing = false;
    el('ev-form').hidden = false;
    el('ev-review').hidden = true;
    el('ev-answer').value = '';
    el('ev-status').textContent = '';
    el('ev-heading').textContent = '聊聊' + info.label;
    el('ev-thread').replaceChildren();
    message('Comate · ' + heading(info.project), info.gap);
    dialog.showModal();
  }
  el('preview-job').onclick = () => el('profile-details').showModal();
  function openRole() {
    el('profile-details').showModal();
    document.querySelector('[data-tab="role"]').click();
  }
  options(job, Object.entries(jobs).map(([id, item]) => [id, item.title]));
  job.onchange = chooseJob;
  need.onchange = refresh;
  chooseJob();
  document.addEventListener('career-projects-updated', refresh);
  document.querySelector('[data-tab="role"]').addEventListener('click', refresh);
  document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => { view = b.dataset.view; refresh(); });
  el('ev-start').onclick = start;
  el('ev-close').onclick = () => dialog.close();
  el('ev-discard').onclick = () => dialog.close();
  el('ev-example').onclick = () => {
    el('ev-answer').value = quotes.length ? needs[need.value].detail : needs[need.value].sample;
    el('ev-answer').focus();
  };
  el('ev-form').onsubmit = event => {
    event.preventDefault();
    const answer = el('ev-answer').value.trim();
    if (!answer || reviewing) return;
    message('我', answer);
    el('ev-answer').value = '';
    if (answer.length < 8 || /^(不知道|不记得|想不起来|没有参与|不清楚|不想说)/.test(answer)) {
      attempts++;
      message('Comate', attempts === 1 ? '这条线索还不够具体。如果方便，讲一件你亲手做的小事。也可以直接结束。' : '可以把这一项留待以后补充。关闭对话就好。');
      return;
    }
    quotes.push(answer);
    if (quotes.length === 1) {
      const prompt = /反馈|试用|编辑/.test(answer) ? '你收到过什么具体反馈？后来怎么处理了它？' : needs[need.value].follow;
      message('Comate', prompt);
      el('ev-answer').focus();
      return;
    }
    reviewing = true;
    el('ev-form').hidden = true;
    el('ev-review').hidden = false;
    const draft = window.candidateEvidence.interpret(need.value, quotes);
    el('ev-summary').value = draft.title;
    el('ev-support').textContent = draft.basis + ' 证据状态：具体自述。两段原话来自同一次对话，尚待独立材料佐证。';
    el('ev-summary').focus();
  };
  el('ev-save').onclick = () => {
    const title = el('ev-summary').value.trim();
    if (!reviewing || !title) { el('ev-summary').reportValidity(); return; }
    const persisted = save(need.value, title, [...quotes]);
    reviewing = false;
    dialog.close();
    refresh();
    document.querySelector('[data-tab="intro"]').click();
    el('ev-insights').lastElementChild.open = true;
    el('ev-insights').scrollIntoView({block:'center'});
    if (!persisted) el('ev-insights').prepend(node('small', '浏览器存储不可用，本次补充仅在当前页面保留。'));
  };
  if (location.hash === '#talk-team') {
    need.value = 'agent';
    openRole();
    start();
  }
})();
