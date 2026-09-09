/* ============================================================
 * Comate.AI 招聘方工作台 · 应用入口与路由
 * 顶部导航（与林恩一致，5项）：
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
  const titles = Object.fromEntries(recruiterNav.map(([label, route]) => [route, label]))

  /* 全局演示状态 */
  window.ComateState = {
    activeJob: M.job,
    selectedCandidates: [],
    aiInterviewEnabled: true,
    aiConfig: {
      direction: 'skill',
      dimensions: ['技术深度','项目经验','问题解决能力'],
      stacks: ['Java','Spring Boot','微服务'],
      level: 'mid',
      count: 'c68',
      duration: 'd3040'
    },
    inviteMode: 'email',
    aiInvited: [],
    reportCandidate: 'zhouning',
    /* 从 localStorage 恢复跨页面跳转的状态（hash跳转会导致页面重载） */
    pendingCandidates: (function () {
      try {
        var v = localStorage.getItem('comate_pending_candidates')
        return v ? JSON.parse(v) : null
      } catch (e) { return null }
    })()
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

  /* ---------- 顶部导航 + 内容区（与林恩一致） ---------- */
  function workspace(route) {
    const navHtml = recruiterNav.map(([label, target]) =>
      `<a href="#${target}" class="topnav-item ${target === route ? 'active' : ''}">${label}</a>`
    ).join('')
    app.innerHTML = `
      <div class="app-shell">
        <header class="topnav">
          <div class="topnav-left">
            <div class="logo-ca">CA</div>
            <span class="logo-text">Comate.AI</span>
          </div>
          <nav class="topnav-center">${navHtml}</nav>
          <div class="topnav-right">
            <a href="#" class="topnav-link" data-route="">返回 Demo 首页</a>
            <span class="topnav-icon" title="应用">▦</span>
            <span class="topnav-icon" title="服务">服务 ▾</span>
            <span class="topnav-icon" title="帮助">?</span>
            <span class="topnav-icon bell" title="通知">🔔<i class="dot"></i></span>
            <span class="topnav-avatar" title="我的">招</span>
          </div>
        </header>
        <main class="page-content" id="page-root"></main>
      </div>`
    pageContent(route, document.getElementById('page-root'))
  }

  /* ---------- 页面分发 ---------- */
  function pageContent(route, root) {
    const P = window.ComatePages || {}
    if (route === 'recruiter/touch') return P.touch && P.touch.mount(root)
    if (route === 'recruiter/interview') return P.interview && P.interview.mount(root)
    if (route === 'recruiter/report') return P.report && P.report.mount(root)
    /* 林恩模块占位 */
    if (route === 'recruiter/screening') {
      root.innerHTML = `<section class="card" style="max-width:800px;margin:40px auto;"><h2>Agent 协作进度</h2>${M.agentEvents.map(event => `<div class="event"><div><strong>${event.agent}</strong><p>${event.action}</p></div><span class="badge">${event.status}</span></div>`).join('')}</section>`
      return
    }
    root.innerHTML = `<section class="card empty" style="max-width:600px;margin:80px auto;"><h2>模块开发入口</h2><p>公共页面、导航、样式与 Mock 数据已经接好，负责成员可在此继续补充演示内容。</p><button class="btn-primary">开始体验</button></section>`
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
