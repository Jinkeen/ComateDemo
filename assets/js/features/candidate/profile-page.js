(function () {
  const toast = document.querySelector('#toast')
  const stream = document.querySelector('#chat-stream')
  const chatInput = document.querySelector('#chat-text')

  const replies = {
    '今天我最值得做什么？': '选一段最能代表你的项目，补一句你当时为什么这么选，再看看结果能不能支撑这个判断。',
    '哪些岗位更适合我？': '可以从 AI 产品经理、AI 产品运营和交互设计三个方向开始，试试“按岗位看我”。',
    '帮我优化项目表达': '试试从结果往前讲。比如 PicTale 的文生图耗时从 8 秒降到 3 秒，你具体做了哪一步？',
    '我有点面试焦虑': '会焦虑说明你很重视这次机会。先不用准备所有问题，只选一个最有代表性的项目，用三分钟讲清背景、你的行动和结果。我可以陪你练一遍。'
  }

  function showToast(message) { toast.textContent = message; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 1700) }
  function switchTab(name) { document.querySelectorAll('[data-tab]').forEach(button => button.classList.toggle('active', button.dataset.tab === name)); document.querySelectorAll('[data-panel]').forEach(panel => panel.classList.toggle('is-visible', panel.dataset.panel === name)) }
  function addMessage(text, type) {
    const row = document.createElement('div'), who = document.createElement('span')
    const body = document.createElement('div'), p = document.createElement('p')
    row.className = 'message ' + type
    who.textContent = type === 'user' ? '我' : 'CO'
    p.textContent = text
    body.append(p)
    row.append(who,body)
    stream.appendChild(row)
    stream.scrollTop = stream.scrollHeight
  }
  function ask(text) { if (!text.trim()) return; addMessage(text,'user'); chatInput.value = ''; window.setTimeout(() => addMessage(replies[text] || '我听见了。你可以继续告诉我具体发生了什么，我会结合你的人才画像，陪你一起梳理下一步。','ai'),450) }

  document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click',() => switchTab(button.dataset.tab)))
  document.querySelector('#share-profile').onclick = async () => {
    const url = document.querySelector('#portfolio')?.href
    if (!url) return
    try { await navigator.clipboard.writeText(url); showToast('已复制作品集链接') }
    catch { window.prompt('复制作品集链接', url) }
  }
  document.querySelectorAll('[data-prompt]').forEach(button => button.addEventListener('click',() => ask(button.dataset.prompt)))
  document.querySelector('#chat-form').addEventListener('submit',event => { event.preventDefault(); ask(chatInput.value) })
}())
