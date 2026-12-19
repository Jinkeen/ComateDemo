'use strict';

// A ridge represents a skill, not a score. Group names are for display only.
function renderCareerFingerprint(projects, groups, normalize) {
  const $ = id => document.getElementById(id);
  const host = $('career-fingerprint');
  const modal = $('fingerprint-dialog');
  const domains = [
    ['AI 应用', 'ai', ['Agent 设计', 'AI 工作流', '上下文优化', 'Skill 搭建', 'Prompt 优化', '模型选型']],
    ['技术开发', 'dev', ['前端开发', 'Python', '技术文档', 'Vibe Coding', '后端开发', 'API 接入']],
    ['研究与评估', 'research', ['用户研究', '效果评估', '多模态评测', '质量控制', '数据分析', '用户洞察']],
    ['产品与交互', 'design', ['产品设计', '交互设计', '原型设计', '多模态交互', 'AR 空间交互', '游戏化设计', '动效设计', '信息可视化']],
    ['内容运营', 'content', ['内容策划', '社群运营', '视频制作', '视频剪辑']],
    ['其他能力', 'more', []]
  ].map(([label, key, names]) => ({label, key, names: names.map(normalize), skills: []}));
  for (const entry of groups.values()) {
    const domain = domains.find(d => d.names.includes(normalize(entry.name))) || domains.at(-1);
    domain.skills.push(entry);
  }
  const active = domains.filter(d => d.skills.length);
  const total = groups.size;
  function node(tag, text, cls) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }

  function show(domain, skill) {
    let items = skill?.projects || projects;
    if (domain && !skill) {
      const related = new Set(domain.skills.flatMap(item => item.projects));
      items = projects.filter(p => related.has(p));
    }
    $('fingerprint-title').textContent = (skill?.name || domain?.label || '全部经历') + ' · ' + items.length + ' 个项目';
    const content = $('fingerprint-content');
    content.replaceChildren();
    if (domain) {
      const filters = node('div', '', 'fingerprint-filters');
      for (const choice of [null, ...domain.skills]) {
        const b = node('button', choice ? choice.name : '全部');
        b.type = 'button';
        b.setAttribute('aria-pressed', String(choice === (skill || null)));
        b.onclick = () => show(domain, choice);
        filters.append(b);
      }
      content.append(filters);
    }
    for (const p of items) {
      const details = document.createElement('details');
      details.open = items.length === 1;
      details.append(node('summary', p.title), node('small', p.meta));
      for (const text of [p.challenge, p.action, p.result]) {
        if (text) details.append(node('p', text));
      }
      details.append(node('small', p.skills.join(' · ')));
      content.append(details);
    }
    if (!modal.open) modal.showModal();
    else content.querySelector('[aria-pressed="true"]')?.focus({preventScroll: true});
    modal.scrollTop = 0;
  }

  $('fingerprint-stats').textContent = projects.length + ' 个项目 · ' + total + ' 项能力';
  $('fingerprint-all').onclick = () => show();
  $('fingerprint-all').hidden = !total;
  host.replaceChildren();
  if (!total) {
    const add = node('button', '添加一段项目经历，生成职业指纹', 'fingerprint-empty');
    add.type = 'button';
    add.onclick = () => $('add-project').click();
    host.append(add);
    return;
  }
  // Leave room for the labels. With many skills, bring the ridges closer together.
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 380 418');
  svg.setAttribute('aria-hidden', 'true');
  const step = 123 / Math.max(24, total);
  let index = 0;
  for (const domain of active) {
    const label = node('button', domain.label, 'fingerprint-label');
    label.type = 'button';
    label.dataset.domain = domain.key;
    label.setAttribute('aria-haspopup', 'dialog');
    label.append(node('small', domain.skills.length + ' 项能力'));
    label.onclick = () => show(domain);
    host.append(label);

    // Stable positions even when projects are reordered.
    domain.skills.sort((a,b) => a.name.localeCompare(b.name, 'zh-CN'));
    for (const item of domain.skills) {
      const ridge = document.createElementNS(svg.namespaceURI, 'path');
      ridge.dataset.domain = domain.key;
      ridge.setAttribute('d', makeRidge(index++, step, item));
      ridge.setAttribute('stroke-width', step * 0.66);
      const title = document.createElementNS(svg.namespaceURI, 'title');
      title.textContent = item.name;
      ridge.append(title);
      ridge.onclick = () => show(domain, item);
      svg.append(ridge);
    }
  }
  host.append(svg);
  const note = node('p', total + ' 条纹路，分别对应 ' + total + ' 项能力', 'fingerprint-caption');
  host.append(note);

  // Perturb concentric ovals with smooth harmonics. The open seams vary with
  // the skill and its project IDs so redrawing the same data needs no randomness.
  function makeRidge(i, spacing, item) {
    const radius = 127 - spacing * i;
    const depth = (127 - radius) / 123;
    const seed = item.name + item.projects.map(p => p.id).sort().join('|');
    let hash = 0;
    for (const ch of seed) hash = (Math.imul(hash, 31) + ch.codePointAt(0)) >>> 0;
    const start = 2.2 + 0.51 * Math.cos(depth * 11) + (hash % 31) / 100;
    const seam = 4.7 - depth * 0.7 + ((hash >>> 8) % 60) / 100;
    let d = '', move = true;
    for (let n = 0; n <= 144; n++) {
      const t = start + (2 * Math.PI - 0.36) * n / 144;
      if (hash % 3 && Math.abs(t - seam) < 0.12) {
        move = true;
        continue;
      }
      const bend = 0.049 * Math.sin(3*t + 0.1 + depth*1.3) +
        0.042 * Math.cos(4*t + 1 + depth*0.7) + 0.018 * Math.sin(5*t + 0.8);
      const x = Math.cos(t)*radius*(1 + bend - 0.095*Math.sin(t)) + 0.041*radius*Math.sin(2*t) + 4*Math.sin(depth*4);
      const y = Math.sin(t)*radius*(1.167 + bend) - 0.032*radius*Math.sin(2*t) + 4*Math.cos(depth*5);
      d += (move ? 'M' : 'L') + (189 + x*0.959 - y*0.284).toFixed(2) + ' ' + (197 + y*0.959 + x*0.284).toFixed(2);
      move = false;
    }
    return d;
  }
}
