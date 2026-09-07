/* ============================================================
 * 面试报告模块（kiki）
 * 视图流：list（报告列表）→ detail（报告详情）
 *   detail 双 tab：report（面试报告）| guide（下一轮面试官指引）
 * 特色：胜任力维度（硬技能+综合素养）可编辑增删，AI 对未观测维度如实标注
 * ============================================================ */
(function () {
  const M = window.COMATE_MOCK
  const S = window.ComateState

  const P = {
    view: 'list',
    tab: 'report',
    current: 'zhouning',
    editMode: false,
    removedHard: [],
    removedSoft: [],
    customDims: [],           // { name, verdict:'未观测', evidence:'' }
    root: null
  }

  function toast(msg) {
    let t = document.getElementById('toast-box')
    if (!t) {
      t = document.createElement('div')
      t.id = 'toast-box'
      t.className = 'toast-box'
      document.body.appendChild(t)
    }
    const n = document.createElement('div')
    n.className = 'toast'
    n.textContent = msg
    t.appendChild(n)
    setTimeout(() => n.remove(), 2200)
  }

  const els = {
    /* ---------- 视图A：报告列表 ---------- */
    list() {
      const sorted = [...M.candidates].sort((a, b) => b.score - a.score)
      const row = c => `
        <div class="report-row ${c.id === P.current ? 'active' : ''}" data-cand="${c.id}">
          <div><b>${c.name}</b><span class="prio prio-${c.priority === '强匹配' ? 'high' : c.priority === '较匹配' ? 'mid' : 'low'}">${c.priority}</span><p class="muted small">${c.title}·${c.exp.replace('工作经验', '经验')}</p><span class="muted tiny">面试日期: 2026-09-08 10:30</span></div>
          <div class="report-row-score"><b>${c.score}%</b><small>匹配度</small></div>
        </div>`
      return `
        <div class="page-wrap report-page">
          <div class="report-layout">
            <aside class="job-panel card">
              <div class="panel-head"><h3>岗位列表</h3></div>
              ${M.jobs.map(j => `
                <div class="job-item ${j.id === S.activeJob.id ? 'active' : ''}" data-job="${j.id}">
                  <div class="job-item-main"><strong>${j.title}</strong><span class="muted">${j.dept}·${j.city}·${j.salary}</span></div>
                  <div class="job-item-num">${j.opening || 8}<small>在招</small></div>
                </div>`).join('')}
            </aside>
            <section class="report-mid card">
              <h3>候选人列表 · ${S.activeJob.title}</h3>
              <span class="muted small">${sorted.length}人待面试</span>
              <div class="report-list">${sorted.map(row).join('')}</div>
            </section>
            <section class="report-main card">
              <div class="report-empty">
                <h2>选择候选人查看面试报告</h2>
                <p class="muted">点击左侧候选人，查看 AI 面试报告与下一轮面试官指引</p>
              </div>
            </section>
          </div>
        </div>`
    },

    /* ---------- 视图B：报告详情 ---------- */
    detail() {
      const c = M.candidates.find(x => x.id === P.current)
      const r = M.report
      const tabs = `
        <div class="report-tabs">
          <button class="rtab ${P.tab === 'report' ? 'active' : ''}" data-tab="report">面试报告</button>
          <button class="rtab ${P.tab === 'guide' ? 'active' : ''}" data-tab="guide">下一轮面试官指引</button>
        </div>`
      if (P.tab === 'guide') {
        return `
          <div class="page-wrap report-detail">
            <div class="report-detail-head">
              <span class="muted small"><a href="#" data-back="list">← 返回面试报告列表</a></span>
              <div class="report-actions"><button class="btn-ghost" data-download>下载报告</button><button class="btn-ghost" data-share>分享报告</button></div>
            </div>
            <div class="report-cand-head card">
              <div><h2>${c.name} <span class="prio prio-${c.priority === '强匹配' ? 'high' : 'mid'}">${c.priority}</span></h2><p class="muted">${c.title} · ${c.exp.replace('工作经验', '年工作经验')}</p><p class="muted small">${c.location} ${c.edu} ${c.age}</p><div class="tag-row">${c.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div></div>
              <div class="cand-head-right"><div class="match-ring"><b>${c.score}%</b><small>匹配度</small></div><span class="badge">推荐等级：${r.level}</span><a href="#" class="muted small" data-full-report>查看完整面试报告</a></div>
            </div>
            ${tabs}
            <div class="guide-body card">
              <h3>下一轮面试官指引</h3>
              <p class="muted small">${r.nextRound.intro}</p>
              <div class="guide-grid">
                ${r.nextRound.dimensions.map(d => `
                  <div class="guide-dim">
                    <h4>${d.title}</h4>
                    <p class="muted small">${d.desc}</p>
                    <ol>${d.questions.map(q => `<li>${q}</li>`).join('')}</ol>
                  </div>`).join('')}
              </div>
              <div class="guide-tip">提示：${r.nextRound.tips}</div>
            </div>
          </div>`
      }
      /* ---------- 面试报告 tab ---------- */
      const hardDims = r.dimensions.hard.filter(d => !P.removedHard.includes(d.name))
      const softDims = r.dimensions.soft.filter(d => !P.removedSoft.includes(d.name))
      const allDims = [...hardDims, ...softDims, ...P.customDims]
      const dimCard = d => `
        <div class="dim-card">
          <div class="dim-head"><b>${d.name}</b><span class="verdict ${d.verdict === '未观测' ? 'none' : d.verdict === '优秀' ? 'good' : 'mid'}">${d.verdict}</span>${P.editMode ? `<button class="btn-ghost tiny" data-remove-dim="${d.name}">移除</button>` : ''}</div>
          <p class="muted small">${d.evidence || '该维度本轮未观测到相关表现，AI 不做推断。'}</p>
        </div>`
      return `
        <div class="page-wrap report-detail">
          <div class="report-detail-head">
            <span class="muted small"><a href="#" data-back="list">← 返回面试报告列表</a></span>
            <div class="report-actions"><button class="btn-ghost" data-download>下载报告</button><button class="btn-ghost" data-share>分享报告</button></div>
          </div>
          <div class="report-cand-head card">
            <div><h2>${c.name} <span class="prio prio-${c.priority === '强匹配' ? 'high' : 'mid'}">${c.priority}</span></h2><p class="muted">${c.title} · ${c.exp.replace('工作经验', '年工作经验')}</p><p class="muted small">${c.location} ${c.exp.replace('工作经验', '')} ${c.edu} ${c.age}</p><div class="tag-row">${c.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div></div>
            <div class="cand-head-right"><div class="match-ring"><b>${c.score}%</b><small>匹配度</small></div><span class="badge">推荐等级：${r.level}</span></div>
          </div>
          ${tabs}
          <div class="report-body">
            <section class="card report-block">
              <h3>面试总览</h3>
              <p class="muted">${r.overview}</p>
              <div class="score-grid">
                <div class="score-total"><b>${r.score}/100分</b><small>综合评分</small></div>
                ${r.scores.map(s => `<div class="score-item"><b>${s.score}分</b><span>${s.name}</span><em class="${s.grade === '优秀' ? 'good' : ''}">${s.grade}</em></div>`).join('')}
              </div>
            </section>
            <section class="card report-block">
              <div class="block-head">
                <h3>胜任力维度评估</h3>
                <div class="dim-actions">
                  <span class="muted tiny">硬技能随岗位画像生成 · 综合素养为企业关注的核心维度</span>
                  <button class="btn-ghost tiny" data-edit-dims>${P.editMode ? '完成编辑' : '编辑维度'}</button>
                </div>
              </div>
              ${P.editMode ? `
                <div class="dim-add">
                  <input class="input" id="new-dim" placeholder="新增维度名称，如：抗压能力">
                  <button class="btn-ghost" data-add-dim>添加维度</button>
                  <span class="muted tiny">新增维度 AI 将基于过往面试信息补充评估；未观测到则如实标注</span>
                </div>` : ''}
              <h4 class="dim-group">硬技能（胜任力模型）</h4>
              <div class="dim-grid">${hardDims.map(dimCard).join('')}</div>
              <h4 class="dim-group">综合素养</h4>
              <div class="dim-grid">${softDims.map(dimCard).join('')}</div>
            </section>
            <section class="card report-block">
              <h3>候选人是否满足岗位要求的分析</h3>
              <p class="muted small">综合评估，候选人满足该岗位的核心要求，具备胜任AI产品经理岗位的能力和经验。</p>
              ${r.matchAnalysis.map(m => `
                <div class="match-item"><b>${m.item}：<span class="verdict good">${m.verdict}</span></b><p class="muted small">${m.evidence}</p></div>`).join('')}
            </section>
            <section class="card report-block">
              <h3>候选人不足点 / 风险点</h3>
              ${r.risks.map(x => `<div class="risk-item"><b>${x.item}</b><p class="muted small">${x.detail}</p></div>`).join('')}
            </section>
            <section class="card report-block">
              <h3>整体面试结论与建议摘要</h3>
              <p class="muted">${r.conclusion}</p>
              <div class="conclusion-rows">
                <div><b>推荐结论</b><p>${r.recommendation}</p></div>
                <div><b>培养建议</b><p>${r.development}</p></div>
                <div><b>风险提示</b><p>${r.riskTip}</p></div>
              </div>
            </section>
          </div>
        </div>`
    }
  }

  function bind(root) {
    root.querySelectorAll('[data-job]').forEach(el => el.addEventListener('click', () => {
      S.activeJob = M.jobs.find(j => j.id === el.dataset.job)
      P.render()
    }))
    root.querySelectorAll('[data-cand]').forEach(el => el.addEventListener('click', () => {
      P.current = el.dataset.cand
      P.view = 'detail'
      P.tab = 'report'
      P.render()
    }))
    root.querySelectorAll('[data-tab]').forEach(el => el.addEventListener('click', () => {
      P.tab = el.dataset.tab
      P.render()
    }))
    root.querySelectorAll('[data-back]').forEach(el => el.addEventListener('click', e => {
      e.preventDefault()
      if (el.dataset.back === 'list') { P.view = 'list'; P.render() }
    }))
    root.querySelector('[data-full-report]')?.addEventListener('click', e => {
      e.preventDefault()
      P.tab = 'report'
      P.render()
    })
    root.querySelector('[data-download]')?.addEventListener('click', () => toast('报告已生成 PDF（Demo 模拟下载）'))
    root.querySelector('[data-share]')?.addEventListener('click', () => toast('已复制分享链接（Demo 模拟）'))
    root.querySelector('[data-edit-dims]')?.addEventListener('click', () => {
      P.editMode = !P.editMode
      P.render()
    })
    root.querySelector('[data-add-dim]')?.addEventListener('click', () => {
      const inp = root.querySelector('#new-dim')
      const name = (inp && inp.value.trim()) || ''
      if (name) {
        P.customDims.push({ name, verdict: '未观测', evidence: '新增维度，本轮面试暂未观测到相关表现，建议在后续轮次补充考察。' })
        P.render()
        toast('已添加维度「' + name + '」，AI 将基于已有信息补充评估')
      } else {
        toast('请输入维度名称')
      }
    })
    root.querySelectorAll('[data-remove-dim]').forEach(el => el.addEventListener('click', () => {
      const name = el.dataset.removeDim
      if (P.customDims.some(d => d.name === name)) {
        P.customDims = P.customDims.filter(d => d.name !== name)
      } else if (M.report.dimensions.hard.some(d => d.name === name)) {
        P.removedHard.push(name)
      } else {
        P.removedSoft.push(name)
      }
      P.render()
    }))
  }

  P.render = function () {
    if (!P.root) return
    P.root.innerHTML = els[P.view] ? els[P.view]() : els.list()
    bind(P.root)
  }

  P.mount = function (root) {
    P.root = root
    P.view = 'list'
    P.tab = 'report'
    P.render()
  }

  window.ComatePages = window.ComatePages || {}
  window.ComatePages.report = P
}())
