// VOID 침입: 생카 화면이 무너지고 터미널이 장악돼요
(function () {
  const { $, sleep, esc } = UI;
  const C = window.CONFIG;

  // ---------- 도구 ----------
  function themeColor(c) { const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', c); }
  async function redPulse(n = 6) { for (let i = 0; i < n; i++) { themeColor(i % 2 ? '#000000' : '#ff2d55'); await sleep(110); } themeColor('#000000'); }
  async function ghostType(el, text, speed = 90) { for (let i = 0; i <= text.length; i++) { el.value = text.slice(0, i); SFX.key(); await sleep(speed + Math.random() * 60); } }
  async function ghostErase(el, speed = 40) { while (el.value.length) { el.value = el.value.slice(0, -1); SFX.key(); await sleep(speed); } }
  let lockOn = false;
  function lockBack(on) {
    lockOn = on;
    if (on) { try { history.pushState(null, '', location.pathname + location.search + '#locked'); } catch (e) {} }
    else if (location.hash === '#locked') { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  }
  addEventListener('popstate', () => { if (!lockOn) return; try { history.pushState(null, '', location.pathname + location.search + '#locked'); } catch (e) {} UI.toast('ACCESS DENIED · 뒤로 갈 수 없어'); SFX.bad(); SFX.buzz(120); });
  async function tear(el, ms = 700) {
    if (UI.reduced) return sleep(ms);
    const end = performance.now() + ms;
    while (performance.now() < end) {
      const a = Math.random() * 100, b = a + 3 + Math.random() * 18;
      el.style.clipPath = `polygon(0 0,100% 0,100% ${a}%,0 ${a}%,0 ${b}%,100% ${b}%,100% 100%,0 100%)`;
      el.style.transform = `translateX(${(Math.random() - .5) * 24}px)`; el.style.filter = `hue-rotate(${Math.random() * 360}deg) contrast(1.6)`;
      await sleep(45);
    }
    el.style.clipPath = ''; el.style.transform = ''; el.style.filter = '';
  }
  function deviceInfo() {
    const ua = navigator.userAgent || ''; let os = 'UNKNOWN OS';
    if (/iPhone/.test(ua)) os = 'iPhone · iOS ' + ((ua.match(/OS (\d+)_(\d+)/) || []).slice(1, 3).join('.') || '');
    else if (/iPad/.test(ua)) os = 'iPad · iPadOS'; else if (/Android/.test(ua)) os = 'Android ' + ((ua.match(/Android ([\d.]+)/) || [])[1] || '');
    else if (/Mac OS X/.test(ua)) os = 'macOS'; else if (/Windows/.test(ua)) os = 'Windows'; else if (/Linux/.test(ua)) os = 'Linux';
    let br = 'Browser';
    if (/KAKAOTALK/i.test(ua)) br = 'KakaoTalk In-App'; else if (/Instagram/.test(ua)) br = 'Instagram In-App'; else if (/Twitter/i.test(ua)) br = 'X In-App';
    else if (/SamsungBrowser/.test(ua)) br = 'Samsung Internet'; else if (/CriOS|Chrome/.test(ua)) br = 'Chrome'; else if (/Safari/.test(ua)) br = 'Safari';
    return { os, br, scr: `${screen.width}x${screen.height} @${(devicePixelRatio || 1).toFixed(1)}x`, time: UI.stamp() };
  }
  const BANNER = [
    '██╗   ██╗ ██████╗ ██╗██████╗ ',
    '██║   ██║██╔═══██╗██║██╔══██╗',
    '██║   ██║██║   ██║██║██║  ██║',
    '╚██╗ ██╔╝██║   ██║██║██║  ██║',
    ' ╚████╔╝ ╚██████╔╝██║██████╔╝',
    '  ╚═══╝   ╚═════╝ ╚═╝╚═════╝ ',
  ].join('\n');
  const ts = (() => { let t = 0; return () => { t += Math.random() * .06 + .004; return '[' + t.toFixed(6).padStart(12, ' ') + ']'; }; })();
  async function progress(label, ms = 1400, cls = '') {
    const el = await UI.line('', cls, 0); const W = 20, t0 = performance.now();
    while (true) { const k = Math.min(1, (performance.now() - t0) / ms), n = Math.round(k * W); el.textContent = `${label} [${'█'.repeat(n)}${'░'.repeat(W - n)}] ${String(Math.round(k * 100)).padStart(3)}%`; if (Math.random() < .3) SFX.key(); if (k >= 1) break; await sleep(40); }
  }
  function wipeLeft() { const ms = Date.parse(C.WIPE_AT) - Date.now(); return ms > 0 ? ms : 12 * 60e3 + 3e3; }
  const hms = (ms) => { const s = Math.floor(ms / 1000), d = Math.floor(s / 86400); const t = `${String(Math.floor(s / 3600) % 24).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; return d ? `${d}D ${t}` : t; };

  // ---------- 1. 생카가 무너져요 ----------
  async function collapse(name) {
    const pl = $('#planet'), ufo = $('#ufo'), bub = $('#bubble'), bt = $('#bubbleT'), btn = $('#pbtn'), inp = $('#crewName');
    lockBack(true);
    btn.disabled = true;
    bt.innerHTML = `<small>쭈콩호 · 착륙 시퀀스</small>${esc(name)} 대원, 착륙 준비 완료!<br>행성 #1203에 내려갈게 🛸`;
    $('#tkFill').style.width = '100%'; $('#tkDot').classList.add('on'); SFX.ok();
    btn.textContent = '🛬 착륙 중…';
    await sleep(2200);
    // 이상 징후
    SFX.glitch(); ufo.classList.add('glitch'); await sleep(300); ufo.classList.remove('glitch');
    bt.innerHTML = `<small>쭈콩호 · 착륙 시퀀스</small>어…? 잠깐, 신호가 이상해`;
    await sleep(1400);
    ufo.classList.add('glitch'); SFX.glitch(); SFX.buzz(60);
    bt.innerHTML = `<small>쭈콩호 · ▓▓▓▓</small>${esc(name)} 대원… 뭔가 들어오고 있어<br>도망ㅊ`;
    await sleep(1500);
    // 이름이 저절로 바뀌어요
    $('#crew').classList.add('on'); inp.value = name;
    await sleep(300); await ghostErase(inp, 45); await sleep(400); await ghostType(inp, 'VOID', 180);
    bub.classList.add('bad'); ufo.classList.remove('glitch'); ufo.classList.add('caught');
    bt.innerHTML = '<small>UNKNOWN</small>내가 누군지 알아?';
    SFX.glitch(); SFX.buzz(80);
    await sleep(1600);
    bt.innerHTML = `<small>VOID</small>나는 VOID.<br>${esc(name)}, 너의 정보를 지우러 왔다.`;
    SFX.alarm(); redPulse(6); SFX.buzz([100, 60, 100]);
    await sleep(2200);
    pl.classList.add('corrupt');
    const texts = [bt, btn, ...pl.querySelectorAll('.tk-h span, .crew label')]; const G = '█▓▒░#@$%&01<>/\\';
    for (let f = 0; f < 7; f++) { texts.forEach(t => { t.textContent = [...t.textContent].map(c => (c === ' ' || Math.random() < .45 ? c : G[Math.floor(Math.random() * G.length)])).join(''); }); if (f % 2 === 0) UI.glitch(80); await sleep(100); }
    await tear(pl, 700);
    pl.classList.remove('corrupt'); pl.classList.add('crt-off'); SFX.crt(); await sleep(560);
    UI.scene('term'); pl.classList.remove('crt-off');
  }

  // ---------- 2. 터미널 장악 ----------
  async function takeover(name) {
    UI.clearLog(); $('#hudLv').textContent = ''; $('#hudTime').textContent = '';
    const cur = UI.html('<span class="cursor"></span>'); await sleep(1300); cur.remove();
    SFX.hum();
    const boot = ['VOID kernel 0.0.0-null #1 SMP', 'mount: /planet1203 → /dev/void (rw, hijacked)', 'crew_comm: link severed', 'systemd[1]: Stopped Birthday Party Service.', 'systemd[1]: Started VOID Occupation.', 'audit: type=VOID msg=\'op=takeover target=PLANET#1203 res=success\''];
    for (const b of boot) { UI.line(`${ts()} ${b}`, 'dim', 0); SFX.key(); await sleep(80 + Math.random() * 90); }
    await sleep(250);
    UI.html(`<pre class="ascii red-ascii">${BANNER}</pre>`); SFX.boom(); UI.flash();
    await UI.line('        PLANET #1203 · 시스템 장악 완료', 'red', 14);
    $('#hudLv').innerHTML = '<span class="rec">●</span> VOID@planet1203';
    await sleep(400);
    const d = deviceInfo();
    await UI.line('void@1203:~# whoami --visitor', '', 12);
    for (const [k, v] of [['DEVICE', d.os], ['CLIENT', d.br], ['DISPLAY', d.scr], ['LOCAL TIME', d.time], ['CREW NAME', name]]) { UI.html(`<span class="dim">  ${k.padEnd(11, ' ')}</span><span class="y">${esc(v)}</span>`); SFX.key(); await sleep(130); }
    await UI.line('void@1203:~# ls /planet1203/', '', 12);
    for (const f of ['party/          생일 파티 준비 데이터', 'gallery/        사진 1,203장', 'messages/       하츄 교신 기록', 'crew/쭈일리언.png', 'crew/하늘이.png', 'BIRTHDAY.1203   ★ 핵심 파일']) { UI.line('  ' + f, f.includes('★') ? 'y' : 'dim', 0); SFX.key(); await sleep(140); }
    await UI.line('void@1203:~# isolate --target crew/쭈일리언', '', 12);
    await progress('  잡아 두는 중', 1200);
    const cage = UI.win('QUARANTINE · 쭈일리언', `<div class="bars"><img class="cage" src="assets/juilien.png"></div><div style="color:#ff2d55;margin-top:4px">● 격리됨 · 교신 차단</div>`, { x: innerWidth * .2, y: innerHeight * .3 });
    cage.querySelector('.win-x').onclick = () => { SFX.bad(); UI.toast('ACCESS DENIED · 풀어 줄 권한이 없어'); };
    SFX.alarm(); SFX.buzz([80, 40, 80]); redPulse(4);
    await sleep(1800);
    await UI.line('void@1203:~# schedule wipe --target BIRTHDAY.1203 --at "12.03 00:00"', '', 10);
    await UI.line('  [+] 생일 데이터 삭제 예약 완료', 'red', 0);
    await sleep(800);
    cage.remove();
    // 삭제 카운트다운 화면
    const frame = document.createElement('div'); frame.className = 'compromised'; frame.innerHTML = '<div>⚠ PLANET #1203 OCCUPIED</div>'; document.body.appendChild(frame);
    const w = document.createElement('div'); w.className = 'wipe';
    w.innerHTML = `<div class="wt">⚠ BIRTHDAY DATA WIPE</div><div class="wn clock">${hms(wipeLeft())}</div><div class="wl">target: BIRTHDAY.1203 · party/ · gallery/ · messages/</div><div class="wb"><i style="width:0"></i></div>`;
    document.body.appendChild(w); SFX.alarm();
    const t0 = performance.now();
    while (performance.now() - t0 < 3600) { w.querySelector('.wn').textContent = hms(wipeLeft()); w.querySelector('.wb i').style.width = Math.min(100, (performance.now() - t0) / 36) + '%'; await sleep(200); }
    await UI.glitch(500); w.remove(); frame.remove();
    UI.clearLog(); SFX.humStop(); $('#hudLv').textContent = '';
    await sleep(1200);
    lockBack(false);
  }

  window.BREACH = { collapse, takeover, wipeLeft, hms, redPulse, themeColor };
})();
