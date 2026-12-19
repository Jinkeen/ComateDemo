(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const share = $('card-share');
  let timer;
  function notify(text) {
    const toast = $('toast');
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 3200);
  }

  // Draw a public snapshot, never the workspace, message form or local inbox.
  async function cardImage() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const face = 'system-ui, "Microsoft YaHei", sans-serif';
    const ink = '#192536', muted = '#53657d';
    const name = $('card-name').firstChild.textContent.trim();
    const portrait = $('avatar-edit').querySelector('[data-avatar]');
    const photo = portrait.querySelector('img');
    if (photo) await photo.decode();
    const rows = [];
    ctx.font = '500 15px ' + face;
    for (const row of $('contact-list').children) {
      const [label, value] = row.querySelectorAll('span');
      let key = label.textContent, line = '';
      const content = value.textContent;
      const wrapEmail = ctx.measureText(content).width > 280 && value.querySelector('wbr');
      for (const c of content) {
        if (ctx.measureText(line + c).width > 280 || (wrapEmail && c === '@' && line)) {
          rows.push([key, line]);
          key = '';
          line = '';
        }
        line += c;
      }
      rows.push([key, line]);
    }
    const chart = $('career-fingerprint');
    const svg = chart.querySelector('svg');
    const bottom = svg ? 590 : 165;
    const height = bottom + 54 + (rows.length ? 36 + rows.length * 28 : 0);
    canvas.width = 420 * 3;
    canvas.height = height * 3;
    ctx.scale(3, 3);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 420, height);
    function text(value, x, y, size, weight = 500, color = ink, align = 'left') {
      ctx.fillStyle = color;
      ctx.font = weight + ' ' + size + 'px ' + face;
      ctx.textAlign = align;
      ctx.fillText(value, x, y);
    }
    function rule(y) {
      ctx.fillStyle = '#e3e9f1';
      ctx.fillRect(26, y, 368, 1);
    }
    ctx.save();
    ctx.beginPath();
    ctx.arc(56, 54, 30, 0, 2 * Math.PI);
    ctx.clip();
    if (photo) {
      ctx.drawImage(photo, 26, 24, 60, 60);
    } else {
      const blue = ctx.createLinearGradient(32, 25, 72, 81);
      blue.addColorStop(0, '#85b6ff');
      blue.addColorStop(1, '#2359ce');
      ctx.fillStyle = blue;
      ctx.fillRect(26, 24, 60, 60);
      text(portrait.textContent, 56, 62, 22, 600, '#fff', 'center');
    }
    ctx.restore();
    text(name, 102, 50, 24, 700);
    text($('card-name').querySelector('span').textContent, 190, 50, 15);
    text(document.querySelector('.fingerprint-card header p').textContent, 102, 76, 14, 400, muted);
    rule(108);
    text(document.querySelector('.fingerprint-heading h3').textContent, 26, 143, 18, 650);
    text($('fingerprint-stats').textContent, 394, 143, 14, 400, muted, 'right');
    if (svg) {
      ctx.save();
      ctx.translate(20, 156);
      if (chart.querySelector('[data-domain="more"]')) {
        ctx.translate(15, 26);
        ctx.scale(0.92, 0.92);
      }
      ctx.lineJoin = ctx.lineCap = 'round';
      for (const ridge of svg.children) {
        ctx.strokeStyle = getComputedStyle(ridge).getPropertyValue('--tone');
        ctx.lineWidth = Number(ridge.getAttribute('stroke-width'));
        ctx.stroke(new Path2D(ridge.getAttribute('d')));
      }
      ctx.restore();
      const positions = {ai:[81,187], dev:[339,187], more:[210,178],
        design:[81,535], content:[210,549], research:[339,535]};
      for (const label of chart.querySelectorAll('.fingerprint-label')) {
        const [x,y] = positions[label.dataset.domain];
        const style = getComputedStyle(label);
        const title = label.firstChild.textContent;
        text(title, x+6, y, 16, 650, style.color, 'center');
        const width = ctx.measureText(title).width;
        ctx.fillStyle = style.getPropertyValue('--tone');
        ctx.beginPath();
        ctx.arc(x - width/2 - 5, y-6, 4.5, 0, 2*Math.PI);
        ctx.fill();
        text(label.querySelector('small').textContent, x+3, y+20, 13, 400, muted, 'center');
      }
    }
    rule(bottom);
    if (rows.length) {
      text('联系我', 26, bottom + 33, 16, 650);
      rows.forEach(([key, value], i) => {
        const y = bottom + 62 + i * 28;
        text(key, 26, y, 14, 400, muted);
        text(value, 99, y, 15);
      });
    }
    text('CoMate', 394, height - 20, 14, 650, muted, 'right');
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => {
        if (blob) resolve(new File([blob], name + '-职业名片.png', {type: 'image/png'}));
        else reject(new Error('PNG unavailable'));
      }, 'image/png');
    });
  }

  share.onclick = async () => {
    share.disabled = true;
    try {
      const file = await cardImage();
      const files = [file];
      try {
        if (navigator.share && navigator.canShare?.({files})) {
          await navigator.share({files, title: file.name.slice(0, -4)});
          return;
        }
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file);
      link.download = file.name;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      notify('已生成名片图片，可从下载中转发。');
    } catch {
      notify('名片图片生成失败，请重试。');
    } finally {
      share.disabled = false;
    }
  };
})();
