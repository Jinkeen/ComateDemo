/* ============================================================
 * Comate.AI Mock 数据（招聘方后半段 · kiki）
 * 数据结构遵循 .trellis/spec/data-contracts.md 约定
 * ============================================================ */
window.COMATE_MOCK = {
  /* ---------- 岗位列表（每个岗位有自己的候选人） ---------- */
  jobs: [
    { id: 'job-ai-pm', title: 'AI产品经理', dept: '产品部', city: '杭州', company: '星河科技有限公司', salary: '10-20K', opening: 8, status: '进行中',
      candidateIds: ['linche','zhouning','chenxing','xuyan','shenyue','chenchen'] },
    { id: 'job-algo', title: '高级算法工程师', dept: '算法部', city: '杭州', company: '云智科技有限公司', salary: '25-40K', opening: 5, status: '进行中',
      candidateIds: ['lixiang','zhaoyang','zhengkai','wanglei','huanglei','yangfan','zhouting'] },
    { id: 'job-backend', title: '后端工程师', dept: '研发部', city: '杭州', company: '星河科技有限公司', salary: '20-35K', opening: 10, status: '进行中',
      candidateIds: ['linche','wanglei','zhaoyang','yangfan','zhengkai','zhanghao','huanglei','lixiang'] },
    { id: 'job-ops', title: '商业化运营负责人', dept: '运营部', city: '上海', company: '星河科技有限公司', salary: '30-50K', opening: 3, status: '已暂停',
      candidateIds: ['zhangxiaoyu','zhangmingyu','sunyue','wufang','zhouting','huanglei'] },
    { id: 'job-sde', title: '高级软件工程师', dept: '研发部', city: '杭州', company: '云智科技有限公司', salary: '25-40K', opening: 6, status: '进行中',
      candidateIds: ['wanglei','lixiang','zhaoyang','yangfan','zhengkai','zhanghao','linche','chenchen'] },
    { id: 'job-sales', title: '海外销售经理', dept: '销售部', city: '深圳', company: '星河科技有限公司', salary: '20-35K', opening: 4, status: '已完成',
      candidateIds: ['zhoujie','sunyue','wufang','zhangmingyu','zhangxiaoyu','liuchang'] },
    { id: 'job-tpm', title: '技术产品经理', dept: '产品部', city: '北京', company: '星河科技有限公司', salary: '25-40K', opening: 5, status: '进行中',
      candidateIds: ['xuyan','shenyue','zhangxiaoyu','liuchang','chenchen','wufang'] },
    { id: 'job-aires', title: 'AI研究员', dept: '算法部', city: '杭州', company: '星河科技有限公司', salary: '30-50K', opening: 3, status: '进行中',
      candidateIds: ['lixiang','zhengkai','zhaoyang','huanglei','yangfan','wanglei'] }
  ],

  /* ---------- 当前岗位（演示主链路） ---------- */
  job: {
    id: 'job-ai-pm',
    title: 'AI产品经理',
    summary: '0-1产品落地 · 大模型应用',
    company: '星河科技有限公司',
    dept: '产品部 · 杭州',
    salary: '10-20K',
    opening: 8,
    mustHave: ['AI 产品经验', '工程协作能力', '复杂项目经历']
  },

  /* ---------- 候选人池（20人，各岗位引用） ----------
   * aiInterview.status: completed=已完成 / invited=已发送邀请 / none=未安排
   */
  candidates: [
    { id: 'linche', name: '林澈', priority: '强匹配', score: 92, title: 'AI产品经理', company: '星河科技有限公司', location: '远程优先', exp: '6年工作经验', edu: '本科', age: '28岁', salary: '期望薪资 30-40K',
      summary: '负责过大模型产品从需求探索到上线迭代，擅长跨团队协作。熟悉微服务架构、AI相关项目与分布式系统。',
      tags: ['AI产品设计','0-1产品落地','大模型应用','跨团队协作'], stack: ['Java','Kotlin','微服务','AI应用','Spring Boot','MySQL'],
      aiInterview: { status: 'completed', type: '技能类', at: '2024-07-28' } },
    { id: 'zhouning', name: '周宁', priority: '强匹配', score: 88, title: 'AI产品经理', company: '星河科技有限公司', location: '中国大陆', exp: '5年工作经验', edu: '本科', age: '28岁', salary: '期望薪资 28-35K',
      summary: '有B端产品交付和AI功能落地经验，擅长把复杂AI产品讲清楚，产品自媒体影响力突出。',
      tags: ['AI产品设计','0-1产品落地','大模型应用','跨团队协作'], stack: ['Java','Kotlin','微服务','AI应用','Spring Boot'],
      aiInterview: { status: 'completed', type: '综合素养类', at: '2024-07-27' } },
    { id: 'chenxing', name: '陈星', priority: '较匹配', score: 84, title: 'AI应用产品负责人', company: 'AI / SaaS', location: '新加坡', exp: '6年工作经验', edu: '硕士', age: '30岁', salary: '期望薪资 25-32K',
      summary: '负责AI应用产品从0到1与商业化落地，具备企业级产品设计经验。',
      tags: ['AI产品设计','大模型应用','跨团队协作','商业分析'], stack: ['Python','Figma','A/B测试','商业化'],
      aiInterview: { status: 'invited', type: '', at: '' } },
    { id: 'xuyan', name: '许言', priority: '较匹配', score: 80, title: '技术产品经理', company: '企业服务', location: '香港/台湾', exp: '4年工作经验', edu: '本科', age: '26岁', salary: '期望薪资 22-28K',
      summary: 'B端企业服务产品经验，擅长用户研究与需求优先级判断。',
      tags: ['0-1产品落地','大模型应用','跨团队协作','用户研究'], stack: ['SQL','Axure','用户访谈'],
      aiInterview: { status: 'completed', type: '技能类', at: '2024-07-26' } },
    { id: 'shenyue', name: '沈越', priority: '较匹配', score: 76, title: 'AI产品经理', company: 'AI / SaaS', location: '远程优先', exp: '5年工作经验', edu: '本科', age: '27岁', salary: '期望薪资 20-26K',
      summary: 'AI产品设计经验，敏捷开发流程熟悉，跨团队协作能力好。',
      tags: ['AI产品设计','0-1产品落地','大模型应用','敏捷开发'], stack: ['Figma','Jira','Scrum'],
      aiInterview: { status: 'invited', type: '', at: '' } },
    { id: 'zhangxiaoyu', name: '张晓雨', priority: '一般匹配', score: 72, title: '产品经理', company: '智能硬件', location: '中国大陆', exp: '3年工作经验', edu: '本科', age: '25岁', salary: '期望薪资 18-24K',
      summary: '智能硬件产品经验，熟悉产品全生命周期管理。',
      tags: ['产品规划','需求分析','数据驱动','硬件产品'], stack: ['Axure','SQL','硬件产品'],
      aiInterview: { status: 'none', type: '', at: '' } },
    { id: 'zhangmingyu', name: '张明宇', priority: '一般匹配', score: 68, title: '产品经理', company: '互联网平台', location: '中国大陆', exp: '4年工作经验', edu: '本科', age: '27岁', salary: '期望薪资 16-22K',
      summary: '互联网平台产品经验，用户运营与数据驱动。',
      tags: ['产品规划','需求分析','数据驱动','用户运营'], stack: ['SQL','Figma','用户运营'],
      aiInterview: { status: 'none', type: '', at: '' } },
    { id: 'zhanghao', name: '张昊', priority: '一般匹配', score: 65, title: '产品经理', company: '智能科技有限公司', location: '中国大陆', exp: '3年工作经验', edu: '本科', age: '25岁', salary: '期望薪资 18-24K',
      summary: '智能科技产品经验，侧重AI功能模块设计。',
      tags: ['产品规划','需求分析','AI功能设计'], stack: ['Figma','PRD'],
      aiInterview: { status: 'none', type: '', at: '' } },
    /* ---- 新增候选人 ---- */
    { id: 'wanglei', name: '王磊', priority: '强匹配', score: 86, title: '高级软件工程师', company: '云智科技有限公司', location: '中国大陆', exp: '7年工作经验', edu: '硕士', age: '30岁', salary: '期望薪资 35-45K',
      summary: '全栈开发经验，擅长高并发系统设计与微服务架构。',
      tags: ['Java','微服务','高并发','分布式系统'], stack: ['Java','Spring Cloud','Kafka','Redis'],
      aiInterview: { status: 'completed', type: '技能类', at: '2024-07-25' } },
    { id: 'lixiang', name: '李想', priority: '强匹配', score: 82, title: '算法工程师', company: 'AI / SaaS', location: '中国大陆', exp: '5年工作经验', edu: '硕士', age: '28岁', salary: '期望薪资 30-40K',
      summary: '机器学习与深度学习经验，熟悉大模型微调与推荐系统。',
      tags: ['机器学习','深度学习','大模型','推荐系统'], stack: ['Python','PyTorch','TensorFlow'],
      aiInterview: { status: 'completed', type: '技能类', at: '2024-07-24' } },
    { id: 'zhaoyang', name: '赵阳', priority: '较匹配', score: 79, title: '后端工程师', company: '星河科技有限公司', location: '中国大陆', exp: '4年工作经验', edu: '本科', age: '26岁', salary: '期望薪资 22-30K',
      summary: '后端开发经验，熟悉Go语言与云原生架构。',
      tags: ['Go','云原生','Docker','K8s'], stack: ['Go','Docker','Kubernetes'],
      aiInterview: { status: 'invited', type: '', at: '' } },
    { id: 'liuchang', name: '刘畅', priority: '较匹配', score: 77, title: '产品经理', company: '互联网平台', location: '中国大陆', exp: '5年工作经验', edu: '本科', age: '28岁', salary: '期望薪资 20-28K',
      summary: 'C端产品经验，擅长用户增长与活动策划。',
      tags: ['用户增长','活动策划','数据分析','C端产品'], stack: ['SQL','Figma','增长黑客'],
      aiInterview: { status: 'none', type: '', at: '' } },
    { id: 'sunyue', name: '孙悦', priority: '一般匹配', score: 74, title: '运营经理', company: '电商平台', location: '中国大陆', exp: '4年工作经验', edu: '本科', age: '27岁', salary: '期望薪资 18-25K',
      summary: '电商运营经验，擅长内容运营与用户留存。',
      tags: ['内容运营','用户留存','电商运营','数据分析'], stack: ['Excel','SQL','内容策划'],
      aiInterview: { status: 'none', type: '', at: '' } },
    { id: 'zhoujie', name: '周杰', priority: '一般匹配', score: 71, title: '销售经理', company: '海外贸易', location: '海外', exp: '6年工作经验', edu: '本科', age: '30岁', salary: '期望薪资 20-30K',
      summary: '海外销售经验，熟悉东南亚市场与客户拓展。',
      tags: ['海外销售','客户拓展','东南亚市场','商务谈判'], stack: ['英语','CRM','商务谈判'],
      aiInterview: { status: 'none', type: '', at: '' } },
    { id: 'wufang', name: '吴芳', priority: '一般匹配', score: 69, title: 'HR经理', company: '企业服务', location: '中国大陆', exp: '5年工作经验', edu: '本科', age: '29岁', salary: '期望薪资 18-25K',
      summary: '人力资源经验，擅长招聘与组织发展。',
      tags: ['招聘','组织发展','员工关系','绩效管理'], stack: ['HR系统','招聘','组织发展'],
      aiInterview: { status: 'none', type: '', at: '' } },
    { id: 'zhengkai', name: '郑凯', priority: '一般匹配', score: 67, title: '研究员', company: 'AI实验室', location: '中国大陆', exp: '3年工作经验', edu: '博士', age: '28岁', salary: '期望薪资 30-40K',
      summary: 'AI研究经验，发表多篇顶会论文，专注NLP方向。',
      tags: ['NLP','论文研究','大模型','学术研究'], stack: ['Python','PyTorch','论文写作'],
      aiInterview: { status: 'none', type: '', at: '' } },
    { id: 'chenchen', name: '陈晨', priority: '强匹配', score: 85, title: 'AI产品经理', company: 'SaaS公司', location: '中国大陆', exp: '5年工作经验', edu: '硕士', age: '27岁', salary: '期望薪资 28-38K',
      summary: 'AI SaaS产品经验，擅长企业级产品设计与商业化落地。',
      tags: ['AI产品设计','SaaS','商业化','企业级产品'], stack: ['Figma','SQL','商业化分析'],
      aiInterview: { status: 'completed', type: '综合素养类', at: '2024-07-23' } },
    { id: 'yangfan', name: '杨帆', priority: '较匹配', score: 81, title: '全栈工程师', company: '创业公司', location: '远程优先', exp: '6年工作经验', edu: '本科', age: '29岁', salary: '期望薪资 30-40K',
      summary: '全栈开发经验，从0到1搭建过多个产品，技术栈全面。',
      tags: ['全栈','React','Node.js','从0到1'], stack: ['React','Node.js','TypeScript','AWS'],
      aiInterview: { status: 'invited', type: '', at: '' } },
    { id: 'huanglei', name: '黄磊', priority: '较匹配', score: 78, title: '数据分析师', company: '互联网平台', location: '中国大陆', exp: '4年工作经验', edu: '本科', age: '26岁', salary: '期望薪资 20-28K',
      summary: '数据分析经验，擅长商业分析与数据可视化。',
      tags: ['数据分析','商业分析','数据可视化','SQL'], stack: ['SQL','Python','Tableau'],
      aiInterview: { status: 'none', type: '', at: '' } },
    { id: 'zhouting', name: '周婷', priority: '一般匹配', score: 73, title: '市场经理', company: '消费品公司', location: '中国大陆', exp: '5年工作经验', edu: '本科', age: '28岁', salary: '期望薪资 18-25K',
      summary: '市场营销经验，擅长品牌策划与活动执行。',
      tags: ['品牌策划','市场活动','内容营销','公关'], stack: ['PPT','内容策划','品牌管理'],
      aiInterview: { status: 'none', type: '', at: '' } }
  ],

  /* ---------- 工具函数：获取某岗位的候选人列表 ---------- */
  getCandidatesByJob: function(jobId) {
    const job = this.jobs.find(j => j.id === jobId) || this.jobs[0]
    return job.candidateIds.map(id => this.candidates.find(c => c.id === id)).filter(Boolean)
  },
  getCandidate: function(id) {
    return this.candidates.find(c => c.id === id)
  },

  /* ---------- 已安排的面试日程（mock数据） ---------- */
  scheduledInterviews: [
    /* 今天 */
    { id: 'iv001', candidateId: 'linche', jobId: 'pm-senior', date: '今天', time: '14:00', duration: '60分钟', type: '真人', format: '飞书会议', status: 'confirmed', interviewer: '王总监 · 产品部' },
    { id: 'iv002', candidateId: 'zhouning', jobId: 'pm-ai', date: '今天', time: '16:00', duration: '45分钟', type: 'AI', format: 'AI电话面试', status: 'confirmed', interviewer: 'AI面试官' },
    /* 明天 */
    { id: 'iv003', candidateId: 'chenxing', jobId: 'pm-ai', date: '明天', time: '10:30', duration: '60分钟', type: '真人', format: '飞书会议', status: 'confirmed', interviewer: '李经理 · 产品部' },
    { id: 'iv004', candidateId: 'xuyan', jobId: 'pm-senior', date: '明天', time: '15:00', duration: '45分钟', type: '真人', format: '线下面试', status: 'pending', interviewer: '待定' },
    /* 本周 */
    { id: 'iv005', candidateId: 'shenyue', jobId: 'pm-ai', date: '周四', time: '11:00', duration: '60分钟', type: '真人', format: '飞书会议', status: 'confirmed', interviewer: '王总监 · 产品部' },
    { id: 'iv006', candidateId: 'wanglei', jobId: 'dev-senior', date: '周四', time: '14:30', duration: '90分钟', type: '真人', format: '飞书会议', status: 'confirmed', interviewer: '张工 · 技术部' },
    { id: 'iv007', candidateId: 'lixiang', jobId: 'dev-ai', date: '周五', time: '10:00', duration: '60分钟', type: 'AI', format: 'AI电话面试', status: 'pending', interviewer: 'AI面试官' },
    /* 稍后 */
    { id: 'iv008', candidateId: 'zhaoyang', jobId: 'dev-backend', date: '下周一', time: '15:00', duration: '60分钟', type: '真人', format: '飞书会议', status: 'confirmed', interviewer: '张工 · 技术部' },
    { id: 'iv009', candidateId: 'chenchen', jobId: 'pm-ai', date: '下周二', time: '11:00', duration: '45分钟', type: '真人', format: '线下面试', status: 'pending', interviewer: '待定' }
  ],

  /* ---------- 招聘方后半段流程节点 ---------- */
  touchFlow: [
    { label: '候选人筛选', state: 'done', note: 'AI评分已完成' },
    { label: '候选人触达', state: 'active', note: '已触达' },
    { label: 'AI面试', state: 'todo', note: '配置AI面试并发送邀约' },
    { label: '面试日程', state: 'todo', note: '安排人工面试时间' },
    { label: '面试报告', state: 'todo', note: '生成综合评估报告' }
  ],

  /* ---------- AI面试配置 ---------- */
  aiInterviewConfig: {
    directions: [
      { id: 'skill', name: '技能类', desc: '考察专业技能、技术能力和项目经验', recommended: true },
      { id: 'soft', name: '综合素养类', desc: '考察综合素质、沟通能力和职业素养', recommended: false }
    ],
    skill: {
      dimensions: ['技术深度','项目经验','问题解决能力','代码能力'],
      stacks: ['Java','Spring Boot','微服务','MySQL','Redis'],
      levels: [
        { id: 'junior', label: '初级 (1-2年经验)' },
        { id: 'mid', label: '中级 (3-5年经验)', recommended: true },
        { id: 'senior', label: '高级 (5年以上经验)' }
      ],
      counts: [
        { id: 'c4', label: '4-6道题目' },
        { id: 'c68', label: '6-8道题目 (推荐)', recommended: true },
        { id: 'c10', label: '8-10道题目' }
      ],
      durations: [
        { id: 'd20', label: '20-30分钟' },
        { id: 'd3040', label: '30-40分钟 (推荐)', recommended: true },
        { id: 'd50', label: '40-50分钟' }
      ]
    },
    preview: [
      { type: '技术深度题', desc: '深入考察技术原理和实现细节', count: '2-3道' },
      { type: '项目经验题', desc: '基于项目经验的场景化问题', count: '2-3道' },
      { type: '代码能力题', desc: '代码实现和算法问题', count: '1-2道' },
      { type: '问题解决题', desc: '分析和解决实际问题的能力', count: '1-2道' }
    ],
    focuses: [
      { title: '产品规划与落地能力', desc: '考察候选人从0到1的产品规划能力，PRD撰写与项目推进经验。' },
      { title: '用户洞察与需求分析', desc: '考察候选人用户研究方法、需求挖掘与优先级判断能力。' },
      { title: '数据分析与驱动决策', desc: '考察候选人数据指标体系搭建、分析方法与数据驱动决策能力。' },
      { title: '跨部门协作与推动力', desc: '考察候选人跨部门沟通、资源协调与项目推动能力。' },
      { title: '行业理解与洞察力', desc: '考察候选人对AI行业趋势、竞品动态及用户需求变化的理解深度。' },
      { title: 'AI技术理解与应用思维', desc: '考察候选人对AI技术（如大模型）的理解与产品化应用思维。' }
    ]
  },

  /* ---------- AI面试邀约 ---------- */
  aiInvite: {
    template: '您好 {{candidate_name}}，\n感谢您申请 Comate.AI 的【AI 产品经理】职位。\n我们诚邀您参加 AI 面试，以下是您的专属面试链接和相关信息：\n\n面试链接：{{interview_link}}\n截止时间：{{deadline_time}}\n预计时长：约 45 分钟\n面试内容：岗位相关能力评估与综合素质测评\n\n请在截止时间前完成 AI 面试，期待您的表现！\n如有任何问题，请随时联系我们。\n\n祝好！\nComate.AI 招聘团队',
    variables: ['{{candidate_name}}','{{interview_link}}','{{deadline_time}}'],
    defaultDeadline: '2026-09-09',
    defaultDeadlineTime: '23:59'
  },

  /* ---------- 面试日程 ---------- */
  interviewMeta: {
    rounds: [
      { id: 'r1', name: '产品初试', dur: '30分钟', desc: '产品基础能力与项目经验' },
      { id: 'r2', name: '业务复试', dur: '45分钟', desc: '业务理解与方案设计' },
      { id: 'r3', name: '技术面试', dur: '60分钟', desc: '技术深度与架构能力' },
      { id: 'r4', name: 'HR面试', dur: '30分钟', desc: '综合素质与文化匹配' }
    ],
    interviewers: [
      { name: '张晓雨', role: '高级软件工程师' },
      { name: '林澈', role: 'AI产品线负责人' },
      { name: '陈星', role: '技术面试官' }
    ],
    slots: [
      { date: '2026-09-08', weekday: '周二', times: ['10:30 - 11:00','15:00 - 15:30'] },
      { date: '2026-09-09', weekday: '周三', times: ['10:30 - 11:00','15:00 - 15:30'] }
    ]
  },

  /* ---------- 日历同步 ---------- */
  calendarSync: {
    steps: ['发送邀约','候选人确认','日历同步','面试提醒'],
    confirmedTime: '9月9日（周三）14:00 - 15:00 (UTC+8)',
    google: true,
    feishu: true,
    reminders: [
      { label: '面试前1天', via: '邮件 + 站内信提醒', on: true },
      { label: '面试前1小时', via: '站内信提醒', on: true },
      { label: '候选人提醒', via: '面试前1天（邮件）', on: true }
    ]
  },

  /* ---------- 飞书会议 ---------- */
  feishuMeeting: {
    meetingId: '123 456 789',
    interviewers: '林澈（主面试官） · 陈星（面试官）',
    elapsed: '00:32:18',
    aiCaptures: ['候选人基本信息','回答内容要点','技术能力表现','项目经验细节','沟通表达表现'],
    aiNote: 'AI正在实时分析候选人的回答内容，面试结束后将自动生成面试报告。'
  },

  /* ---------- 面试报告 ---------- */
  report: {
    score: 88,
    level: '推荐',
    overview: '本次面试的应聘者在AI产品经理岗位上表现出色，成功通过面试。应聘者具备丰富的AI产品设计经验和优秀的项目落地能力，特别是在大模型应用和0-1产品落地方面有突出表现，能够胜任该岗位的职责要求。',
    scores: [
      { name: '专业能力', score: 90, grade: '优秀' },
      { name: '项目经验', score: 85, grade: '优秀' },
      { name: '沟通协作', score: 88, grade: '优秀' },
      { name: '学习能力', score: 86, grade: '优秀' },
      { name: '创新能力', score: 87, grade: '优秀' }
    ],
    dimensions: {
      hard: [
        { name: '产品规划与落地能力', verdict: '优秀', evidence: '主导过多个从0到1的AI产品落地项目，PRD与版本规划完整，推动研发、算法与业务团队完成产品上线。' },
        { name: '用户洞察与需求分析', verdict: '优秀', evidence: '在产品自媒体中持续输出用户研究方法与需求挖掘内容，访谈与数据分析能力得到验证。' },
        { name: '数据分析与驱动决策', verdict: '良好', evidence: '建立用户反馈与效果评估机制，用数据持续优化产品转化率。' },
        { name: 'AI技术理解与应用思维', verdict: '待确认', evidence: '对AI技术有产品化应用经验，但底层技术原理了解深度有限，建议在真人面试中进一步考察。' }
      ],
      soft: [
        { name: '责任心与可靠性', verdict: '优秀', evidence: '长期稳定运营多个自媒体账号并持续产出内容，交付承诺兑现度高。' },
        { name: '协作与沟通', verdict: '优秀', evidence: '擅长把复杂AI产品讲清楚，跨团队协作经验丰富，沟通表达清晰。' },
        { name: '主动性与自驱力', verdict: '优秀', evidence: '主动建立产品自媒体影响力，展现出较强的自我驱动力。' },
        { name: '学习与适应能力', verdict: '良好', evidence: '持续学习AI前沿内容，适应能力较好。' },
        { name: '价值观契合', verdict: '未观测', evidence: '本轮AI面试未涉及价值观层面的考察，建议在真人面试中补充。' }
      ]
    },
    matchAnalysis: [
      { item: '专业能力匹配度', verdict: '很高', evidence: '候选人在AI产品设计、0-1产品落地、数据驱动决策等方面具备扎实的专业能力，符合岗位对专业技能的要求。' },
      { item: '项目经验匹配度', verdict: '很高', evidence: '候选人主导过多个从0到1的AI产品落地项目，且有产品自媒体影响力，能够应对岗位中的复杂项目需求。' },
      { item: '沟通协作匹配度', verdict: '很高', evidence: '候选人具备优秀的跨团队协作能力和沟通能力，能够有效协调研发、设计、运营等团队。' }
    ],
    risks: [
      { item: '大厂经验相对较少', detail: '缺乏大型互联网公司工作经验，在应对复杂组织协同和资源推动时可能需要适应期。' },
      { item: '管理经验有限', detail: '目前主要以执行为主，管理经验较少，带团队能力仍需进一步验证。' },
      { item: '技术深度有待提升', detail: 'AI技术底层原理等偏深知识了解不够深入，在技术选型或算法设计时可能存在盲区。' },
      { item: '跨领域知识面较窄', detail: '在商业化、财务、法务等跨领域知识了解较少，可能影响产品的综合决策能力。' },
      { item: '战略思维能力待加强', detail: '对行业趋势的洞察和判断能力有待提升，需要加强对市场变化的敏感度和前瞻性思考。' }
    ],
    conclusion: '周宁在AI产品经理岗位上展现出了较高的匹配度，尤其在产品设计、0-1产品落地和跨团队协作方面表现突出，具备成为优秀AI产品经理的潜力。尽管在大厂经验、管理能力和技术深度等方面存在一些不足，但这些不足可以通过后续的学习和实践逐步提升。',
    recommendation: '推荐进入下一轮面试，进一步评估管理能力和技术深度。',
    development: '建议在后续工作中加强对AI技术深度的学习，提升管理能力，拓展跨领域知识面，增强战略思维能力。',
    riskTip: '需关注其在复杂组织协同和资源推动方面的适应情况，以及在技术决策和算法设计中的表现。',
    nextRound: {
      intro: '基于本轮面试表现，建议在下一轮面试中重点关注以下维度，通过深度提问进一步评估候选人能力与岗位的匹配度。',
      tips: '建议下一轮面试结合具体项目案例深入提问，重点关注候选人的思考过程、方法论与结果产出。',
      dimensions: [
        { title: '产品战略与规划', desc: '评估候选人对产品长期规划与商业目标的理解能力', questions: ['请分享你过往在制定产品长期规划的经验，如何平衡短期目标与长期愿景？','面对市场变化，你如何调整产品路线图以保持竞争力？','你如何将公司战略目标拆解为可执行的产品策略？'] },
        { title: '用户洞察与需求挖掘', desc: '评估候选人发现真实用户需求的能力与方法', questions: ['举例说明你如何通过用户调研发现并验证核心需求？','当用户需求与业务目标冲突时，你如何决策？','你常用哪些方法挖掘潜在需求，有哪些成功案例？'] },
        { title: '数据驱动决策', desc: '评估候选人用数据分析指导产品决策的能力', questions: ['请分享一次你通过数据分析推动产品优化的经历。','你如何设计关键指标体系来衡量产品健康度？','面对数据异常或矛盾时，你如何深入分析和解决？'] },
        { title: '跨团队协作与影响力', desc: '评估候选人跨部门协作与推动项目落地的能力', questions: ['请举例说明你如何与研发、设计团队高效协作？','当团队成员对方案有不同意见时，你如何达成共识？','你如何推动项目在资源有限的情况下按时交付？'] },
        { title: '产品落地与执行力', desc: '评估候选人将产品方案落地并持续迭代的能力', questions: ['请分享你从0到1推动产品上线的完整过程。','上线后如何进行效果评估和迭代优化？','遇到项目延期或风险时，你如何应对并解决？'] },
        { title: '创新思维与学习能力', desc: '评估候选人持续学习与创新的能力', questions: ['请分享一个你主导的创新功能或产品点。','你如何保持对行业趋势的敏感度并应用到工作中？','最近你学习了哪些新技能，如何应用到产品工作中？'] }
      ]
    }
  },

  /* ---------- 候选人详细资料（用于详情弹窗） ---------- */
  candidateDetails: {
    linche: {
      workHistory: [
        { company: '星河科技有限公司', title: 'AI产品经理', period: '2022.03 - 至今', desc: '负责AI产品线从0到1搭建，主导大模型应用落地，用户规模从0增长到50万。' },
        { company: '云智科技', title: '产品经理', period: '2019.07 - 2022.02', desc: '负责B端SaaS产品规划与迭代，推动3个核心模块上线，客户留存率提升25%。' }
      ],
      projects: [
        { name: 'AI智能客服系统', role: '产品负责人', desc: '基于大模型搭建智能客服，解决80%常见问题，人工客服成本降低40%。' },
        { name: '企业知识库平台', role: '产品经理', desc: '搭建企业级知识管理平台，支持智能检索与文档生成，提升团队协作效率35%。' }
      ],
      education: { school: '浙江大学', major: '计算机科学与技术', degree: '本科', period: '2015 - 2019' },
      skills: ['产品规划','需求分析','数据分析','AI产品设计','跨团队协作','用户研究']
    },
    zhouning: {
      workHistory: [
        { company: '星河科技有限公司', title: 'AI产品经理', period: '2021.06 - 至今', desc: '负责AI功能产品设计与落地，产品自媒体粉丝10万+，擅长把复杂AI产品讲清楚。' },
        { company: '互联网平台公司', title: '产品经理', period: '2019.07 - 2021.05', desc: '负责C端产品用户增长，DAU从20万增长到80万，转化率提升18%。' }
      ],
      projects: [
        { name: 'AI写作助手', role: '产品负责人', desc: '基于大模型的AI写作工具，上线3个月用户突破20万，付费转化率12%。' },
        { name: '智能推荐系统', role: '产品经理', desc: '优化内容推荐算法，用户停留时长提升30%，点击率提升22%。' }
      ],
      education: { school: '复旦大学', major: '信息管理与信息系统', degree: '本科', period: '2015 - 2019' },
      skills: ['AI产品设计','用户增长','内容运营','数据分析','产品自媒体','跨团队协作']
    },
    chenxing: {
      workHistory: [
        { company: 'AI SaaS创业公司', title: 'AI应用产品负责人', period: '2021.01 - 至今', desc: '从0到1搭建AI SaaS产品，负责产品规划、商业化落地，ARR突破500万。' },
        { company: '企业服务公司', title: '高级产品经理', period: '2018.07 - 2020.12', desc: '负责企业级产品设计，服务100+企业客户，客户满意度95%。' }
      ],
      projects: [
        { name: 'AI销售助手', role: '产品负责人', desc: '基于大模型的销售赋能工具，帮助销售团队效率提升40%，签约率提升15%。' }
      ],
      education: { school: '新加坡国立大学', major: '计算机科学', degree: '硕士', period: '2016 - 2018' },
      skills: ['AI产品设计','SaaS','商业化','企业级产品','用户研究','商业分析']
    },
    wanglei: {
      workHistory: [
        { company: '云智科技有限公司', title: '高级软件工程师', period: '2020.01 - 至今', desc: '负责高并发系统架构设计，主导微服务改造，系统QPS从5000提升到50000。' },
        { company: '互联网大厂', title: '软件工程师', period: '2017.07 - 2019.12', desc: '参与核心业务系统开发，负责订单模块，日均处理订单100万+。' }
      ],
      projects: [
        { name: '分布式交易系统', role: '架构师', desc: '设计并实现分布式交易系统，支持高并发、高可用，系统可用性99.99%。' }
      ],
      education: { school: '上海交通大学', major: '软件工程', degree: '硕士', period: '2014 - 2017' },
      skills: ['Java','微服务','高并发','分布式系统','Kafka','Redis','Spring Cloud']
    },
    lixiang: {
      workHistory: [
        { company: 'AI/SaaS公司', title: '算法工程师', period: '2021.03 - 至今', desc: '负责推荐系统与大模型微调，推荐点击率提升25%，模型推理速度提升3倍。' },
        { company: 'AI实验室', title: '研究实习生', period: '2019.09 - 2021.02', desc: '参与NLP方向研究，发表顶会论文2篇。' }
      ],
      projects: [
        { name: '大模型微调平台', role: '核心开发', desc: '搭建大模型微调平台，支持LoRA/QLoRA等高效微调方法，模型训练成本降低60%。' }
      ],
      education: { school: '清华大学', major: '计算机科学与技术', degree: '硕士', period: '2019 - 2021' },
      skills: ['机器学习','深度学习','大模型','推荐系统','NLP','PyTorch','TensorFlow']
    }
  },

  /* ---------- Agent 协作事件 ---------- */
  agentEvents: [
    { agent: '岗位画像 Agent', action: '已生成岗位画像与筛选标准', status: '已完成' },
    { agent: '人才评估 Agent', action: '已分析 12 份候选人简历', status: '已完成' }
  ]
}

/* 批量给候选人加头像（本地生成的真实职业头像，20张循环） */
COMATE_MOCK.candidates.forEach(function(c, i) {
  c.avatar = 'assets/avatars/cand-' + String((i % 20) + 1).padStart(2, '0') + '.png'
})
