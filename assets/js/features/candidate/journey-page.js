(() => {
  const $ = selector => document.querySelector(selector);
  const today = new Date();
  $('#today').dateTime = [today.getFullYear(), String(today.getMonth()+1).padStart(2,'0'), String(today.getDate()).padStart(2,'0')].join('-');
  $('#today').textContent = today.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' });
  const records = [
    {
      company: '星川科技', role: 'AI 品牌增长负责人 · 上海', stage: '线上测评', updated: '10 分钟前',
      event: { day: '今天', time: '18:00', what: '线上测评', duration: '35 分钟', deadline: true },
      tips: ['你如何判断品牌从 0 到 1 的增长机会？', '举例说明你如何推动跨团队合作。', '用具体数字说明 AI 工作流带来的效率提升。']
    },
    {
      company: '云帆消费', role: '品牌策略负责人 · 杭州', stage: '一面待进行', updated: '昨天',
      event: { day: '明天', time: '14:30', what: '视频一面', duration: '45 分钟' },
      tips: ['用一个项目说明你如何确定品牌定位。', '准备一项能体现策略效果的数据。']
    },
    {
      company: '木棉生活', role: '内容增长负责人 · 远程', stage: 'HR 沟通', updated: '2 天前',
      event: { day: '下周一', time: '10:00', what: 'HR Coffee Chat' },
      tips: ['想想你最想了解的团队分工和岗位目标。']
    },
    { company: '野屿品牌', role: '创意策划总监 · 深圳', stage: '暂未匹配', updated: '5 天前', closed: true }
  ];

  const detail = $('#detail-modal');
  const add = $('#add-modal');
  const filters = document.querySelectorAll('.filters button');

  function showDetail(item) {
    const e = item.event;
    $('#detail-title').textContent = item.company;
    $('#role').textContent = item.role;
    $('#status').textContent = e
      ? [e.what, e.day + ' ' + e.time + (e.deadline ? ' 截止' : ''), e.duration].filter(Boolean).join(' · ')
      : item.stage + ' · ' + item.updated;
    $('#prep').hidden = !item.tips;
    $('#prep ol').replaceChildren(...(item.tips || []).map(text => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    }));
    detail.showModal();
  }

  function renderRecords() {
    const activeOnly = $('.filters [aria-pressed="true"]').dataset.filter === 'active';
    const active = records.filter(item => !item.closed);
    for (const button of filters) {
      button.querySelector('span').textContent = button.dataset.filter === 'active' ? active.length : records.length;
    }
    $('#applications').replaceChildren(...(activeOnly ? active : records).map(item => {
      const row = $('#record-template').content.firstElementChild.cloneNode(true);
      row.querySelector('strong').textContent = item.company;
      row.querySelector('small').textContent = item.role;
      row.querySelector('.stage').textContent = item.stage;
      row.querySelector('.updated').textContent = item.updated;
      row.dataset.status = item.closed ? 'closed' : 'active';
      row.onclick = () => showDetail(item);
      return row;
    }));
  }

  for (const item of records) {
    const e = item.event;
    if (!e) continue;
    const row = $('#task-template').content.firstElementChild.cloneNode(true);
    row.querySelector('.when strong').textContent = e.day;
    row.querySelector('time').textContent = e.time;
    row.querySelector('.event strong').textContent = item.company;
    row.querySelector('small').textContent = [e.what + (e.deadline ? '截止' : ''), e.duration].filter(Boolean).join(' · ');
    row.querySelector('.task-action').textContent = e.deadline ? '准备测评' : '查看安排';
    row.onclick = () => showDetail(item);
    $('#events').append(row);
  }

  for (const button of filters) {
    button.onclick = () => {
      for (const tab of filters) tab.setAttribute('aria-pressed', String(tab === button));
      renderRecords();
    };
  }
  renderRecords();
  $('#add-application').onclick = () => add.showModal();
  $('#add-modal form').onsubmit = event => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    records.unshift({
      company: values.get('company').trim(), role: values.get('role').trim(),
      stage: values.get('stage'), updated: '刚刚'
    });
    form.reset();
    add.close();
    renderRecords();
    $('.opportunity').focus();
  };
  for (const modal of [add, detail]) {
    modal.querySelector('.close').onclick = () => modal.close();
    modal.onclick = event => {
      if (event.target !== modal) return;
      const bounds = modal.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) modal.close();
    };
  }
})();
