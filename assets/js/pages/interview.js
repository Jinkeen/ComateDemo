/* ============================================================
 * 面试日程模块（kiki）
 * 视图流：list（候选人列表）→ invite（邀约交互三栏）→ sync（日历同步）→ meeting（飞书会议）
 * 布局：左侧岗位列表（黑色选中卡片，与林恩一致）+ 右侧候选人表格
 * ============================================================ */
(function () {
  const M = window.COMATE_MOCK
  const S = window.ComateState

  const P = {
    view: 'list',
    activeCand: 'linche',
    selectedRound: 'r1',
    selectedSlot: null,
    contactMethods: ['email', 'sms'], /* 默认邮件+短信 */
    root: null
  }

  const els = {
    /* ---------- 视图A：候选人列表（左侧岗位 + 右侧表格） ---------- */
    list() {
      const jobId = S.activeJob.id
      const candidates = M.getCandidatesByJob(jobId)
      const jobCard = job => `
        <div class="list-card ${job.id === jobId ? 'selected' : ''}" data-job="${job.id}">
          <div class="list-card-row">
            <div class="list-card-main">
              <strong>${job.title}</strong>
              <span class="muted">${job.dept}·${job.city}</span>
            </div>
            <div class="list-card-num">${job.candidateIds.length}<small>候选人</small></div>
          </div>
        </div>`
      const aiTag = c => {
        const st = c.aiInterview.status
        if (st === 'completed') return `<span class="ai-tag ${c.aiInterview.type === '技能类' ? 'skill' : 'soft'}">${c.aiInterview.type} · 已完成</span>`
        if (st === 'invited') return `<span class="ai-tag pending">已发送邀请</span>`
        return `<span class="ai-tag none">未安排 AI 面试</span>`
      }
      const row = c => `
        <div class="sched-row" data-cand="${c.id}">
          <div class="sched-name"><div class="cand-avatar sm" style="background:${c.avatarColor}">${c.avatarInitial}</div><b>${c.name}</b><span class="prio prio-${c.priority === '强匹配' ? 'high' : c.priority === '较匹配' ? 'mid' : 'low'}">${c.priority}</span></div>
          <div class="sched-info"><p>${c.title} @ ${c.company}</p><span class="muted">${c.exp} · ${c.location}</span></div>
          <div class="sched-ai">${aiTag(c)}<span class="muted tiny">${c.aiInterview.at || '—'}</span></div>
          <div class="sched-score"><b>${c.score}%</b><small>匹配度</small></div>
        </div>`
      return `
        <div class="sched-head">
          <div><h2>面试日程</h2><p class="muted">为候选人安排真人面试时间，支持飞书会议与日历同步</p></div>
          <div class="sched-head-actions">
            <input class="input search" placeholder="搜索候选人">
            <button class="btn-ghost">筛选</button>
            <button class="btn-primary">批量安排面试</button>
          </div>
        </div>
        <div class="sched-layout">
          <aside class="sched-left">
            <div class="list-head"><h3>岗位列表</h3><span class="muted small">共${M.jobs.length}个职位</span></div>
            <div class="list-scroll">${M.jobs.map(jobCard).join('')}</div>
          </aside>
          <section class="sched-main">
            <div class="sched-table">
              <div class="sched-thead"><span>候选人</span><span>背景信息</span><span>AI 面试状态</span><span style="text-align:right;">匹配度</span></div>
              <div class="sched-tbody">${candidates.map(row).join('')}</div>
            </div>
            <div class="pager muted small">共 ${candidates.length} 位候选人 · 点击候选人安排面试</div>
          </section>
        </div>`
    },

    /* ---------- 视图B：邀约交互（三栏） ---------- */
    invite() {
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
      const candRow = c => `
        <div class="invite3-row ${c.id === P.activeCand ? 'active' : ''}" data-cand="${c.id}">
          <div class="list-card-row">
            <div class="cand-avatar sm" style="background:${c.avatarColor}">${c.avatarInitial}</div>
            <div class="list-card-main"><strong>${c.name}</strong><span class="muted">${c.title}</span></div>
            <div class="list-card-score"><b>${c.score}%</b></div>
          </div>
        </div>`
      const roundCard = r => `
        <div class="round-card ${P.selectedRound === r.id ? 'active' : ''}" data-round="${r.id}">
          <b>${r.name}</b><span class="muted">${r.dur} · ${r.desc}</span>
        </div>`
      const slotBtn = (date, time) => `
        <button class="chip ${P.selectedSlot === date + ' ' + time ? 'on' : ''}" data-slot="${date} ${time}">${date} ${time}</button>`
      return `
        <div class="invite3-layout">
          <aside class="sched-left">
            <div class="list-head"><h3>岗位列表</h3></div>
            <div class="list-scroll">${M.jobs.map(jobCard).join('')}</div>
          </aside>
          <aside class="invite3-mid">
            <div class="invite3-mid-head">
              <button class="chip on">全部</button>
              <button class="chip">待邀约</button>
              <button class="chip">已邀约</button>
            </div>
            ${candidates.map(candRow).join('')}
          </aside>
          <section class="invite3-main">
            <div class="cand-summary">
              <div>
                <h2>${cand.name} <span class="prio prio-${cand.priority === '强匹配' ? 'high' : cand.priority === '较匹配' ? 'mid' : 'low'}">${cand.priority}</span></h2>
                <p class="muted">${cand.title} @ ${cand.company} · ${cand.exp} · ${cand.location}</p>
                <div class="tag-row">${cand.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
              </div>
              <div class="match-ring"><b>${cand.score}%</b><small>匹配度</small></div>
            </div>
            <!-- 面试考察重点（从AI面试配置继承，只读展示，作为面试官提纲） -->
            <div class="focus-area">
              <div class="focus-area-head">
                <span class="icon">🎯</span>
                <h4>面试考察重点</h4>
                <span class="note">从岗位画像与 AI 面试配置继承，供面试官参考</span>
              </div>
              <div class="focus-tags">
                <span class="focus-tag-item both"><span class="dot"></span>产品规划与落地能力</span>
                <span class="focus-tag-item ai"><span class="dot"></span>用户洞察与需求分析</span>
                <span class="focus-tag-item ai"><span class="dot"></span>数据分析与驱动决策</span>
                <span class="focus-tag-item both"><span class="dot"></span>AI技术理解与应用思维</span>
                <span class="focus-tag-item ai"><span class="dot"></span>责任心与可靠性</span>
                <span class="focus-tag-item ai"><span class="dot"></span>协作与沟通</span>
                <span class="focus-tag-item ai"><span class="dot"></span>主动性与自驱力</span>
                <span class="focus-tag-item ai"><span class="dot"></span>学习与适应能力</span>
                <span class="focus-tag-item human"><span class="dot"></span>价值观契合</span>
              </div>
            </div>
            <div class="step3-item">
              <div class="step3-num">1</div>
              <div style="flex:1;">
                <h4>选择面试轮次</h4>
                <p class="muted small">根据候选人情况选择合适的面试轮次</p>
                <div class="round-grid" style="margin-top:10px;">${M.interviewMeta.rounds.map(roundCard).join('')}</div>
              </div>
            </div>
            <div class="step3-item">
              <div class="step3-num">2</div>
              <div style="flex:1;">
                <h4>选择面试时间</h4>
                <p class="muted small">系统已根据面试官日程推荐可用时段</p>
                <div class="slot-list" style="margin-top:10px;">
                  ${M.interviewMeta.slots.map(s => s.times.map(t => slotBtn(s.date, t)).join('')).join('')}
                </div>
              </div>
            </div>
            <div class="step3-item">
              <div class="step3-num">3</div>
              <div style="flex:1;">
                <h4>发送面试邀约</h4>
                <p class="muted small">选择邀约方式（可多选），系统将自动发送给候选人</p>
                <div class="contact-options" style="margin-top:10px;">
                  <div class="contact-opt ${P.contactMethods.includes('email') ? 'active' : ''}" data-contact="email">
                    <span class="cb">${P.contactMethods.includes('email') ? '✓' : ''}</span>📧 邮件邀请
                  </div>
                  <div class="contact-opt ${P.contactMethods.includes('sms') ? 'active' : ''}" data-contact="sms">
                    <span class="cb">${P.contactMethods.includes('sms') ? '✓' : ''}</span>📱 短信邀请
                  </div>
                  <div class="contact-opt ${P.contactMethods.includes('feishu') ? 'active' : ''}" data-contact="feishu">
                    <span class="cb">${P.contactMethods.includes('feishu') ? '✓' : ''}</span>💬 飞书消息
                  </div>
                </div>
                <button class="btn-primary" data-next="sync" style="margin-top:14px;">确认并发送邀约</button>
              </div>
            </div>
          </section>
        </div>`
    },

    /* ---------- 视图C：日历同步 ---------- */
    sync() {
      return `
        <div class="page-wrap">
          <div class="sync-layout">
            <section class="sync-main card">
              <div class="sync-steps">
                ${['发送邀约','候选人确认','日历同步','面试提醒'].map((s, i) => `<div class="sync-step ${i < 2 ? 'done' : i === 2 ? 'active' : ''}"><i>${i < 2 ? '✓' : i + 1}</i><span>${s}</span></div>`).join('')}
              </div>
              <h2>日历同步与面试提醒</h2>
              <p class="muted">候选人已确认面试时间，系统将自动同步到您的日历并设置提醒</p>
              <div class="sync-confirm">
                <div class="sync-confirm-head"><span class="badge green">已确认</span><b>面试时间已确认</b></div>
                <div class="sync-time">${M.calendarSync.confirmedTime}</div>
                <p class="muted small">产品初试 · 30分钟 · 面试官：林澈</p>
              </div>
              <div class="sync-block">
                <h4>同步到日历</h4>
                <p class="muted small">选择需要同步的日历应用，系统将自动创建面试日程</p>
                <div class="cal-rows" style="margin-top:10px;">
                  <div class="cal-row"><div><b>Google 日历</b><span class="muted">已连接 · 自动同步面试日程</span></div><span class="toggle">已开启</span></div>
                  <div class="cal-row"><div><b>飞书日历</b><span class="muted">已连接 · 自动同步面试日程</span></div><span class="toggle">已开启</span></div>
                  <div class="cal-row"><div><b>Outlook 日历</b><span class="muted">未连接 · 点击连接后自动同步</span></div><button class="btn-ghost tiny">连接</button></div>
                </div>
              </div>
              <div class="sync-block">
                <h4>面试提醒设置</h4>
                <p class="muted small">设置面试提醒，确保面试官和候选人都不会错过面试</p>
                <div class="reminder-rows" style="margin-top:10px;">
                  ${M.calendarSync.reminders.map(r => `<div class="reminder-row"><div><b>${r.label}</b><span class="muted">${r.via}</span></div><span class="toggle">已开启</span></div>`).join('')}
                </div>
              </div>
              <div class="sync-next">
                <button class="btn-primary" data-next="meeting">进入飞书会议</button>
              </div>
            </section>
            <aside class="card" style="width:280px;flex-shrink:0;">
              <h3>面试信息</h3>
              <div style="margin:12px 0;">
                <p><b>候选人：</b>${M.getCandidate(P.activeCand)?.name || '林澈'}</p>
                <p><b>岗位：</b>${S.activeJob.title}</p>
                <p><b>轮次：</b>产品初试</p>
                <p><b>时长：</b>30分钟</p>
                <p><b>面试官：</b>林澈</p>
              </div>
              <div class="tag-row">
                <span class="tag">已同步 Google 日历</span>
                <span class="tag">已同步飞书日历</span>
                <span class="tag">已设置提醒</span>
              </div>
            </aside>
          </div>
        </div>`
    },

    /* ---------- 视图D：飞书会议 ---------- */
    meeting() {
      const cand = M.getCandidate(P.activeCand) || { name: '林澈', title: 'AI产品经理' }
      return `
        <div class="page-wrap">
          <div class="meet-layout">
            <aside class="meet-side card">
              <h3>面试信息</h3>
              <div class="meet-cand">
                <p><b>候选人：</b>${cand.name}</p>
                <p><b>岗位：</b>${S.activeJob.title}</p>
                <p><b>轮次：</b>产品初试</p>
                <p><b>时长：</b>30分钟</p>
              </div>
              <h4>面试流程</h4>
              <div class="meet-flow">
                <div class="meet-node done"><i>✓</i><div><b>AI 面试</b><span class="muted">已完成 · 生成评估报告</span></div></div>
                <div class="meet-node active"><i>2</i><div><b>真人面试</b><span class="muted">进行中 · 飞书会议</span></div></div>
                <div class="meet-node"><i>3</i><div><b>综合评估</b><span class="muted">待完成 · 录用决策</span></div></div>
              </div>
            </aside>
            <section class="meet-main card">
              <div class="meet-head">
                <h2>飞书会议 · 产品初试</h2>
                <div class="meet-meta">
                  <span class="meet-time">${M.feishuMeeting.elapsed}</span>
                  <span class="rec-badge">● 录制中</span>
                  <span class="muted small">会议号：${M.feishuMeeting.meetingId}</span>
                </div>
              </div>
              <p class="muted small">面试官：${M.feishuMeeting.interviewers}</p>
              <div class="meet-video">
                <div class="video-grid">
                  <div class="video-tile"><div class="video-ava">林</div><span>林澈（主面试官）</span></div>
                  <div class="video-tile"><div class="video-ava">陈</div><span>陈星（面试官）</span></div>
                  <div class="video-tile"><div class="video-ava">${cand.name[0]}</div><span>${cand.name}（候选人）</span></div>
                </div>
                <div class="video-controls">
                  <button class="vc">麦克风</button>
                  <button class="vc">摄像头</button>
                  <button class="vc">共享屏幕</button>
                  <button class="vc">聊天</button>
                  <button class="vc">参会人</button>
                  <button class="vc danger" style="margin-left:auto;">结束会议</button>
                </div>
              </div>
              <div class="meet-record">
                <span class="rec-badge">● 会议录制中</span>
                <span class="muted small">AI 正在实时记录面试内容，面试结束后将自动生成面试报告</span>
                <button class="btn-ghost tiny" style="margin-left:auto;">查看 AI 实时记录</button>
              </div>
            </section>
            <aside class="meet-ai card">
              <div class="meet-ai-head"><h3>AI 面试助手</h3><span class="badge green">在线</span></div>
              <p class="muted small">${M.feishuMeeting.aiNote}</p>
              <h4 style="margin-top:12px;">AI 实时捕捉</h4>
              <div class="ai-captures">
                ${M.feishuMeeting.aiCaptures.map(c => `<div class="ai-capture"><i>✓</i><span>${c}</span></div>`).join('')}
              </div>
              <h4 style="margin-top:12px;">AI 任务建议</h4>
              <div class="meet-task">
                <div class="task-item"><span>生成面试报告</span><button class="btn-ghost tiny">待生成</button></div>
                <div class="task-item"><span>下一轮面试官指引</span><button class="btn-ghost tiny">待生成</button></div>
              </div>
              <button class="btn-primary btn-block" data-next="report" style="margin-top:14px;">结束会议，生成面试报告</button>
            </aside>
          </div>
        </div>`
    }
  }

  function bind(root) {
    /* 岗位切换 */
    root.querySelectorAll('[data-job]').forEach(el => el.addEventListener('click', () => {
      const job = M.jobs.find(j => j.id === el.dataset.job)
      if (job) { S.activeJob = job; P.render() }
    }))
    /* 候选人点击 → 邀约 */
    root.querySelectorAll('.sched-row').forEach(el => el.addEventListener('click', () => {
      P.activeCand = el.dataset.cand
      P.view = 'invite'
      P.render()
    }))
    /* 邀约页候选人切换 */
    root.querySelectorAll('.invite3-row').forEach(el => el.addEventListener('click', () => {
      P.activeCand = el.dataset.cand
      P.render()
    }))
    /* 轮次选择 */
    root.querySelectorAll('[data-round]').forEach(el => el.addEventListener('click', () => {
      P.selectedRound = el.dataset.round
      root.querySelectorAll('.round-card').forEach(c => c.classList.toggle('active', c === el))
    }))
    /* 时段选择 */
    root.querySelectorAll('[data-slot]').forEach(el => el.addEventListener('click', () => {
      P.selectedSlot = el.dataset.slot
      root.querySelectorAll('[data-slot]').forEach(c => c.classList.toggle('on', c === el))
    }))
    /* 联系方式多选 */
    root.querySelectorAll('[data-contact]').forEach(el => el.addEventListener('click', () => {
      const m = el.dataset.contact
      const i = P.contactMethods.indexOf(m)
      if (i >= 0) P.contactMethods.splice(i, 1)
      else P.contactMethods.push(m)
      P.render()
    }))
    /* 页面跳转 */
    root.querySelectorAll('[data-next]').forEach(el => el.addEventListener('click', () => {
      const n = el.dataset.next
      if (n === 'sync') { P.view = 'sync' }
      if (n === 'meeting') { P.view = 'meeting' }
      if (n === 'report') { location.hash = 'recruiter/report'; return }
      P.render()
    }))
  }

  P.render = function () {
    if (!P.root) return
    P.root.innerHTML = els[P.view] ? els[P.view]() : els.list()
    bind(P.root)
  }

  /* 确保 pendingCandidates 只被处理一次（防止 mount 被多次调用） */
  let pendingHandled = false
  P.mount = function (root) {
    P.root = root
    if (!pendingHandled) {
      /* 从 localStorage 读取（带时间戳，只认 10 秒内的） */
      var pending = null
      try {
        var v = localStorage.getItem('comate_pending_candidates')
        if (v) {
          var data = JSON.parse(v)
          if (data && data.candidates && data.ts && (Date.now() - data.ts < 10000)) {
            pending = data.candidates
          }
        }
      } catch (e) {}
      if (pending && pending.length) {
        P.activeCand = pending[0]
        P.view = 'invite'
      } else {
        P.view = 'list'
      }
      pendingHandled = true
    }
    P.render()
  }

  window.ComatePages = window.ComatePages || {}
  window.ComatePages.interview = P
}())
