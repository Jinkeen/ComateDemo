(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const avatarKey = 'comate.candidate.wang.avatar.v1';
  const modal = $('avatar-modal');
  const fileInput = $('avatar-file');
  const save = $('avatar-save');
  const avatarStatus = $('avatar-status');
  let saved = '', pending = '';
  let revision = 0;

  function paint(target, url) {
    if (!url) {
      target.textContent = 'JY';
      return;
    }
    const img = document.createElement('img');
    img.alt = '';
    img.onerror = () => { if (img.parentNode === target) paint(target, ''); };
    img.src = url;
    target.replaceChildren(img);
  }
  function paintAvatar() {
    document.querySelectorAll('[data-avatar]').forEach(target => paint(target, saved));
  }
  function refresh() {
    try {
      const value = localStorage.getItem(avatarKey);
      saved = value?.startsWith('data:image/jpeg;base64,') ? value : '';
    } catch { saved = ''; }
    paintAvatar();
  }
  refresh();
  window.addEventListener('storage', event => {
    if (event.key === avatarKey || event.key === null) refresh();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) refresh();
  });

  // Only the profile card has an editor.
  if (!modal) return;

  function preview(url) {
    pending = url;
    paint($('avatar-preview'), pending);
    $('avatar-default').disabled = !pending;
    save.disabled = saved === pending;
  }
  $('avatar-edit').onclick = () => {
    preview(saved);
    avatarStatus.textContent = '';
    modal.showModal();
  };
  modal.onclose = () => { revision++; };
  $('avatar-default').onclick = () => {
    revision++;
    avatarStatus.textContent = '';
    preview('');
  };
  $('avatar-pick').onclick = () => fileInput.click();
  fileInput.onchange = async () => {
    const file = fileInput.files[0];
    fileInput.value = '';
    if (!file || !modal.open) return;
    const request = ++revision;
    preview(saved);
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      avatarStatus.textContent = '请选择不超过 10 MB 的 JPG、PNG 或 WebP 图片。';
      return;
    }
    avatarStatus.textContent = '正在读取照片…';
    try {
      const image = await createImageBitmap(file);
      try {
        if (request !== revision) return;
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 320;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, 320, 320);
        const side = Math.min(image.width, image.height);
        ctx.drawImage(image, (image.width-side)/2, (image.height-side)/2, side, side, 0, 0, 320, 320);
        preview(canvas.toDataURL('image/jpeg', 0.88));
        avatarStatus.textContent = '';
      } finally {
        image.close();
      }
    } catch {
      if (request === revision) avatarStatus.textContent = '无法读取这张照片，请换一张试试。';
    }
  };
  save.onclick = () => {
    try {
      if (pending) localStorage.setItem(avatarKey, pending);
      else localStorage.removeItem(avatarKey);
    } catch {
      avatarStatus.textContent = '浏览器存储不可用或已满，头像没有更改。';
      return;
    }
    saved = pending;
    paintAvatar();
    modal.close();
  };
})();
