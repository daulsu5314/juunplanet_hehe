// 탐험길 열림 · 퇴치 인증 카드 · 랭킹
(function () {
  const { $, sleep, esc } = UI;
  const C = window.CONFIG, S = window.STORE;

  function stars(host) {
    host.innerHTML = '';
    for (let i = 0; i < 46; i++) { const s = document.createElement('i'); if (Math.random() < .5) s.className = 's'; s.style.left = Math.random() * 100 + '%'; s.style.top = Math.random() * 100 + '%'; s.style.animationDelay = (Math.random() * 3) + 's'; host.appendChild(s); }
  }
  function sparkle(el, n = 14) {
    const r = el.getBoundingClientRect();
    for (let i = 0; i < n; i++) { const s = document.createElement('div'); s.className = 'sparkle'; s.textContent = Math.random() < .5 ? '✦' : '★'; s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px'; s.style.setProperty('--dx', (Math.random() - .5) * 260 + 'px'); s.style.setProperty('--dy', (Math.random() - .5) * 260 + 'px'); document.body.appendChild(s); setTimeout(() => s.remove(), 1700); }
  }

  async function show(name) {
    UI.scene('end');
    const e = $('#end');
    e.innerHTML = `<div class="stars" id="eStars"></div>
      <div class="ufo-wrap"><img class="ufo" id="eUfo" src="assets/juilien.png" alt="쭈일리언" style="opacity:0;transform:translateY(-60px);transition:all 1.2s cubic-bezier(.2,.9,.3,1.2)"></div>
      <div class="bubble" id="eBub"><span id="eT"></span><span class="tap" id="eTap"></span></div>
      <div class="end-btns" id="eBtns" style="opacity:0;pointer-events:none;transition:opacity .6s">
        <div class="open-at">${esc(C.PLANET_OPEN_TEXT)}</div>
        <button class="pbtn" id="eGo" type="button">🛸 PLANET #1203 가 보기</button>
        <div class="end-row"><button id="eCard">퇴치 인증</button><button id="eRank">랭킹</button><button id="eAgain">다시 하기</button></div>
      </div>`;
    stars($('#eStars'));
    await sleep(500);
    const ufo = $('#eUfo'); ufo.style.opacity = 1; ufo.style.transform = 'none'; SFX.win(); setTimeout(() => sparkle(ufo), 700);
    const lines = [
      `${name} 대원!! 😭 풀려났다!`,
      `VOID가 물러갔어. 덕분에 이제 행성 #1203 탐험을 하러 갈 수 있게 됐어 💜`,
      `생일 데이터도 전부 무사해. 파티 준비도 그대로야!`,
      `그리고… VOID가 사라지기 전에 마지막 교신을 하나 남겼어.`,
      `"생일 축하한다. …내일 나도 보러 가겠다."`,
      `내일 탑승권 챙겨서 12시 3분에 와 줘, ${name} 대원 🎫🛸`,
    ];
    const t = $('#eT'), tap = $('#eTap'), bub = $('#eBub');
    for (const l of lines) {
      t.textContent = ''; tap.textContent = '';
      for (let i = 0; i < l.length; i++) { t.textContent = l.slice(0, i + 1); if (i % 3 === 0) SFX.key(); await sleep(30); }
      tap.textContent = '톡 ▸';
      await new Promise(r => bub.onclick = r); SFX.blip();
    }
    tap.textContent = '';
    const btns = $('#eBtns'); btns.style.opacity = 1; btns.style.pointerEvents = 'auto';
    // 오픈 시각 전에는 절대 이동하지 않아요. 링크 주소도 오픈 뒤에야 만들어요
    $('#eGo').onclick = () => {
      const left = Date.parse(C.PLANET_OPEN_AT) - Date.now();
      if (left > 0) {
        SFX.bad(); UI.shake(bub);
        const d = Math.floor(left / 86400e3), h = Math.floor(left / 3600e3) % 24, m = Math.floor(left / 60000) % 60;
        t.innerHTML = `아직 사이트가 오픈되지 않았습니다 🛸<br><small style="font-size:.75em;color:#8a6aa8">12월 3일 오후 12시 3분에 열려요 · ${d ? d + '일 ' : ''}${h}시간 ${m}분 남음</small>`;
        tap.textContent = '';
        return;
      }
      SFX.blip();
      const a = document.createElement('a'); a.href = C.PLANET_URL; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    };
    $('#eCard').onclick = () => { SFX.blip(); card(); };
    $('#eRank').onclick = () => { SFX.blip(); rank(); };
    $('#eAgain').onclick = () => { SFX.blip(); MAIN.replay(); };
  }

  // ---------- 퇴치 인증 카드 ----------
  async function make() {
    try { await document.fonts.ready; } catch (e) {}
    const W = 1080, H = 1440, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    const bg = g.createRadialGradient(W / 2, 340, 50, W / 2, 600, 1300); bg.addColorStop(0, '#3e2185'); bg.addColorStop(.45, '#2c1666'); bg.addColorStop(1, '#170b38'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { g.fillStyle = Math.random() < .5 ? '#ffffff' : '#9a86c9'; g.globalAlpha = .5 + Math.random() * .5; const sz = 4 + Math.random() * 4; g.fillRect(Math.random() * W, Math.random() * H, sz, sz); } g.globalAlpha = 1;
    const P = (t, x, y, size, col, font = 'Jua', align = 'left') => { g.font = `${size}px ${font}`; g.fillStyle = col; g.textAlign = align; g.fillText(t, x, y); };
    const wrap = (text, x, y, maxW, lh, size, col, maxLines = 2) => {
      g.font = `${size}px Jua`; g.fillStyle = col; g.textAlign = 'left';
      let line = '', lines = 0;
      for (const ch of [...(text || '—')]) {
        if (g.measureText(line + ch).width > maxW) { lines++; if (lines >= maxLines) { g.fillText(line.slice(0, -1) + '…', x, y); return y + lh; } g.fillText(line, x, y); line = ch; y += lh; }
        else line += ch;
      }
      g.fillText(line, x, y); return y + lh;
    };
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    P('PLANET #1203 · INCIDENT REPORT', W / 2, 96, 34, '#c9b8ff', '"Bebas Neue"', 'center');
    P('VOID 퇴치 완료', W / 2, 182, 80, '#ffffff', 'Jua', 'center');
    const im = await UI.loadImg('assets/juilien.png'); if (im) { g.imageSmoothingEnabled = false; g.drawImage(im, W / 2 - 140, 210, 280, 280); }
    const top = 520, ch = 840;
    g.fillStyle = '#120833'; rr(80, top + 14, W - 160, ch, 40); g.fill(); g.fillStyle = '#fff7f0'; rr(80, top, W - 160, ch, 40); g.fill();
    const name = S.myName || '하츄', last = S.LS.get('last', null) || {}, best = S.LS.get('best_ms', null);
    const X = 140, MW = W - 280;
    P('탐사대원', X, top + 70, 28, '#8a6aa8'); P(name, X, top + 128, 58, '#2a1a40');
    [['퇴치 시간', best != null ? UI.fmt(best) : '--:--'], ['대화', (last.turns || 0) + '번'], ['최고 의심도', Math.round(last.peak || 0) + '%'], ['역해킹', (last.lockouts || 0) + '번']]
      .forEach(([k, v], i) => { const x = X + i * 200; P(k, x, top + 200, 24, '#8a6aa8'); P(v, x, top + 244, 36, i === 0 ? '#e9487a' : '#2a1a40'); });
    g.fillStyle = '#e8dcf5'; g.fillRect(X, top + 275, MW, 3);
    let y = top + 330;
    const ck = last.crack || {}, code = String(ck.code || '????');
    P('VOID 코어 크랙', X, y, 26, '#8a6aa8');
    g.fillStyle = '#120833'; rr(X, y + 24, MW, 150, 24); g.fill();
    P('root@void:~# crack VOID_CORE.key', X + 34, y + 70, 24, '#7dffb0', '"Share Tech Mono"');
    [...code].forEach((d, i) => { const bx = X + 34 + i * 92; g.strokeStyle = '#7dffb0'; g.lineWidth = 3; rr(bx, y + 92, 72, 66, 12); g.stroke(); P(d, bx + 36, y + 142, 46, '#7dffb0', '"Share Tech Mono"', 'center'); });
    P('ACCESS', X + MW - 34, y + 120, 34, '#7dffb0', '"Bebas Neue"', 'right'); P(`GRANTED · ${ck.tries || '-'}회 시도`, X + MW - 34, y + 156, 26, '#7dffb0', 'Jua', 'right');
    y += 230;
    P('주은이에게 남긴 말', X, y, 26, '#e9487a'); wrap(S.LS.get('my_msg', ''), X, y + 60, MW, 58, 46, '#2a1a40', 4);
    // 도장
    g.save(); g.translate(W - 240, top + 100); g.rotate(-.2); g.strokeStyle = '#e9487a'; g.lineWidth = 7; rr(-130, -50, 260, 100, 18); g.stroke(); P('EXPLORATION', 0, -4, 34, '#e9487a', '"Bebas Neue"', 'center'); P('UNLOCKED', 0, 36, 34, '#e9487a', '"Bebas Neue"', 'center'); g.restore();
    P(`${UI.stamp()} · 12.03 JUUN DAY`, W / 2, H - 34, 26, '#c9b8ff', 'Jua', 'center');
    return cv;
  }
  async function card() {
    const pn = UI.panel(`<div class="p-h"><b>VOID 퇴치 인증</b><button class="p-x" data-close>×</button></div><div class="p-sub">카드 만드는 중…</div>`);
    const cv = await make(); const url = cv.toDataURL('image/png');
    pn.el.innerHTML = `<div class="p-h"><b>VOID 퇴치 인증</b><button class="p-x" data-close>×</button></div><img class="card-img" src="${url}" alt="퇴치 인증 카드"><div class="p-sub">이미지를 길게 눌러 저장할 수도 있어요.</div><div class="btn-row"><button class="gbtn" id="kSave">저장</button><button class="gbtn" id="kShare">공유</button></div>`;
    pn.el.querySelector('[data-close]').onclick = () => UI.closePanel();
    $('#kSave').onclick = () => { const a = document.createElement('a'); a.href = url; a.download = 'void_1203.png'; document.body.appendChild(a); a.click(); a.remove(); };
    $('#kShare').onclick = async () => {
      const text = `VOID를 물리치고 행성 #1203 탐험길을 열었다 🛸 ${location.href.split('#')[0]}`;
      try { const blob = await new Promise(r => cv.toBlob(r, 'image/png')); const file = new File([blob], 'void_1203.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); return; } if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      try { await navigator.clipboard.writeText(text); UI.toast('문구를 복사했어요. 이미지는 길게 눌러 저장해 주세요', 3000); } catch (e) { UI.toast('이미지를 길게 눌러 저장해 주세요'); }
    };
  }
  async function rank() {
    const pn = UI.panel(`<div class="p-h"><b>퇴치 시간 TOP 10</b><button class="p-x" data-close>×</button></div><div class="p-sub">불러오는 중…</div>`);
    const list = await S.topClears(); const me = S.myName;
    pn.el.innerHTML = `<div class="p-h"><b>퇴치 시간 TOP 10</b><button class="p-x" data-close>×</button></div>
      <div class="p-sub">착륙부터 VOID를 설득할 때까지 걸린 시간이에요.${S.LS.get('best_ms', null) != null ? ` 내 최고 기록 <b style="color:#ffd60a">${UI.fmt(S.LS.get('best_ms'))}</b>` : ''}</div>
      <ol class="rank">${list.map((x, i) => `<li class="${x.name === me ? 'me' : ''}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span style="flex:1">${esc(x.name)}</span><span>${UI.fmt(x.ms)}</span></li>`).join('') || '<li>아직 기록이 없어요</li>'}</ol>
      ${S.DEMO ? '<div class="p-sub" style="margin-top:10px;color:#0b5d2c">데모 모드: 다른 대원 기록은 예시예요</div>' : ''}`;
    pn.el.querySelector('[data-close]').onclick = () => UI.closePanel();
  }
  window.END = { show, card, rank, stars };
})();
