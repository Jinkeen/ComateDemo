/* ============================================================
 * Comate.AI 招聘方工作台 · 应用入口与路由
 * 导航（与林恩统一，5项）：
 *   岗位创建 / 简历筛选 / 候选人触达 / 面试日程 / 面试报告
 * 招聘方后半段（kiki）：
 *   候选人触达 recruiter/touch → 面试日程 recruiter/interview → 面试报告 recruiter/report
 * ============================================================ */
(function () {
  const app = document.querySelector('#app')
  const M = window.COMATE_MOCK

  const recruiterNav = [
    ['岗位创建', 'recruiter/job'],
    ['简历筛选', 'recruiter/screening'],
    ['候选人触达', 'recruiter/touch'],
    ['面试日程', 'recruiter/interview'],
    ['面试报告', 'recruiter/report']
  ]
  const candidateNav = [
    ['项目经历', 'candidate/projects'],
    ['电子名片', 'candidate/profile'],
    ['AI 语音测评', 'candidate/assessment'],
    ['测评结果', 'candidate/result']
  ]
  const titles = Object.fromEntries([...recruiterNav, ...candidateNav].map(([label, route]) => [route, label]))

  /* 全局演示状态（跨页面共享） */
  window.ComateState = {
    activeJob: M.job,
    selectedCandidates: [],          // 候选人触达：已勾选
    aiInterviewEnabled: true,        // 是否安排 AI 面试
    aiConfig: {
      direction: 'skill',
      dimensions: ['技术深度', '项目经验', '问题解决能力'],
      stacks: ['Java', 'Spring Boot', '微服务'],
      level: 'mid',
      count: 'c68',
      duration: 'd3040'
    },
    inviteMode: 'email',             // email / sms
    aiInvited: [],                   // 已发送 AI 面试邀约的候选人 id
    reportCandidate: 'zhouning'      // 面试报告当前查看的候选人
  }

  function go(route) { location.hash = route }

  /* ---------- 入口页 ---------- */
  function rolePortal() {
    app.innerHTML = `
      <main class="portal">
        <section class="portal-copy">
          <span class="eyebrow">AI HR 协作招聘平台</span>
          <h1>让招聘与求职，从理解开始</h1>
          <p>请选择体验身份，进入对应的演示流程。</p>
        </section>
        <section class="role-grid">
          <article class="card role-card">
            <span class="role-icon">企</span><h2>我是招聘方</h2>
            <p>创建岗位、筛选人才、组织面试并查看评估报告。</p>
            <button data-route="recruiter/touch">进入招聘工作台</button>
          </article>
          <article class="card role-card">
            <span class="role-icon cyan">人</span><h2>我是候选人</h2>
            <p>填写项目经历、生成电子名片并完成 AI 语音测评。</p>
            <button data-route="candidate/projects">进入候选人空间</button>
          </article>
        </section>
      </main>`
  }

  /* ---------- 工作台布局 ---------- */
  function workspace(route) {
    const role = route.startsWith('recruiter') ? 'recruiter' : 'candidate'
    const nav = role === 'recruiter' ? recruiterNav : candidateNav
    const title = titles[route] || nav[0][0]
    app.innerHTML = `
      <div class="shell">
        <aside class="sidebar">
          <div class="brand">Comate AI</div>
          <div class="role-label">${role === 'recruiter' ? '招聘工作台' : '候选人空间'}</div>
          <nav>${nav.map(([label, target]) => `<a href="#${target}" class="${target === route ? 'active' : ''}">${label}</a>`).join('')}</nav>
          <button class="secondary" data-route="">切换身份</button>
        </aside>
        <main class="content" id="page-root">
          <div id="page-body"></div>
        </main>
      </div>`
    pageContent(route, document.getElementById('page-body'))
  }

  /* ---------- 页面分发 ---------- */
  function pageContent(route, root) {
    const P = window.ComatePages || {}
    if (route === 'recruiter/touch') return P.touch && P.touch.mount(root)
    if (route === 'recruiter/interview') return P.interview && P.interview.mount(root)
    if (route === 'recruiter/report') return P.report && P.report.mount(root)
    if (route === 'recruiter/candidates' && P.candidates) return P.candidates.mount(root)
    if (route === 'recruiter/screening' && P.screening) return P.screening.mount(root)
    /* 林恩模块占位（待其分支合并） */
    if (route === 'recruiter/screening') {
      root.innerHTML = `<section class="card"><h2>Agent 协作进度</h2>${M.agentEvents.map(event => `<div class="event"><div><strong>${event.agent}</strong><p>${event.action}</p></div><span class="badge">${event.status}</span></div>`).join('')}</section>`
      return
    }
    if (route === 'recruiter/candidates') {
      root.innerHTML = `<section class="card"><h2>推荐候选人</h2><div class="candidate-list">${M.candidates.map(item => `<article class="candidate"><div><strong>${item.name}</strong><p>${item.title}</p><div>${item.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}</div></div><div class="score">${item.score}<small>匹配分</small></div></article>`).join('')}</div></section>`
      return
    }
    root.innerHTML = `<section class="card empty"><h2>模块开发入口</h2><p>公共页面、导航、样式与 Mock 数据已经接好，负责成员可在此继续补充演示内容。</p><button>开始体验</button></section>`
  }

  function render() {
    const route = location.hash.replace(/^#\/?/, '')
    if (!route) rolePortal()
    else workspace(route)
    document.querySelectorAll('[data-route]').forEach(el => el.addEventListener('click', () => go(el.dataset.route)))
  }

  window.addEventListener('hashchange', render)
  if (document.readyState === 'complete') render()
  else window.addEventListener('load', render)
}())
