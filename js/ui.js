// 공용 화면 도구
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let skipType = false;

  const UI = {
    $, sleep, esc,
    scene(id) {
      document.querySelectorAll('.scene').forEach(s => s.classList.toggle('on', s.id === id));
      const calm = id === 'planet' || id === 'end';
      document.body.classList.toggle('calm', calm);
      document.body.classList.toggle('hack', !calm);
      document.querySelector('meta[name=theme-color]').setAttribute('content', calm ? '#2a1660' : '#000000');
    },
    // 로그에 한 줄 출력 (타자 효과)
    async line(text, cls = '', speed = 14) {
      const log = $('#log');
      const el = document.createElement('div'); if (cls) el.className = cls;
      log.appendChild(el);
      if (!speed || skipType) { el.textContent = text; }
      else {
        el.classList.add('cursor');
        for (let i = 0; i < text.length; i++) {
          el.textContent = text.slice(0, i + 1);
          if (i % 2 === 0) SFX.key();
          if (skipType) { el.textContent = text; break; }
          await sleep(speed);
        }
        el.classList.remove('cursor');
      }
      UI.scrollLog();
      return el;
    },
    html(html, cls = '') { const el = document.createElement('div'); if (cls) el.className = cls; el.innerHTML = html; $('#log').appendChild(el); UI.scrollLog(); return el; },
    // 해커 [1203]의 말
    async say(text, speed = 26) {
      const el = document.createElement('div');
      el.innerHTML = '<span class="who">1203</span><span class="t"></span>';
      $('#log').appendChild(el);
      const t = el.querySelector('.t'); t.classList.add('cursor');
      for (let i = 0; i < text.length; i++) { t.textContent = text.slice(0, i + 1); if (i % 3 === 0) SFX.key(); if (skipType) { t.textContent = text; break; } await sleep(speed); }
      t.classList.remove('cursor'); UI.scrollLog(); await sleep(260);
    },
    scrollLog() { const log = $('#log'); const over = log.scrollHeight - log.clientHeight; if (over > 0) log.scrollTop = over; },
    clearLog() { $('#log').innerHTML = ''; },
    // 쏟아지는 코드
    async dump(n = 30, extra = []) {
      const parts = ['0x', 'mov', 'jmp', 'xor', 'push', 'call', 'ssh', 'sudo', 'chmod 777', 'nmap -sS', 'inject', 'payload', 'kernel', 'auth', 'bypass', 'decrypt'];
      for (let i = 0; i < n; i++) {
        let s = '';
        if (extra.length && Math.random() < 0.18) s = extra[Math.floor(Math.random() * extra.length)];
        else s = parts[Math.floor(Math.random() * parts.length)] + ' ' + Math.random().toString(16).slice(2, 10) + ' ' + Math.random().toString(16).slice(2, 14) + (Math.random() < 0.3 ? '  [OK]' : '');
        UI.line(s, Math.random() < 0.15 ? '' : 'dim', 0);
        if (i % 3 === 0) SFX.key();
        await sleep(28);
      }
    },
    choices(list) {
      return new Promise(res => {
        const box = $('#choices'); box.innerHTML = '';
        list.forEach((label, i) => {
          const b = document.createElement('button'); b.className = 'ch'; b.textContent = label;
          b.onclick = () => { SFX.blip(); box.innerHTML = ''; res(i); };
          box.appendChild(b);
        });
      });
    },
    toast(msg, ms = 1800) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), ms); },
    flash() { const f = $('#fx'); f.classList.remove('flash'); void f.offsetWidth; if (!UI.reduced) f.classList.add('flash'); },
    shake(el = $('#app')) { el.classList.remove('shake'); void el.offsetWidth; if (!UI.reduced) el.classList.add('shake'); },
    async glitch(ms = 400) {
      SFX.glitch();
      if (UI.reduced) return sleep(ms);
      const g = document.createElement('div'); g.className = 'glitchbars'; document.body.appendChild(g);
      const end = Date.now() + ms;
      while (Date.now() < end) {
        g.innerHTML = '';
        for (let i = 0; i < 5; i++) { const b = document.createElement('i'); b.style.top = Math.random() * 100 + '%'; b.style.height = (2 + Math.random() * 30) + 'px'; b.style.opacity = Math.random(); b.style.transform = `translateX(${(Math.random() - .5) * 40}px)`; g.appendChild(b); }
        await sleep(50);
      }
      g.remove();
    },
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    setSkip(v) { skipType = v; },
    // 팝업 창
    win(title, bodyHTML, opts = {}) {
      const w = document.createElement('div'); w.className = 'win';
      const W = innerWidth, H = innerHeight;
      w.style.left = (opts.x != null ? opts.x : Math.random() * (W * 0.38)) + 'px';
      w.style.top = (opts.y != null ? opts.y : 60 + Math.random() * (H * 0.5)) + 'px';
      w.innerHTML = `<div class="win-h"><b>${esc(title)}</b><button class="win-x">×</button></div><div class="win-b">${bodyHTML}</div>`;
      $('#wins').appendChild(w);
      return w;
    },
    // 바텀시트 패널
    panel(html, onClose) {
      const p = $('#panel'), inn = $('#panelIn');
      inn.innerHTML = html; p.classList.add('on');
      const close = () => { p.classList.remove('on'); inn.innerHTML = ''; p.onclick = null; onClose && onClose(); };
      p.onclick = (e) => { if (e.target === p) close(); };
      inn.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { SFX.blip(); close(); });
      return { el: inn, close };
    },
    closePanel() { const p = $('#panel'); if (p.classList.contains('on')) { p.classList.remove('on'); $('#panelIn').innerHTML = ''; } },
    fmt(ms) { const s = ms / 1000; const m = Math.floor(s / 60); return String(m).padStart(2, '0') + ':' + (s % 60).toFixed(1).padStart(4, '0'); },
    stamp(d = new Date()) {
      const k = new Date(d.getTime() + 9 * 3600e3);
      const p = (n) => String(n).padStart(2, '0');
      return `${k.getUTCFullYear()}.${p(k.getUTCMonth() + 1)}.${p(k.getUTCDate())} ${p(k.getUTCHours())}:${p(k.getUTCMinutes())}:${p(k.getUTCSeconds())}`;
    },
    loadImg(src) { return new Promise(res => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); },
  };
  window.UI = UI;
})();
