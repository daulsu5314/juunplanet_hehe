// 전체 흐름: 평소 생카 → 착륙 → VOID 침입 → 대화 → 행성 탐험길 열림
(function () {
  const { $, sleep } = UI;
  const C = window.CONFIG, S = window.STORE;

  const foot = document.createElement('div'); foot.className = 'foot'; foot.textContent = C.FOOTER; document.body.appendChild(foot);
  END.stars($('#stars'));
  if (S.myName) $('#crewName').value = S.myName;

  // 소리
  const applyMute = (m) => { SFX.setMuted(m); $('#snd').classList.toggle('off', m); $('#muteBtn').classList.toggle('off', m); S.LS.set('muted', m); };
  applyMute(S.LS.get('muted', false));
  $('#snd').onclick = (e) => { e.stopPropagation(); SFX.unlock(); applyMute(!SFX.muted); };
  $('#muteBtn').onclick = (e) => { e.stopPropagation(); applyMute(!SFX.muted); };
  $('#log').addEventListener('pointerdown', () => { UI.setSkip(true); setTimeout(() => UI.setSkip(false), 60); });

  // 이미 탐험길을 연 대원
  if (S.LS.get('cleared', false)) {
    const r = document.createElement('div'); r.className = 'relink'; r.style.bottom = 'calc(120px + var(--sab))';
    r.innerHTML = '<button id="goEnd" style="color:#c9b8ff">이미 탐험길을 연 대원이라면 ›</button>';
    $('#planet').appendChild(r);
    $('#goEnd').onclick = (e) => { e.stopPropagation(); SFX.unlock(); END.show(S.myName || '하츄'); };
  }

  let step = 0, running = false;
  async function connect() {
    if (step !== 0) return; step = 1;
    SFX.unlock(); SFX.blip();
    try { const de = document.documentElement; (de.requestFullscreen || de.webkitRequestFullscreen).call(de).catch?.(() => {}); } catch (e) {}
    $('#bubbleT').innerHTML = '<small>쭈콩호</small>…1203…1203…<br>교신 연결 중';
    $('#tkFill').style.width = '45%'; $('#pbtn').disabled = true;
    await sleep(1500); SFX.ok();
    $('#bubbleT').innerHTML = '<small>미확인 교신 수신</small>쭈일리언과 하늘이가 신호를 따라 행성 #1203에 착륙합니다. 탐사대원 이름을 정해 주세요.';
    $('#crew').classList.add('on'); $('#pbtn').textContent = '🛬 착륙하기'; $('#pbtn').disabled = false; step = 2;
  }
  async function land() {
    if (running) return;
    const name = ($('#crewName').value || '').trim().slice(0, 10);
    if (!name) { $('#crewName').focus(); $('#crewName').placeholder = '이름을 꼭 정해 주세요!'; SFX.bad(); return; }
    running = true; document.activeElement && document.activeElement.blur();
    S.myName = name;
    const t0 = performance.now();
    await BREACH.collapse(name);
    await BREACH.takeover(name);
    const r = await VOIDCHAT.run();
    const total = performance.now() - t0;
    S.saveMessage(name, r.msg);
    S.LS.set('last', { turns: r.turns, peak: r.peak, lockouts: r.lockouts, total, crack: r.crack }); S.LS.set('cleared', true);
    S.submitClear(name, total);
    // VOID 퇴장 → 복구
    UI.scene('term'); UI.clearLog(); $('#hudLv').innerHTML = '<span class="rec">●</span> VOID@planet1203';
    await UI.line('VOID: …연결을 끊는다.', 'red', 30);
    await sleep(500);
    await UI.line('void@1203:~# cancel wipe --target BIRTHDAY.1203', '', 10);
    await UI.line('  [+] 삭제 예약 취소됨', 'c', 0);
    await UI.line('void@1203:~# release crew/쭈일리언 crew/하늘이', '', 10);
    await UI.line('  [+] 격리 해제', 'c', 0);
    await UI.line('void@1203:~# exit', '', 20);
    await sleep(400); await UI.glitch(500);
    await UI.line('PLANET #1203 · 탐사 경로 재개방 중…', 'big', 20);
    await sleep(900); UI.flash(); SFX.chord();
    await END.show(name);
  }
  $('#pbtn').onclick = (e) => { e.stopPropagation(); if (step === 0) connect(); else if (step === 2) land(); };
  $('#planet').addEventListener('click', (e) => { if (step === 0 && !e.target.closest('.snd') && !e.target.closest('.relink')) connect(); });
  $('#crew').onsubmit = (e) => { e.preventDefault(); land(); };

  window.MAIN = { replay() { try { history.replaceState(null, '', location.pathname); } catch (e) {} location.reload(); } };
})();
