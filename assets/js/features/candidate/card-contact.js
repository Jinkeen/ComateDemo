(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const notesKey = 'comate.candidate.wang.notes.v1';

  const ownerKey = 'comate.candidate.wang.public-contact.v1';
  const contactForm = $('contact-form');
  const fields = [...contactForm.querySelectorAll('input')];
  const editContact = $('edit-contact');
  const contactList = $('contact-list');
  let owner = {};
  try {
    const data = JSON.parse(localStorage.getItem(ownerKey));
    for (const field of fields) {
      const text = data?.[field.name];
      if (typeof text === 'string') owner[field.name] = text.trim().slice(0, field.maxLength);
    }
  } catch { /* Start with no published details. */ }

  function renderContact() {
    contactList.replaceChildren();
    for (const field of fields) {
      const value = owner[field.name];
      if (!value) continue;
      const label = field.labels[0].textContent;
      const row = document.createElement('div');
      const name = document.createElement('span');
      name.textContent = label;
      const text = document.createElement('span');
      text.textContent = value;
      if (field.type === 'email' && value.includes('@')) {
        const at = value.indexOf('@');
        text.replaceChildren(value.slice(0, at), document.createElement('wbr'), value.slice(at));
      }
      const copy = document.createElement('button');
      copy.type = 'button';
      copy.textContent = '复制';
      copy.setAttribute('aria-label', '复制' + label);
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(value);
          copy.textContent = '已复制';
          setTimeout(() => { copy.textContent = '复制'; }, 1600);
        } catch {
          window.prompt('请手动复制' + label, value);
        }
      };
      row.append(name, text, copy);
      contactList.append(row);
    }
    editContact.textContent = contactList.childElementCount ? '编辑' : '添加联系方式';
  }
  renderContact();
  editContact.onclick = () => {
    for (const field of fields) field.value = owner[field.name] || '';
    $('contact-error').textContent = '';
    $('contact-modal').showModal();
  };
  contactForm.onsubmit = event => {
    event.preventDefault();
    const next = {};
    for (const field of fields) {
      const value = field.value.trim();
      if (value) next[field.name] = value;
    }
    try {
      if (Object.keys(next).length) localStorage.setItem(ownerKey, JSON.stringify(next));
      else localStorage.removeItem(ownerKey);
    } catch {
      $('contact-error').textContent = '当前浏览器无法保存，联系方式未更改。';
      return;
    }
    owner = next;
    renderContact();
    $('contact-modal').close();
  };

  // New notes only need a message. Older visitor details stay in this local inbox.
  const inbox = $('notes-modal');
  const form = $('card-note');
  const message = $('note-body');
  const status = $('note-status');
  const list = $('notes-list');
  function readNotes() {
    const notes = JSON.parse(localStorage.getItem(notesKey) ?? '[]');
    if (!Array.isArray(notes) || notes.some(n => !n || !Number.isFinite(n.time) ||
        typeof n.body !== 'string' || (n.contact != null && typeof n.contact !== 'string'))) throw Error('Invalid local notes');
    return notes;
  }
  function updateCount(notes) {
    $('notes-count').textContent = notes.length ? ' ' + notes.length : '';
  }
  function writeNotes(notes) {
    if (notes.length) localStorage.setItem(notesKey, JSON.stringify(notes));
    else localStorage.removeItem(notesKey);
    updateCount(notes);
  }
  function renderInbox() {
    list.replaceChildren();
    $('inbox-status').textContent = '';
    try {
      const notes = readNotes();
      updateCount(notes);
      if (!notes.length) $('inbox-status').textContent = '还没有本机留言。';
      for (const note of notes) {
        const item = document.createElement('article');
        const date = document.createElement('small');
        date.textContent = new Date(note.time).toLocaleString('zh-CN');
        const body = document.createElement('p');
        body.textContent = note.body;
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.textContent = '删除';
        remove.onclick = () => {
          if (!confirm('从当前浏览器删除这条留言？')) return;
          try {
            const latest = readNotes();
            const index = latest.findIndex(n => n.time === note.time && n.body === note.body && n.contact === note.contact);
            if (index >= 0) latest.splice(index, 1);
            writeNotes(latest);
            renderInbox();
          } catch {
            $('inbox-status').textContent = '未能删除，请检查浏览器存储设置。';
          }
        };
        item.append(date, remove, body);
        if (note.contact) {
          const reply = document.createElement('span');
          reply.textContent = '联系方式：' + note.contact;
          item.append(reply);
        }
        list.append(item);
      }
    } catch {
      $('inbox-status').textContent = '暂时无法读取本机留言。';
    }
  }
  try { updateCount(readNotes()); } catch { /* Show a storage error on use. */ }
  $('notes-open').onclick = () => {
    renderInbox();
    inbox.showModal();
  };
  inbox.onclose = () => list.replaceChildren();
  form.oninput = event => {
    event.target.setCustomValidity('');
    status.textContent = '';
  };
  form.onsubmit = event => {
    event.preventDefault();
    const body = message.value.trim();
    message.setCustomValidity(body ? '' : '请填写留言内容。');
    if (!form.reportValidity()) return;
    try {
      const notes = readNotes();
      notes.unshift({time:Date.now(), body});
      writeNotes(notes);
      form.reset();
      status.textContent = '已保存到「本机留言」，仅当前浏览器可见。';
    } catch {
      status.textContent = '浏览器存储不可用或已满，留言未保存。';
    }
  };
})();
