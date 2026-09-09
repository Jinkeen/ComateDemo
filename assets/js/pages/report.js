/* ============================================================
 * 面试报告模块（kiki）
 * 三栏布局：岗位列表 | 候选人列表 | 报告内容（直接显示，可放大/缩小）
 * 双 Tab：面试报告 / 下一轮面试官指引
 * 胜任力双模型：硬技能（可编辑增删）+ 综合素养（可编辑增删）
 * ============================================================ */
(function () {
  const M = window.COMATE_MOCK
  const S = window.ComateState

  const P = {
    activeCand: 'zhouning',
    activeTab: 'report',
    fullscreen: false,
    hardDims: JSON.parse(JSON.stringify(M.report.dimensions.hard)),
    softDims: JSON.parse(JSON.stringify(M.report.dimensions.soft)),
    candidateStatus: {}, /* 候选人决策状态：pass/pending/hold */
    root: null
  }

  /* 获取候选人状态，默认 pass（AI面试通过，待真人面试） */
  function getStatus(candId) {
    return P.candidateStatus[candId] || 'pass'
  }
  const STATUS_LABEL = { pass: 'AI面试通过', pending: '待真人面试', hold: '暂不考虑' }

  /* ---------- 渲染：三栏布局 ---------- */
  function render() {
    if (!P.root) return
    const jobId = S.activeJob.id
    const candidates = M.getCandidatesByJob(jobId)
    const cand = M.getCandidate(P.activeCand) || candidates[0]

    const jobCard = job => `
      <div class="list-card ${job.id === jobId ? 'selected' : ''}" data-job="${job.id}">
        <div class="list-card-row">
          <div class="list-card-main"><strong>${job.title}</strong><span class="muted">${job.dept}·${job.city}</span></div>
          <div class="list-card-num">${job.candidateIds.length}<small>候选人</small></div>
        </div>
      </div>`

    const candCard = c => {
      const st = getStatus(c.id)
      return `
      <div class="list-card ${c.id === P.activeCand ? 'selected' : ''}" data-cand="${c.id}">
        <div class="list-card-row">
          <div class="cand-avatar sm" style="background:${c.avatarColor}">${c.avatarInitial}</div>
          <div class="list-card-main">
            <strong>${c.name}</strong>
            <span class="muted">${c.title}</span>
            <span class="status-tag ${st}" style="margin-top:4px;display:inline-block;">${STATUS_LABEL[st]}</span>
          </div>
          <div class="list-card-score"><b>${c.score}%</b><small>匹配</small></div>
        </div>
      </div>`
    }

    const fsClass = P.fullscreen ? 'report-fullscreen' : ''
    const expandIcon = P.fullscreen
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>'

    P.root.innerHTML = `
      <div class="report-layout ${fsClass}">
        <aside class="report-job-col">
          <div class="list-head"><h3>岗位列表</h3></div>
          <div class="list-scroll">${M.jobs.map(jobCard).join('')}</div>
        </aside>
        <aside class="report-cand-col">
          <div class="list-head"><h3>候选人列表</h3><span class="muted small">${candidates.length}人</span></div>
          <div class="list-scroll">${candidates.map(candCard).join('')}</div>
        </aside>
        <section class="report-content-col">
          ${cand ? renderReport(cand, expandIcon) : renderEmpty()}
        </section>
      </div>`
    bind()
  }

  function renderEmpty() {
    return `<div class="report-empty"><h2>选择候选人查看面试报告</h2><p class="muted">点击左侧候选人，查看 AI 面试报告与下一轮面试官指引</p></div>`
  }

  /* ---------- 报告内容 ---------- */
  function renderReport(cand, expandIcon) {
    const R = M.report
    const tabBtn = (id, label) => `<button class="rtab ${P.activeTab === id ? 'active' : ''}" data-tab="${id}">${label}</button>`
    return `
      <div class="report-content-scroll">
        <div class="report-detail-head">
          <div>
            <h2>${cand.name} · AI 面试报告</h2>
            <p class="muted">${cand.title} @ ${cand.company} · ${S.activeJob.title}</p>
          </div>
          <div class="report-actions">
            <button class="btn-ghost">导出 PDF</button>
            <button class="btn-ghost report-expand-btn-inline" data-expand title="${P.fullscreen ? '缩小' : '放大'}">${expandIcon}</button>
          </div>
        </div>
        <div class="report-cand-head">
          <div>
            <h3>${cand.name} <span class="prio prio-${cand.priority === '强匹配' ? 'high' : cand.priority === '较匹配' ? 'mid' : 'low'}">${cand.priority}</span></h3>
            <p class="muted">${cand.title} · ${cand.exp} · ${cand.location}</p>
            <div class="tag-row">${cand.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
          </div>
          <div class="cand-head-right">
            <div class="match-ring"><b>${R.score}</b><small>综合评分</small></div>
            <span class="badge">${R.level}</span>
          </div>
        </div>
        <div class="decision-bar">
          <button class="decision-btn pass" data-decision="pass">✅ 进入真人面试（推荐）</button>
          <button class="decision-btn hold" data-decision="hold">⏸️ 暂不考虑</button>
        </div>
        <div class="report-tabs">
          ${tabBtn('report', '面试报告')}
          ${tabBtn('guide', '下一轮面试官指引')}
        </div>
        ${P.activeTab === 'report' ? renderReportTab(R) : renderGuideTab(R)}
      </div>`
  }

  /* ---------- Tab1：面试报告 ---------- */
  function renderReportTab(R) {
    const scoreItems = R.scores.map(s => `
      <div class="score-item"><b>${s.score}</b><span>${s.name}</span><em class="${s.grade === '优秀' ? 'good' : ''}">${s.grade}</em></div>`).join('')
    const dimCard = (d, type) => `
      <div class="dim-card">
        <div class="dim-head">
          <b>${d.name}</b>
          <span class="verdict ${d.verdict === '优秀' ? 'good' : d.verdict === '待确认' ? 'mid' : 'none'}">${d.verdict}</span>
          <button class="btn-ghost tiny" data-del-dim="${type}|${d.name}">删除</button>
        </div>
        <p class="muted small">${d.evidence}</p>
      </div>`
    const hardAdd = `
      <div class="dim-add">
        <input class="input" placeholder="新增硬技能维度名称" data-new-hard>
        <button class="btn-primary" data-add-hard>添加</button>
      </div>`
    const softAdd = `
      <div class="dim-add">
        <input class="input" placeholder="新增综合素养维度名称" data-new-soft>
        <button class="btn-primary" data-add-soft>添加</button>
      </div>`
    return `
      <div class="report-body">
        <div class="report-block card">
          <div class="block-head"><h3>总体评估</h3><span class="muted small">AI 基于面试表现生成</span></div>
          <p>${R.overview}</p>
          <div class="score-grid">
            <div class="score-total"><b>${R.score}</b><small>综合评分 / 100</small></div>
            ${scoreItems}
          </div>
        </div>
        <div class="report-block card">
          <div class="block-head">
            <h3>胜任力评估</h3>
            <div class="dim-actions">
              <span class="muted small">双模型：硬技能 + 综合素养</span>
              <button class="btn-ghost tiny">重置为默认维度</button>
            </div>
          </div>
          <div class="dim-group">硬技能维度（${P.hardDims.length}项）</div>
          ${hardAdd}
          <div class="dim-grid">${P.hardDims.map(d => dimCard(d, 'hard')).join('')}</div>
          <div class="dim-group">综合素养维度（${P.softDims.length}项）</div>
          ${softAdd}
          <div class="dim-grid">${P.softDims.map(d => dimCard(d, 'soft')).join('')}</div>
          <p class="muted tiny" style="margin-top:10px;">说明：标注"未观测"的维度表示本轮 AI 面试未涉及该方面考察，建议在真人面试中补充；标注"待确认"的维度表示 AI 评估存在不确定性，需人工复核。</p>
        </div>
        <div class="report-block card">
          <h3>岗位匹配分析</h3>
          ${R.matchAnalysis.map(m => `<div class="match-item"><b>${m.item}</b> <span class="verdict good">${m.verdict}</span><p class="muted small">${m.evidence}</p></div>`).join('')}
        </div>
        <div class="report-block card">
          <h3>风险与待关注项</h3>
          ${R.risks.map(r => `<div class="risk-item"><b>${r.item}</b><p class="muted small">${r.detail}</p></div>`).join('')}
        </div>
        <div class="report-block card">
          <h3>面试结论</h3>
          <div class="conclusion-rows">
            <div><b>综合结论</b><p>${R.conclusion}</p></div>
            <div><b>录用建议</b><p>${R.recommendation}</p></div>
            <div><b>发展建议</b><p>${R.development}</p></div>
            <div><b>风险提示</b><p>${R.riskTip}</p></div>
          </div>
        </div>
      </div>`
  }

  /* ---------- Tab2：下一轮面试官指引 ---------- */
  function renderGuideTab(R) {
    const G = R.nextRound
    const guideDims = G.dimensions.map(d => `
      <div class="guide-dim">
        <h4>${d.title}</h4>
        <p class="muted small">${d.desc}</p>
        <ol>${d.questions.map(q => `<li>${q}</li>`).join('')}</ol>
      </div>`).join('')
    return `
      <div class="report-body guide-body">
        <div class="report-block card">
          <h3>下一轮面试官指引</h3>
          <p class="muted">${G.intro}</p>
        </div>
        <div class="guide-grid">${guideDims}</div>
        <div class="report-block card">
          <div class="guide-tip"><b>面试建议：</b>${G.tips}</div>
        </div>
      </div>`
  }

  /* ---------- 事件绑定 ---------- */
  /* ---------- 暂不考虑弹窗 ---------- */
  function showHoldModal() {
    const overlay = document.createElement('div')
    overlay.className = 'modal-overlay'
    overlay.innerHTML = `
      <div class="hold-modal">
        <h4>选择暂不考虑的原因</h4>
        <button class="hold-reason" data-hold-reason="不通过"><b>面试不通过</b><span>AI 面试表现未达预期，综合评分偏低</span></button>
        <button class="hold-reason" data-hold-reason="待定"><b>待定观察</b><span>有亮点但存在疑点，先观察其他候选人</span></button>
        <button class="hold-reason" data-hold-reason="人才库"><b>加入人才库</b><span>当前岗位不匹配，但能力不错，后续岗位再联系</span></button>
        <button class="hold-reason" data-hold-reason="取消" style="text-align:center;color:var(--muted);">取消</button>
      </div>`
    document.body.appendChild(overlay)
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) { overlay.remove(); return }
      const btn = e.target.closest('[data-hold-reason]')
      if (btn) {
        const reason = btn.dataset.holdReason
        if (reason !== '取消') {
          P.candidateStatus[P.activeCand] = 'hold'
          render()
        }
        overlay.remove()
      }
    })
  }

  function bind() {
    const root = P.root
    /* 岗位切换 */
    root.querySelectorAll('[data-job]').forEach(el => el.addEventListener('click', () => {
      const job = M.jobs.find(j => j.id === el.dataset.job)
      if (job) {
        S.activeJob = job
        const cands = M.getCandidatesByJob(job.id)
        P.activeCand = cands[0]?.id || ''
        render()
      }
    }))
    /* 候选人切换 */
    root.querySelectorAll('[data-cand]').forEach(el => el.addEventListener('click', () => {
      P.activeCand = el.dataset.cand
      render()
    }))
    /* Tab 切换 */
    root.querySelectorAll('[data-tab]').forEach(el => el.addEventListener('click', () => {
      P.activeTab = el.dataset.tab
      render()
    }))
    /* 放大/缩小 */
    root.querySelector('[data-expand]')?.addEventListener('click', () => {
      P.fullscreen = !P.fullscreen
      render()
    })
    /* 决策按钮 */
    root.querySelectorAll('[data-decision]').forEach(el => el.addEventListener('click', () => {
      const d = el.dataset.decision
      if (d === 'pass') {
        P.candidateStatus[P.activeCand] = 'pass'
        render()
        /* 跳转到面试日程 */
        setTimeout(() => { location.hash = 'recruiter/interview' }, 300)
      }
      if (d === 'hold') {
        showHoldModal()
      }
    }))
    /* 新增硬技能维度 */
    root.querySelector('[data-add-hard]')?.addEventListener('click', () => {
      const input = root.querySelector('[data-new-hard]')
      const name = input?.value.trim()
      if (name) {
        P.hardDims.push({ name, verdict: '未观测', evidence: '新增维度，AI 面试未涉及该方面考察，建议在真人面试中补充评估。' })
        render()
      }
    })
    /* 新增综合素养维度 */
    root.querySelector('[data-add-soft]')?.addEventListener('click', () => {
      const input = root.querySelector('[data-new-soft]')
      const name = input?.value.trim()
      if (name) {
        P.softDims.push({ name, verdict: '未观测', evidence: '新增维度，AI 面试未涉及该方面考察，建议在真人面试中补充评估。' })
        render()
      }
    })
    /* 删除维度 */
    root.querySelectorAll('[data-del-dim]').forEach(el => el.addEventListener('click', () => {
      const [type, name] = el.dataset.delDim.split('|')
      if (type === 'hard') P.hardDims = P.hardDims.filter(d => d.name !== name)
      else P.softDims = P.softDims.filter(d => d.name !== name)
      render()
    }))
  }

  P.mount = function (root) {
    P.root = root
    render()
  }

  window.ComatePages = window.ComatePages || {}
  window.ComatePages.report = P
}())
