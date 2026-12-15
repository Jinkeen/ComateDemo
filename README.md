# Comate.AI 招聘方工作台 Demo

> 纯前端演示项目（HTML / CSS / 原生 JavaScript），**无后端、无构建工具、无外部依赖**，所有数据均为本地 Mock。
> 本仓库对应「招聘方后半段」：候选人触达 → AI 面试 → 面试日程 → 面试报告。
> 模块负责人：Kiki　|　当前分支：`feature/kiki-recruiter-backend`

---

## 一、快速开始

### 运行方式（任选其一）

1. **本地静态服务（推荐）**

   ```bash
   # 在项目根目录执行
   python3 -m http.server 8765
   # 浏览器访问
   http://localhost:8765/index.html
   ```

2. **直接打开**：双击 `index.html` 用浏览器打开即可。
   > 注意：部分浏览器对 `file://` 协议下的本地资源加载有限制，若页面白屏请改用方式 1。

### 演示入口与路由

采用 **hash 路由**，地址栏 `#/recruiter/xxx` 决定当前页面：

| 路由 | 页面 | 状态 |
|---|---|---|
| `#/` | 角色选择入口页（招聘方 / 候选人） | 已完成 |
| `#/recruiter/touch` | 候选人触达 | 已完成（本分支） |
| `#/recruiter/interview` | 面试日程 | 已完成（本分支） |
| `#/recruiter/report` | 面试报告 | 已完成（本分支） |
| `#/recruiter/screening` | 简历筛选 | 林恩模块（占位） |
| `#/recruiter/job` | 岗位创建 | 林恩模块（占位） |

演示动线脚本见 [`演示动线-招聘方后半段.md`](演示动线-招聘方后半段.md)。

---

## 二、目录结构

```
ComateDemo/
├── index.html                  # 入口：按顺序加载 mock-data → app → 三个页面模块
├── README.md                   # 本文档
├── 演示动线-招聘方后半段.md     # 现场演示步骤与讲解要点
├── assets/
│   ├── css/
│   │   └── styles.css          # 全局样式（约 1000 行，主题色/布局/组件/响应式）
│   ├── js/
│   │   ├── app.js              # 应用入口、顶部导航、hash 路由、全局演示状态
│   │   ├── mock-data.js        # 全部 Mock 数据 + 数据访问工具函数
│   │   └── pages/
│   │       ├── touch.js         # 候选人触达 + AI 面试配置 + 邀约 + 电话面试
│   │       ├── interview.js     # 面试日程总览 + 邀约配置 + 日历同步 + 面试进行中
│   │       └── report.js        # 面试报告（三栏布局 + 放大/缩小 + 决策按钮）
│   └── avatars/                # 20 张本地候选人头像 cand-01.png ~ cand-20.png
├── .trellis/                   # Trellis 工作流规范（非本次开发重点，勿随意改）
└── .agents/ .codebuddy/ .codex/# Agent 工具配置
```

### 加载顺序（index.html）

```
mock-data.js  →  app.js  →  touch.js  →  interview.js  →  report.js
```

页面模块通过挂到全局 `window.ComatePages` 上注册自己，由 `app.js` 的路由分发调用。

---

## 三、架构与关键约定

### 3.1 全局状态

定义在 `app.js` 的 `window.ComateState`，跨页面共享：

| 字段 | 含义 |
|---|---|
| `activeJob` | 当前选中的岗位 |
| `selectedCandidates` | 触达页勾选的候选人 |
| `aiInterviewEnabled` | 流程选择：是否走 AI 面试 |
| `aiConfig` | AI 面试配置（方向/维度/技术栈/难度/题量/时长） |
| `inviteMode` | 邀约联系方式（邮件 / 飞书 / 短信） |
| `aiInvited` | 已发送 AI 邀约的候选人 |
| `reportCandidate` | 报告页默认展示的候选人 |
| `pendingCandidates` | 跨页面跳转时携带的候选人（从 localStorage 恢复） |

> **跨页面状态注意**：hash 切换会触发 `hashchange`，但不会重载页面；部分需要"跳转后携带人选"的场景（如触达页直接进真人面试），状态写入 `localStorage`（键 `comate_pending_candidates`，带时间戳，只认 10 秒内），目标页读取后即清空，避免重复消费。

### 3.2 页面模块注册方式

每个页面文件是一个立即执行函数（IIFE），内部维护局部状态对象 `P`，最后：

```js
window.ComatePages = window.ComatePages || {}
window.ComatePages.touch = P        // interview / report 同理
```

`app.js` 的 `pageContent(route, root)` 根据路由调用：

```js
P.touch.mount(root)
P.interview.mount(root)
P.report.mount(root)
```

`mount(root)` 负责把视图渲染进 `root` 容器，并绑定事件。

### 3.3 视图（子页面）切换

每个模块内部用 `P.view` 字符串标识当前子视图，模板函数挂在 `els` 对象上，`render()` 按 `P.view` 选择渲染：

**touch.js（候选人触达）**

| `P.view` | 子页面 |
|---|---|
| `select` | 岗位 + 候选人列表，勾选候选人 |
| `flow` | 流程确认：安排 AI 面试 / 直接进入真人面试 |
| `config` | AI 面试设置（胜任力卡片 + 分工标签 + 面试深度折叠） |
| `invite` | AI 面试邀约话术（候选人只读展示） |
| `sent` | 发送成功页 |
| `phone` | 候选人端 AI 电话面试（模拟通话） |

**interview.js（面试日程）**

| `P.view` | 子页面 |
|---|---|
| `list` | 双栏总览：左待邀约（按岗位分组）+ 右近期面试（真人/AI tab） |
| `invite` | 真人面试邀约配置（抽屉式：左侧列表保留，右侧展开配置） |
| `sync` | 邀约确认与日历同步 |
| `meeting` | 面试进行中（飞书会议 + AI 实时记录） |

**report.js（面试报告）**

- 三栏布局：岗位列表 / 候选人列表 / 报告内容
- `P.fullscreen` 控制报告放大（全屏）/ 缩小（回到三栏）
- `P.activeTab`：报告详情 / 下一轮面试官指引
- `P.candidateStatus`：候选人决策状态，`pass`=AI面试通过、`pending`=待真人面试、`hold`=暂不考虑

---

## 四、Mock 数据结构（`mock-data.js`）

全局对象 `window.COMATE_MOCK`，所有页面都从这里取数。**接后端时，把这层替换成 API 返回即可，页面渲染逻辑不用动。**

| 顶层字段 | 说明 |
|---|---|
| `jobs[]` | 岗位列表，含 `candidateIds`（岗位 ↔ 候选人关联） |
| `job` | 演示主链路默认岗位 |
| `candidates[]` | 候选人池（20 人），含评分、标签、技术栈、AI 面试状态、头像 |
| `getCandidatesByJob(jobId)` | 工具：取某岗位候选人 |
| `getCandidate(id)` | 工具：按 id 取单个候选人 |
| `scheduledInterviews[]` | 已安排的面试日程 |
| `touchFlow[]` | 触达流程节点 |
| `aiInterviewConfig` | AI 面试方向、维度、技术栈、难度/题量/时长选项、考察要点 |
| `aiInvite` | 邀约话术模板与变量 |
| `interviewMeta` | 面试轮次、面试官、可选时间槽 |
| `calendarSync` | 日历同步步骤、提醒设置 |
| `feishuMeeting` | 飞书会议进行中的模拟信息 |
| `report` | 面试报告：总分、分项评分、硬技能/素养维度、匹配分析、风险项、下一轮指引 |
| `candidateDetails` | 候选人详情弹窗的工作经历/项目/教育/技能（按候选人 id 索引） |
| `agentEvents` | Agent 协作事件（占位） |

### 候选人关键字段

```js
{
  id, name, priority, score, title, company, location, exp, edu, age, salary,
  summary, tags[], stack[],
  avatar,                                  // 由文件末尾批量赋值，指向 assets/avatars/
  aiInterview: { status, type, at }        // completed / invited / none
}
```

### 头像约定

`assets/avatars/cand-01.png ~ cand-20.png`，文件末尾循环赋值：

```js
COMATE_MOCK.candidates.forEach((c, i) => {
  c.avatar = 'assets/avatars/cand-' + String((i % 20) + 1).padStart(2, '0') + '.png'
})
```

---

## 五、视觉与交互约定（与林恩模块保持一致）

- **顶部导航**：白色顶栏，左 `CA` Logo + Comate.AI，中间 5 项导航（岗位创建 / 简历筛选 / 候选人触达 / 面试日程 / 面试报告），当前项紫色下划线。
- **左侧列表选中态**：深色底 + 白色字 + 轻微投影阴影（`box-shadow`），三个模块统一。
- **主题色**：紫色系为主；AI 面试流程选中态使用深蓝色底白字。
- **头像**：所有候选人列表统一圆形头像，见 4. 头像约定。
- **响应式**：页面按电脑屏幕尺寸自适应；候选人触达页底部操作栏固定，滚动时不被顶走。

> 如需核对设计规范，见 `.trellis/spec/ui-guidelines.md` 与 `.trellis/spec/frontend/`。

---

## 六、目前是纯 Demo，以下能力均为前端模拟

接真实后端 / AI 前，需要知道这些地方是"演出来"的：

1. **无后端服务**：岗位、候选人、面试日程、报告全部来自 `mock-data.js`，刷新后状态回到初始（除显式写入 localStorage 的跳转携带项）。
2. **AI 对话无真实 Agent**：邀约确认、AI 面试报告、面试官指引等文案都是预设数据；输入框不会把消息发给大模型。
3. **电话面试为动画模拟**：计时器、声音波形是前端效果，没有真实语音通话。
4. **报告决策状态只存内存**：`candidateStatus` 刷新即重置，不落库。
5. **邀约/日历同步**：不真实发送邮件、短信、飞书消息，也不写日历。

---

## 七、后续接入后端 / 真实 AI 的建议要点

- **数据层解耦**：优先把 `mock-data.js` 的取值替换为接口请求；页面组件已按"读 `COMATE_MOCK`"设计，建议保留一层 service 封装（如 `api/jobs.js`），再由页面调用，避免组件里直接写接口。
- **真实 AI 面试**：AI 配置（`aiConfig`）、考察要点（`focuses`）对接大模型生成；报告维度（`report.dimensions`）由面试记录回填。
- **状态持久化**：`ComateState` 与报告决策状态需要落到数据库；跨页面跳转不要再依赖 localStorage 时间戳方案。
- **身份与权限**：入口目前是演示选择身份，接后端后需替换为真实登录态。
- **联系其他模块**：与林恩的"岗位创建 / 简历筛选"通过导航路由衔接；候选人 id、岗位 id 需在前后端保持统一。

---

## 八、分支与提交

- 开发分支：`feature/kiki-recruiter-backend`
- 远程仓库：`https://github.com/Jinkeen/ComateDemo.git`
- 提交信息建议沿用现有风格：`模块：改动概述`（如"面试日程优化：岗位层级 + 面试卡片信息 + 抽屉式邀约"）。
