/* ============================================================
 * 面试日程模块（kiki）
 * 视图流：list（候选人列表）→ invite（邀约交互三步）→ sync（确认与日历同步）→ meeting（飞书会议进行中）
 * ============================================================ */
(function () {
  const M = window.COMATE_MOCK
  const S = window.ComateState

  const P = {
    view: 'list',
    current: 'zhouning',       // 当前操作候选人
    round: 'r1',
    slot: '2026-09-08 10:30 - 11:00',
    sendMode: 'email',
    synced: { google: true, feishu: true },
    root: null
  }

  const aiTag = c => {
    if (c.aiInterview.status === 'completed') {
      return `<span class="ai-tag ${c.aiInterview.type === '技能类' ? 'skill' : 'soft'}">${c.aiInterview.type}</span><span class="muted tiny">已完成 ${c.aiInterview.at}</span>`
    }
    if (c.aiInterview.status === 'invited') return `<span class="ai-tag pending">待完成</span><span class="muted tiny">已发送邀请</span>`
    return `<span class="ai-tag none">-</span><span class="muted tiny">未进行AI面试</span>`
  }

  const els = {
    /* ---------- 视图A：候选人列表 ---------- */
    list() {
      const jobCard = j => `
        <div class="job-item ${j.id === S.activeJob.id ? 'active' : ''}" data-job="${j.id}">
          <div class="job-item-main"><strong>${j.title}</strong><span class="muted">${j.dept}·${j.city}</span></div>
          <div class="job-item-num">${j.candidateCount}<small>待排期</small></div>
        </div>`
      const row = c => `
        <article class="sched-row" data-sched="${c.id}">
          <div class="sched-name"><b>${c.name}</b><span class="prio prio-${c.priority === '强匹配' ? 'high' : c.priority === '较匹配' ? 'mid' : 'low'}">${c.priority}</span></div>
          <div class="sched-info"><p>${c.title} @ ${c.company}</p><span class="muted small">${c.exp} · ${c.edu} · ${c.age}</span><span class="muted small">${c.location} · ${c.salary}</span></div>
          <div class="sched-ai">${aiTag(c)}</div>
          <div class="sched-score"><b>${c.score}</b><small>匹配分</small></div>
        </article>`
      return `
        <div class="page-wrap sched-page">
          <div class="sched-head">
            <div><h2>${S.activeJob.title}</h2><span class="prio prio-mid">进行中</span></div>
            <div class="muted small">${S.activeJob.dept} · ${M.candidates.length} 位候选人待排期 · ${M.candidates.filter(c => c.aiInterview.status === 'completed').length} 已完成 AI 面试</div>
            <div class="sched-head-actions"><input class="input search" placeholder="搜索候选人姓名或关键词"><button class="btn-ghost">筛选</button><button class="btn-ghost">批量排班</button><button class="btn-ghost">导出</button></div>
          </div>
          <div class="sched-layout">
            <aside class="job-panel card">
              <div class="panel-head"><h3>岗位列表</h3><span class="muted small">共${M.jobs.length}个岗位</span></div>
              <input class="input search" placeholder="搜索岗位名称或关键词">
              <div class="job-list">${M.jobs.map(jobCard).join('')}</div>
            </aside>
            <section class="sched-main card">
              <div class="sched-table">
                <div class="sched-thead"><span>候选人</span><span>基本信息</span><span>AI 面试</span><span>匹配分</span></div>
                <div class="sched-tbody">${M.candidates.map(row).join('')}</div>
              </div>
              <div class="pager"><span class="muted small">共 ${M.candidates.length} 条</span></div>
            </section>
          </div>
        </div>`
    },

    /* ---------- 视图B：邀约交互（三步） ---------- */
    invite() {
      const c = M.candidates.find(x => x.id === P.current)
      const meta = M.interviewMeta
      const roundBtn = r => `
        <div class="round-card ${P.round === r.id ? 'active' : ''}" data-round="${r.id}">
          <b>${r.name}</b><span class="muted small">${r.dur}</span><em class="muted tiny">${r.desc}</em>
        </div>`
      const slotBtn = s => `<button class="chip ${P.slot === s.date + ' ' + s.times[0] ? 'on' : ''}" data-slot="${s.date} ${s.times[0]}">${s.weekday} ${s.date} ${s.times[0]}</button><button class="chip ${P.slot === s.date + ' ' + s.times[1] ? 'on' : ''}" data-slot="${s.date} ${s.times[1]}">${s.weekday} ${s.date} ${s.times[1]}</button>`
      return `
        <div class="page-wrap">
          <div class="invite3-layout">
            <aside class="job-panel card">
              <div class="panel-head"><h3>岗位列表</h3></div>
              <input class="input search" placeholder="搜索岗位名称">
              <div class="job-list">${M.jobs.slice(0, 6).map(j => `
                <div class="job-item ${j.id === S.activeJob.id ? 'active' : ''}" data-job="${j.id}">
                  <div class="job-item-main"><strong>${j.title}</strong><span class="muted">${j.dept}·${j.city}</span></div>
                  <div class="job-item-num">12<small>面试中</small></div>
                </div>`).join('')}</div>
            </aside>
            <section class="invite3-mid card">
              <div class="invite3-mid-head">
                <span class="chip on">全部 ${M.candidates.length}</span>
                <span class="chip">待安排 3</span>
                <span class="chip">已邀约 5</span>
                <span class="chip">已安排 4</span>
              </div>
              ${M.candidates.slice(0, 5).map(x => `
                <div class="invite3-row ${x.id === P.current ? 'active' : ''}" data-sched="${x.id}">
                  <div><b>${x.name}</b><span class="prio prio-${x.priority === '强匹配' ? 'high' : 'mid'}">${x.priority}</span></div>
                  <p class="muted small">${x.title}·${x.exp.replace('工作经验', '经验')}</p>
                  <span class="muted tiny">${x.aiInterview.status === 'completed' ? '已完成AI面试' : x.aiInterview.status === 'invited' ? '已发送邀请' : '待安排'}</span>
                </div>`).join('')}
            </section>
            <section class="invite3-main card">
              <div class="invite3-head">
                <h2>面试排期 · 邀约交互</h2>
                <span class="muted">为候选人安排合适的面试时间并发送邀约</span>
                <button class="btn-ghost">操作记录</button>
              </div>
              <div class="cand-summary">
                <div><b>${c.name}</b><span class="prio prio-${c.priority === '强匹配' ? 'high' : 'mid'}">${c.priority}</span><p class="muted small">${c.title} @ ${c.company} · ${c.location} · ${c.exp} · ${c.edu} · ${c.age}</p></div>
                <div class="match-ring"><b>${c.score}%</b><small>匹配度</small><span class="muted tiny">与岗位要求高度匹配</span></div>
              </div>
              <div class="step3">
                <div class="step3-item ${P.round ? 'done' : 'active'}">
                  <div class="step3-num">1</div>
                  <div><h4>选择面试轮次</h4>
                    <div class="round-grid">${meta.rounds.map(roundBtn).join('')}</div>
                  </div>
                </div>
                <div class="step3-item ${P.round ? 'active' : ''}">
                  <div class="step3-num">2</div>
                  <div><h4>选择面试官有空时间 <span class="muted normal">时区: Asia/Shanghai (GMT+8)</span></h4>
                    <p class="muted small">可多选日期，候选人将从你选择的时间段中选择一个进行确认</p>
                    <div class="slot-list">${meta.slots.map(s => slotBtn(s)).join('')}</div>
                  </div>
                </div>
                <div class="step3-item ${P.round ? 'done' : ''}">
                  <div class="step3-num">3</div>
                  <div><h4>发送邀约</h4>
                    <div class="send-options">
                      <div class="send-opt ${P.sendMode === 'email' ? 'active' : ''}" data-send-mode="email"><b>发送邮件邀约</b><span class="muted small">将面试邀请发送到候选人邮箱</span></div>
                      <div class="send-opt ${P.sendMode === 'sms' ? 'active' : ''}" data-send-mode="sms"><b>发送短信邀约</b><span class="muted small">将面试邀请发送至候选人手机</span></div>
                    </div>
                    <div class="touch-footer">
                      <button class="btn-primary" data-invite-send>发送面试邀约</button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>`
    },

    /* ---------- 视图C：确认与日历同步 ---------- */
    sync() {
      const c = M.candidates.find(x => x.id === P.current)
      const cs = M.calendarSync
      const steps = ['发送邀约', '候选人确认', '日历同步', '面试提醒']
      return `
        <div class="page-wrap">
          <div class="sync-layout">
            <aside class="job-panel card">
              <div class="panel-head"><h3>岗位列表</h3></div>
              ${M.jobs.slice(0, 4).map(j => `
                <div class="job-item ${j.id === S.activeJob.id ? 'active' : ''}" data-job="${j.id}">
                  <div class="job-item-main"><strong>${j.title}</strong><span class="muted">${j.dept}·${j.city}</span></div>
                  <div class="job-item-num">${j.candidateCount}<small>待排期</small></div>
                </div>`).join('')}
            </aside>
            <section class="sync-main card">
              <div class="sync-steps">
                ${steps.map((s, i) => `<div class="sync-step ${i <= 2 ? 'done' : ''}"><i>${i < 2 ? '✓' : i + 1}</i><span>${s}</span></div>`).join('')}
              </div>
              <h2>面试排期 · 确认与日历同步</h2>
              <div class="sync-confirm">
                <div class="sync-confirm-head"><span class="badge green">已确认</span><h3>已确认的面试时间</h3></div>
                <div class="sync-time">${cs.confirmedTime}</div>
                <p class="muted">${c.name} · ${c.title} @ ${c.company}</p>
              </div>
              <div class="sync-block">
                <h4>同步到日历 <span class="muted normal">将面试安排同步到日历，方便查看与提醒</span></h4>
                <div class="cal-rows">
                  <div class="cal-row"><div><b>同步到 Google 日历</b><span class="muted small">创建 Google Calendar 事件</span></div><span class="badge green">已同步</span></div>
                  <div class="cal-row"><div><b>同步到飞书日历</b><span class="muted small">创建飞书日历事件</span></div><span class="badge green">已同步</span></div>
                </div>
              </div>
              <div class="sync-block">
                <h4>自动提醒设置 <span class="muted normal">开启后，系统将在面试前自动发送提醒，避免错过面试</span></h4>
                <div class="reminder-rows">
                  ${cs.reminders.map(r => `
                    <div class="reminder-row">
                      <div><b>${r.label}</b><span class="muted small">${r.via}</span></div>
                      <span class="toggle on">已开启</span>
                    </div>`).join('')}
                </div>
              </div>
              <div class="sync-next">
                <h4>下一步建议</h4>
                <p class="muted">面试后可提前查看候选人简历与面试指南，做好面试准备。</p>
                <button class="btn-primary" data-next="meeting">查看面试指南 →</button>
              </div>
            </section>
          </div>
        </div>`
    },

    /* ---------- 视图D：面试进行中（飞书会议） ---------- */
    meeting() {
      const c = M.candidates.find(x => x.id === P.current)
      const fm = M.feishuMeeting
      const flow = [
        { t: '2025-07-28 10:30', label: '简历筛选', done: true },
        { t: '2025-07-28 14:30', label: '初步沟通', done: true },
        { t: '2025-08-02 10:00', label: 'AI 面试', done: true },
        { t: '面试进行中', label: '飞书会议与录制', active: true },
        { t: '待开始', label: 'AI 面试评估', todo: true },
        { t: '待开始', label: '生成面试报告', todo: true }
      ]
      return `
        <div class="page-wrap">
          <div class="meet-layout">
            <aside class="meet-side card">
              <p class="muted small"><a href="#" data-back="list">← 返回面试排期列表</a></p>
              <div class="meet-cand">
                <h3>${c.name} <span class="prio prio-${c.priority === '强匹配' ? 'high' : 'mid'}">${c.priority}</span></h3>
                <p class="muted">${c.title} @ ${c.company}</p>
                <div class="tag-row">${c.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
              </div>
              <div class="meet-flow">
                ${flow.map(f => `
                  <div class="meet-node ${f.active ? 'active' : f.done ? 'done' : ''}">
                    <i>${f.done ? '✓' : f.active ? '●' : '○'}</i>
                    <div><b>${f.label}</b><span class="muted tiny">${f.t}</span></div>
                  </div>`).join('')}
              </div>
              <button class="btn-ghost btn-block">查看候选人详情</button>
            </aside>
            <section class="meet-main card">
              <div class="meet-head">
                <h3>面试进行中 · 飞书会议与录制</h3>
                <span class="muted">面试已开始，AI 正在实时记录与分析</span>
                <div class="meet-meta"><span class="chip">飞书会议</span><span class="muted small">会议ID：${fm.meetingId}</span><b class="meet-time">${fm.elapsed}</b><span class="rec-badge">● 录制中</span></div>
              </div>
              <div class="meet-video">
                <div class="video-grid">
                  <div class="video-tile"><div class="video-ava">林</div><span>林澈（主面试官）</span></div>
                  <div class="video-tile"><div class="video-ava">周</div><span>${c.name}（候选人）</span></div>
                </div>
                <div class="video-controls">
                  <button class="vc">静音</button><button class="vc">停止视频</button><button class="vc">共享屏幕</button><button class="vc">聊天</button><button class="vc">参会人</button><button class="vc">更多</button><button class="vc danger">结束会议</button>
                </div>
              </div>
              <div class="meet-record">
                <div><b>会议录制</b><span class="rec-badge">录制中 ${fm.elapsed}</span></div>
                <div><b>自动录制</b><span class="muted small">面试全程将自动录制并加密存储，面试结束后可生成面试报告。</span></div>
                <button class="btn-ghost">查看录制文件</button>
              </div>
            </section>
            <aside class="meet-ai card">
              <div class="meet-ai-head"><h3>AI 实时记录与分析</h3><span class="rec-badge">进行中</span></div>
              <p class="muted small">AI 正在实时获取面试信息，生成结构化记录</p>
              <h4 class="muted">实时获取的信息</h4>
              <div class="ai-captures">${fm.aiCaptures.map(x => `<div class="ai-capture"><i>✓</i><span>${x}</span></div>`).join('')}</div>
              <p class="muted tiny">${fm.aiNote}</p>
              <h4>面试任务</h4>
              <div class="meet-task">
                <p class="muted small">完成面试后，AI 将基于面试内容生成评估报告</p>
                <div class="task-item"><div><b>面试提纲（已完成）</b><span class="muted small">${c.title} · 技术面</span></div><button class="btn-ghost">查看面试提纲</button></div>
              </div>
              <h4>生成面试报告</h4>
              <p class="muted small">面试结束后可生成完整的 AI 面试评估报告</p>
              <button class="btn-primary btn-block" data-next="report">生成面试报告</button>
            </aside>
          </div>
        </div>`
    }
  }

  function bind(root) {
    root.querySelectorAll('[data-job]').forEach(el => el.addEventListener('click', () => {
      S.activeJob = M.jobs.find(j => j.id === el.dataset.job)
      P.render()
    }))
    root.querySelectorAll('[data-sched]').forEach(el => el.addEventListener('click', () => {
      P.current = el.dataset.sched
      if (P.view === 'list') { P.view = 'invite' } else if (P.view === 'invite') { P.view = 'invite' }
      P.render()
    }))
    root.querySelectorAll('[data-round]').forEach(el => el.addEventListener('click', () => {
      P.round = el.dataset.round
      P.render()
    }))
    root.querySelectorAll('[data-slot]').forEach(el => el.addEventListener('click', () => {
      P.slot = el.dataset.slot
      P.render()
    }))
    root.querySelectorAll('[data-send-mode]').forEach(el => el.addEventListener('click', () => {
      P.sendMode = el.dataset.sendMode
      P.render()
    }))
    root.querySelector('[data-invite-send]')?.addEventListener('click', () => {
      P.view = 'sync'
      P.render()
    })
    root.querySelectorAll('[data-back]').forEach(el => el.addEventListener('click', e => {
      e.preventDefault()
      if (el.dataset.back === 'list') { P.view = 'list'; P.render() }
    }))
    root.querySelectorAll('[data-next]').forEach(el => el.addEventListener('click', () => {
      const n = el.dataset.next
      if (n === 'meeting') { P.view = 'meeting'; P.render() }
      if (n === 'report') { location.hash = 'recruiter/report'; return }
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
    P.render()
  }

  window.ComatePages = window.ComatePages || {}
  window.ComatePages.interview = P
}())
