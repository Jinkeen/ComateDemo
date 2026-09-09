/* ============================================================
 * 候选人触达 + AI 面试模块（kiki）· 第三轮优化
 * 视图流：select（选择候选人）→ flow（是否AI面试）→ config（AI面试设置·简化版）
 *        → invite（发送邀约）→ phone（电话面试预览）
 * 布局：左侧岗位列表（黑色选中卡片，与林恩一致）+ 右侧候选人列表 + 底部固定操作栏
 * ============================================================ */
(function () {
  const M = window.COMATE_MOCK
  const S = window.ComateState

  const P = {
    view: 'select',
    selected: [],
    inviteSelected: new Set(),
    phoneLive: false,
    phoneSeconds: 0,
    phoneTimer: null,
    root: null,
    /* AI面试设置：胜任力默认全选 */
    compSelected: {
      hard: ['产品规划与落地能力','用户洞察与需求分析','数据分析与驱动决策','AI技术理解与应用思维'],
      soft: ['责任心与可靠性','协作与沟通','主动性与自驱力','学习与适应能力','价值观契合']
    },
    depth: 'standard' /* quick / standard / deep */
  }

  /* 胜任力模型（含AI分工标签） */
  const COMPETENCY = {
    hard: [
      { name: '产品规划与落地能力', desc: '从0到1的产品规划、PRD撰写与项目推进', focus: 'both' },
      { name: '用户洞察与需求分析', desc: '用户研究方法、需求挖掘与优先级判断', focus: 'ai' },
      { name: '数据分析与驱动决策', desc: '数据指标体系搭建、分析方法与数据驱动', focus: 'ai' },
      { name: 'AI技术理解与应用思维', desc: '对AI技术的理解与产品化应用思维', focus: 'both' }
    ],
    soft: [
      { name: '责任心与可靠性', desc: '交付承诺兑现度、工作态度与可靠性', focus: 'ai' },
      { name: '协作与沟通', desc: '跨团队协作、沟通表达与冲突解决', focus: 'ai' },
      { name: '主动性与自驱力', desc: '主动承担、自我驱动与目标感', focus: 'ai' },
      { name: '学习与适应能力', desc: '持续学习、适应变化与快速上手', focus: 'ai' },
      { name: '价值观契合', desc: '与公司文化、价值观的匹配程度', focus: 'human' }
    ]
  }

  const FOCUS_LABEL = { ai: 'AI重点考察', human: '人工重点考察', both: 'AI+人工共同' }

  const els = {
    /* ---------- 视图A：选择候选人（排序+详情按钮） ---------- */
    select() {
      const jobId = S.activeJob.id
      /* 按匹配度降序排序 */
      const candidates = M.getCandidatesByJob(jobId).sort((a, b) => b.score - a.score)
      const sel = new Set(P.selected)
      const jobCard = (job) => `
        <div class="list-card ${job.id === jobId ? 'selected' : ''}" data-job="${job.id}">
          <div class="list-card-row">
            <div class="list-card-main">
              <strong>${job.title}</strong>
              <span class="muted">${job.dept}·${job.city}</span>
            </div>
            <div class="list-card-num">${job.candidateIds.length}<small>候选人</small></div>
          </div>
        </div>`
      const candCard = (c) => `
        <div class="cand-row ${sel.has(c.id) ? 'checked' : ''}" data-cand="${c.id}">
          <span class="check-box">${sel.has(c.id) ? '✓' : ''}</span>
          <span class="cand-detail-btn" data-detail="${c.id}">详情</span>
          <div class="cand-row-main">
            <div class="cand-row-head"><strong>${c.name}</strong><span class="prio prio-${c.priority === '强匹配' ? 'high' : c.priority === '较匹配' ? 'mid' : 'low'}">${c.priority}</span></div>
            <p class="muted">${c.title} @ ${c.company}</p>
            <div class="tag-row">${c.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
          </div>
          <div class="cand-row-score"><b>${c.score}%</b><small>匹配度</small></div>
        </div>`
      return `
        <div class="touch-page">
          <div class="touch-layout">
            <aside class="touch-left">
              <div class="list-head"><h3>岗位列表</h3><span class="muted small">共${M.jobs.length}个职位</span></div>
              <input class="input search" style="width:100%;margin-bottom:12px;" placeholder="搜索职位名称或关键词">
              <div class="list-scroll">${M.jobs.map(jobCard).join('')}</div>
            </aside>
            <section class="touch-right">
              <div class="touch-right-head">
                <h2>候选人触达</h2>
                <span class="selected-count">已选择 <b>${P.selected.length}</b> 人</span>
                <input class="input search grow" placeholder="搜索候选人姓名或关键词">
                <button class="btn-ghost">筛选</button>
              </div>
              <div class="touch-cand-scroll">${candidates.map(candCard).join('')}</div>
            </section>
          </div>
          <div class="touch-footer-bar">
            <span class="muted">已选择 ${P.selected.length} 人</span>
            <button class="btn-primary btn-next" ${P.selected.length ? '' : 'disabled'}>下一步：配置面试流程</button>
          </div>
        </div>`
    },

    /* ---------- 视图B：是否安排 AI 面试 ---------- */
    flow() {
      return `
        <div class="page-wrap">
          <div class="flow-choice card">
            <div class="flow-back"><a href="#" data-back="select">← 返回候选人选择</a></div>
            <h2>配置面试流程</h2>
            <p class="muted">已选择 <b>${P.selected.length}</b> 位候选人，请选择后续面试流程</p>
            <div class="flow-options">
              <div class="flow-opt ${S.aiInterviewEnabled ? 'flow-opt-active' : ''}" data-flow="ai">
                <span class="flow-opt-tag">推荐</span>
                <h3>安排 AI 面试</h3>
                <p class="muted">在真人面试之前，先由 AI 通过电话完成一次面试初筛，生成评估报告与真人面试官指引</p>
              </div>
              <div class="flow-opt ${!S.aiInterviewEnabled ? 'flow-opt-active' : ''}" data-flow="human">
                <h3>直接进入真人面试</h3>
                <p class="muted">跳过 AI 面试，直接为候选人安排真人面试日程</p>
              </div>
            </div>
            <div class="touch-footer-bar" style="margin-top:20px;">
              <button class="btn-primary" data-next="flow-confirm">确认流程</button>
            </div>
          </div>
        </div>`
    },

    /* ---------- 视图C：AI 面试设置（简化版） ---------- */
    config() {
      const depthLabel = { quick: '快速版 · 15分钟 · 3-4道题', standard: '标准版 · 30分钟 · 6-8道题', deep: '深入版 · 45分钟 · 8-10道题' }
      const compCard = (c, type) => {
        const active = P.compSelected[type].includes(c.name)
        const focusClass = c.focus
        return `
          <div class="comp-card ${active ? 'active' : 'inactive'}" data-comp="${type}|${c.name}">
            <span class="comp-check">${active ? '✓' : ''}</span>
            <b>${c.name}</b>
            <p>${c.desc}</p>
            <span class="focus-tag ${focusClass}">${FOCUS_LABEL[c.focus]}</span>
          </div>`
      }
      const depthBtn = (id, label) => `
        <button class="chip ${P.depth === id ? 'on' : ''}" data-depth="${id}" style="padding:8px 16px;">${label}</button>`
      return `
        <div class="page-wrap">
          <div class="stepper">
            ${['候选人筛选','候选人触达','AI面试设置','面试日程','面试报告'].map((s, i) => `<div class="step ${i < 2 ? 'done' : i === 2 ? 'active' : ''}"><i>${i < 2 ? '✓' : i + 1}</i><span>${s}</span></div>`).join('')}
          </div>
          <div class="simple-config card">
            <div class="config-intro">
              <span>💡</span>
              <span>系统已根据<b>「${S.activeJob.title}」</b>岗位画像自动配置 AI 面试，您可直接确认，或点击卡片调整考察范围</span>
            </div>
            <div class="flow-line">
              <span class="node current">AI 面试初筛</span>
              <span class="arrow">→</span>
              <span class="node">真人面试</span>
              <span class="arrow">→</span>
              <span class="node">综合评估与决策</span>
            </div>
            <div class="comp-group-title">硬技能维度 <span class="count">已选 ${P.compSelected.hard.length}/${COMPETENCY.hard.length}</span></div>
            <div class="comp-grid">${COMPETENCY.hard.map(c => compCard(c, 'hard')).join('')}</div>
            <div class="comp-group-title">综合素养维度 <span class="count">已选 ${P.compSelected.soft.length}/${COMPETENCY.soft.length}</span></div>
            <div class="comp-grid">${COMPETENCY.soft.map(c => compCard(c, 'soft')).join('')}</div>
            <div class="depth-preview" style="margin-top:16px;">
              <span>📋 面试深度：<b>${depthLabel[P.depth]}</b></span>
            </div>
            <div class="collapse" id="depth-collapse">
              <div class="collapse-head" data-toggle-collapse>
                <span>⚙️ 调整面试深度（可选）</span>
                <span class="arrow">▼</span>
              </div>
              <div class="collapse-body">
                <p class="muted small" style="margin-bottom:10px;">不同深度对应不同题目数量和时长，可根据岗位重要性调整</p>
                <div class="chips">
                  ${depthBtn('quick', '快速版 · 15分钟')}
                  ${depthBtn('standard', '标准版 · 30分钟（推荐）')}
                  ${depthBtn('deep', '深入版 · 45分钟')}
                </div>
              </div>
            </div>
            <div class="touch-footer-bar" style="margin-top:16px;">
              <button class="btn-ghost" data-back="flow">返回</button>
              <button class="btn-primary" data-next="invite">确认并发送 AI 面试邀约</button>
            </div>
          </div>
        </div>`
    },

    /* ---------- 视图D：发送 AI 面试邀约（变量高亮简化） ---------- */
    invite() {
      const invited = new Set(S.aiInvited)
      const candidates = P.selected.map(id => M.getCandidate(id)).filter(Boolean)
      const candRow = c => `
        <div class="cand-row ${P.inviteSelected.has(c.id) ? 'checked' : ''}" data-cand-invite="${c.id}">
          <span class="check-box">${P.inviteSelected.has(c.id) ? '✓' : ''}</span>
          <div class="cand-row-main">
            <div class="cand-row-head"><strong>${c.name}</strong><span class="prio prio-${c.priority === '强匹配' ? 'high' : c.priority === '较匹配' ? 'mid' : 'low'}">${c.priority}</span></div>
            <p class="muted">${c.title} @ ${c.company} · ${c.exp} · ${c.location}</p>
            <div class="tag-row">${c.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
          </div>
          <div class="cand-row-score"><b>${c.score}%</b><small>匹配度</small></div>
          <span class="invite-state ${invited.has(c.id) ? 'sent' : ''}">${invited.has(c.id) ? '已发送邀请' : '未邀请'}</span>
        </div>`
      /* 模板正文：变量用高亮显示 */
      const templateHtml = `
        您好 <span class="template-var">候选人姓名</span>，<br>
        感谢您申请 Comate.AI 的【<span class="template-var">岗位名称</span>】职位。<br>
        我们诚邀您参加 AI 面试，以下是您的专属面试链接和相关信息：<br><br>
        面试链接：<span class="template-var">面试链接</span><br>
        截止时间：<span class="template-var">截止时间</span><br>
        预计时长：约 30 分钟<br>
        面试内容：岗位相关能力评估与综合素质测评<br><br>
        请在截止时间前完成 AI 面试，期待您的表现！<br>
        如有任何问题，请随时联系我们。<br><br>
        祝好！<br>
        Comate.AI 招聘团队`
      return `
        <div class="page-wrap">
          <div class="stepper">
            ${['候选人筛选','候选人触达','AI面试设置','面试日程','面试报告'].map((s, i) => `<div class="step ${i < 2 ? 'done' : i === 2 ? 'active' : ''}"><i>${i < 2 ? '✓' : i + 1}</i><span>${s}</span></div>`).join('')}
          </div>
          <div class="card" style="max-width:900px;margin:0 auto;">
            <div class="invite-head">
              <h2>AI 面试邀约</h2>
              <div class="invite-mode">
                <button class="chip ${S.inviteMode === 'email' ? 'on' : ''}" data-mode="email">邮件</button>
                <button class="chip ${S.inviteMode === 'sms' ? 'on' : ''}" data-mode="sms">短信</button>
              </div>
            </div>
            <p class="muted">共 <b>${P.selected.length}</b> 位候选人，已勾选 <b>${P.inviteSelected.size}</b> 人（点击卡片可勾选/取消）</p>
            <div style="display:flex;flex-direction:column;gap:8px;margin:12px 0;">
              ${candidates.map(candRow).join('')}
            </div>
            <div class="invite-editor">
              <div class="editor-head"><h4>邀约话术模板</h4><span class="chip">默认模板</span></div>
              <div style="border:1px solid var(--border);border-radius:10px;padding:14px;font-size:13px;line-height:1.8;background:#fafafe;">
                ${templateHtml}
              </div>
              <div class="template-note">
                <span class="dot"></span>
                <span>蓝色部分会根据每位候选人自动填入（姓名、岗位、面试链接、截止时间），无需手动修改</span>
              </div>
            </div>
            <div class="invite-deadline">
              <h4>截止时间设置</h4>
              <input class="input date" value="${M.aiInvite.defaultDeadline}" type="date">
              <input class="input time" value="${M.aiInvite.defaultDeadlineTime}" type="time">
              <p class="muted small">候选人需在截止时间前完成 AI 面试</p>
            </div>
            <div class="touch-footer-bar" style="margin-top:16px;">
              <span class="muted">已勾选 ${P.inviteSelected.size} 人</span>
              <button class="btn-ghost" data-back="config">返回</button>
              <button class="btn-primary btn-send" data-send ${P.inviteSelected.size ? '' : 'disabled'}>批量发送 AI 面试邀约（${P.inviteSelected.size} 人）</button>
            </div>
          </div>
        </div>`
    },

    /* ---------- 视图E：电话面试预览 ---------- */
    phone() {
      if (!P.phoneLive) {
        const firstCand = P.selected.length ? M.getCandidate(P.selected[0]) : { name: '候选人' }
        return `
          <div class="page-wrap">
            <div class="phone-page card">
              <div class="phone-top">
                <span class="muted">← <a href="#" data-back="invite">返回邀约</a></span>
                <h2>AI 面试间 · 候选人视角预览</h2>
              </div>
              <div class="phone-hero">
                <div class="phone-ava">AI</div>
                <h3>AI 面试官已准备完成</h3>
                <p class="muted">您好，${firstCand.name}，AI 面试官已就绪，随时为您发起电话面试。</p>
                <button class="btn-phone" data-phone-start>接通电话面试</button>
                <p class="muted small">通话时长约 30 分钟</p>
                <p class="muted">面试过程中将由 AI 进行语音问答，请在安静环境中接听来电</p>
              </div>
              <div class="privacy">
                <h4>三重隐私安全保障</h4>
                <div class="privacy-cards">
                  <div class="pv-card"><b>全程加密处理</b><span class="muted">通话数据全程加密传输，保障信息安全不泄露</span></div>
                  <div class="pv-card"><b>数据合规管控</b><span class="muted">严格遵循相关法律法规，确保数据合规使用</span></div>
                  <div class="pv-card"><b>信息脱敏保护</b><span class="muted">个人身份信息脱敏处理，仅用于本次面试评估</span></div>
                </div>
                <p class="muted tiny">Comate.AI 采用银行级安全防护标准，守护您的隐私与数据安全</p>
              </div>
            </div>
          </div>`
      }
      const mm = String(Math.floor(P.phoneSeconds / 60)).padStart(2, '0')
      const ss = String(P.phoneSeconds % 60).padStart(2, '0')
      return `
        <div class="page-wrap">
          <div class="phone-page card phone-live">
            <div class="phone-top"><h2>AI 面试间 · 通话进行中</h2></div>
            <div class="phone-wave">
              <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
            </div>
            <div class="phone-timer">${mm}:${ss}</div>
            <div class="phone-controls">
              <button class="phone-ctrl"><span class="muted">麦克风已静音</span></button>
              <button class="phone-ctrl hangup" data-phone-end>挂断电话</button>
              <button class="phone-ctrl"><span class="muted">摄像头已关闭</span></button>
            </div>
            <p class="muted tiny">Demo 模拟：候选人与 AI 语音对话中</p>
          </div>
        </div>`
    },

    /* ---------- 发送成功 ---------- */
    sent() {
      return `
        <div class="page-wrap">
          <div class="sent-card card">
            <div class="sent-icon">✓</div>
            <h2>AI 面试邀约已发送</h2>
            <p class="muted">已向 <b>${P.inviteSelected.size}</b> 位候选人发送 AI 面试邀约，候选人将在截止时间前完成电话面试</p>
            <div class="sent-actions">
              <button class="btn-ghost" data-phone-preview>预览候选人电话面试</button>
              <button class="btn-primary" data-next="interview">进入面试日程</button>
            </div>
          </div>
        </div>`
    }
  }

  /* ---------- 候选人详情弹窗 ---------- */
  function renderDetailModal(candId) {
    const c = M.getCandidate(candId)
    if (!c) return
    const detail = M.candidateDetails[candId]
    const workHtml = detail ? detail.workHistory.map(w => `
      <div class="exp-item">
        <b>${w.title} @ ${w.company}</b>
        <span>${w.period}</span>
        <p>${w.desc}</p>
      </div>`).join('') : `<p class="muted">暂无详细工作经历</p>`
    const projHtml = detail ? detail.projects.map(p => `
      <div class="exp-item">
        <b>${p.name}（${p.role}）</b>
        <p>${p.desc}</p>
      </div>`).join('') : `<p class="muted">暂无项目经历</p>`
    const eduHtml = detail ? `
      <div class="exp-item">
        <b>${detail.education.school} · ${detail.education.major}</b>
        <span>${detail.education.degree} · ${detail.education.period}</span>
      </div>` : `<p class="muted">${c.edu}</p>`
    const skillsHtml = detail ? detail.skills.map(s => `<span class="tag">${s}</span>`).join('') : c.tags.map(t => `<span class="tag">${t}</span>`).join('')
    const modal = document.createElement('div')
    modal.className = 'modal-overlay'
    modal.innerHTML = `
      <div class="modal">
        <div class="modal-head">
          <div>
            <h2>${c.name} <span class="prio prio-${c.priority === '强匹配' ? 'high' : c.priority === '较匹配' ? 'mid' : 'low'}">${c.priority}</span></h2>
            <p class="muted">${c.title} @ ${c.company} · ${c.exp} · ${c.location} · 匹配度 ${c.score}%</p>
          </div>
          <span class="modal-close" data-modal-close>✕</span>
        </div>
        <div class="modal-body">
          <div class="modal-section">
            <h4>个人简介</h4>
            <p style="font-size:13px;">${c.summary}</p>
          </div>
          <div class="modal-section">
            <h4>工作经历</h4>
            ${workHtml}
          </div>
          <div class="modal-section">
            <h4>项目经历</h4>
            ${projHtml}
          </div>
          <div class="modal-section">
            <h4>教育背景</h4>
            ${eduHtml}
          </div>
          <div class="modal-section">
            <h4>技能标签</h4>
            <div class="tag-row">${skillsHtml}</div>
          </div>
        </div>
      </div>`
    document.body.appendChild(modal)
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-modal-close]')) {
        modal.remove()
      }
    })
  }

  function bind(root) {
    /* 岗位切换 */
    root.querySelectorAll('[data-job]').forEach(el => el.addEventListener('click', () => {
      const job = M.jobs.find(j => j.id === el.dataset.job)
      if (job) { S.activeJob = job; P.selected = []; P.render() }
    }))
    /* 候选人勾选 */
    root.querySelectorAll('[data-cand]').forEach(el => el.addEventListener('click', () => {
      const id = el.dataset.cand
      const i = P.selected.indexOf(id)
      if (i >= 0) P.selected.splice(i, 1)
      else P.selected.push(id)
      P.render()
    }))
    /* 详情按钮 */
    root.querySelectorAll('[data-detail]').forEach(el => el.addEventListener('click', (e) => {
      e.stopPropagation()
      renderDetailModal(el.dataset.detail)
    }))
    /* 下一步 */
    root.querySelectorAll('.btn-next').forEach(el => el.addEventListener('click', () => {
      if (P.selected.length) { P.view = 'flow'; P.render() }
    }))
    /* 流程选择 */
    root.querySelectorAll('[data-flow]').forEach(el => el.addEventListener('click', () => {
      S.aiInterviewEnabled = el.dataset.flow === 'ai'
      root.querySelectorAll('.flow-opt').forEach(o => o.classList.toggle('flow-opt-active', o === el))
    }))
    /* 返回 */
    root.querySelectorAll('[data-back]').forEach(el => el.addEventListener('click', e => {
      e.preventDefault()
      if (el.dataset.back === 'select') P.view = 'select'
      if (el.dataset.back === 'flow') P.view = 'flow'
      if (el.dataset.back === 'config') P.view = 'config'
      if (el.dataset.back === 'invite') P.view = 'invite'
      P.render()
    }))
    /* 页面跳转（含 flow-confirm 逻辑） */
    root.querySelectorAll('[data-next]').forEach(el => el.addEventListener('click', () => {
      const n = el.dataset.next
      if (n === 'flow') { P.view = 'flow'; P.render(); return }
      if (n === 'invite') { P.view = 'invite'; P.inviteSelected = new Set(P.selected); P.render(); return }
      if (n === 'interview') { location.hash = 'recruiter/interview'; return }
      if (n === 'flow-confirm') {
        if (S.aiInterviewEnabled) {
          P.view = 'config'
        } else {
          /* 直接进入真人面试：带上候选人，存到 localStorage（带时间戳）后跳转 */
          S.pendingCandidates = [...P.selected]
          try {
            localStorage.setItem('comate_pending_candidates', JSON.stringify({
              candidates: S.pendingCandidates,
              ts: Date.now()
            }))
          } catch (e) {}
          location.hash = 'recruiter/interview'
          return
        }
        P.render()
        return
      }
      P.render()
    }))
    /* 胜任力卡片点击切换 */
    root.querySelectorAll('[data-comp]').forEach(el => el.addEventListener('click', () => {
      const [type, name] = el.dataset.comp.split('|')
      const arr = P.compSelected[type]
      const i = arr.indexOf(name)
      if (i >= 0) arr.splice(i, 1)
      else arr.push(name)
      P.render()
    }))
    /* 折叠区切换 */
    root.querySelectorAll('[data-toggle-collapse]').forEach(el => el.addEventListener('click', () => {
      el.closest('.collapse').classList.toggle('open')
    }))
    /* 面试深度选择 */
    root.querySelectorAll('[data-depth]').forEach(el => el.addEventListener('click', () => {
      P.depth = el.dataset.depth
      P.render()
    }))
    /* 邀约页候选人勾选 */
    root.querySelectorAll('[data-cand-invite]').forEach(el => el.addEventListener('click', () => {
      const id = el.dataset.candInvite
      if (P.inviteSelected.has(id)) P.inviteSelected.delete(id)
      else P.inviteSelected.add(id)
      P.render()
    }))
    /* 邀约模式 */
    root.querySelectorAll('[data-mode]').forEach(el => el.addEventListener('click', () => { S.inviteMode = el.dataset.mode; P.render() }))
    /* 发送 */
    root.querySelector('[data-send]')?.addEventListener('click', () => {
      if (!P.inviteSelected.size) return
      P.inviteSelected.forEach(id => {
        const c = M.getCandidate(id)
        if (c) c.aiInterview.status = 'invited'
        if (!S.aiInvited.includes(id)) S.aiInvited.push(id)
      })
      P.view = 'sent'
      P.render()
    })
    /* 电话面试 */
    root.querySelector('[data-phone-preview]')?.addEventListener('click', () => { P.view = 'phone'; P.phoneLive = false; P.render() })
    root.querySelector('[data-phone-start]')?.addEventListener('click', () => {
      P.phoneLive = true; P.phoneSeconds = 0
      if (P.phoneTimer) clearInterval(P.phoneTimer)
      P.phoneTimer = setInterval(() => { P.phoneSeconds++ }, 1000)
      P.render()
    })
    root.querySelector('[data-phone-end]')?.addEventListener('click', () => {
      if (P.phoneTimer) clearInterval(P.phoneTimer)
      P.phoneTimer = null
      P.view = 'sent'
      P.render()
    })
  }

  P.render = function () {
    if (!P.root) return
    const view = P.view
    if (view === 'sent') { P.root.innerHTML = els.sent() }
    else if (view === 'phone') { P.root.innerHTML = els.phone() }
    else { P.root.innerHTML = els[view] ? els[view]() : els.select() }
    bind(P.root)
    /* 电话进行中：每秒更新计时器 */
    if (view === 'phone' && P.phoneLive && !P.phoneTimer) {
      P.phoneTimer = setInterval(() => {
        P.phoneSeconds++
        const t = P.root.querySelector('.phone-timer')
        if (t) {
          const mm = String(Math.floor(P.phoneSeconds / 60)).padStart(2, '0')
          const ss = String(P.phoneSeconds % 60).padStart(2, '0')
          t.textContent = mm + ':' + ss
        }
      }, 1000)
    }
  }

  P.mount = function (root) {
    P.root = root
    P.view = 'select'
    P.render()
  }

  window.ComatePages = window.ComatePages || {}
  window.ComatePages.touch = P
}())
