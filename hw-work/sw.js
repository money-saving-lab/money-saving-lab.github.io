/* HW 작업실 껍데기 — 이 화면만 저장해 두어 인터넷이 없어도 앱이 열리고 「작업실 열기」 단추가 보이게.
   작업실(Apps Script) 쪽 요청은 건드리지 않는다. 화면을 고치면 V 숫자를 올린다. */
var V = "hwwork-v82";   // 12/26 OM2 = 갈래 → 나라 고르기(채널 이름 칩 대신) ·   //12/26 OM2 「각국인물감동쇼츠」 이름 ·   //12/26 OM2 칸 다시(갈래 17 타일 · 폰 길 열린 셋만 켜짐 · 나머지 준비 중) ·   //12/26 오래 멈춘 편 = 한 편씩·모두 한 번에 휴지통으로 ·   //12/26 해외 쇼츠 = 그 편에만 템플릿(해짜 고른틀) ·   //12/26 AI 숏드라마 자막 꼴 · 「다 된 것」 찾기·거름 ·   //12/26 국뽕도 템플릿 고르기 · 편 기다림(대본 통과 못 함·목소리) 폰에서 ·   //12/26 고급 판(롱폼·쇼츠 = 고르고 → 제작 한 장 · 갈래별 템플릿 그림 · AI 숏드라마 · 한판 폰메뉴) ·   // 12/26 🎨 한 번에 굽기 = 템플릿·글자색 고르고 굽기(틀고르기.js · OM2 칸은 꺼 둠) ·   // 12/26 굽는 중 숫자 = 굽는 중·대기만 · 멈춘 일감 따로 묶음(다시 넣기·치우기) ·   // 12/26 폰 글 한도 400 → 2,000자(구글 다리도 같이) ·   // 12/26 손기다림 줄도 다시 넣기 · 긴 글 알림 글 ·   // 12/26 한판폰.js 한판 방 점검 고침(목소리 길 값 · 대기 줄 단추 · 예약 줄 · 알림 줄 · 유물·감동 한 번에) ·   // 12/22 OM2 칸 새 판(OM2폰.js) ·   // 12/22 OM2 소식 첨부 읽기 · 하단 메뉴 「한판·OM2」 ·   // 12/22 한판 조종 새 판(한판폰.js · 탭 다섯) ·   // 12/22 짧은 상태 때 꼴 맞춤 ·   // 12/22 한판 짧은 상태 ntfy 1분 ·   // 12/22 한판 조종 2·3단계(제목·편다시·카드·예약·대화·설정) ·   // 12/22 한판 조종 보낸 말 남김   // 12/22 🌏 한판 = 한판 조종 화면(굽기·대기실·스캐너·답)
// (v43)   // 12/22 메인폰 「＋ 채널 추가」(만들면 전용 폰 카드 링크)
// (v42)   // 12/19 ntfy 가 폰 신호를 막음 → 앱스스크립트 다리로(올림·빼기·보고·OM2)
// (v41)   // 12/19 올림 보고 단추 = 보고 뒤 같은 자리 되돌리기 ✗ · 신호 닿음 표시 · 지우기 두 번 누르기
// (v40)   // 12/17 채널 링크 &solo = 메인으로 굳은 폰을 그 채널 폰으로(끝판K 바로가기)
// (v39)   // 12/17 R2 카드 드라이브 단추 뺌(사장님 「드라이브로 폴더 열기 없애」)
// (v38)   // 12/6 외국어 카드 한글 번역 보기 전용 칸
// (v35)   // 12/5 롱폼 스캐너 크레딧 딱지·거름 · 번역 제목 · 스타일
// (v34)   // 12/3 영상공방 채널 세팅 꾸러미 카드
// (v31)   // 12/3 OM2 일꾼 소식 0개 고침(ntfy t= 거르기)
// (v30)   // 12/3 OM2 칸 = 채널 고르기 · 만들기 · 자동 켜기/끄기(ntfy 쪽지 · 받기열쇠 서명) · 일꾼 상태
// (v29)   // 12/3 OM2 칸 「OM2 열기」 단추 뺌(PC 로그인 끊김)
// (v28)   // 12/3 R2 바로 받기(감싼 주소 · 폰 받기열쇠 #r=) · 롱폼 썸네일
// (v27)   // 12/3 HW쇼츠 위 줄 = 한판 · OM2(새 창 단추)
// (v26)   // 12/3 HW롱폼 만들기 = 컴퓨터 고르기(데스크탑1 woong · 데스크탑2 서여니 · 주소는 폰에만)
// (v25)   // 12/3 HW롱폼 스캐너 = 한판 롱폼 스캐너 카드(링크 복사 · 원본 · 채널 방문)
// (v24)   // 12/3 해외쇼츠 → ⚡ HW쇼츠(보이는 이름만)
// (v23)   // 12/3 메뉴 다섯 · 🆕 HW롱폼 = 만들기(영상공방 리모컨 · 주소는 폰에만) · 스캐너(갈래 고르는 자리)
// (v21)   // 12/3 아래 메뉴 「채널롱폼」(채널숏츠 옆 · 롱폼 채널만)
// (v20)   // 12/3 롱폼 설명 통째(설명 칸에 다 붙여 옴 · 두 번 붙임 ✗)
// (v19)   // 12/3 영상공방 롱폼(유튜브만 · 썸네일 · 타임라인 복사)
// (v18)   // 11/25 인스타 ✗ 설명 위 빨간 경고
// (v17)   // 11/25 인스타 ✗ 알약
// (v16)   // 11/24 올렸어요 · 지우기 단추
// (v15)   // 11/23 복사 누름 느낌 · 올리고 보고하기
// (v14)   // 11/22 🎬 첫 화면 숏츠(숏츠.js)
// (v6)   // 11/15 🌏 해외쇼츠 탭 (v5: 10/1 사진 도우미(블로그 사진 복사·공유·저장) (v4: 공유 받기 share_target · v3: 앱 이름표 id 새로)
var SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png", "./숏츠.js", "./한판폰.js", "./OM2폰.js", "./틀고르기.js"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(fetch(req).then(function (r) {             // 새 것 먼저 · 끊기면 저장본
    if (r.ok) { var c = r.clone(); caches.open(V).then(function (x) { x.put(req, c); }); }
    return r;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (m) {
      return m || (req.mode === "navigate" ? caches.match("./index.html") : Response.error());
    });
  }));
});
