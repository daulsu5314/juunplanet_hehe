VOID 침입 사건 · PLANET #1203  — 올리는 방법
=====================================================

■ 어떤 이벤트인가요
  생일 전날(12/2) "생카 하루 먼저 열었어요!" 하고 이 링크를 올려요.
  팬이 들어오면 평소 생카 첫 화면 → 교신 연결 → 탐사대원 이름 → 착륙하기
  → 착륙하는 순간 정체불명의 AI "VOID"가 행성을 장악해요.
  → VOID와 채팅으로 대화해서 설득하면 쭈일리언이 풀려나고, 행성 탐험을 하러 갈 수 있게 돼요.
  → 마지막에 진짜 생카(12.03 12:03 오픈)로 가는 버튼이 나와요.

■ 파일 구성
  index.html          팬들이 들어오는 페이지
  admin.html          관리자 페이지 (주은이에게 남긴 말 모아 보기, 랭킹 관리)
  js/config.js        ★ 문구, 날짜, 퀴즈, 진짜 생카 주소
  assets/juilien.png  쭈일리언 그림
  supabase/schema.sql 서버 설정 (Supabase에 한 번만 실행)

■ 1단계. 그냥 올려 보기 (데모 모드)
  config.js 의 SUPABASE_URL / SUPABASE_ANON_KEY 가 비어 있으면 데모 모드예요.
  기록과 메시지가 그 폰에만 남고, 랭킹의 다른 대원은 예시예요.
  GitHub에 폴더째 올리고 Vercel에 연결하면 바로 열려요. (생카와 다른 주소로)

■ 2단계. 메시지·랭킹을 모으려면 (Supabase)
  1) supabase.com 새 프로젝트 → SQL Editor → supabase/schema.sql 붙여 넣기
     맨 아래 'CHANGE-ME-ADMIN-KEY' 를 나만 아는 비밀번호로 바꾸고 Run
  2) Project Settings → API 의 Project URL, anon public 키를 config.js 에 넣기
     (service_role / secret 키는 절대 넣지 마세요)
  3) 다시 올리면 끝. admin.html 에서 팬들이 남긴 말을 CSV로 복사할 수 있어요.

■ 바꿀 수 있는 것 (config.js)
  WIPE_AT          VOID가 "생일 데이터를 지우겠다"는 시각. 화면 카운트다운이 이 시각을 향해 줄어요
  PLANET_URL       끝 화면 버튼이 여는 진짜 생카 주소
  PLANET_OPEN_TEXT 끝 화면 문구 (기본: 진짜 문은 12.03 12:03에 열려요)
  PLANET_OPEN_AT   이 시각 전에는 생카 버튼을 눌러도 "아직 사이트가 오픈되지 않았습니다"만 떠요
  사진 미션 사진: assets/juun1~3.jpg, assets/pup.jpg (같은 이름으로 바꿔 넣으면 돼요)
  QUIZ             VOID가 진짜 하츄인지 묻는 질문과 정답

■ VOID 대화 순서
  정체 → 하츄가 뭔지(하츠투하츠 팬들) → 그중 누구를 좋아하는지(주은) → 온 이유(생일)
  → MISSION 1 하츄 인증 퀴즈 3개
  → MISSION 2 주은이를 찾아라 (주은이 사진 3장 + 강아지 1장 중 주은이만 전부 고르기)
  → MISSION 3 격리실 찾기 (쭈일리언이 갇힌 방. 힌트: 1203 가운데 두 숫자의 합 → B-2)
  → MISSION 4 암호 해독 (N·U·J·U → JUUN, 축·일·하·생 → 생일축하)
  → MISSION 5 VOID 코어 크랙 (1·2·0·3을 섞은 4자리 비밀번호. ●=자리까지 맞은 개수, 6번 안에 못 뚫으면 비밀번호가 바뀜)
  → MISSION 6 신호 송출 테스트 (15초 안에 "주은아 생일 축하해" 정확히 입력)
  → 왜 생일을 지우면 안 되는지 설득 → 주은이에게 남길 말
  의심도 100 → 역해킹 (6초 안에 🛡 연타로 방어, 실패하면 그 미션 처음부터) / 동요 100 → 마음이 열림. 막히면 "힌트"를 누르면 쭈일리언이 몰래 알려 줘요.
  진짜 AI가 아니라 단어를 보고 반응하는 방식이라, 예상 밖의 말에는 그 단어를 집어서 되물어요.
  퀴즈는 config.js 의 QUIZ, 암호·타자 문장은 js/void.js 위쪽 DECODE · TYPE_LINE 에서 바꿀 수 있어요.

■ 팬들이 쓴 내용 모아서 생카에서 보여 주기
  ※ Supabase를 연결해야 모여요. 데모 모드면 각자 폰에만 남아서 모을 수 없어요.

  모이는 것 (한 사람당 한 줄)
    name        탐사대원 이름
    msg         주은이에게 남긴 말
    at          남긴 시각

  방법 1. 파일로 받아서 넣기
    admin.html → [주은이에게 남긴 말] → "생카용 JSON 저장"
    void1203_messages.json 파일이 받아져요. 생카 사이트에 이 파일을 넣고 읽어서 보여 주면 돼요.
    (12/3 직전에 한 번 받아서 넣으면 그 뒤에 남긴 건 안 들어가요)

  방법 2. 생카가 바로 불러오기 (실시간)
    12/3 12:03(설정 reveal_at) 전에는 비어 있고, 그 뒤에 누구나 읽을 수 있게 열려요.
    생카 사이트에 아래처럼 넣으면 돼요. 주소와 키는 이 이벤트의 Supabase 값이에요.

      <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"></script>
      <script>
        const voidDB = supabase.createClient('여기에 SUPABASE_URL', '여기에 anon 키');
        voidDB.rpc('get_public_messages').then(({ data }) => {
          // data = [{ name, msg, first_seen, why, best, at }, ...]
          console.log(data);
        });
      </script>

    공개 시각을 바꾸려면 Supabase → Table Editor → settings 표의 reveal_at 값을 고치면 돼요.
    공개 전에 이상한 내용은 admin.html 에서 미리 삭제해 두세요.
