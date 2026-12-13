(() => {
  const needs = {
    agent: {
      label:'Agent 设计',project:'comate',
      snippets:[['comate','搭建覆盖 14 项招聘信息的多轮澄清 Agent','直接相关']],
      gap:'你如何判断岗位信息已经足够，可以停止追问？',
      sample:'我用三位候选人样本帮助确认企业的用人标准。',
      follow:'你怎么检查澄清结果？',detail:'我对 10 组样本完成了 30 次人工复核。'
    },
    assess: {
      label:'AI 质量评估',project:'eval',
      snippets:[['eval','自动评测、阈值分流与人工复核','直接相关'],['templates','新增的 12 条异常用例均按预期拦截','直接相关'],['comate','30 次人工复核','部分相关']],
      gap:'你在视频评测中怎么判断哪些样本要人工复核？',
      sample:'我从 50 条对标视频和复刻结果中抽取关键帧，建立评测集。',
      follow:'哪些指标让你知道评测流程是否有效？',detail:'我同时追踪人工复核量和自动通过样本中的误放行占比。'
    },
    design: {
      label:'交互设计与研究',project:'prosody',
      snippets:[['prosody','将垂直位置映射音高、字号映射强度','直接相关'],['resonance','三轮可用性测试及焦点小组研究','直接相关'],['pictale','输出 PRD 和交互原型','直接相关'],['xr','设计虚拟引导角色与动效','直接相关']],
      gap:'你怎么选出更合适的韵律可视化方式？',
      sample:'我对 6 组视觉编码进行了偏好实验和访谈。',
      follow:'最后选择了怎样的方案？',detail:'用垂直位置表达音高、字号表达强度，再把差异提示放在跟读之后。'
    },
    content: {
      label:'内容策略与运营',project:'creator',
      snippets:[['creator','独立策划和制作留学与备考口播','直接相关'],['templates','沉淀 7 类 Vlog 模板及本地化规则','直接相关']],
      gap:'你怎么从真实用户需求中挑选内容选题？',
      sample:'我围绕赴港升学与雅思备考制作口播并复盘视频表现。',
      follow:'哪些结果可以帮助你判断选题？',detail:'半年内统计 19 条视频，其中 3 条点赞达到 500 以上。'
    },
    flow: {
      label:'AI 工作流与生成优化',project:'pictale',
      snippets:[['pictale','引入持久化角色档案和上下文摘要压缩','直接相关'],['templates','设置 9 项字段校验、模型返回校验及人工确认','直接相关'],['eval','搭建关键帧配对、自动评测、阈值分流与人工复核流程','直接相关']],
      gap:'你在绘本插图生成链路上解决了什么问题？',
      sample:'我按剧情阶段拆分插图，并引入可复用的角色档案。',
      follow:'生成效率有什么变化？',detail:'文生图平均耗时从 8 秒缩短到 3 秒，单次 Token 用量降低 40%。'
    }
  };
  const jobs = {
    pm:{title:'AI 产品经理',needs:['agent','assess','flow','design'],
      skills:['Agent 设计','产品设计','AI 工作流','效果评估','上下文优化','多模态评测','原型设计']},
    ops:{title:'AI 产品运营',needs:['content','flow','assess'],
      skills:['内容策划','社群运营','数据分析','AI 工作流','用户洞察','视频制作','Skill 搭建']},
    ux:{title:'交互设计师',needs:['design','flow'],
      skills:['用户研究','交互设计','信息可视化','多模态交互','原型设计','动效设计','AR 空间交互']}
  };
  const key = 'comate.candidate.wang.evidence.v1';
  function interpret(need,replies) {
    return {title:replies[0].slice(0,100),basis:'保留你提供的自述。请核对个人贡献和具体做法。'};
  }
  let sessionRecords = [];
  function records() {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list)) sessionRecords = list.filter(r =>
          r && Object.hasOwn(needs, r.need) && typeof r.title === 'string' &&
          Array.isArray(r.quotes) && r.quotes.every(q => typeof q === 'string'));
      } else sessionRecords = [];
    } catch { /* Keep the current page usable with restricted browser storage. */ }
    return sessionRecords;
  }
  function write(list) {
    sessionRecords = list;
    try { localStorage.setItem(key, JSON.stringify(list)); return true; }
    catch { return false; }
  }
  function save(need, title, quotes) {
    const current = records();
    const duplicate = current.find(r => r.need === need && JSON.stringify(r.quotes) === JSON.stringify(quotes));
    return write([...current.filter(r => r !== duplicate), { id: duplicate?.id || crypto.randomUUID(), need, title, quotes }]);
  }
  function remove(id) { return write(records().filter(r => r.id !== id)); }
  window.candidateEvidence = { needs, jobs, records, save, remove, interpret };
})();
