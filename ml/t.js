// 머니랩 앱 「도구」 칸(12/31 = 옛 작업실에서 옮김) · 블로그 링크 · 네이버 여행/쇼핑 링크 · 링크 모으기 · 계정 링크 · 시스템 점검 · 손님 댓글 · 소스 · 공유 받기
window.ML도구 = function (X) {
  "use strict";
  var e = X.e, 화면 = "", 도시 = "", 갈래 = "먼저", 더 = {}, 공유 = null, 물건찾기 = "";
  var 브랜드 = "https://brandconnect.naver.com/1001784584709184/affiliate/products", 여행커 = "https://brandconnect.naver.com/1001784584709184/travel-connect/products";
  var 도시들 = [["먼저", ["오사카", "도쿄", "삿포로", "교토", "후쿠오카", "오키나와", "다낭", "나트랑", "푸꾸옥", "방콕", "치앙마이", "타이베이", "괌", "제주도"]],
    ["다음", ["나고야", "세부", "보라카이", "발리", "싱가포르", "홍콩", "사이판", "하와이", "상하이", "몽골", "파리", "스위스", "로마", "바르셀로나", "런던", "시드니", "뉴질랜드"]]];
  function T() { return (X.D() || {}).도구 || {}; }
  function 폰() { try { return JSON.parse(localStorage.getItem("ml.o") || "{}"); } catch (x) { return {}; } }
  function 폰에(k, v) { var o = 폰(), 지금 = Date.now(); Object.keys(o).forEach(function (a) { if (지금 - o[a].때 > 900000) delete o[a]; }); if (v === undefined) delete o[k]; else o[k] = { v: v, 때: 지금 }; localStorage.setItem("ml.o", JSON.stringify(o)); }
  function 폰값(k) { var o = 폰()[k]; return o && Date.now() - o.때 < 900000 ? o.v : undefined; }   // 누른 즉시 바뀌어 보이고 15분 뒤엔 컴퓨터 자료를 따름
  function 주소(u) { u = String(u || ""); return /^https:\/\/[^\s<>"']+$/.test(u) ? u : ""; }
  function 밖(u, 글, 꼴) { return '<a class="btn ' + (꼴 || "") + '" target="_blank" rel="noopener noreferrer" href="' + e(u) + '">' + 글 + "</a>"; }
  function 복사(글) {
    var 끝 = function (됨) { X.알(됨 ? "✓ 복사됨 · " + String(글).slice(0, 24) : "복사가 안 됐어요 · 글을 길게 눌러 주세요"); };
    var 옛 = function () { var t = document.createElement("textarea"); t.value = 글; t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select(); var 됨 = false; try { 됨 = document.execCommand("copy"); } catch (x) {} t.remove(); 끝(됨); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(글).then(function () { 끝(true); }, 옛); else 옛();
  }
  function 값(i) { var o = document.getElementById(i); return o ? o.value.trim() : ""; }
  function 비움(i) { var o = document.getElementById(i); if (o) o.value = ""; }

  // ── 어디 링크인가 ──
  function 모으는곳(u) {
    return /\/\/gift(-link)?\.kakao\.com\//i.test(u) || /\/\/([a-z0-9-]+\.)*oliveyoung\.co\.kr\//i.test(u) || /\/\/([a-z0-9-]+\.)*(amazon\.co\.jp|amazon\.com|rakuten\.co\.jp)\//i.test(u) || /\/\/(amzn\.asia|amzn\.to|a\.co)\//i.test(u);
  }
  function 뽑기(글) {
    var 본 = {}, 답 = [];
    (String(글 || "").match(/https?:\/\/[A-Za-z0-9\-._~:\/?#\[\]@!$&'()*+,;=%]+/g) || []).forEach(function (u) { u = u.replace(/[.,;:!?'"\)\]}>]+$/, ""); if (!본[u]) { 본[u] = 1; 답.push(u); } });
    return 답;
  }
  function 네이버(글) { return 뽑기(글).filter(function (u) { return /^https:\/\/([a-z0-9-]+\.)*(naver\.me|naver\.com)\//i.test(u); })[0] || ""; }

  // ── 칸마다 ──
  function 땄나(r) { var d = T().블로그 || {}, k = (d.made || "") + "|" + (r.blog || "") + "|" + (r.kw || ""), v = 폰값("땀|" + k); return v === undefined ? (d.땀 || []).indexOf(k) >= 0 : v; }
  function 여링(c) { var v = 폰값("여|" + c); return v === undefined ? (T().여행 || []).filter(function (x) { return x.도시 === c; })[0] || null : v; }
  function 남블() { return ((T().블로그 || {}).rows || []).filter(function (r) { return !땄나(r); }).length; }
  function 딴도시() { return 도시들[0][1].concat(도시들[1][1]).filter(function (c) { return 여링(c); }).length; }
  function 안받은() { return ((T().쇼핑 || {}).줄 || []).filter(function (r) { return 폰값("쇼|" + r.물건) === undefined; }); }
  var 칸 = {
    블로그: { 그: "📝", 이: "블로그 링크 따기", 말: function () { var n = ((T().블로그 || {}).rows || []).length; return n ? "남은 낱말 " + 남블() + " / " + n : "아직 낱말이 없어요"; }, 판: 블로그판 },
    여행: { 그: "🧳", 이: "네이버 여행 링크", 말: function () { return "딴 도시 " + 딴도시() + " / 31"; }, 판: 여행판 },
    쇼핑: { 그: "🛍", 이: "네이버 쇼핑 링크", 말: function () { return "받을 물건 " + 안받은().length; }, 판: 쇼핑판 },
    모으기: { 그: "🎁", 이: "링크 모으기", 말: function () { return "카카오 · 올리브영 · 아마존 · 라쿠텐"; }, 판: 모으기판 },
    계정링크: { 그: "🔗", 이: "계정 링크 점검", 말: function () { var y = (T().계정링크 || {}).요약 || {}; return "계정 " + (y.계정 || 0) + " · ❌" + (y.빨강 || 0) + " · ⚠" + (y.노랑 || 0); }, 판: 계정링크판 },
    점검: { 그: "🩺", 이: "시스템 점검", 말: function () { var d = T().점검 || {}, y = d.요약 || {}; return (d.점검때 ? 날(d.점검때) + " · " : "") + "❌" + (y.빨강 || 0) + " · ⚠" + (y.노랑 || 0); }, 판: 점검판 },
    댓글: { 그: "💬", 이: "손님 댓글과 답글", 말: function () { var c = T().댓글 || []; return c.length ? "최근 " + c.length + "개" : "새 댓글이 없어요"; }, 판: 댓글판 },
    소스: { 그: "📹", 이: "소스 찍어 보내기", 말: function () { return "찍은 영상·사진을 컴퓨터로"; }, 판: 소스판 }
  };
  var 차례 = ["블로그", "여행", "쇼핑", "모으기", "댓글", "계정링크", "점검", "소스"];
  function 날(s) { s = String(s || ""); return Number(s.slice(5, 7)) + "/" + Number(s.slice(8, 10)) + " " + s.slice(11, 16); }
  function 뒤로() { return '<button class="btn 회" data-도="뒤로" style="flex:none;width:100%;margin:0 0 12px">‹ 도구 목록으로</button>'; }
  function 머리(k, 글) { return 뒤로() + '<div class="card"><div style="font-weight:800;font-size:17px">' + 칸[k].그 + " " + 칸[k].이 + "</div>" + (글 ? '<div class="s">' + 글 + "</div>" : ""); }

  function 블로그판() {
    var d = T().블로그 || {}, rows = d.rows || [], 앞 = "";
    var h = 머리("블로그", "① 낱말을 누르면 복사 → ② 브랜드커넥트에서 붙여 넣고 [링크 발급] → ③ 여기서 「땄음」. 링크는 블로그마스터가 저절로 불러가요.") + '<div class="btns">' + 밖(브랜드, "브랜드커넥트 열기", "금") + "</div></div>";
    if (!rows.length) return h + '<div class="card"><div class="s" style="margin:0">매일 저녁 7시쯤 블로그마스터가 낱말을 보내요</div></div>';
    h += '<div class="lbl">' + e(날(d.made)) + " 에 온 낱말 · 남은 " + 남블() + "</div>";
    h += '<div class="card">';
    rows.forEach(function (r, i) {
      var 됨 = 땄나(r), 키 = (r.blog || "") + " › " + (r.cat || "");
      if (키 !== 앞) { 앞 = 키; h += '<div class="s g" style="margin:' + (i ? 14 : 0) + 'px 0 4px;font-weight:800">' + e(키) + "</div>"; }
      h += '<div class="row"' + (됨 ? ' style="opacity:.5"' : "") + '><button class="chip" style="flex:1;text-align:left" data-복="' + e(r.kw) + '">' + (됨 ? "✅ " : "🔎 ") + e(r.kw) + '</button><button class="chip' + (됨 ? "" : " on") + '" data-도="땀" data-번="' + i + '">' + (됨 ? "되돌림" : "땄음") + "</button></div>" +
        '<div class="s" style="margin:0 0 6px">' + [r.make ? "글 " + e(r.make) : "", e(r.shop || "")].filter(Boolean).join(" · ") + "</div>";
    });
    return h + "</div>";
  }
  function 여행판() {
    var h = 머리("여행", "① 도시를 누르면 이름이 복사돼요 → ② 여행커넥트에서 그 도시 상품 [링크 발급] → ③ 아래 칸에 붙여 넣고 저장") + '<div class="btns">' + 밖(여행커, "여행커넥트 열기", "금") + "</div></div>";
    도시들.forEach(function (g) {
      h += '<div class="lbl">' + g[0] + '</div><div style="display:flex;flex-wrap:wrap;gap:7px;margin-bottom:12px">';
      g[1].forEach(function (c) { h += '<button class="chip' + (c === 도시 ? " on" : "") + '" data-도="도시" data-값="' + c + '">' + (여링(c) ? "✅ " : "") + c + "</button>"; });
      h += "</div>";
    });
    if (도시) {
      var r = 여링(도시);
      h += '<div class="card" id="여칸"><div class="제" style="margin:0">' + e(도시) + (r ? " · 있음" : " · 아직 없음") + "</div>" + (r ? '<div class="s">' + e([r.종류, r.상품].filter(Boolean).join(" · ")) + "<br>" + e(r.주소) + "</div>" : "") +
        '<input class="칸" id="여주소" inputmode="url" placeholder="발급받은 주소 붙여 넣기" autocomplete="off"><input class="칸" id="여상품" placeholder="상품 이름 (없어도 됨)" autocomplete="off"><select class="칸" id="여종류"><option>패키지</option><option>가이드투어</option></select>' +
        '<div class="btns"><button class="btn 금" data-도="여저장">' + (r ? "바꿔 저장" : "저장") + "</button></div></div>";
    }
    return h;
  }
  function 쇼핑판() {
    var 줄 = 안받은(), 찾 = 물건찾기, h = 머리("쇼핑", "① 검색어를 누르면 복사 → ② 브랜드커넥트에서 [링크 발급] → ③ 붙여 넣고 저장. 네이버 앱의 「공유」 주소는 수수료가 안 잡힐 수 있어요.") + '<div class="btns">' + 밖(브랜드, "브랜드커넥트 열기", "금") + "</div></div>";
    if ((T().쇼핑 || {}).기준) h += '<div class="card"><div class="s" style="margin:0">고르는 기준 · ' + e(T().쇼핑.기준) + "</div></div>";
    if (!줄.length) return h + '<div class="card"><div class="s" style="margin:0">받을 것이 없어요</div></div>';
    var 보일 = 더.쇼핑 ? 줄 : 줄.slice(0, 12);
    h += '<div class="lbl">받을 물건 ' + 줄.length + "</div>";
    보일.forEach(function (r) {
      var 열 = 찾 === r.물건;
      h += '<div class="card"' + (열 ? ' style="border-color:rgba(242,190,72,.5)"' : "") + '><div class="제" style="margin:0">' + e((r.아이콘 || "") + " " + r.물건) + (r.종류 === "여행" ? " (여행)" : "") + '</div><div class="s">' + e(r.급함글 || "") + '</div><div style="display:flex;flex-wrap:wrap;gap:7px;margin-top:10px">' +
        (r.검색어 || [r.물건]).map(function (k) { return '<button class="chip" data-도="쇼찾" data-값="' + e(r.물건) + '" data-복="' + e(k) + '">🔎 ' + e(k) + "</button>"; }).join("") + "</div>" + (r.볼 ? '<div class="s">볼 것 · ' + e(r.볼) + "</div>" : "") +
        (열 ? '<input class="칸" id="쇼주소" inputmode="url" placeholder="발급받은 주소 붙여 넣기" autocomplete="off"><div class="btns"><button class="btn 금" data-도="쇼저장" data-값="' + e(r.물건) + '" data-종="' + e(r.종류) + '">이 물건에 저장</button></div>' : "") + "</div>";
    });
    if (줄.length > 보일.length) h += '<button class="btn 회" data-도="더" data-값="쇼핑" style="width:100%">' + (줄.length - 보일.length) + "개 더 보기</button>";
    return h;
  }
  function 모으기판() {
    var d = T().모은 || {}, h = 머리("모으기", "복사한 링크를 계속 붙여 넣고 마지막에 한 번만 저장하세요. 문구가 같이 붙어도 되고 여러 개도 됩니다.") +
      '<textarea class="칸" id="모글" style="min-height:120px;padding:12px" placeholder="여기에 붙여 넣기"></textarea><div class="s" id="모수">찾은 링크 0개</div><div class="btns"><button class="btn 금" data-도="모저장">저장</button></div></div>';
    if ((d.최근 || []).length) { h += '<div class="lbl">모아 둔 링크 ' + d.수 + ' · 최근 것</div><div class="card">'; d.최근.forEach(function (x) { h += '<div class="줄"><span class="딱">' + e(x.곳) + "</span>" + e(x.글 || x.주소) + '<div class="s">' + e(날(x.때)) + "</div></div>"; }); h += "</div>"; }
    return h;
  }
  function 계정링크판() {
    var d = T().계정링크 || {}, h = 머리("계정링크", (d.점검때 ? "마지막 점검 " + e(날(d.점검때)) + " · " : "") + "계정마다 소개 링크와 글에 다는 링크가 잘 열리는지 봐요") + '<div class="btns">' + X.단추("계정링크점검", "🔍 전부 지금 점검", "금", true, "전부") + "</div></div>";
    (d.계정 || []).forEach(function (a) {
      h += '<div class="card' + (a.표 === "❌" ? " 빨" : "") + '"><div class="제" style="margin:0">' + e(a.표) + " " + e(a.아이디 ? "@" + a.아이디 : a.이름) + '</div><div class="s">' + e([a.아이디 ? a.이름 : "", a.하는일, a.상태].filter(Boolean).join(" · ")) + "</div>";
      var 플 = (a.플랫폼 || []).filter(function (p) { return 주소(p.주소); });
      if (플.length) h += '<div class="btns">' + 플.map(function (p) { return 밖(p.주소, e(p.곳) + " 열기", ""); }).join("") + "</div>";
      if (더["계" + a.키]) {
        (a.링크 || []).forEach(function (x) { var u = 주소(x.주소); h += '<div class="줄" style="margin-top:8px">' + e(x.표) + " " + e(x.이름) + '<div class="s">' + e(x.말 || "") + "</div>" + (u ? '<a class="s g" style="display:block" target="_blank" rel="noopener noreferrer" href="' + e(u) + '">' + e(u) + " ↗</a>" : "") + "</div>"; });
        if (a.추적ID) h += '<div class="줄"><button class="chip" data-복="' + e(a.추적ID) + '">🏷 ' + e(a.추적ID) + "</button></div>";
        if (a.메모) h += '<div class="s">' + e(a.메모) + "</div>";
      } else if ((a.링크 || []).length) h += '<button class="더" data-도="더" data-값="계' + e(a.키) + '">링크 ' + a.링크.length + "개 보기 ⌄</button>";
      h += "</div>";
    });
    return h;
  }
  function 점검판() {
    var d = T().점검 || {}, y = d.요약 || {}, 항 = d.항목 || [], h = 머리("점검", (d.점검때 ? "마지막 점검 " + e(날(d.점검때)) + " · " : "") + "❌" + (y.빨강 || 0) + " · ⚠" + (y.노랑 || 0) + " · 사장님 확인 " + (y.손 || 0) + " · 정상 " + (y.초록 || 0)) + '<div class="btns">' + X.단추("주간점검", "🔍 지금 점검", "금", true) + '</div><div class="s">1~3분 걸려요</div></div>';
    [["❌", "고칠 것"], ["⚠", "볼 것"], ["👀", "사장님이 볼 것"]].forEach(function (g) {
      var 줄 = 항.filter(function (x) { return x.표 === g[0]; }); if (!줄.length) return;
      h += '<div class="lbl">' + g[1] + " " + 줄.length + '</div><div class="card' + (g[0] === "❌" ? " 빨" : "") + '">';
      줄.forEach(function (x) { h += '<div class="줄"><b>' + g[0] + " " + e(x.이름) + '</b><div class="s">' + e(x.말) + "</div>" + "</div>"; });
      h += "</div>";
    });
    var 좋 = 항.filter(function (x) { return x.표 === "✅"; });
    if (좋.length) { h += '<div class="card"><button class="더" style="padding:0" data-도="더" data-값="정상">✅ 정상 ' + 좋.length + "개" + (더.정상 ? "" : " 보기 ⌄") + "</button>"; if (더.정상) 좋.forEach(function (x) { h += '<div class="줄">' + e(x.이름) + "</div>"; }); h += "</div>"; }
    return h;
  }
  function 댓글판() {
    var 줄 = T().댓글 || [], h = 머리("댓글", "손님 댓글과 저절로 단 답글이에요") + "</div>";
    if (!줄.length) return h + '<div class="card"><div class="s" style="margin:0">지난 사흘 동안 없어요</div></div>';
    줄.forEach(function (x) { h += '<div class="card"><span class="딱">' + e(x.때) + "</span>" + (x.곳 ? '<span class="딱 회">' + e(x.곳) + "</span>" : "") + '<div class="글">' + e(x.글) + "</div></div>"; });
    return h;
  }
  function 소스판() {
    var u = 주소(T().소스주소);
    return 머리("소스", "찍은 영상이나 사진을 물건·여행지 이름과 같이 보내면 우리 영상 재료로 써요. 구글 화면이 새로 열려요.") + '<div class="btns">' + (u ? 밖(u, "📹 찍어서 보내기", "금") : "") + "</div></div>";
  }
  function 공유판() {
    var u = 공유.주소, h = '<div class="card" style="border-color:rgba(242,190,72,.5)"><div style="font-weight:800;font-size:17px">📲 공유로 받은 주소</div><div class="s">' + e(공유.제목 || "") + "<br>" + e(u || "주소를 못 찾았어요") + '</div><div class="btns">';
    if (u && 네이버(u)) h += '<button class="btn 금" data-도="공여">🧳 여행</button><button class="btn 금" data-도="공쇼">🛍 쇼핑</button>';
    else if (u) h += '<div class="s">이 주소는 받는 곳이 없어요 · 카카오 선물하기·올리브영·아마존·라쿠텐·네이버 링크만 받아요</div>';
    return h + '<button class="btn 회" data-도="공끝">닫기</button></div></div>';
  }
  function 목록판() {
    var h = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">';
    차례.forEach(function (k) { var c = 칸[k]; h += '<button class="card" data-도="열" data-값="' + k + '" style="margin:0;text-align:left;font:inherit;color:inherit;min-height:118px"><div style="font-size:25px">' + c.그 + '</div><div style="font-weight:800;margin-top:7px">' + c.이 + '</div><div class="s">' + e(c.말()) + "</div></button>"; });
    return h + '</div><div class="card" style="margin-top:12px"><div class="s" style="margin:0">🎬 네이버 클립은 12월 7일부터 쉬는 중이라 여기에 없어요. 다시 하자고 하시면 켭니다.</div></div>';
  }
  function 판() { return (공유 ? 공유판() : "") + (칸[화면] ? 칸[화면].판() : 목록판()); }
  function 배지() { return 남블(); }

  // ── 누르면 ──
  function 저장(명령, 자료, 키, v, 뒤) {
    폰에(키, v); X.그리기();
    return X.보내기(명령, JSON.stringify(자료)).then(function (됨) { if (!됨) 폰에(키); else if (뒤) 뒤(); X.그리기(); return 됨; });
  }
  function 모아보내기(목록, 제목) {          // 신호 한 번에 실을 수 있는 길이가 정해져 있어 나눠 보냄
    var 묶 = [], 지 = [], 너비 = function (a) { return new TextEncoder().encode(JSON.stringify(a)).length; };
    목록.forEach(function (u) { var x = { 주소: u, 글: String(제목 || "").slice(0, 60) }; if (지.length && 너비(지.concat([x])) > 900) { 묶.push(지); 지 = []; } 지.push(x); });
    if (지.length) 묶.push(지);
    return 묶.reduce(function (p, m) { return p.then(function (n) { return X.보내기("링크모으기", JSON.stringify(m)).then(function (됨) { return n + (됨 ? m.length : 0); }); }); }, Promise.resolve(0));
  }
  function 클릭(t) {
    var d = t.dataset, 일 = d.도;
    if (d.복) 복사(d.복);
    if (일 === "열") { 화면 = d.값; history.pushState({ 도: 1 }, ""); X.그리기(); X.위로(); }
    else if (일 === "뒤로") { if (history.state && history.state.도) history.back(); else { 화면 = ""; X.그리기(); } }
    else if (일 === "더") { 더[d.값] = 1; X.그리기(); }
    else if (일 === "땀") { var b = T().블로그, r = b.rows[Number(d.번)], 새 = !땄나(r); 저장("블로그땀", { made: b.made, blog: r.blog, kw: r.kw, on: 새 }, "땀|" + b.made + "|" + r.blog + "|" + r.kw, 새); }
    else if (일 === "도시") { 도시 = d.값; 복사(도시); X.그리기(); if (공유 && 공유.주소) { var o = document.getElementById("여주소"); if (o) o.value = 공유.주소; } var c = document.getElementById("여칸"); if (c) c.scrollIntoView({ block: "center" }); }
    else if (일 === "여저장") {
      var u = 네이버(값("여주소")); if (!u) { X.알("네이버 링크를 붙여 넣어 주세요"); return; }
      var 넣 = { 도시: 도시, 주소: u, 종류: 값("여종류") || "패키지", 상품: 값("여상품").slice(0, 80) };
      저장("여행링크", 넣, "여|" + 도시, 넣, function () { 비움("여주소"); 비움("여상품"); 공유 = null; });
    }
    else if (일 === "쇼찾") { 물건찾기 = d.값; X.그리기(); if (공유 && 공유.주소) { var s = document.getElementById("쇼주소"); if (s) s.value = 공유.주소; } }
    else if (일 === "쇼저장") {
      var v = 네이버(값("쇼주소")); if (!v) { X.알("네이버 링크를 붙여 넣어 주세요"); return; }
      저장("쇼핑링크", { 종류: d.종, 물건: d.값, 주소: v, 글: 공유 ? String(공유.제목 || "").slice(0, 80) : "" }, "쇼|" + d.값, v, function () { 공유 = null; 물건찾기 = ""; });
    }
    else if (일 === "모저장") {
      var 온 = 뽑기(값("모글")).filter(모으는곳); if (!온.length) { X.알("카카오·올리브영·아마존·라쿠텐 링크를 못 찾았어요"); return; }
      t.disabled = true;
      모아보내기(온, "").then(function (n) { t.disabled = false; if (n === 온.length) { 비움("모글"); X.그리기(); X.알("✓ " + n + "개 보냈어요"); } else X.알("⚠ " + n + " / " + 온.length + "개만 갔어요 · 다시 눌러도 겹치지 않아요"); });
    }
    else if (일 === "공여") { 화면 = "여행"; X.그리기(); X.알("어느 도시 링크인지 눌러 주세요"); }
    else if (일 === "공쇼") { 화면 = "쇼핑"; X.그리기(); X.알("어느 물건 링크인지 검색어를 눌러 주세요"); }
    else if (일 === "공끝") { 공유 = null; X.그리기(); }
  }
  document.addEventListener("input", function (ev) { if (ev.target.id === "모글") { var o = document.getElementById("모수"); if (o) o.textContent = "찾은 링크 " + 뽑기(ev.target.value).filter(모으는곳).length + "개"; } });
  window.addEventListener("popstate", function () { if (화면) { 화면 = ""; X.그리기(); } });
  function 공유받기(주소글, 제목) {          // 카카오·아마존 앱 「공유 → HW 머니랩」 = 바로 저장 · 네이버 = 어디 것인지 고르기
    var us = 뽑기(주소글), 모 = us.filter(모으는곳);
    화면 = "";
    if (모.length) { 모아보내기(모, 제목).then(function (n) { X.알(n === 모.length ? "✓ 받은 링크 " + n + "개를 저장했어요" : "⚠ 링크를 못 보냈어요 · 「링크 모으기」 에 붙여 넣어 주세요"); }); return; }
    공유 = { 주소: us[0] || "", 제목: 제목 || "" }; X.그리기();
  }
  return { 판: 판, 클릭: 클릭, 배지: 배지, 공유받기: 공유받기, 처음: function () { 화면 = ""; } };
};
