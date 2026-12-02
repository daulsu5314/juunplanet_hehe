// 효과음: 파일 없이 WebAudio로 실제 소리에 가깝게 합성해요
// (기계식 키보드, 사이렌, 전기 지직거림, 충격음, 전원 꺼짐, 확인음 …)
(function () {
  let ctx = null, master = null, comp = null, verb = null, verbIn = null, muted = false;
  const now = () => ctx.currentTime;

  function impulse(sec = 1.6, decay = 3) {
    const len = Math.floor(ctx.sampleRate * sec), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
    return buf;
  }
  function ac() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = .003; comp.release.value = .2;
        master = ctx.createGain(); master.gain.value = .75; master.connect(comp); comp.connect(ctx.destination);
        verb = ctx.createConvolver(); verb.buffer = impulse(); verbIn = ctx.createGain(); verbIn.gain.value = .22; verbIn.connect(verb); verb.connect(master);
      } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  const ok = () => ac() && !muted;
  function noiseBuf(sec) { const len = Math.max(1, Math.floor(ctx.sampleRate * sec)), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; return b; }
  let nb = null; const noiseSrc = (sec) => { if (!nb) nb = noiseBuf(2); const s = ctx.createBufferSource(); s.buffer = nb; s.loop = sec > 2; return s; };
  function env(g, t, a, peak, d, end = .0001) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(end, t + a + d); }
  function out(node, wet = 0) { node.connect(master); if (wet) { const w = ctx.createGain(); w.gain.value = wet; node.connect(w); w.connect(verbIn); } }
  function dist(amount = 30) { const ws = ctx.createWaveShaper(), n = 1024, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * 2 / n - 1; c[i] = (1 + amount) * x / (1 + amount * Math.abs(x)); } ws.curve = c; return ws; }
  function osc(type, f, t, dur, vol, opt = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (opt.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opt.to), t + (opt.slide || dur));
    env(g, t, opt.a || .004, vol, dur); o.connect(g); out(g, opt.wet || 0); o.start(t); o.stop(t + dur + .05); return o;
  }
  function burst(t, dur, vol, type, freq, q = 1, wet = 0) {
    const s = noiseSrc(dur), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    env(g, t, .002, vol, dur); s.connect(f); f.connect(g); out(g, wet); s.start(t, Math.random() * 1.5); s.stop(t + dur + .05);
  }

  let lastKey = 0, humNodes = null;
  window.SFX = {
    unlock() { ac(); },
    setMuted(m) { muted = m; if (m) this.humStop(); },
    get muted() { return muted; },
    // 기계식 키보드: 딸깍 + 바닥 울림
    key() {
      if (!ok()) return; const t = now(); if (t - lastKey < .028) return; lastKey = t;
      const p = .85 + Math.random() * .3;
      burst(t, .018, .09, 'bandpass', 3800 * p, 2.5);
      burst(t + .004, .03, .05, 'bandpass', 1400 * p, 1.2);
      osc('sine', 190 * p, t, .045, .05, { to: 120 * p });
    },
    // 화면 버튼: 짧고 단단한 클릭
    blip() { if (!ok()) return; const t = now(); burst(t, .012, .12, 'highpass', 2500, .7); osc('triangle', 1250, t, .06, .07, { to: 900, wet: .2 }); },
    // 확인: 맑은 디지털 차임 두 음
    ok() { if (!ok()) return; const t = now(); osc('sine', 1046, t, .35, .12, { wet: .5 }); osc('sine', 1568, t + .09, .45, .1, { wet: .5 }); osc('triangle', 2093, t + .09, .2, .03, { wet: .5 }); },
    // 오류: 찌그러진 저음 버저
    bad() {
      if (!ok()) return; const t = now(); const o = ctx.createOscillator(), g = ctx.createGain(), d = dist(60), f = ctx.createBiquadFilter();
      o.type = 'square'; o.frequency.setValueAtTime(110, t); o.frequency.setValueAtTime(98, t + .12); f.type = 'lowpass'; f.frequency.value = 1800;
      env(g, t, .005, .14, .3); o.connect(d); d.connect(f); f.connect(g); out(g, .1); o.start(t); o.stop(t + .4);
    },
    // 전기 지직: 불규칙한 스파크 + 끊기는 잡음
    glitch() {
      if (!ok()) return; const t = now();
      for (let i = 0; i < 9; i++) { const dt = Math.random() * .22; burst(t + dt, .008 + Math.random() * .02, .12 + Math.random() * .12, 'highpass', 2000 + Math.random() * 5000, .8); }
      const o = ctx.createOscillator(), g = ctx.createGain(), d = dist(80); o.type = 'sawtooth'; o.frequency.setValueAtTime(60 + Math.random() * 60, t);
      g.gain.setValueAtTime(.0001, t); for (let k = 0; k < 6; k++) { const tt = t + k * .035; g.gain.setValueAtTime(Math.random() < .5 ? .07 : .0001, tt); } g.gain.setValueAtTime(.0001, t + .24);
      o.connect(d); d.connect(g); out(g); o.start(t); o.stop(t + .26);
    },
    // 경보 사이렌: 오르내리는 경보 + 찌그러짐
    alarm() {
      if (!ok()) return; const t = now(), dur = 1.3;
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), d = dist(20), f = ctx.createBiquadFilter();
      o.type = 'sawtooth'; o2.type = 'square'; f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = .7;
      for (let k = 0; k < 4; k++) { const tt = t + k * dur / 4; o.frequency.setValueAtTime(640, tt); o.frequency.linearRampToValueAtTime(1180, tt + dur / 8); o.frequency.linearRampToValueAtTime(640, tt + dur / 4); }
      o2.frequency.value = 3; const lg = ctx.createGain(); lg.gain.value = 10; o2.connect(lg); lg.connect(o.frequency);
      env(g, t, .02, .11, dur); o.connect(d); d.connect(f); f.connect(g); out(g, .25); o.start(t); o2.start(t); o.stop(t + dur + .1); o2.stop(t + dur + .1);
    },
    // 미션 등장: 짧고 낮은 '툭' + 데이터 클릭 (튀는 소리 없이)
    mission() { if (!ok()) return; const t = now(); osc('sine', 82, t, .22, .22, { to: 60 }); burst(t, .02, .1, 'bandpass', 2600, 2); burst(t + .05, .015, .06, 'bandpass', 3400, 2); },
    // 승리: 반짝이는 상승 아르페지오
    win() { if (!ok()) return; const t = now(); [784, 988, 1175, 1568, 1976].forEach((f, i) => { osc('sine', f, t + i * .07, .6, .09, { wet: .7 }); osc('triangle', f * 2, t + i * .07, .2, .02, { wet: .7 }); }); },
    // 충격: 묵직한 저음 + 먼지 + 잔향
    boom() {
      if (!ok()) return; const t = now();
      osc('sine', 120, t, 1.1, .5, { to: 32, slide: .9, wet: .4 });
      osc('triangle', 60, t, .6, .25, { to: 28 });
      burst(t, .9, .35, 'lowpass', 900, .7, .5);
      burst(t, .05, .25, 'highpass', 3000, .7);
    },
    // CRT 전원 꺼짐: 고음 휘이익 + 툭
    crt() { if (!ok()) return; const t = now(); osc('sine', 9000, t, .45, .05, { to: 400, slide: .4 }); burst(t + .4, .06, .3, 'lowpass', 600, .7, .3); },
    // 따뜻한 화음 패드
    chord() { if (!ok()) return; const t = now(); [261.6, 329.6, 392, 523.3, 659.3].forEach((f, i) => { osc('sine', f, t + i * .05, 2.4, .06, { a: .3, wet: .8 }); osc('triangle', f * 1.003, t + i * .05, 2.2, .025, { a: .3, wet: .8 }); }); },
    // 전기 험: 60Hz 웅 + 배음 + 아주 작은 잡음
    hum() {
      if (!ok() || humNodes) return; const t = now(); const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.05, t + .6);
      const os = [60, 120, 180, 240].map((f, i) => { const o = ctx.createOscillator(); o.type = i ? 'sine' : 'sawtooth'; o.frequency.value = f; const og = ctx.createGain(); og.gain.value = [.5, .35, .2, .12][i]; o.connect(og); og.connect(g); o.start(t); return o; });
      const n = noiseSrc(9), nf = ctx.createBiquadFilter(), ng = ctx.createGain(); n.loop = true; nf.type = 'highpass'; nf.frequency.value = 4000; ng.gain.value = .08; n.connect(nf); nf.connect(ng); ng.connect(g); n.start(t);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; g.connect(lp); out(lp);
      humNodes = { g, os, n };
    },
    humStop() { if (!humNodes || !ctx) return; const t = now(); const h = humNodes; humNodes = null; h.g.gain.cancelScheduledValues(t); h.g.gain.setValueAtTime(h.g.gain.value, t); h.g.gain.exponentialRampToValueAtTime(.0001, t + .3); setTimeout(() => { h.os.forEach(o => { try { o.stop(); } catch (e) {} }); try { h.n.stop(); } catch (e) {} }, 400); },
    buzz(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} },
  };
})();
