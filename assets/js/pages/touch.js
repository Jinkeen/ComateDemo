/* ============================================================
 * 候选人触达 + AI 面试模块（kiki）
 * 视图流：select（选择候选人）→ flow（是否AI面试）→ config（AI面试设置）
 *        → confirm（对话确认考察要点）→ invite（发送邀约）→ phone（电话面试预览）
 * 布局：左侧岗位列表（黑色选中卡片，与林恩一致）+ 右侧候选人列表 + 底部固定操作栏
 * ============================================================ */
(function () {
  const M = window.COMATE_MOCK
  const S = window.ComateState

  const P = {
    view: 'select',
    selected: [],
    inviteSelected: new Set(),
    dialogStep: 0,
    dialogDone: false,
    phoneLive: false,
    phoneSeconds: 0,
    phoneTimer: null,
    root: null
  }

  const els = {
    /* ---------- 视图A：选择候选人（左侧岗位 + 右侧候选人 + 底部固定） ---------- */
    select() {
      const jobId = S.activeJob.id
      const candidates = M.getCandidatesByJob(jobId)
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

    /* ---------- 视图C：AI 面试设置 ---------- */
    config() {
      const cfg = S.aiConfig
      const dir = M.aiInterviewConfig.directions
      const sk = M.aiInterviewConfig.skill
      const dimBtn = d => `<button class="chip ${cfg.dimensions.includes(d) ? 'on' : ''}" data-dim="${d}">${d}</button>`
      const stackBtn = s => `<button class="chip ${cfg.stacks.includes(s) ? 'on' : ''}" data-stack="${s}">${s}</button>`
      const lvlBtn = l => `<button class="chip ${cfg.level === l.id ? 'on' : ''}" data-level="${l.id}">${l.label}</button>`
      const cntBtn = c => `<button class="chip ${cfg.count === c.id ? 'on' : ''}" data-count="${c.id}">${c.label}</button>`
      const durBtn = d => `<button class="chip ${cfg.duration === d.id ? 'on' : ''}" data-duration="${d.id}">${d.label}</button>`
      return `
        <div class="page-wrap">
          <div class="stepper">
            ${['候选人筛选','候选人触达','AI面试设置','面试日程','面试报告'].map((s, i) => `<div class="step ${i < 2 ? 'done' : i === 2 ? 'active' : ''}"><i>${i < 2 ? '✓' : i + 1}</i><span>${s}</span></div>`).join('')}
          </div>
          <div class="config-layout">
            <section class="config-main card">
              <div class="config-head">
                <h2>AI 面试设置</h2>
                <p class="muted">配置 AI 面试流程和考察方向，系统将自动生成个性化面试题目</p>
              </div>
              <div class="cfg-block">
                <h4>面试流程</h4>
                <p class="muted small">选择面试流程，系统将根据流程自动推进面试环节</p>
                <div class="process-flow">
                  <div class="pf-node active"><b>AI 面试</b><span>智能初筛评估</span><i>当前环节</i></div>
                  <div class="pf-arrow">→</div>
                  <div class="pf-node"><b>人工面试</b><span>专业面试官评估</span></div>
                  <div class="pf-arrow">→</div>
                  <div class="pf-node"><b>综合评估与决策</b><span>录用决策</span></div>
                </div>
              </div>
              <div class="cfg-block">
                <h4>AI 面试方向设置</h4>
                <div class="dir-cards">
                  ${dir.map(d => `
                    <div class="dir-card ${cfg.direction === d.id ? 'active' : ''}" data-dir="${d.id}">
                      <b>${d.name}</b><span class="muted">${d.desc}</span>${d.recommended ? '<em>推荐</em>' : ''}
                    </div>`).join('')}
                </div>
              </div>
              <div class="cfg-block ${cfg.direction !== 'skill' ? 'hide' : ''}" id="skill-config">
                <h4>技能类配置 <span class="muted normal">AI 将基于以下配置生成 6-8 道面试题目，面试时长约 30-40 分钟</span></h4>
                <div class="cfg-row"><label>考察维度</label><div class="chips">${sk.dimensions.map(dimBtn).join('')}</div></div>
                <div class="cfg-row"><label>技术栈</label><div class="chips">${sk.stacks.map(stackBtn).join('')}</div></div>
                <div class="cfg-row"><label>难度级别</label><div class="chips">${sk.levels.map(lvlBtn).join('')}</div></div>
                <div class="cfg-row"><label>题目数量</label><div class="chips">${sk.counts.map(cntBtn).join('')}</div></div>
                <div class="cfg-row"><label>面试时长</label><div class="chips">${sk.durations.map(durBtn).join('')}</div></div>
              </div>
              <div class="cfg-block">
                <h4>考察重点 <span class="muted normal">基于岗位画像与行业最佳实践生成，AI 对话环节可继续优化</span></h4>
                <div class="focus-list">${M.aiInterviewConfig.focuses.map(f => `<div class="focus-item"><b>${f.title}</b><span class="muted">${f.desc}</span></div>`).join('')}</div>
              </div>
              <div class="touch-footer-bar" style="margin-top:16px;">
                <button class="btn-ghost" data-back="flow">返回</button>
                <button class="btn-primary" data-next="confirm">确认并生成面试要点</button>
              </div>
            </section>
            <aside class="config-preview card">
              <h3>面试内容预览</h3>
              <p class="muted small">基于您的配置，AI 将生成以下类型的面试题目</p>
              ${M.aiInterviewConfig.preview.map(p => `
                <div class="preview-item"><div><b>${p.type}</b><span class="muted">${p.desc}</span></div><em>${p.count}</em></div>`).join('')}
              <p class="muted tiny">实际题目将根据候选人简历动态生成</p>
            </aside>
          </div>
        </div>`
    },

    /* ---------- 视图D：AI 对话确认考察要点 ---------- */
    confirm() {
      const focuses = M.aiInterviewConfig.focuses
      const bubbles = []
      bubbles.push(`<div class="bubble ai"><span class="bubble-ava">AI</span><div><p>基于「${S.activeJob.title}」岗位画像，我为您推荐以下面试考察方向，覆盖核心能力与业务场景。</p><p>您可直接确认，或提出优化意见，我将进一步引导您完善考察要点。</p></div></div>`)
      if (P.dialogStep >= 1) {
        bubbles.push(`<div class="bubble ai"><span class="bubble-ava">AI</span><div><p>AI 面试考察要点（建议）：</p><ul>${focuses.map(f => `<li><b>${f.title}</b>：${f.desc}</li>`).join('')}</ul><p>以上为 AI 面试的考察要点，您是否同意这些要点？如需调整或补充，请告诉我您的建议。</p></div></div>`)
      }
      if (P.dialogStep >= 2) {
        bubbles.push(`<div class="bubble me"><div><p>确认以上考察要点，请基于这些要点生成面试安排。</p></div></div>`)
      }
      if (P.dialogStep >= 3) {
        bubbles.push(`<div class="bubble ai"><span class="bubble-ava">AI</span><div><p>好的，已确认 AI 面试考察要点。接下来我将基于这些要点，为您生成面试安排并发送 AI 面试邀约给候选人。</p></div></div>`)
      }
      return `
        <div class="page-wrap">
          <div class="stepper">
            ${['候选人筛选','候选人触达','AI面试设置','面试日程','面试报告'].map((s, i) => `<div class="step ${i < 2 ? 'done' : i === 2 ? 'active' : ''}"><i>${i < 2 ? '✓' : i + 1}</i><span>${s}</span></div>`).join('')}
          </div>
          <div class="confirm-layout">
            <section class="chat-panel card">
              <div class="chat-head"><h2>AI 面试 · 考察要点确认</h2><span class="muted">AI 将基于岗位画像智能推荐面试考察方向，您可提出优化意见</span></div>
              <div class="chat-body">${bubbles.join('')}</div>
              <div class="chat-input">
                <input class="input" placeholder="请输入您的优化意见，例如：增加对大模型产品经验的考察">
                <button class="btn-primary" data-chat-send>${P.dialogStep < 2 ? '发送' : '确认考察大纲'}</button>
              </div>
              <p class="muted tiny">AI 生成内容仅供参考，请结合实际需求调整</p>
            </section>
            <aside class="focus-side card">
              <h3>推荐考察点清单</h3>
              <p class="muted small">基于岗位画像与行业最佳实践生成</p>
              ${focuses.map(f => `<div class="focus-item"><b>${f.title}</b><span class="muted">${f.desc}</span></div>`).join('')}
              <button class="btn-primary btn-block" data-next="invite">确认考察大纲，发送 AI 面试邀约</button>
            </aside>
          </div>
        </div>`
    },

    /* ---------- 视图E：发送 AI 面试邀约（候选人可勾选，无右侧空白） ---------- */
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
              <textarea class="input textarea" rows="10">${M.aiInvite.template}</textarea>
              <div class="editor-actions">
                <span class="muted small">插入变量：${M.aiInvite.variables.map(v => `<button class="chip" data-var="${v}">${v}</button>`).join('')}</span>
                <span class="muted tiny">${S.inviteMode === 'sms' ? '30' : '312'} / ${S.inviteMode === 'sms' ? '70' : '2000'}</span>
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
              <button class="btn-ghost" data-back="confirm">返回</button>
              <button class="btn-primary btn-send" data-send ${P.inviteSelected.size ? '' : 'disabled'}>批量发送 AI 面试邀约（${P.inviteSelected.size} 人）</button>
            </div>
          </div>
        </div>`
    },

    /* ---------- 视图F：电话面试预览 ---------- */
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
                <p class="muted small">通话时长约 20-30 分钟</p>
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
            <p class="muted">已向 <b>${P.selected.length}</b> 位候选人发送 AI 面试邀约，候选人将在截止时间前完成电话面试</p>
            <div class="sent-actions">
              <button class="btn-ghost" data-phone-preview>预览候选人电话面试</button>
              <button class="btn-primary" data-next="interview">进入面试日程</button>
            </div>
          </div>
        </div>`
    }
  }

  function bind(root) {
    /* 岗位切换 */
    root.querySelectorAll('[data-job]').forEach(el => el.addEventListener('click', () => {
      const job = M.jobs.find(j => j.id === el.dataset.job)
      if (job) {
        S.activeJob = job
        P.selected = []
        P.render()
      }
    }))
    /* 候选人勾选 */
    root.querySelectorAll('[data-cand]').forEach(el => el.addEventListener('click', () => {
      const id = el.dataset.cand
      const i = P.selected.indexOf(id)
      if (i >= 0) P.selected.splice(i, 1)
      else P.selected.push(id)
      P.render()
    }))
    /* 邀约页候选人勾选（独立状态，不影响列表显示） */
    root.querySelectorAll('[data-cand-invite]').forEach(el => el.addEventListener('click', () => {
      const id = el.dataset.candInvite
      if (P.inviteSelected.has(id)) P.inviteSelected.delete(id)
      else P.inviteSelected.add(id)
      P.render()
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
    root.querySelector('[data-next="flow-confirm"]')?.addEventListener('click', () => {
      if (S.aiInterviewEnabled) { P.view = 'config' } else { location.hash = 'recruiter/interview' }
      P.render()
    })
    /* 返回 */
    root.querySelectorAll('[data-back]').forEach(el => el.addEventListener('click', e => {
      e.preventDefault()
      if (el.dataset.back === 'select') { P.view = 'select' }
      if (el.dataset.back === 'flow') { P.view = 'flow' }
      if (el.dataset.back === 'confirm') { P.view = 'confirm' }
      if (el.dataset.back === 'invite') { P.view = 'invite' }
      P.render()
    }))
    /* 页面跳转 */
    root.querySelectorAll('[data-next]').forEach(el => el.addEventListener('click', () => {
      const n = el.dataset.next
      if (n === 'flow') { P.view = 'flow' }
      if (n === 'confirm') { P.view = 'confirm'; P.dialogStep = 0 }
      if (n === 'invite') { P.view = 'invite'; P.inviteSelected = new Set(P.selected) }
      if (n === 'interview') { location.hash = 'recruiter/interview'; return }
      P.render()
    }))
    /* AI面试设置参数 */
    root.querySelectorAll('[data-dir]').forEach(el => el.addEventListener('click', () => { S.aiConfig.direction = el.dataset.dir; P.render() }))
    root.querySelectorAll('[data-dim]').forEach(el => el.addEventListener('click', () => { toggleArr(S.aiConfig.dimensions, el.dataset.dim); P.render() }))
    root.querySelectorAll('[data-stack]').forEach(el => el.addEventListener('click', () => { toggleArr(S.aiConfig.stacks, el.dataset.stack); P.render() }))
    root.querySelectorAll('[data-level]').forEach(el => el.addEventListener('click', () => { S.aiConfig.level = el.dataset.level; P.render() }))
    root.querySelectorAll('[data-count]').forEach(el => el.addEventListener('click', () => { S.aiConfig.count = el.dataset.count; P.render() }))
    root.querySelectorAll('[data-duration]').forEach(el => el.addEventListener('click', () => { S.aiConfig.duration = el.dataset.duration; P.render() }))
    /* 对话 */
    root.querySelectorAll('[data-chat-send]').forEach(el => el.addEventListener('click', () => {
      if (P.dialogStep < 3) P.dialogStep++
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

  function toggleArr(arr, v) {
    const i = arr.indexOf(v)
    if (i >= 0) arr.splice(i, 1)
    else arr.push(v)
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
