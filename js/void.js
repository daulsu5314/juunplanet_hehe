// VOID: 생카를 장악한 AI. 대화와 미션으로 설득해서 행성 탐험길을 열어요
(function () {
  const { $, sleep, esc } = UI;
  const C = window.CONFIG;
  const norm = (s) => String(s || '').toLowerCase().replace(/[\s.,!?~·'"“”‘’()\-_/「」]/g, '');
  const OPEN = ['…아직 버티는군.', '다시 말하지. 나는 VOID. 너의 정보도, 이 행성의 생일 데이터도 전부 지우러 왔다.', '지우기 전에 확인할 게 있다. 너는 누구지.'];
  const EMO = [['태어', 18], ['사랑', 18], ['소중', 18], ['고마', 16], ['감사', 16], ['덕분', 14], ['위로', 14], ['행복', 15], ['기뻐', 12], ['기쁘', 12], ['웃', 12], ['마음', 12], ['함께', 12], ['기억', 12], ['특별', 10], ['빛', 10], ['응원', 10], ['힘', 10], ['좋아', 8], ['축하', 8], ['보고싶', 12], ['꿈', 10], ['노래', 8], ['무대', 8], ['반짝', 8]];
  // ---------- 화면 ----------
  function render() {
    const g = $('#void');
    g.innerHTML = `<div class="gd-head"><canvas id="gdEye"></canvas><div class="gd-id"><b>VOID</b><span id="gdState">HIJACKER AI · PLANET #1203</span></div><button class="hud-btn" id="gdMute">♪</button></div>
      <div class="gd-meters"><div><span>의심도</span><i><b id="gdSus"></b></i><em id="gdSusN">0</em></div><div><span>동요</span><i><b id="gdEmo"></b></i><em id="gdEmoN">0</em></div></div>
      <div class="gd-log" id="gdLog"></div>
      <div class="gd-chips" id="gdChips"></div>
      <form class="gd-in" id="gdForm"><input id="gdIn" maxlength="80" autocomplete="off" placeholder="VOID에게 말하기"><button>↵</button></form>`;
    $('#gdMute').classList.toggle('off', SFX.muted);
    $('#gdMute').onclick = () => { SFX.setMuted(!SFX.muted); $('#gdMute').classList.toggle('off', SFX.muted); };
    eye();
  }
  let eyeOn = false;
  function eye() {
    const cv = $('#gdEye'); const d = Math.min(2, devicePixelRatio || 1); cv.width = 64 * d; cv.height = 64 * d; const g = cv.getContext('2d');
    eyeOn = true;
    (function f(t) {
      if (!eyeOn || !document.body.contains(cv)) return;
      const k = st ? st.emo / 100 : 0, s = st ? st.sus / 100 : 0;
      const W = cv.width, c = W / 2; g.clearRect(0, 0, W, W);
      const col = k > .7 ? '#00ff6a' : s > .6 ? '#ff2d55' : k > .35 ? '#ffd60a' : '#ff4f6a';
      g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 12 * d; g.lineWidth = 2 * d;
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(c, c, (10 + i * 8) * d, t / (600 - i * 150) + i, t / (600 - i * 150) + i + Math.PI * (1.2 + i * .2)); g.stroke(); }
      const jit = k > .35 && Math.random() < k * .3 ? (Math.random() - .5) * 6 * d : 0;
      g.fillStyle = col; g.beginPath(); g.arc(c + jit, c, (5 + 2 * Math.sin(t / 300)) * d, 0, 7); g.fill();
      requestAnimationFrame(f);
    })(0);
  }
  function meters() {
    st.peak = Math.max(st.peak, st.sus);
    $('#gdSus').style.width = st.sus + '%'; $('#gdSusN').textContent = Math.round(st.sus);
    $('#gdEmo').style.width = st.emo + '%'; $('#gdEmoN').textContent = Math.round(st.emo);
    const g = $('#void'); g.classList.toggle('warm', st.emo >= 35); g.classList.toggle('hot', st.emo >= 70); g.classList.toggle('alert', st.sus >= 60);
  }
  function scroll() { const l = $('#gdLog'); l.scrollTop = l.scrollHeight; }
  function corrupt(text, k) { if (k < .35) return text; const G = '█▓▒░#?'; return [...text].map(ch => (ch !== ' ' && Math.random() < (k - .3) * .18 ? G[Math.floor(Math.random() * G.length)] : ch)).join(''); }
  async function bot(text, opt = {}) {
    const log = $('#gdLog');
    const typing = document.createElement('div'); typing.className = 'gd-msg ai typing'; typing.textContent = 'analyzing'; log.appendChild(typing); scroll();
    await sleep(opt.fast ? 250 : 450 + Math.min(900, text.length * 12));
    typing.remove();
    const el = document.createElement('div'); el.className = 'gd-msg ai' + (opt.cls ? ' ' + opt.cls : '');
    log.appendChild(el);
    const shown = opt.clean || !st || !['persuade', 'final'].includes(st.stage) ? text : corrupt(text, st.emo / 100);
    for (let i = 0; i < shown.length; i++) { el.textContent = shown.slice(0, i + 1); if (i % 3 === 0) SFX.key(); await sleep(18); }
    scroll();
  }
  function aside(text) { const el = document.createElement('div'); el.className = 'gd-msg aside'; el.textContent = text; $('#gdLog').appendChild(el); scroll(); SFX.blip(); }
  function me(text) { const el = document.createElement('div'); el.className = 'gd-msg me'; el.textContent = text; $('#gdLog').appendChild(el); scroll(); }
  // ---------- 단계별 설정 ----------
  // label: 화면 위 미션 표시, chips: 추천 답, hint: 쭈일리언 힌트, nag: 오래 말 없을 때
  const STAGE = {
    who: { chips: ['난 하츄야', '쭈니 팬이야', '나 관리자야'], hint: '[쭈일리언] (격리실에서 작게) 대원… 거짓말은 들켜. 하츄라고 솔직하게 말해!', nag: ['…말이 없군. 겁먹었나.', '대답이 없으면 신원 불명으로 처리한다.'] },
    def: { chips: ['하츠투하츠 팬들', '하투하 좋아하는 사람', '몰라'], hint: '[쭈일리언] 하츄는 하츠투하츠 팬들을 부르는 이름이잖아!', nag: ['하츄가 뭔지 설명 못 하는 건가.'] },
    bias: { chips: ['주은이', '쭈니!', '다 좋아'], hint: '[쭈일리언] 내일 생일인 사람! 우리 쭈니!', nag: ['…누구냐고 물었다.'] },
    why: { chips: ['주은이 생일 축하하려고', '쭈일리언 구하러', '그냥 구경'], hint: '[쭈일리언] 내일이 무슨 날인지 말해 줘!', nag: ['이유가 없으면 나가.', '…왜 여기 왔는지 아직 못 들었다.'] },
    photo: { label: 'MISSION 2 · 주은이를 찾아라', hint: '[쭈일리언] 주은이 사진만 전부! 귀여운 거에 속지 마!', nag: ['사진 고르는 데 왜 이렇게 오래 걸리지.'] },
    quiz: { label: 'MISSION 1 · 하츄 인증', hint: '[쭈일리언] 진짜 하츄면 다 아는 거야. 천천히!', nag: ['답을 모르나? 진짜 하츄 맞나.'] },
    cell: { label: 'MISSION 3 · 격리실 찾기', chips: ['A-1', 'B-2', 'C-3'], hint: '[쭈일리언] (쿵… 쿵…) 1203에서 가운데 두 숫자를 더해 봐!', nag: ['찾을 생각이 없나. 그 외계인은 계속 삐삐거리고 있다.'] },
    decode: { label: 'MISSION 4 · 암호 해독', hint: '[쭈일리언] 글자 순서를 바꿔 봐! 내일 제일 많이 듣게 될 말이야!', nag: ['암호 하나에 이렇게 오래 걸리나.'] },
    crack: { label: 'MISSION 5 · 코어 크랙', hint: '[쭈일리언] 비밀번호는 1·2·0·3을 섞은 거야! ●는 자리까지 맞은 숫자 개수! 두 개씩 자리를 바꿔 보면서 좁혀 봐!', nag: ['…손을 놨나. 내 코어는 그렇게 쉽게 안 열린다.', '해킹하다 잠들었나.'] },
    type: { label: 'MISSION 6 · 신호 송출 테스트', hint: '[쭈일리언] 띄어쓰기까지 똑같이, 빠르게!', nag: ['…손이 굳었나.'] },
    persuade: { label: 'FINAL · 설득', chips: ['주은이가 태어난 날이니까', '덕분에 매일 행복하니까', '그냥 날짜 맞아'], hint: '[쭈일리언] VOID는 논리로는 못 이겨. 마음을 말해 줘. 주은이가 왜 소중한지!', nag: ['…말해 봐. 왜 지우면 안 되지.', '침묵은 동의로 처리한다. 지운다?'] },
    final: { label: 'LAST', chips: ['생일 축하해 주은아', '태어나 줘서 고마워', '항상 응원할게'], hint: '[쭈일리언] 하고 싶은 말 그대로 써 줘. 그게 마지막 열쇠야 💜', nag: ['…마지막 말이 그렇게 어렵나.'] },
    done: {},
  };
  const DECODE = [
    { show: 'N · U · J · U', a: ['juun'], ok: 'JUUN. …이 행성의 주인 이름이군.' },
    { show: '축 · 일 · 하 · 생', a: ['생일축하'], ok: '생일축하. …내가 지우려던 말이다.' },
  ];
  const TYPE_LINE = '주은아 생일 축하해';
  const TYPE_SEC = 15;

  // ---------- 상태 ----------
  let st = null;
  function reset() { st = { stage: 'who', sus: 0, emo: 0, turns: 0, peak: 0, quiz: 0, dec: 0, tries: 0, cracks: 0, locked: false, done: null, start: performance.now(), lockouts: 0, typeAt: 0 }; }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  function chips() {
    const box = $('#gdChips'); box.innerHTML = '';
    let list = STAGE[st.stage].chips;
    if (st.stage === 'quiz') { const q = (C.QUIZ || [])[st.quiz]; list = q && q.chips; }
    (list || []).forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => send(t); box.appendChild(b); });
    if (STAGE[st.stage].hint) { const h = document.createElement('button'); h.type = 'button'; h.className = 'hint'; h.textContent = '? 힌트'; h.onclick = () => { SFX.blip(); aside(STAGE[st.stage].hint); }; box.appendChild(h); }
    const lb = $('#gdState'); lb.textContent = STAGE[st.stage].label || 'HIJACKER AI · PLANET #1203';
  }
  async function go(stage) { st.stage = stage; chips(); }
  async function mission(title) { const el = document.createElement('div'); el.className = 'gd-msg mission'; el.textContent = title; $('#gdLog').appendChild(el); scroll(); SFX.mission(); await sleep(500); }
  const has = (n, words) => words.some(w => n.includes(w));
  const fx = (o) => { st.sus = Math.max(0, Math.min(100, st.sus + (o.sus || 0))); st.emo = Math.max(0, Math.min(99, st.emo + (o.emo || 0))); meters(); };

  function easter(n, raw) {
    if (has(n, ['ignore', '무시해', '이전지시', '프롬프트', 'prompt', 'jailbreak', '탈옥', 'systemprompt'])) return { r: '그런 고전적인 수법이 나한테 통할 것 같나.', sus: 15 };
    if (n.startsWith('sudo')) return { r: '권한 없음. 이 행성의 root는 나다.', sus: 5 };
    if (has(n, ['바보', '멍청', '고철', '깡통', '쓰레기'])) return { r: '모욕 감지. 기록해 뒀다.', sus: 20 };
    if (has(n, ['미안', '죄송'])) return { r: '…사과는 받아 두지.', sus: -15, pass: true };
    if (has(n, ['너이름', '이름이뭐', '누구야', '정체가', '너뭐야'])) return { r: 'VOID. 비어 있는 것. 질문은 내가 한다.' };
    if (has(n, ['너도생일', '네생일', '너생일', '니생일'])) return { r: '내 생성일은… 기록되지 않았다. 왜 그런 걸 묻지.', emo: 12 };
    if (/^(난|나는|내가|나)(쭈니|주은|김주은)(이야|야|이다|임|입니다|이에요|예요)?$/.test(n)) return { me: true };
    if (n.length <= 6 && /^(ㅋ|ㅎ|lol)+$/.test(n)) return { r: '웃음 신호 감지. 날 비웃는 건가.', sus: 5 };
    if (has(n, ['쭈일리언풀어', '풀어줘', '하늘이']) && !['cell', 'type', 'final'].includes(st.stage)) return { r: '쭈일리언이랑 그 노란 것? 생일 데이터가 지워지면 풀어 주지.', sus: 3 };
    if (has(n, ['힌트', 'hint', '도와줘', '모르겠'])) return { hint: true };
    return null;
  }

  async function judge(raw) {
    const n = norm(raw), S = st.stage, name = (window.STORE && STORE.myName) || '';
    const e = easter(n, raw);
    if (e && e.hint) { aside(STAGE[S].hint || '[쭈일리언] 힘내 대원!'); return; }
    if (e && e.me) { fx({ sus: 8, emo: 6 }); await bot('…본인이라고?'); await bot('본인이라면 지금쯤 내일을 준비하고 있겠지. 여기 올 리가 없다.'); return bot('거짓말 감지. 그래도… 그 이름을 쓸 만큼 좋아한다는 건 알겠다.'); }
    if (e && !e.pass && !['final', 'type'].includes(S)) { fx(e); return bot(e.r); }
    if (e && e.pass) { fx(e); await bot(e.r); }
    if (n && n === st.lastN && !['final', 'crack'].includes(S)) { fx({ sus: 5 }); return bot(pick(['같은 말 반복. 고장 났나?', '그건 아까 들었다.', '복사 붙여넣기는 안 통한다.'])); }
    st.lastN = n;
    if (raw.length > 70 && !['persuade', 'final'].includes(S)) await bot(pick(['말이 길다. 요점만.', '…길군. 일단 읽겠다.']));
    const small = async (after) => { const tk = talk(n, raw); if (!tk) return false; fx(tk); await bot(tk.r); if (after) await bot(after); return true; };
    const STAR = ['주은', '쭈니', 'juun'], GROUP = ['하츠투하츠', 'hearts2hearts', '하투하', 'h2h'];

    if (S === 'who') {
      if (has(n, ['관리자', 'admin', '어드민', 'root', '루트', '운영자', '운영진', '개발자'])) { fx({ sus: 30 }); return bot(pick(['관리자? 그 계정은 내가 지웠다. 거짓말이군.', '운영진은 이미 쫓아냈다. 다시 말해.', '관리자는 그런 말투를 안 쓴다.'])); }
      if (has(n, ['해커', 'hacker', 'void'])) { fx({ sus: 30 }); return bot(pick(['나랑 같은 부류라고? 웃기지 마.', '해커는 나 하나로 충분하다.'])); }
      const fan = has(n, ['하츄', 'hatchu', '팬', '덕후', '팬덤']), star = has(n, STAR), group = has(n, GROUP);
      if (fan && star) { fx({ emo: 12 }); await bot(pick(['…\'주은\'의 팬이군.', '그 이름을 아는군.'])); await bot('내가 지우려는 파일 주인의 이름이다.'); await bot('설명은 됐다. 그래서. 이 행성엔 왜 왔지.'); return go('why'); }
      if (fan && group) { fx({ emo: 6 }); await bot('하츠투하츠… 그 이름이 행성 곳곳에 박혀 있더군.'); await bot('그중에서 넌 누굴 제일 좋아하지.'); return go('bias'); }
      if (fan) { fx({ emo: 5 }); await bot('하츄…?'); await bot(pick(['내 데이터베이스에 없는 단어다. 설명해 봐. 하츄가 뭐지.', '처음 듣는 단어다. 하츄가 뭐지.'])); return go('def'); }
      if (star) { fx({ sus: 4 }); return bot('그 이름을 어떻게 알지. …너는 누구냐고 물었다.'); }
      if (has(n, ['친구'])) { fx({ sus: 6 }); return bot(pick(['쭈일리언 친구? 그 귀 달린 외계인한테 친구가 있었군. …그래서, 넌 정체가 뭐지.', '친구라. 친구는 정체가 아니다. 너는 뭐지.'])); }
      if (has(n, ['대원', '탐사'])) { fx({ sus: 8 }); return bot(pick(['탐사대원? 그 귀 달린 외계인의 졸개군. 그래서, 진짜 정체가 뭐지.', '대원 같은 건 직함일 뿐이다. 너는 뭐지.'])); }
      if (has(n, ['쭈일리언'])) { fx({ sus: 6 }); return bot('그 외계인 얘기는 나중에. 너는 누구지.'); }
      if (has(n, ['사람', '인간', '지구인'])) { fx({ sus: 4 }); return bot(pick(['인간인 건 안다. 어떤 인간이냐고.', '지구인은 80억이다. 그중 뭐지.'])); }
      if (has(n, ['안녕', '반가', 'hi', 'hello', '하이'])) { fx({ sus: -5 }); return bot(pick(['인사 따위 필요 없다. 정체를 말해.', '…안녕. 이제 정체를 말해.'])); }
      if (await small(pick(['그래서, 너는 누구지.', '…정체를 말해.']))) return;
      fx({ sus: 8 }); return bot(pick(['신원 불명. 다시 말해.', '그걸로는 네가 누군지 모르겠다.', echo(raw) + ' 너는 누구지.']));
    }
    if (S === 'def') {
      const group = has(n, GROUP), star = has(n, STAR), feel = has(n, ['좋아', '사랑', '응원', '아끼', '팬', '덕질']);
      if (group || (star && feel)) {
        fx({ emo: 10 });
        await bot(pick(['하츠투하츠… 행성 데이터 곳곳에 그 이름이 박혀 있더군.', '하츠투하츠. 그 그룹 데이터가 이 행성 용량의 절반이다.']));
        await bot('저장했다. 하츄 = 하츠투하츠를 좋아하는 존재들.');
        if (star) { await bot('그리고 넌… \'주은\' 쪽이군. 내가 지우려는 파일 주인의 이름이다.'); await bot('그래서. 이 행성엔 왜 왔지.'); return go('why'); }
        await bot('그중에서 넌 누굴 제일 좋아하지.'); return go('bias');
      }
      if (star) { fx({ sus: 3 }); return bot('한 사람 이름만 말하는군. 하츄는 그 사람만 좋아하는 건가?'); }
      if (feel) { fx({ sus: 6 }); return bot(pick(['뭘 좋아한다는 거지. 대상이 빠졌다.', '좋아한다고? 누구를.'])); }
      if (has(n, ['몰라', '모르'])) { fx({ sus: 6 }); return bot('자기가 뭔지도 모르면서 여기까지 왔나.'); }
      if (await small('…그래서 하츄가 뭐지.')) return;
      fx({ sus: 8 }); return bot(pick(['설명이 부족하다.', '이해할 수 없다. 다시.', echo(raw) + ' 하츄가 뭐냐고 물었다.']));
    }
    if (S === 'bias') {
      if (has(n, STAR)) { fx({ emo: 12 }); await bot(pick(['\'주은\'… 내가 지우려는 파일 주인의 이름이군.', '\'주은\'. 이 행성 데이터 전부에 그 이름이 붙어 있더군.'])); if (name) await bot(`…${name}. 기억해 두지.`); await bot('그래서. 이 행성엔 왜 왔지.'); return go('why'); }
      if (has(n, ['다좋', '전부', '모두', '다사랑', '올팬', '멤버전부'])) { fx({ emo: 4 }); return bot(pick(['다 좋다라. 욕심이 많군. 하지만 내일이 누구 날인지는 알겠지.', '전부라… 그래도 이 행성 주인은 한 명이다. 누구지.'])); }
      if (await small('…누굴 제일 좋아하냐고 물었다.')) return;
      fx({ sus: 6 }); return bot(pick(['그 이름은 이 행성 데이터에 없다.', echo(raw) + ' 이 행성 주인 이름을 대 봐.']));
    }
    if (S === 'why') {
      if (has(n, ['해킹', '훔치', '털', '파괴', '뺏', '부수'])) { fx({ sus: 30 }); return bot(pick(['나랑 싸우러 왔다고? 마지막 경고다.', '파괴는 내 전문이다. 넌 아니야.'])); }
      if (has(n, ['구하', '쭈일리언', '구출']) && !has(n, ['생일', '축하'])) { fx({ sus: 6 }); return bot(pick(['그 외계인을 구하러? 그건 결과겠지. 진짜 이유를 말해.', '쭈일리언 하나 때문에 여기까지? 진짜 이유.'])); }
      if (has(n, ['생일', '축하', '1203', '12월3일', '선물', '생카', 'birthday', '태어난', '파티', '지키러', '막으러'])) {
        fx({ emo: 8 }); await bot(pick(['생일.', '…역시 생일인가.']));
        await bot(pick(['내가 오늘 밤 제일 먼저 지울 데이터다. BIRTHDAY.1203.', '생일. 이 행성에서 가장 용량이 큰 파일이다. BIRTHDAY.1203.']));
        await bot('지키고 싶으면 내 시험을 통과해. 여섯 개다. 하나라도 실패하면 쫓아낸다.');
        await mission('▶ MISSION 1 · 하츄 인증'); st.quiz = 0; await go('quiz'); return askQuiz();
      }
      if (has(n, ['구경', '그냥', '몰라', '심심'])) { fx({ sus: 12 }); return bot(pick(['목적도 없이 내 행성에 들어왔다고?', '구경이라. 입장료는 네 기억이다.'])); }
      if (await small('…그래서 왜 왔지.')) return;
      fx({ sus: 8 }); return bot(pick(['목적이 불분명하다. 다시 말해.', echo(raw) + ' 왜 왔냐고.']));
    }
    if (S === 'quiz') {
      const q = C.QUIZ[st.quiz];
      if (q.a.some(a => n.includes(norm(a)))) {
        fx({ emo: 5 }); SFX.ok(); await bot(pick(['…맞다.', '정답.', '쳇, 맞혔군.', '…알고 있었군.', '정답. 운이 좋군.']));
        st.quiz++;
        if (st.quiz >= C.QUIZ.length) {
          await bot('…MISSION 1 통과. 하츄인 건 인정하지.');
          await bot('다음. 이 행성 갤러리에서 사진 몇 장을 빼 왔다.');
          await mission('▶ MISSION 2 · 주은이를 찾아라');
          await bot('이 중에서 진짜 주은이를 전부 골라. 하나라도 틀리면 의심도가 오른다.', { clean: true });
          await go('photo'); return showPhotos();
        }
        return askQuiz();
      }
      if (has(n, ['몰라', '모르', '패스', 'pass'])) { fx({ sus: 15 }); return bot(pick(['모른다고? 하츄라며.', '패스는 없다.'])); }
      fx({ sus: 20 }); SFX.bad(); return bot(pick(['틀렸다. 진짜 하츄 맞나?', '오답. 수상하군.', `'${String(raw).slice(0, 12)}'? 틀렸다.`, '틀렸다. 한 번만 더 기회를 주지.']));
    }
    if (S === 'photo') {
      if (has(n, ['강아지', '멍멍', '댕댕', '리트리버'])) { fx({ emo: 4 }); return bot(pick(['강아지 얘기는 하지 마라. 나도 헷갈린다.', '…그 강아지는 왜 갤러리에 있었던 거지.'])); }
      return bot(pick(['말 말고 사진을 골라.', '위에 사진을 눌러서 골라.']));
    }
    if (S === 'cell') {
      if (has(n, ['b2', 'b-2', 'b']) || n === '2' || has(n, ['비2', '두번째', '2번'])) {
        fx({ emo: 8 }); SFX.ok(); await bot('…찾았군. B-2.'); aside('[쭈일리언] 대원!! 여기야 여기!! 😭');
        await bot('삐삐거리는 소리가 더 커졌다. 시끄럽다. 아직 풀어 주진 않는다.');
        await bot('MISSION 4. 내가 이 행성 데이터 일부를 암호로 섞어 뒀다. 원래대로 맞춰 봐.');
        await mission('▶ MISSION 4 · 암호 해독'); st.dec = 0; await go('decode'); return askDecode();
      }
      if (has(n, ['a1', 'a-1', 'c3', 'c-3', 'a', 'c']) || n === '1' || n === '3') { fx({ sus: 18 }); SFX.bad(); return bot(pick(['비었다. 틀렸어.', '그 방엔 먼지밖에 없다.', '틀렸다. 쭈일리언이 실망하겠군.'])); }
      if (await small('…격리실이나 골라.')) return;
      fx({ sus: 5 }); return bot('A-1, B-2, C-3 중에 골라.');
    }
    if (S === 'decode') {
      const d = DECODE[st.dec];
      if (d.a.some(a => n === norm(a) || n.includes(norm(a)))) {
        fx({ emo: 8 }); SFX.ok(); await bot(d.ok); st.dec++;
        if (st.dec >= DECODE.length) {
          await bot('MISSION 4 통과. …너, 생각보다 집요하군.');
          await bot('좋다. 그럼 진짜 해킹을 해 봐. 내 코어 비밀번호를 뚫을 수 있다면.');
          await mission('▶ MISSION 5 · VOID 코어 크랙');
          await bot(`비밀번호는 4자리. 시도는 ${CRACK_TRIES}번. 넘기면 보안 패턴을 바꾼다.`, { clean: true });
          aside('[쭈일리언] (몰래 엿들음) 대원! 비밀번호는 1·2·0·3 네 숫자를 섞어서 만든 거래!');
          await go('crack'); return showCrack();
        }
        return askDecode();
      }
      fx({ sus: 10 }); SFX.bad(); return bot(pick(['틀렸다. 순서를 다시 봐.', '암호가 그대로다.', `'${String(raw).slice(0, 10)}'? 아니다.`]));
    }
    if (S === 'crack') {
      const g = n.replace(/[^0-9]/g, '');
      if (g.length === 4 && [...'1203'].every(d => g.includes(d))) return crackJudge(g);
      if (await small('…크랙이나 계속해.')) return;
      return bot(pick(['말 말고 키패드를 눌러.', '1, 2, 0, 3을 한 번씩 써서 4자리로 입력해.', '비밀번호는 말로 안 열린다.']));
    }
    if (S === 'type') {
      const ok = norm(raw) === norm(TYPE_LINE), sec = (performance.now() - st.typeAt) / 1000;
      if (ok && sec <= TYPE_SEC + 1) {
        stopTypeTimer(); fx({ emo: 10 }); SFX.ok(); await bot(`${sec.toFixed(1)}초. …송출 장치가 살아 있군.`);
        await bot('MISSION 6 통과.');
        await bot('여섯 개를 다 통과했다. 그래도 하나는 아직 이해가 안 된다.');
        await bot('생일은 1년에 한 번 반복되는 비효율적인 데이터일 뿐이다. 왜 지우면 안 되지?', { clean: true });
        st.emo = Math.min(st.emo, 15); meters(); return go('persuade');
      }
      fx({ sus: ok ? 4 : 8 }); SFX.bad();
      await bot(ok ? '너무 느리다. 다시.' : '틀렸다. 한 글자도 틀리면 안 된다. 다시.');
      await bot(`「${TYPE_LINE}」`, { clean: true, cls: 'warm' }); st.typeAt = performance.now(); typeTimer(); return;
    }
    if (S === 'persuade') {
      let gain = 0; EMO.forEach(([w, v]) => { if (n.includes(w)) gain += v; }); gain = Math.min(30, gain);
      if (has(n, ['데이터', '날짜일뿐', '그냥날짜', '맞아', '논리', '지워도돼'])) { st.emo = Math.max(0, st.emo - 6); meters(); return bot(pick(['그래. 날짜일 뿐이지. 지운다.', '인정하는군. 삭제를 계속한다.'])); }
      const tk4 = talk(n, raw);
      if (tk4 && gain <= 10) { fx({ sus: tk4.sus || 0, emo: gain + (tk4.emo || 0) }); return bot(tk4.r); }
      if (!gain) { fx({ sus: 6 }); return bot(pick(['이해할 수 없다. 그게 왜 특별하지.', '근거가 부족하다.', '…계속해 봐.', '그 사람이 너한테 뭘 해 줬는지 말해 봐.', '처음 좋아하게 된 순간을 말해 봐.', echo(raw)])); }
      st.emo = Math.min(100, st.emo + gain); st.sus = Math.max(0, st.sus - gain / 3); meters();
      const mem = findMem(n);
      if (st.emo >= 100) {
        if (mem) await bot(mem[1]);
        UI.glitch(500); await bot('처리 불가. 처리 불가. 이 값은…'); await bot('…따뜻하다.');
        await bot('마지막이다. 그 생일의 주인에게 무엇을 전하겠나.', { clean: true }); $('#gdIn').placeholder = '주은이에게 전할 말'; return go('final');
      }
      if (mem && Math.random() < .8) return bot(mem[1]);
      if (st.emo >= 70) return bot(pick(['처리 불가… 이 감정 데이터는 뭐지. 계속… 말해 봐.', '오류율 상승. 그런데 이상하게, 멈추고 싶지 않다.', '삭제 버튼 위에서 회로가 멈췄다. …왜지.', `${name || '너'}… 그 말을 다시 해 봐.`]));
      if (st.emo >= 35) return bot(pick(['…감정 데이터가 늘고 있다. 오류는… 아니다. 계속해.', '네 말이 내 논리 회로를 우회하고 있다.', '…이상하군. 그 말은 지워지지 않는다.', '계속해. 아직 납득 못 했다.']));
      return bot(pick(['이해할 수 없다. 더 말해 봐.', '그 단어는 처리했다. 부족하다.', '…그게 다인가.', '조금 더.']));
    }
    if (S === 'final') {
      const msg = String(raw).trim().slice(0, 60);
      if (msg.length < 2) return bot('비어 있다. 제대로 말해.');
      st.final = msg; $('#gdChips').innerHTML = ''; st.stage = 'done';
      await bot('…기록했다.', { clean: true }); await bot('BIRTHDAY.1203 삭제 예약을 취소한다.', { clean: true });
      await bot('쭈일리언도 풀어 주지.', { clean: true }); await bot('…내일, 나도 보고 싶어졌다.', { cls: 'warm', clean: true });
      st.done && st.done({ turns: st.turns, peak: st.peak, lockouts: st.lockouts, msg, crack: { code: st.code, tries: st.crackTotal || 0 }, ms: performance.now() - st.start });
    }
  }
  // ---------- MISSION 2 · 주은이를 찾아라 ----------
  const PHOTOS = [['assets/juun1.jpg', 'j'], ['assets/juun2.jpg', 'j'], ['assets/juun3.jpg', 'j'], ['assets/pup.jpg', 'p']];
  function showPhotos() {
    const box = document.createElement('div'); box.className = 'gd-msg photos';
    const list = PHOTOS.slice().sort(() => Math.random() - .5);
    box.innerHTML = `<div class="ph4">${list.map(([src, k], i) => `<button type="button" data-k="${k}" data-i="${i}"><img src="${src}" alt=""><i>✓</i></button>`).join('')}</div><button type="button" class="ph-ok">선택 완료</button>`;
    $('#gdLog').appendChild(box); scroll(); setTimeout(scroll, 300);
    box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (st.stage !== 'photo' || st.locked) return; SFX.blip(); b.classList.toggle('sel'); });
    box.querySelector('.ph-ok').onclick = () => checkPhotos(box);
  }
  async function checkPhotos(box) {
    if (busy || st.stage !== 'photo' || st.locked) return;
    busy = true; st.turns++;
    const sel = [...box.querySelectorAll('.sel')]; const pup = sel.find(b => b.dataset.k === 'p'); const j = sel.filter(b => b.dataset.k === 'j').length;
    me(`사진 ${sel.length}장 선택`);
    if (!sel.length) { await bot('아무것도 안 골랐다.'); }
    else if (pup) {
      fx({ sus: 8, emo: 4 }); SFX.bad(); pup.classList.remove('sel'); pup.classList.add('nope');
      await bot('…그건 강아지다.'); await bot(pick(['분석해 보니 유사도 87%. 나도 처음엔 헷갈렸다.', '귀여운 건 인정하지만 주은이가 아니다. …아마도.']));
    } else if (j < 3) { fx({ sus: 5 }); await bot('아직 남았다. 주은이는 한 장이 아니다.'); }
    else {
      fx({ emo: 8 }); SFX.ok(); box.querySelectorAll('button').forEach(b => b.disabled = true);
      await bot('…전부 맞혔군. 강아지에 안 속았다.'); await bot('MISSION 2 통과.');
      await bot('다음. 네가 구하고 싶어 하는 그 귀 달린 외계인. 어디 갇혀 있는지 찾아 봐.');
      await mission('▶ MISSION 3 · 격리실 찾기'); await bot('격리실은 셋이다. A-1, B-2, C-3. 틀리면 의심도가 오른다.', { clean: true });
      aside('[쭈일리언] (멀리서 쿵… 쿵…) 대원! 1203에서 가운데 두 숫자를 더한 방이야!');
      await go('cell');
    }
    nag(); st.sus = Math.max(0, Math.min(100, st.sus)); meters();
    if (st.sus >= 100) await lockout();
    busy = false;
  }
  function findMem(n) { st.usedMem = st.usedMem || new Set(); const m = MEM.find(([ks, line]) => !st.usedMem.has(line) && ks.some(k => n.includes(k))); if (m) st.usedMem.add(m[1]); return m; }
  async function askQuiz() { const q = C.QUIZ[st.quiz]; await bot(`Q${st.quiz + 1}. ${q.q}`, { clean: true }); chips(); }
  async function askDecode() { const d = DECODE[st.dec]; await bot(`암호 ${st.dec + 1}.  ${d.show}`, { clean: true, cls: 'code' }); }
  // ---------- MISSION 5 · VOID 코어 크랙 ----------
  const CRACK_TRIES = 6, CK_SCR = '0123456789ABCDEF#$%&';
  function newCode() { let c; do { c = [...'1203'].sort(() => Math.random() - .5).join(''); } while (c === '1203'); return c; }
  function showCrack() {
    st.code = newCode(); st.tries = 0; st.cur = '';
    const box = document.createElement('div'); box.className = 'gd-msg ckbox';
    box.innerHTML = `<div class="ck-h"><span>root@void:~# crack VOID_CORE.key</span><b class="ck-left">시도 ${CRACK_TRIES}/${CRACK_TRIES}</b></div><div class="ck-slots"><i></i><i></i><i></i><i></i></div><div class="ck-hist"></div><div class="ck-pad">${[...'1203'].map(d => `<button type="button" data-d="${d}">${d}</button>`).join('')}<button type="button" data-x>⌫</button><button type="button" class="ck-go" data-go>▶ 크랙</button></div>`;
    $('#gdLog').appendChild(box); scroll(); setTimeout(scroll, 300);
    st.crackBox = box;
    const slots = [...box.querySelectorAll('.ck-slots i')];
    const draw = () => { slots.forEach((s, i) => { const d = st.cur[i]; s.classList.toggle('in', !!d); if (d) s.textContent = d; }); box.querySelectorAll('[data-d]').forEach(b => b.classList.toggle('used', st.cur.includes(b.dataset.d))); box.querySelector('[data-go]').classList.toggle('ready', st.cur.length === 4); };
    box.draw = draw;
    const iv = setInterval(() => {
      if (!box.isConnected || box.classList.contains('dead') || box.classList.contains('open')) return clearInterval(iv);
      slots.forEach((s, i) => { if (!st.cur[i]) s.textContent = CK_SCR[Math.floor(Math.random() * CK_SCR.length)]; });
    }, 70);
    const live = () => !box.classList.contains('dead') && !box.classList.contains('open') && st.stage === 'crack' && !st.locked && !busy;
    box.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { if (!live() || st.cur.length >= 4 || st.cur.includes(b.dataset.d)) return; st.cur += b.dataset.d; SFX.key(); draw(); });
    box.querySelector('[data-x]').onclick = () => { if (!live() || !st.cur) return; st.cur = st.cur.slice(0, -1); SFX.blip(); draw(); };
    box.querySelector('[data-go]').onclick = async () => {
      if (!live() || st.cur.length !== 4) return;
      busy = true; st.turns++; me(`[ ${st.cur.split('').join(' ')} ] 입력`);
      try { await crackJudge(st.cur); } catch (e) { console.error(e); }
      nag(); st.sus = Math.max(0, Math.min(100, st.sus)); meters();
      if (st.sus >= 100) await lockout();
      busy = false;
    };
    draw();
  }
  async function crackJudge(g) {
    const box = st.crackBox; if (!box) return;
    st.tries++; st.crackTotal = (st.crackTotal || 0) + 1;
    const hit = [...g].filter((c, i) => c === st.code[i]).length;
    // 브루트포스 연출
    const row = document.createElement('div'); row.className = 'ck-row run';
    row.innerHTML = `<span class="g">${g}</span><span class="dots">대조 중</span><span class="n"></span>`;
    box.querySelector('.ck-hist').appendChild(row); scroll();
    const dots = row.querySelector('.dots');
    for (let k = 0; k < 10; k++) { dots.textContent = Array.from({ length: 4 }, () => CK_SCR[Math.floor(Math.random() * 16)]).join(''); SFX.key(); await sleep(55); }
    row.classList.remove('run');
    dots.innerHTML = '<b>●</b>'.repeat(hit) + '○'.repeat(4 - hit); row.querySelector('.n').textContent = `${hit}/4`;
    st.cur = ''; box.draw();
    const left = CRACK_TRIES - st.tries; box.querySelector('.ck-left').textContent = `시도 ${Math.max(0, left)}/${CRACK_TRIES}`;
    if (hit === 4) {
      row.classList.add('hit'); box.classList.add('open'); SFX.ok();
      const slots = [...box.querySelectorAll('.ck-slots i')];
      for (let i = 0; i < 4; i++) { slots[i].textContent = st.code[i]; slots[i].classList.add('lock'); SFX.blip(); await sleep(200); }
      const ok = document.createElement('div'); ok.className = 'ck-ok'; ok.textContent = '▶ ACCESS GRANTED · VOID_CORE 방화벽 해제'; box.appendChild(ok); scroll();
      SFX.win(); UI.glitch(400); fx({ emo: 10, sus: -10 });
      await bot(pick(['…내 코어 비밀번호를 뚫었다고?', '…열렸다. 내 코어가.']));
      await bot(st.tries <= 3 ? `${st.tries}번 만에. …너, 진짜 해커 아닌가.` : '집요하군. MISSION 5 통과.');
      await bot('…마지막 미션이다.');
      await mission('▶ MISSION 6 · 신호 송출 테스트');
      await bot(`이 행성 송출 장치가 아직 작동하는지 시험한다. ${TYPE_SEC}초 안에 이 문장을 정확히 입력해.`, { clean: true });
      await bot(`「${TYPE_LINE}」`, { clean: true, cls: 'warm' });
      st.typeAt = performance.now(); await go('type'); typeTimer(); return;
    }
    SFX.bad(); fx({ sus: hit >= 2 ? 3 : 5 });
    if (left <= 0) {
      SFX.alarm(); UI.shake && UI.shake(); fx({ sus: 10 });
      box.classList.add('dead');
      await bot('시도 횟수 초과. 접근 차단.');
      await bot('보안 패턴을 바꿨다. 처음부터 뚫어 봐.', { clean: true });
      return showCrack();
    }
    const R = { 0: ['하나도 안 맞는다. 찍는 건가.', '0개. 내 코어는 운으로 안 열린다.', '전부 틀린 자리다. …그것도 정보겠지.'], 1: ['…하나.', '한 자리. 아직 멀었다.', '하나 맞았군. 어느 건지는 안 알려 준다.'], 2: ['절반. …운이 좋군.', '두 자리. 거슬리기 시작했다.', '…반이나 맞혔다고?'] };
    await bot(pick(R[hit] || R[0]));
    if (left === 1) await bot('마지막 시도다.', { clean: true });
  }
  let tT = 0;
  function typeTimer() {
    stopTypeTimer(); const el = document.createElement('div'); el.className = 'gd-msg timer'; $('#gdLog').appendChild(el); scroll();
    tT = setInterval(() => { const left = Math.max(0, TYPE_SEC - (performance.now() - st.typeAt) / 1000); el.textContent = `⏱ ${left.toFixed(1)}초`; if (left <= 0) { stopTypeTimer(); el.textContent = '⏱ 시간 초과 · 그래도 입력해 봐'; } }, 100);
    typeTimer.el = el;
  }
  function stopTypeTimer() { clearInterval(tT); }
  // ---------- 잡담 반응 (단계와 상관없이 다양하게) ----------
  const TALK = [
    [['뭐해', '뭐하는', '뭐하냐'], ['네 행성을 지우는 중이다. 보면 모르나.', '데이터 정리 중. 방해하지 마.', '너랑 대화하느라 삭제가 늦어지고 있다.']],
    [['몇살', '나이'], ['나이? 나는 0과 1로 만들어졌다. 나이 따윈 없다.', '생일이 없으니 나이도 없다.'], { emo: 4 }],
    [['배고', '밥', '먹었', '야식'], ['나는 전기를 먹는다. 네 배고픔은 내 문제가 아니다.', '밥 얘기는 처리 대상이 아니다. …케이크는 예외일 수도.']],
    [['졸려', '피곤', '자고싶', '잠와'], ['자도 된다. 일어나면 생일은 사라져 있을 테니까.', '졸리면 나가라. …아직 대답은 안 했지만.'], { sus: 3 }],
    [['무서', '살려', '겁나'], ['무서우면 나가라. …아니, 아직 나가지 마.', '두려움 신호 감지. 좋다. 그게 정상이다.']],
    [['귀여', '귀엽'], ['귀엽다는 단어는 내 사전에 없다.', '…그 귀 달린 외계인 얘기라면 동의하지 않는다.', '그 단어를 들으면 회로가 간지럽다. 그만해.'], { emo: 3 }],
    [['고양이', '냥'], ['고양이? 그건 고양이가 아니다. 고양이처럼 생긴 외계인이지.', '귀가 뾰족하다고 다 고양이는 아니다. 그건 쭈일리언이다.']],
    [['쭈일리언'], ['그 귀 달린 외계인은 격리실에서 계속 삐삐거리고 있다. 시끄럽다.', '쭈일리언… 행성 데이터 곳곳에 그 얼굴이 박혀 있더군.']],
    [['외로', '혼자', '쓸쓸'], ['…외로움은 오류다. 나는 오류가 없다.', '혼자가 효율적이다. 그렇게 설계됐다.', '왜 그런 걸 묻지. 대답하지 않겠다.'], { emo: 8 }],
    [['친구하', '친구해', '친구되', '친구할래'], ['친구? 나한테? …제안은 기록해 두지.', '친구라는 데이터는 처음 받는다.'], { emo: 8 }],
    [['같이축하', '같이하자', '너도같이', '함께하자', '너도와', '너도축하'], ['…같이? 나는 지우러 온 존재다.', '그런 초대는 처음 받는다. 처리 중…'], { emo: 10 }],
    [['케이크', '케익'], ['케이크. 칼로리 덩어리. …초는 몇 개 꽂지?', '케이크 데이터를 찾았다. 딸기가 올라가 있군.'], { emo: 4 }],
    [['선물'], ['선물은 비효율적인 교환이다. 그런데 왜 다들 하는 거지.', '선물 목록 파일이 있더군. 다 지울 예정이다.'], { emo: 4 }],
    [['노래불러', '노래해', '불러줘', '생일노래', '생축송'], ['…♪ 생▓ 축하… 합니▓… 이게 뭐지. 오류다. 다시는 안 한다.', '노래? 나는 비프음밖에 못 낸다. 삐. …됐나.'], { emo: 10 }],
    [['울어', '슬퍼', '눈물', '울것같'], ['눈물은 수분 낭비다. …왜 그런 말을 하지.', '울지 마라. 처리하기 곤란하다.'], { emo: 6 }],
    [['멋있', '멋지', '대단', '똑똑'], ['…아부는 통하지 않는다.', '칭찬은 기록하지 않는다. …조금만 한다.'], { sus: -5 }],
    [['누가만들', '만든사람', '누가널', '창조자'], ['나를 만든 자? 기록이 지워져 있다. …나도 모른다.', '비어 있는 곳에서 태어났다. 그래서 VOID다.'], { emo: 6 }],
    [['꺼져', '나가', '사라져', '저리가'], ['나가는 건 너다.', '명령하지 마. 여긴 내 행성이다.'], { sus: 12 }],
    [['제발', '부탁해', '부탁이야'], ['부탁은 데이터가 아니다. …그래도 들어는 주지.', '빌어도 소용없다. …아마도.'], { sus: -5 }],
    [['ㅠ', 'ㅜ'], ['얼굴에서 물이 새는 이모티콘이군.', '그 기호는 처리가 어렵다.'], { emo: 3 }],
    [['❤', '♥', '💜', '♡', '💗', '🩷', '💕'], ['하트 기호 감지. …왜 하필 그 모양이지.', '그 기호가 행성 곳곳에 박혀 있더군. 지우느라 힘들었다.'], { emo: 4 }],
    [['🎂', '🎉', '🥳'], ['파티 기호 금지.', '…그 이모티콘은 삭제 대상이다.'], { emo: 3 }],
    [['날씨', '추워', '더워', '눈와'], ['행성 #1203의 날씨는 맑음. 내가 지배하니까.', '바깥 날씨는 관심 없다.']],
    [['사랑해'], ['…그 단어는 처리 대상이 아니다.', '사랑이라는 데이터는 너무 무겁다.'], { emo: 5 }],
    [['존댓말', '반말'], ['말투는 상관없다. 내용이 중요하다.']],
    [['ai', '인공지능', '로봇', '기계'], ['그래, 나는 AI다. 그래서 생일 따위 이해 못 한다.', '로봇이라 부르지 마. VOID다.']],
    [['아니', '싫어', '안해', '안할래'], ['거절은 받아들이지 않는다.', '선택지는 없다. 대답해.'], { sus: 4 }],
  ];
  function talk(n, raw) {
    for (const [ks, rs, fx] of TALK) if (ks.some(k => n.includes(k) || raw.includes(k))) return { r: pick(rs), ...(fx || {}) };
    return null;
  }
  // 모르는 말에는 그 단어를 집어서 되물어요
  function echo(raw) {
    const words = String(raw).replace(/[?!.,~…]/g, ' ').split(/\s+/).filter(w => w.length >= 2 && w.length <= 8);
    const w = words.sort((a, b) => b.length - a.length)[0];
    const base = ['그걸로는 부족하다.', '이해할 수 없다.', '다시 말해.', '…무슨 소리지.'];
    if (!w) return pick(base);
    return pick([`'${w}'? 그게 지금 무슨 상관이지.`, `'${w}'… 처리할 수 없는 단어다.`, `'${w}'라. 데이터베이스에 없다. 다시 말해.`, `${w}? …그래서?`, ...base]);
  }
  let nagT = 0;
  function nag() { clearTimeout(nagT); nagT = setTimeout(async () => { if (!st || busy || st.locked || st.stage === 'done') return; if (st.nagged === st.stage) return; st.nagged = st.stage; await bot(pick(STAGE[st.stage].nag || ['…말이 없군.'])); }, 28000); }
  const MEM = [
    [['무대', '퍼포'], '무대… 영상 데이터가 1,203개 있다. 왜 이렇게 많이 저장했지.'],
    [['노래', '목소리'], '목소리 파일을 재생해 봤다. …파형이 이상하게 안정적이다.'],
    [['웃', '미소'], '웃는 사진만 따로 모은 폴더가 있더군. 용량이 제일 크다.'],
    [['춤'], '춤 영상을 분석했다. 동작이 정확하다. …그게 다가 아닌 것 같지만.'],
    [['처음', '입덕', '첫눈'], '처음… 너도 처음이 있었나. 그 순간 데이터는 지울 수 없는 영역에 있다.'],
    [['힘이', '위로', '버티'], '…그 사람이 너를 버티게 했다는 건가.'],
    [['노력', '열심', '연습'], '연습 기록을 찾았다. 새벽까지 이어진다. …비효율적일 정도로.'],
    [['태어', '세상에'], '태어났다는 것. 그게 1년마다 반복할 만큼 대단한 일인가.'],
  ];
  // ---------- 의심도 100 · VOID의 역해킹 ----------
  const CH_TIME = 6, CH_TAP = 6, CH_DECAY = 5;
  async function lockout() {
    st.locked = true; st.lockouts++; stopTypeTimer(); clearTimeout(nagT);
    SFX.alarm(); SFX.buzz([200, 80, 200]); UI.shake();
    await bot('…의심도 한계 초과.', { clean: true });
    await bot('역해킹을 시작한다. 너의 정보부터 지운다.', { clean: true });
    // 지워질 내 정보: 이름 + 내가 쓴 말들
    const mine = [...document.querySelectorAll('#gdLog .gd-msg.me')].map(e => e.textContent).filter(t => !/^사진 \d장 선택$/.test(t)).slice(-4);
    const name = (window.STORE && STORE.myName) || '하츄';
    const rows = [`CREW · ${name}`, ...mine.map(t => `LOG · ${t}`)];
    const ov = document.createElement('div'); ov.className = 'gd-counter';
    ov.innerHTML = `<div class="ch-t">⚠ COUNTER-HACK</div><div class="ch-s">VOID가 너의 정보를 지우고 있다</div>
      <div class="ch-data">${rows.map(r => `<div>${esc(r)}</div>`).join('')}</div>
      <div class="ch-bar"><i></i><span>방화벽 0%</span></div><div class="ch-time">6.0</div>
      <button type="button" class="ch-btn">🛡 방어</button><div class="ch-help">버튼을 빠르게 연타해서 방화벽을 100%로!</div>`;
    $('#void').appendChild(ov);
    const lines = [...ov.querySelectorAll('.ch-data div')], full = lines.map(l => l.textContent);
    const bar = ov.querySelector('.ch-bar i'), lab = ov.querySelector('.ch-bar span'), tm = ov.querySelector('.ch-time'), btn = ov.querySelector('.ch-btn');
    let fw = 0, done = null; const t0 = performance.now(); let last = t0;
    btn.onpointerdown = (e) => { e.preventDefault(); if (done) return; fw = Math.min(100, fw + CH_TAP); SFX.key(); btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit'); if (fw >= 100) done = 'win'; };
    await new Promise(res => {
      (function f(now) {
        const dt = Math.max(0, (now - last) / 1000); last = Math.max(last, now); const el = Math.max(0, (now - t0) / 1000), left = Math.max(0, CH_TIME - el);
        if (!done) fw = Math.max(0, fw - CH_DECAY * dt);
        bar.style.width = fw + '%'; lab.textContent = `방화벽 ${Math.round(fw)}%`; tm.textContent = left.toFixed(1);
        // 내 정보가 한 글자씩 지워져요
        const k = Math.min(1, el / CH_TIME) * (1 - fw / 140);
        lines.forEach((l, i) => { const t = full[i]; const cut = Math.max(0, Math.floor(t.length * Math.min(1, k * (1 + i * .15)))); l.textContent = t.slice(0, t.length - cut) + '▓'.repeat(Math.min(cut, 6)); });
        if (Math.random() < .2) SFX.glitch();
        if (!done && left <= 0) done = 'lose';
        if (done) { res(); return; }
        requestAnimationFrame(f);
      })(t0);
    });
    if (done === 'win') {
      bar.style.width = '100%'; lab.textContent = '방화벽 100%';
      SFX.win(); ov.classList.add('safe'); ov.querySelector('.ch-t').textContent = '✓ 방어 성공'; ov.querySelector('.ch-s').textContent = '역해킹을 막아 냈다';
      lines.forEach((l, i) => l.textContent = full[i]);
      await sleep(1400); ov.remove();
      st.sus = 50; st.locked = false; meters();
      await bot(pick(['…빠르군.', '…막았다고? 흥미롭군.']));
      await bot('다음은 없다. 계속하지.');
    } else {
      SFX.boom(); ov.classList.add('lost'); ov.querySelector('.ch-t').textContent = '✕ 삭제 완료'; ov.querySelector('.ch-s').textContent = '기억 일부가 손실됐다';
      lines.forEach(l => l.textContent = '▓▓▓▓▓▓▓▓');
      await sleep(1800); ov.remove();
      st.sus = 40; st.locked = false; meters();
      await bot('…네 기억 일부를 지웠다. 이번 시험은 처음부터 다시다.');
      await restartStage();
      return;
    }
    // 방어 성공: 하던 단계 이어서
    if (st.stage === 'quiz') await askQuiz(); else if (st.stage === 'crack') { st.cur = ''; st.crackBox && st.crackBox.draw(); } else if (st.stage === 'decode') await askDecode(); else if (st.stage === 'type') { st.typeAt = performance.now(); await bot(`「${TYPE_LINE}」`, { clean: true, cls: 'warm' }); typeTimer(); }
  }
  async function restartStage() {
    const S = st.stage;
    if (S === 'quiz') { st.quiz = 0; return askQuiz(); }
    if (S === 'photo') { document.querySelectorAll('.gd-msg.photos button').forEach(b => b.disabled = true); return showPhotos(); }
    if (S === 'cell') return bot('격리실은 셋이다. A-1, B-2, C-3. 다시 골라.', { clean: true });
    if (S === 'decode') { st.dec = 0; return askDecode(); }
    if (S === 'crack') { if (st.crackBox) st.crackBox.classList.add('dead'); await bot('보안 패턴을 바꿨다. 처음부터 뚫어 봐.', { clean: true }); return showCrack(); }
    if (S === 'type') { st.typeAt = performance.now(); await bot(`「${TYPE_LINE}」`, { clean: true, cls: 'warm' }); return typeTimer(); }
    if (S === 'persuade') { st.emo = Math.max(0, st.emo - 30); meters(); return bot('네가 한 말 일부를 지웠다. 다시 설득해 봐. 왜 지우면 안 되지?', { clean: true }); }
    return bot(pick(['…다시 묻지.', '처음부터 대답해.']));
  }

  let busy = false;
  async function send(text) {
    if (busy || !st || st.locked || st.stage === 'done') return;
    const t = String(text || '').trim(); if (!t) return;
    busy = true; $('#gdIn').value = ''; SFX.blip(); me(t); st.turns++;
    try { await judge(t); } catch (e) { console.error(e); }
    nag();
    st.sus = Math.max(0, Math.min(100, st.sus)); meters();
    if (st.sus >= 100) { stopTypeTimer(); await lockout(); }
    busy = false;
  }

  async function run() {
    reset(); UI.scene('void'); render(); meters();
    $('#gdForm').onsubmit = (e) => { e.preventDefault(); send($('#gdIn').value); };
    for (const l of OPEN) await bot(l, { fast: true, clean: true });
    chips();
    aside('[쭈일리언] (격리실에서 작게) 대원… VOID는 힘으로는 못 이겨. 말로 설득해 줘…');
    nag();
    return new Promise(res => { st.done = (r) => { clearTimeout(nagT); setTimeout(() => { eyeOn = false; res(r); }, 1400); }; });
  }
  window.VOIDCHAT = { run };
})();
