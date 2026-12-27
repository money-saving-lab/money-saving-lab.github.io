// 📱 폰 OM2 칸 — 새 판 (2026-12-22 밤 · 사장님 「om2칸은 노트북om2도우미한테 얘기해서 메뉴를 좀더 바꿔바」 「om2는 노트북om2도우미랑 연결해야함」)
//  노트북 OM2 도우미가 준 표대로:
//   쪽지 = {채널, 하는일, t, n, 칸:{…}, sig} → 구글 다리 → ntfy <보냄 통로> · 노트북 일꾼이 45초마다 읽음
//   서명 글 = 채널|하는일|t|n|칸 json(이름 차례 · 빈칸 없이 · 한글 그대로 · 없으면 {}) · HMAC-SHA256(받기열쇠) 16진 전체 · 15분 · 같은 n 한 번
//   하는일 = 만들기{갈래,주제,성우} · 편수{편수} · 빼기{뺄n}(채널 없이) · 자동켜기 · 자동끄기 · 멈춤 · 다시 · 소식(채널 없이)
//   소식 글 = 때·채널[]·갈래[]·지금·굽는[]·고치는·줄[]·대기[]·다된[]·오늘{쓴,한도}·크레딧·멈춤·답[{n,됨,글}]·알림 (길면 ntfy 첨부)
//  생김새는 한판폰.js 의 hp- 틀을 같이 씀(HW한판폰.멋)
(function () {
  "use strict";
  var H = null;
  var S = { 판: null, 탭: "만들기", 소: null, 띠: [], 뒤: {}, 틱: 0, 폴중: false, 스크롤: {},
    만: { 채널: "", 갈래: "감동", 주제: "", 성우: "" } };
  var OM2틀켬 = false;   // 12/26 🎨 「만들기」 템플릿 고르기 — 노트북 일꾼이 칸.틀·칸.색 을 받을 준비가 됐다고 한판 방이 알리면 true 로(그 전엔 골라도 버려져서 꺼 둠)
  var 되는채널 = ["해짜감동", "베트남감동", "태국감동", "일본감동", "인도감동", "방글라데시감동", "튀르키예감동"];

  function el(t, c, g) { var e = document.createElement(t); if (c) e.className = c; if (g != null) e.textContent = g; return e; }
  function 단추(글, 반, 할일) { var b = el("button", "hp-b" + (반 ? " " + 반 : ""), 글); b.type = "button"; b.onclick = 할일; return b; }
  function 나눔(옵션, 값, 바뀜) { var d = el("div", "hp-seg"); 옵션.forEach(function (o) { var b = el("button", o[0] === 값 ? "on" : "", o[1] || o[0]); b.type = "button"; b.onclick = function () { 바뀜(o[0]); }; d.appendChild(b); }); return d; }
  function 줄() { var d = el("div", "hp-row"); for (var i = 0; i < arguments.length; i++) if (arguments[i]) d.appendChild(arguments[i]); return d; }
  function 카드(제목, 밑, 반) { var c = el("div", "hp-card" + (반 ? " " + 반 : "")); if (제목) c.appendChild(el("div", "hp-t", 제목)); if (밑) c.appendChild(el("div", "hp-s", 밑)); return c; }
  function 두번(b, 함) { if (b._한번) { b._한번 = 0; 함(); return; } b._한번 = 1; var 옛 = b.textContent; b.textContent = "한 번 더 누르면 실행"; setTimeout(function () { if (b._한번) { b._한번 = 0; b.textContent = 옛; } }, 3500); }
  function 치는중() { var a = document.activeElement; return !!(a && S.판 && S.판.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName)); }
  function 칸글(칸) { var k = Object.keys(칸 || {}).sort(), o = {}; k.forEach(function (x) { o[x] = 칸[x]; }); return JSON.stringify(o); }

  function 서명(글) {
    var en = new TextEncoder();
    return crypto.subtle.importKey("raw", en.encode(H.받기열쇠()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
      .then(function (k) { return crypto.subtle.sign("HMAC", k, en.encode(글)); })
      .then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return (x < 16 ? "0" : "") + x.toString(16); }).join(""); });
  }
  function 명령(채널, 하는일, 칸, 이름표, 뒤) {
    var 띠 = { n: "", 이름: 이름표 || 하는일, 상: "보냄", 글: "구글 다리로 보내는 중…", 때: Date.now() };
    for (var i = 0; i < 12; i++) 띠.n += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)];
    S.띠.unshift(띠);
    if (!H.받기열쇠()) { 띠.상 = "안됨"; 띠.글 = "이 폰은 받기열쇠가 없어요 — 메인폰 링크(끝 #r=)를 이 폰에서 한 번 열어 주세요"; 띠그리기(); return Promise.resolve(null); }
    칸 = 칸 || {}; 채널 = 채널 || "";
    var t = Math.floor(Date.now() / 1000);
    if (뒤) S.뒤[띠.n] = 뒤; 띠그리기();
    return 서명(채널 + "|" + 하는일 + "|" + t + "|" + 띠.n + "|" + 칸글(칸)).then(function (sig) {
      return H.다리(H.보냄통로, JSON.stringify({ 채널: 채널, 하는일: 하는일, t: t, n: 띠.n, 칸: 칸, sig: sig }));
    }).then(function (됨) {
      if (됨) { 띠.상 = "닿는중"; 띠.글 = "노트북 일꾼에 닿는 중 · 1~2분"; S.틱 = 0; setTimeout(폴, 20000); }
      else { 띠.상 = "안됨"; 띠.글 = "못 보냈어요(인터넷·구글 다리) — 다시 눌러 주세요"; delete S.뒤[띠.n]; }
      띠그리기(); return 됨 ? 띠.n : null;
    }, function () { 띠.상 = "안됨"; 띠.글 = "못 보냈어요 — 다시 눌러 주세요"; 띠그리기(); return null; });
  }
  function 알림띠(글) { var x = { n: "x" + Date.now(), 이름: "알림", 상: "안됨", 글: 글, 때: Date.now() }; S.띠.unshift(x); 띠그리기(); setTimeout(function () { S.띠 = S.띠.filter(function (y) { return y !== x; }); 띠그리기(); }, 5000); }
  function 띠그리기() {
    var t = S.판 && S.판.querySelector(".hp-toast"); if (!t) return; t.innerHTML = "";
    S.띠.slice(0, 4).forEach(function (x) {
      var d = el("div", "hp-ti " + (x.상 === "됨" ? "ok" : x.상 === "안됨" ? "no" : "wait"));
      d.appendChild(el("div", "ic", x.상 === "됨" ? "✅" : x.상 === "안됨" ? "❌" : "◌"));
      var m = el("div"); m.style.flex = "1"; m.style.minWidth = "0";
      m.appendChild(el("b", "", x.이름 + " — " + (x.상 === "됨" ? "됨" : x.상 === "안됨" ? "안 됨" : x.상 === "닿는중" ? "닿는 중" : "보냄"))); m.appendChild(el("span", "", x.글 || "")); d.appendChild(m);
      var c = el("button", "x", "×"); c.type = "button"; c.onclick = function () { S.띠 = S.띠.filter(function (y) { return y !== x; }); 띠그리기(); }; d.appendChild(c);
      t.appendChild(d);
    });
  }
  function 기다리나() { return S.띠.some(function (x) { return x.상 === "닿는중"; }); }

  function 폴() {
    if (S.폴중) return Promise.resolve();
    S.폴중 = true;
    // 12/22 밤 소식은 두 곳에서 읽어 새 것을 씀 = ① ntfy 상태 통로 ② 구글 다리 「읽기」(ntfy 하루 한도에 걸려도 이어짐)
    //   12/27 = 둘 가운데 먼저 온 소식을 바로 보이고, 답 없는 연결은 15초에 끊음(전엔 한쪽이 매달리면 소식이 영영 안 와 나라별·스케치가 「준비 중」 으로 남음)
    var 받음 = 0;
    function 끊기는(주소, 옵) { var c = window.AbortController ? new AbortController() : null, o = 옵 || {}; if (c) o.signal = c.signal; var t = setTimeout(function () { if (c) c.abort(); }, 15000); return fetch(주소, o).then(function (r) { return r.text(); }).then(function (g) { clearTimeout(t); return g; }, function (e) { clearTimeout(t); throw e; }); }
    function 넣기(s) {
      if (!s) return s;
      받음 = 1; S.없음 = false;
      var 옛 = S.소;
      if (옛 && (String(옛.때 || "") > String(s.때 || "") || (String(옛.때 || "") === String(s.때 || "") && (옛._받은 || 0) >= (s._받은 || 0)))) return s;
      S.소 = s;
      try { if (s.채널 && s.채널.length) localStorage.setItem("hw_om2_list", JSON.stringify(s.채널)); if (s.갈래 && s.갈래.length) localStorage.setItem("hw_om2_kinds", JSON.stringify({ 갈래: s.갈래, 틀갈래: s.틀갈래 || [] })); } catch (e) {}
      답맞추기(); 새로(); return s;
    }
    var 엔 = 끊기는("https://ntfy.sh/" + H.상태통로 + "/json?poll=1&since=12h", { cache: "no-store" }).then(function (txt) {
      var 끝 = null;
      txt.split(String.fromCharCode(10)).forEach(function (l) { try { var j = JSON.parse(l); if (j.event === "message" && j.message) 끝 = j; } catch (e) {} });
      if (!끝) return null;
      return (끝.attachment && 끝.attachment.url ? 끊기는(끝.attachment.url) : Promise.resolve(끝.message)).then(function (글) { var s = JSON.parse(글); s._받은 = 끝.time; return s; });
    }).then(넣기).catch(function () { return null; });
    var 구 = (H.다리 && H.다리.주소 ? 끊기는(H.다리.주소 + "?act=" + encodeURIComponent("읽기") + "&t=" + H.상태통로).then(function (글) {
      var j = JSON.parse(글); if (!j || !j.m) return null; var s = JSON.parse(j.m); s._받은 = Math.floor((j.w || 0) / 1000); return s;
    }) : Promise.resolve(null)).then(넣기).catch(function () { return null; });
    return Promise.all([엔, 구]).then(function () {
      if (!받음) { S.소 = S.소 || {}; S.없음 = true; }
    }).catch(function () {}).then(function () { S.폴중 = false; 답맞추기(); 새로(); });
  }
  // 12/27 = 소식이 아직 안 왔거나(인터넷·노트북 꺼짐) 갈래 칸이 빈 소식이면, 마지막으로 받은 갈래 목록을 씀 · 한 번도 못 받은 폰 = 노트북이 12/27 00:03 에 보낸 열둘
  //   진짜 소식이 오면 늘 그것이 이김(노트북이 갈래를 닫으면 폰도 닫힘) · 「소식」 글 자체는 안 건드림(머리의 「일꾼 소식 없음」 은 그대로 보임)
  var 기본열림 = { 갈래: ["감동", "급등", "이슈", "나라인물", "유물", "인물이슈", "정치", "역사", "국뽕", "동화", "스케치", "쇼핑", "일본정치"], 틀갈래: ["감동", "급등", "이슈", "나라인물", "유물", "인물이슈", "정치", "역사", "국뽕", "동화", "스케치", "일본정치"] };   // 노트북 12/27 00:37 소식 그대로(열셋·열둘)
  function 갈래소식() {
    var s = S.소 || {}; if (s.갈래 && s.갈래.length) return s;
    var 기 = null; try { 기 = JSON.parse(localStorage.getItem("hw_om2_kinds") || "null"); } catch (e) {}
    if (!기 || !기.갈래 || !기.갈래.length) 기 = 기본열림;
    var o = {}; for (var k in s) o[k] = s[k]; o.갈래 = 기.갈래; o.틀갈래 = 기.틀갈래 || []; return o;
  }
  function 답맞추기() {
    var 답 = {}; ((S.소 && S.소.답) || []).forEach(function (x) { 답[x.n] = x; });
    var 바뀜 = false;
    S.띠.forEach(function (x) {
      if (x.상 !== "닿는중") return;
      if (답[x.n]) {
        var a = 답[x.n]; x.상 = a.됨 ? "됨" : "안됨"; x.글 = a.글 || (a.됨 ? "됐어요" : "안 됐어요"); 바뀜 = true;
        if (S.뒤[x.n]) { try { S.뒤[x.n](a); } catch (e) {} delete S.뒤[x.n]; }
        if (a.됨) setTimeout(function () { S.띠 = S.띠.filter(function (y) { return y !== x; }); 띠그리기(); }, 12000);
      } else if (Date.now() - x.때 > 150000 && !x.늦) { x.늦 = 1; x.글 = "2분 넘게 답이 없어요 — 노트북이 꺼져 있을 수 있어요(켜지면 15분 안의 쪽지는 받아요)"; 바뀜 = true; }
      else if (Date.now() - x.때 > 16 * 60000) { x.상 = "안됨"; x.글 = "답이 없어 버려졌어요 — 노트북을 켠 뒤 다시 눌러 주세요"; 바뀜 = true; delete S.뒤[x.n]; }
    });
    if (바뀜) 띠그리기();
  }

  var 탭들 = [["만들기", "✨"], ["만드는 중", "🔥"], ["다 된 것", "🎞"], ["자동", "🔁"]];
  function 틀() {
    var d = S.판; d.innerHTML = ""; d.style.overflow = "hidden";
    if (window.HW한판폰 && window.HW한판폰.멋) window.HW한판폰.멋();
    var w = el("div", "hp"); d.appendChild(w);
    var top = el("div", "hp-top"); top.appendChild(el("i", "hp-dot")); top.appendChild(el("div", "hp-now")); top.appendChild(el("div", "hp-cnt"));
    var re = el("button", "hp-re", "↻"); re.type = "button"; re.onclick = function () { 명령("", "소식", {}, "일꾼 소식 새로 받기"); 폴(); }; top.appendChild(re);
    w.appendChild(top);
    var body = el("div", "hp-body"); body.onscroll = function () { S.스크롤[S.탭] = body.scrollTop; }; w.appendChild(body);
    w.appendChild(el("div", "hp-toast"));
    var tabs = el("div", "hp-tabs");
    탭들.forEach(function (t) { var b = el("button", "hp-tab"); b.type = "button"; b.dataset.t = t[0]; b.appendChild(el("em", "", t[1])); b.appendChild(document.createTextNode(t[0])); b.onclick = function () { S.탭 = t[0]; try { sessionStorage.setItem("hw_om2_tab", t[0]); } catch (e) {} 새로(true); }; tabs.appendChild(b); });
    w.appendChild(tabs);
  }
  function 머리() {
    var s = S.소 || {}, w = S.판; if (!w.querySelector(".hp-top")) return;
    var 굽 = s.굽는 || [], 산 = s._받은 && (Date.now() / 1000 - s._받은) < 3600;
    w.querySelector(".hp-dot").className = "hp-dot" + (산 && !s.멈춤 ? " on" : "");
    var now = w.querySelector(".hp-now"); now.innerHTML = "";
    now.appendChild(document.createTextNode(!S.소 ? "일꾼 소식 불러오는 중…" : S.없음 ? "일꾼 소식 없음(12시간 넘게)" : s.멈춤 ? "⏸ 멈춤 — 「다시」 를 누르면 이어 가요" : 굽.length ? "🔥 " + 굽.map(function (x) { return x.이름; }).join(" · ") : (s.지금 && s.지금.상태 ? (s.지금.채널 || "") + " " + s.지금.상태 : "쉬는 중")));
    now.appendChild(el("small", "", (s.때 ? "소식 " + String(s.때).slice(5, 16) : "") + (s.오늘 ? " · 오늘 " + (s.오늘.쓴 || 0) + "/" + (s.오늘.한도 || 6) + "편" : "") + (s.크레딧 != null ? " · 크레딧 " + s.크레딧 : "")));
    w.querySelector(".hp-cnt").textContent = "대기 " + ((s.대기 || []).length + (s.줄 || []).length);
    Array.prototype.forEach.call(w.querySelectorAll(".hp-tab"), function (b) {
      b.className = "hp-tab" + (b.dataset.t === S.탭 ? " on" : "");
      var n = b.querySelector(".hp-n"); if (n) n.remove();
      var 몇 = b.dataset.t === "만드는 중" ? 굽.length + (s.대기 || []).length + (s.줄 || []).length : 0;
      if (몇) b.appendChild(el("span", "hp-n", String(몇)));
    });
  }
  function 새로(강제) {
    if (!S.판 || !S.판.querySelector(".hp")) return;
    머리();
    if (!강제 && 치는중()) return;
    var body = S.판.querySelector(".hp-body"); if (S.전탭 && S.전탭 !== S.탭) S.스크롤[S.전탭] = body.scrollTop; body.innerHTML = "";
    ({ "만들기": 만들기탭, "만드는 중": 굽는탭, "다 된 것": 다된탭, "자동": 자동탭 })[S.탭](body);
    body.scrollTop = S.스크롤[S.탭] || 0;
    if (S.전탭 && S.전탭 !== S.탭 && window.HW뒤) (function (전, 자리) {      // 12/27 ← 뒤로 = 바로 앞 탭 · 보던 자리(index.html HW뒤)
      HW뒤.쌓기(function () { S.탭 = S.전탭 = 전; S.스크롤[전] = 자리; try { sessionStorage.setItem("hw_om2_tab", 전); } catch (e) {} 새로(true); });
    })(S.전탭, S.스크롤[S.전탭] || 0);
    S.전탭 = S.탭;
  }
  function 채널들() { var 있 = ((S.소 && S.소.채널) || []).map(function (c) { return c.이름; }); return 되는채널.filter(function (n) { return !있.length || 있.indexOf(n) >= 0; }); }

  // 제작 = 두 번 눌러야 시작(12/26 08:5x 사장님 「2번누르면 시작이었는데」 → 06:0x 의 「한 번 = 4초 뒤 시작」 을 되돌림) · 첫 누름 뒤 5초 안에 다시 안 누르거나 화면을 나가면 아무것도 안 보냄
  function 출발글() { return "🎬 한 번 더 누르면 시작 · " + Math.max(1, Math.ceil((S.출발.끝 - Date.now()) / 1000)) + "초"; }
  function 출발(채널, 칸, 이름, 내) {
    if (S.출발) return;
    S.출발 = { 채널: 채널, 칸: 칸, 이름: 이름, 내: 내, 끝: Date.now() + 5000 };
    S.출발.시계 = setInterval(function () {
      if (!S.출발) return;
      if (Date.now() >= S.출발.끝) return 출발지움();
      var b = document.getElementById("om2-chul"); if (b) b.textContent = 출발글();
    }, 250);
    새로(true);
  }
  function 출발지움() { if (!S.출발) return; clearInterval(S.출발.시계); S.출발 = null; 새로(true); }
  function 출발보냄() {
    var o = S.출발; if (!o) return;
    clearInterval(o.시계); S.출발 = null;
    명령(o.채널, "만들기", o.칸, o.이름 + " 만들기"); o.내.주제 = ""; o.내.링크 = ""; o.내.상품 = "";
    if (S.탭 === "만들기") S.탭 = "만드는 중"; 새로(true);
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) 출발지움(); });

  // ① 만들기
  // 12/26 사장님 「om2도 전 갈래를 다 만들 수 있어 · om2노트북한테 물어보고 폰작업실 om2쪽 다시 만들어 · 정치쇼츠(일본)도 만들고 있음」
  //   노트북 방 답(05:3x · 드라이브 HW이사\OM2_관찰\OM2_갈래표_1226.json 그대로 박음) = 폰 길이 열린 갈래는 감동·급등·이슈 셋 · 나머지 열둘은 노트북에서는 굽지만 폰 길 「준비 중」(누르면 거절됨 → 타일을 흐리게 막음)
  //   폰 길이 열리면 = 노트북이 소식 「갈래」 목록에 그 키를 실음 → 이 표의 칸 그대로 타일이 저절로 켜짐(폰 코드 안 고침) · 표에 없는 새 키가 오면 주제·성우 칸으로
  //   템플릿 = 아직 못 받음(틀·색·크기 칸은 버려짐) → 소식 「틀갈래」 목록에 키가 오거나 OM2틀켬 을 켠 뒤에만 보임
  var 일곱 = ["해짜감동", "베트남감동", "태국감동", "일본감동", "인도감동", "방글라데시감동", "튀르키예감동"];
  //   12/26 사장님 「각국은 들어가서 나라를 고르게 메뉴를 만들라고 해 · 따로따로 만들지 말고」 → 갈래 → 나라 → 소재 → 제작 · 나라 = [보이는 이름, 보낼 채널, 잠김] · 이집트·사우디는 따로 타일 없이 「감동」 안의 나라(준비 중)
  //   쪽지는 지금 꼴 그대로 채널 이름으로 보냄(노트북이 「칸」 의 갈래·나라로 채널을 찾게 바꾸면 그때 본보기대로 고침)
  var 나라일곱 = [["한국", "해짜감동"], ["베트남", "베트남감동"], ["태국", "태국감동"], ["일본", "일본감동"], ["인도", "인도감동"], ["방글라데시", "방글라데시감동"], ["튀르키예", "튀르키예감동"]];
  //   12/26 05:5x 노트북 방 = 폰 듣기 새 판(다시 켜지면 소식 「갈래」 가 12개로 늘어남 = 신호 · 「나라인물」 이 들어 있으면 새 판으로 봄):
  //     쪽지 = {채널:"", 하는일:"만들기", 칸:{갈래, 나라, 주제, 성우, 링크, 틀, 색, 크기}} · 채널은 비우면 노트북이 찾음 · 모르는 칸이 하나라도 있으면 거절
  //     성우 칸 = 감동·급등·이슈·나라인물·유물만(이집트·사우디는 성우가 정해져 있어 숨김) · 링크 칸(https://) = 동화·쇼핑 빼고 · 쇼핑 = 「상품」 고르기(꼭)
  //     틀 = 소식 「틀갈래」 에 있는 갈래만 · 칸.틀 = 한판 템플릿 키(공통 열 + 그 갈래 전용) · 칸.색 = 글자색 이름 · 칸.크기 = 작게·보통·크게
  //     옛 판이 받는 동안(소식 갈래가 셋) = 지금까지처럼 채널 이름 + 칸{갈래, 주제, 성우} 만 보냄(「새: 1」 칸과 나라·틀은 안 보이고 안 보냄)
  var 아랍둘 = [["이집트", "이집트감동", 1, "이집트"], ["사우디아라비아", "사우디감동", 1, "사우디아라비아"]];   // [보이는 이름, 옛 판 채널, 새 판에서만 열림, 새 판 나라 값, 늘 준비 중]
  var 링칸 = { 이름: "링크", 안내: "참고할 주소 하나 · https:// 로 시작", 새: 1 };
  var 주성 = [{ 이름: "주제", 안내: "비우면 일꾼이 스스로 골라요" }, { 이름: "성우", 안내: "" }, 링칸];
  //   12/26 06:1x 통일 템플릿(노트북 방이 전한 사장님 말씀 「니 추천을 앞에 한판 거를 뒤로 · 각국의 템플릿은 니 걸로 · 사우디아라비아·이집트 추가」) = OM2틀.js(HW_OM2틀)
  //     나라를 고르는 네 갈래(감동·급등·이슈·나라인물) = 고른 나라의 다섯 개만 · 그 밖 = 갈래별 목록 차례 그대로 · 맨 앞 = 기본(색·크기도 안 고르면 틀 칸을 안 보냄) · 나라를 바꾸면 앞 나라 틀은 저절로 지워짐(고르기 판이 목록에 없는 키를 비움)
  //     표를 새로 받으면 = python -X utf8 OM2틀만들기.py → OM2틀.js 가 다시 만들어짐(이 파일은 안 고침)
  function 틀목록(갈래키, 나라값) {
    var t = window.HW_OM2틀; if (!t) return null;
    var 목 = (t.나라틀갈래 || []).indexOf(갈래키) >= 0 ? (t.나라 || {})[나라값] : (t.갈래 || {})[갈래키];
    return 목 && 목.length ? 목 : null;
  }
  var 쇼핑상품 = [["보풀제거기", "필립스 보풀제거기"], ["창틀바람막이", "끼우는 문풍지 창틀 바람막이"], ["방문틈막이", "방문 틈새막이 (문 밑 바람막이)"], ["곰팡이제거제", "붓으로 바르는 곰팡이 제거제"], ["욕실거품", "탐사 매직폼 클리너"], ["변기스틱", "베이킹소다 톡톡 크린스틱"], ["기름때", "매직팝 기름때 클리너"], ["난방텐트", "원터치 난방텐트 2인용"]];
  var 갈래표 = [
    { 키: "감동", 아: "💗", 이름: "감동", 한줄: "가족·이웃·낯선 사람 같은 보통 사람의 따뜻한 실화", 상태: "됨", 채널: 일곱, 나라: 나라일곱.concat(아랍둘), 칸: 주성, 걸린분: "12~67", 한판키: "감동" },
    { 키: "급등", 아: "🚀", 이름: "급등", 한줄: "최근 2주 안에 크게 터진 실화", 상태: "됨", 채널: 일곱, 나라: 나라일곱.concat(아랍둘), 칸: 주성, 한판키: "해짜" },
    { 키: "이슈", 아: "🌟", 이름: "감동 인물 이슈", 한줄: "요즘 화제 감동 · 요즘 화제가 된 사람의 감동 실화", 상태: "됨", 채널: 일곱, 나라: 나라일곱.concat(아랍둘), 칸: 주성, 한판키: "감동" },
    { 키: "일본정치", 아: "🗾", 이름: "일본 정치", 한줄: "요즘 일본에서 터진 국회 문답 · 순위 모음이나 해설 문답 · 일본어", 상태: "준비 중", 채널: ["일본정치쇼츠"], 칸: [{ 이름: "주제", 안내: "정치인이나 이슈 · 비우면 스스로 골라요" }, 링칸], 메모: "올리기 전에 사장님이 꼭 확인해 주세요." },   // 12/27 노트북 방 = 폰 길 엶(소식 「갈래」 00:37 부터) · 값 = OM2_갈래표_1226.json 00:37 판
    { 키: "정치", 아: "🏛", 이름: "한국 정치", 한줄: "보수 채널 · 자유민주주의와 법치주의를 지키는 사람들 편 · 정당한 비판은 하고 비난은 안 함 · 올리기 전 사장님 확인", 상태: "준비 중", 채널: ["정치쇼츠"], 칸: [{ 이름: "주제", 안내: "정치 이슈 · 비우면 스스로 골라요" }, 링칸], 걸린분: "15~40", 한판키: "정치썰" },
    { 키: "인물이슈", 아: "🧑", 이름: "한국 인물이슈", 한줄: "한국 화제 인물 · 한국 뉴스에서 지금 화제인 한 사람", 상태: "준비 중", 채널: ["인물이슈"], 칸: [{ 이름: "주제", 안내: "인물과 이슈 · 비우면 스스로 골라요" }, 링칸], 한판키: "인물이슈" },
    { 키: "유물", 아: "🏺", 이름: "유물쇼츠", 한줄: "1~3년 전에 터진 실화를 새로", 상태: "준비 중", 채널: ["해짜감동"], 칸: 주성, 걸린분: "22~23", 한판키: "유물" },
    { 키: "역사", 아: "📜", 이름: "역사쇼츠", 한줄: "물건 하나의 정체", 상태: "준비 중", 채널: ["역사쇼츠"], 칸: [{ 이름: "주제", 안내: "유물이나 사건 · 비우면 스스로 골라요" }, 링칸], 걸린분: "26~56", 한판키: "역사" },
    { 키: "국뽕", 아: "🇰🇷", 이름: "국뽕쇼츠", 한줄: "최근 1~2일 뉴스", 상태: "준비 중", 채널: ["국뽕쇼츠"], 칸: [{ 이름: "주제", 안내: "뉴스 한 줄 · 비우면 스스로 골라요" }, 링칸], 걸린분: "16~33", 한판키: "국뽕" },
    { 키: "동화", 아: "📖", 이름: "동화쇼츠", 한줄: "저작권 없는 전래동화", 상태: "준비 중", 채널: ["동화쇼츠"], 칸: [{ 이름: "주제", 안내: "동화 이름" }], 걸린분: "25", 한판키: "동화" },
    { 키: "스케치", 아: "🎭", 이름: "스케치 코미디", 한줄: "짧은 상황극 새로 자르기", 상태: "준비 중", 채널: ["스케치코미디"], 칸: [{ 이름: "주제", 안내: "상황 한 줄 · 비우면 스스로 골라요" }, 링칸], 걸린분: "14~20" },
    { 키: "영드", 아: "🎬", 이름: "영드 (한국)", 한줄: "영화·드라마 한 장면", 상태: "준비 중", 채널: ["영드쇼츠"], 칸: [{ 이름: "주제", 안내: "작품과 장면", 꼭: 1 }], 한판키: "영드", 까닭: "작품마다 저작권 안전 확인이 먼저" },
    { 키: "영드짜", 아: "🎞", 이름: "영드짜 (나라별 옛 영화)", 한줄: "그 나라 옛 영화 한 장면", 상태: "준비 중", 채널: ["영드짜_베트남", "영드짜_태국", "영드짜_방글라데시", "영드짜_튀르키예", "영드짜_인도"], 나라: [["베트남", "영드짜_베트남"], ["태국", "영드짜_태국"], ["방글라데시", "영드짜_방글라데시"], ["튀르키예", "영드짜_튀르키예"], ["인도", "영드짜_인도"]], 칸: [{ 이름: "주제", 안내: "작품과 장면", 꼭: 1 }], 한판키: "영드짜", 까닭: "작품마다 저작권 안전 확인이 먼저" },
    { 키: "나라인물", 아: "🌏", 이름: "나라별 인물이슈", 한줄: "각국 유명인 · 그 나라 사람이면 다 아는 유명인", 상태: "준비 중", 채널: [], 나라: [["베트남", ""], ["태국", ""], ["일본", ""], ["인도", ""], ["방글라데시", ""], ["튀르키예", ""], ["이집트", "", 1, "이집트", 1], ["사우디아라비아", "", 1, "사우디아라비아", 1]], 칸: [{ 이름: "주제", 안내: "인물 이름 · 비우면 스스로 골라요" }, { 이름: "성우", 안내: "" }, 링칸], 한판키: "인물이슈", 까닭: "노트북에서는 여섯 나라 다 만듦 · 폰 길 없음" },
    { 키: "쇼핑", 아: "🛒", 이름: "쇼핑쇼츠", 한줄: "상품 하나 · 15~30초", 상태: "준비 중", 채널: [], 칸: [{ 이름: "상품", 안내: "상품 하나를 골라 주세요", 꼭: 1, 고를것: 쇼핑상품 }], 한판키: "쇼핑", 틀없음: 1, 까닭: "노트북에서는 구움 · 폰 길 준비 중" }
  ];
  function 갈래들() {                                    // 표 + 소식 「갈래」(폰 길이 열린 키 목록)로 됨·준비 중을 정함
    var s = 갈래소식(), 열 = s.갈래 && s.갈래.length ? s.갈래 : null, 있 = {};
    var 목 = 갈래표.map(function (g) { 있[g.키] = 1; var o = {}; for (var k in g) o[k] = g[k]; o.됨 = 열 ? 열.indexOf(g.키) >= 0 : g.상태 === "됨"; return o; });
    (열 || []).forEach(function (k) { if (!있[k]) 목.push({ 키: k, 아: "🎞", 이름: k, 한줄: "새로 열린 갈래", 채널: 일곱, 나라: 나라일곱, 칸: 주성, 됨: true }); });
    return 목.filter(function (g) { return g.됨; }).concat(목.filter(function (g) { return !g.됨; }));
  }
  function 타일(g, 고름, 할일) {
    var p = el("button", "hp-tile" + (g.됨 ? "" : " off")); p.type = "button";
    p.appendChild(el("span", "ic", g.아 || "🎞")); p.appendChild(el("b", "", g.이름));
    if (g.한줄) p.appendChild(el("span", "s", g.한줄));
    p.appendChild(el("i", "st" + (g.됨 ? " n" : ""), g.됨 ? (g.걸린분 ? g.걸린분 + "분" : "됨") : "준비 중"));
    if (고름) { p.style.borderColor = "#E9CE8F"; p.style.boxShadow = "0 0 0 1px #E9CE8F inset"; }
    p.onclick = 할일; return p;
  }
  function 걸음(n, 글, 덤) { var d = el("div", "hp-wz"); d.appendChild(el("b", "", String(n))); d.appendChild(el("span", "", 글)); if (덤) d.appendChild(el("i", "", 덤)); return d; }
  function 만들기탭(b) {
    var m = S.만, s = 갈래소식(), 목 = 갈래들(), 값 = m.값 = m.값 || {}, 요약 = function () {};
    var 히 =el("div", "hp-hero"); 히.appendChild(el("div", "hp-eb", "OM2 스튜디오")); 히.appendChild(el("div", "hp-h", "무엇을 만들까요"));
    히.appendChild(el("div", "hp-p", "갈래 → 나라 → 소재 → 제작. 노트북 일꾼이 만들어요 · 하루 " + ((s.오늘 && s.오늘.한도) || 6) + "편까지(자동 포함) · 폰에서 OM2 사이트는 열지 마세요")); b.appendChild(히);
    if (s.알림) b.appendChild(카드("🔔 " + (typeof s.알림 === "string" ? s.알림 : JSON.stringify(s.알림)), "", "hot"));
    var 지금 = 목.filter(function (g) { return g.됨 && g.키 === m.갈래; })[0] || 목.filter(function (g) { return g.됨; })[0];
    if (!지금) { b.appendChild(el("div", "hp-empty", "지금 폰에서 만들 수 있는 갈래가 없어요 — ↻ 로 소식을 새로 받아 보세요")); return; }
    m.갈래 = 지금.키;
    b.appendChild(걸음(1, "갈래", 목.filter(function (g) { return g.됨; }).length + "개 열림"));
    var gr = el("div", "hp-grid");
    목.filter(function (g) { return g.됨; }).forEach(function (g) { gr.appendChild(타일(g, g.키 === m.갈래, function () { m.갈래 = g.키; 새로(true); })); });
    b.appendChild(gr);
    var 새판 = (s.갈래 || []).indexOf("나라인물") >= 0 || !!(s.틀갈래 && s.틀갈래.length);   // 노트북 폰 듣기가 새 판으로 켜졌나(소식 갈래가 12개로 늘어남)
    // 폰 길이 아직 없는 갈래 = 갈래 바로 밑에 작은 칩으로(12/26 사장님 「제작 버튼 이게 맞아?」 → 제작 단추 아래에 타일이 또 나와 끝처럼 안 보였음)
    var 잠 = 목.filter(function (g) { return !g.됨; });
    if (잠.length) {
      b.appendChild(el("div", "hp-lbl", "준비 중인 갈래"));
      var 잠칩 = el("div", "hp-chips"); 잠칩.style.flexWrap = "wrap"; 잠칩.style.overflow = "visible";
      잠.forEach(function (g) {
        var c = el("button", "hp-chip", (g.아 || "") + " " + g.이름); c.type = "button"; c.style.opacity = ".5";
        c.onclick = function () { 알림띠(g.이름 + " — 폰 길 준비 중이에요" + (g.까닭 ? " (" + g.까닭 + ")" : " (노트북에서는 만들 수 있어요)")); }; 잠칩.appendChild(c);
      });
      b.appendChild(잠칩);
    }
    var 나 = 지금.나라 || (새판 ? [] : (지금.채널 || []).map(function (n) { return [n, n]; })), 걸 = 1, 나고 = m.나라고름 = m.나라고름 || {};
    var 잠김 = function (x) { return !!x[4] || (!!x[2] && !새판); }, 열나 = 나.filter(function (x) { return !잠김(x); });
    var 고른나 = 열나.filter(function (x) { return x[0] === 나고[지금.키]; })[0] || 열나[0] || null;
    나고[지금.키] = 고른나 ? 고른나[0] : ""; m.채널 = 고른나 ? 고른나[1] : (새판 ? "" : (지금.채널 || [])[0] || "");
    var 나이름 = 고른나 ? 고른나[0] : "", 성우없음 = !!(고른나 && 고른나[2]);     // 이집트·사우디 = 성우가 정해져 있어 성우 칸 숨김(보내면 거절)
    if (나.length > 1) {                                  // 나라 목록이 없는 갈래는 이 걸음을 건너뜀
      b.appendChild(걸음(++걸, "나라", 열나.length + "곳"));
      var ch = el("div", "hp-chips"); ch.style.flexWrap = "wrap"; ch.style.overflow = "visible";
      나.forEach(function (x) {
        var 막 = 잠김(x), c = el("button", "hp-chip" + (!막 && 고른나 === x ? " on" : ""), x[0] + (막 ? " · 준비 중" : "")); c.type = "button"; if (막) c.style.opacity = ".45";
        c.onclick = function () { if (막) return 알림띠(x[0] + " " + 지금.이름 + " — 아직 준비 중이에요"); 나고[지금.키] = x[0]; 새로(true); }; ch.appendChild(c);
      });
      b.appendChild(ch);
    }
    var 칸들 = (지금.칸 || []).filter(function (k) { return (!k.새 || 새판) && !(k.이름 === "성우" && 성우없음); });   // 「새: 1」 칸(링크)은 새 판에서만 · 옛 판은 모르는 칸을 버림
    b.appendChild(걸음(++걸, "소재", 칸들.some(function (k) { return k.꼭; }) ? "" : "비워도 돼요"));
    var 소카 = el("div", "hp-card"), 내 = 값[지금.키] = 값[지금.키] || {};
    if (지금.메모) 소카.appendChild(el("div", "hp-s", "🔎 " + 지금.메모));
    if (성우없음) 소카.appendChild(el("div", "hp-s", 나이름 + " 편은 성우가 정해져 있어요."));
    칸들.forEach(function (k) {
      if (k.이름 === "성우") { 소카.appendChild(el("div", "hp-lbl", "성우")); 소카.appendChild(나눔([["", "알아서"], ["여성", "여성"], ["남성", "남성"]], 내.성우 || "", function (v) { 내.성우 = v; 새로(true); })); return; }
      if (k.고를것) {                                     // 고르기 칸(쇼핑 「상품」) = 이름을 보여 주고 키를 보냄
        소카.appendChild(el("div", "hp-lbl", k.이름 + (k.꼭 ? " (꼭)" : "") + (k.안내 ? " — " + k.안내 : "")));
        k.고를것.forEach(function (o) { var pb = el("button", "hp-pick" + (내[k.이름] === o[0] ? " on" : "")); pb.type = "button"; pb.appendChild(el("b", "", o[1])); pb.onclick = function () { 내[k.이름] = 내[k.이름] === o[0] ? "" : o[0]; 새로(true); }; 소카.appendChild(pb); });
        return;
      }
      var 긴 = k.이름 === "주제", 칸 = el(긴 ? "textarea" : "input", "hp-in"); if (!긴) 칸.type = "text";
      칸.placeholder = k.이름 + (k.꼭 ? " (꼭)" : "") + (k.안내 ? " — " + k.안내 : ""); 칸.value = 내[k.이름] || ""; 칸.maxLength = k.이름 === "링크" ? 300 : 200;
      칸.oninput = function () { 내[k.이름] = 칸.value; 요약(); }; if (k.이름 === "링크") 칸.style.marginTop = "12px"; 소카.appendChild(칸);
    });
    b.appendChild(소카);
    // 12/26 🎨 템플릿 고르기(사장님 「폰에서 내가 om2한테 시킬 때 템플릿도 고르는 메뉴가 꼭 필요」 · 틀고르기.js 의 「목록」 꼴) — 통일 템플릿 표(OM2틀.js) · 맨 앞 = 기본
    //   보내는 것 = 칸.틀 = "<템플릿 키>" · 칸.색 = "<글자색 이름>" · 칸.크기 = 자막 크기 · 기본 틀에 색·크기도 안 골랐으면 셋 다 안 보냄
    //   소식 「틀갈래」 에 이 갈래 키가 실렸을 때만 보임(노트북 폰 듣기 새 판) · OM2틀켬 = 손으로 켜는 스위치
    var 나라값 = 고른나 ? 고른나[3] || 고른나[0] : "", 틀들 = 지금.틀없음 ? null : 틀목록(지금.키, 나라값);
    var 틀보임 = !!window.HW틀 && !!틀들 && (OM2틀켬 || (s.틀갈래 || []).indexOf(지금.키) >= 0), 틀모 = m.틀고름들 = m.틀고름들 || {}, 틀고 = 틀모[지금.키] = 틀모[지금.키] || { 템플릿: "", 색: "", 크기: "" };
    if (틀보임) {
      b.appendChild(걸음(++걸, "템플릿", (나이름 ? 나이름 + " " : "") + 틀들.length + "가지"));
      var 틀곳 = el("div"); b.appendChild(틀곳);
      HW틀.고르기(틀곳, 틀고, function () { 요약(); }, { 목록: 틀들, 색들: window.HW_OM2틀.색, 크기칸: true, 크기들: ["작게", "보통", "크게"], 크기말: "자막 글자 크기" });
    }
    b.appendChild(걸음(++걸, "제작", "이대로 만들어요"));
    var 고 = 단추("🎬 제작 시작", "go", function () {
      if (나.length > 1 && !고른나) return 알림띠("나라를 골라 주세요");
      if (!새판 && !m.채널) return 알림띠("나라를 골라 주세요");
      var 빠 = 칸들.filter(function (k) { return k.꼭 && !String(내[k.이름] || "").trim(); })[0];
      if (빠) return 알림띠("「" + 빠.이름 + "」 을 " + (빠.고를것 ? "골라" : "넣어") + " 주세요");
      var 링 = String(내.링크 || "").trim();
      if (링 && 칸들.some(function (k) { return k.이름 === "링크"; }) && !/^https:\/\/\S+$/.test(링)) return 알림띠("링크는 https:// 로 시작하는 주소 하나만 넣어 주세요");
      var 칸 = { 갈래: 지금.키 };
      if (새판 && 고른나) 칸.나라 = 나라값;      // 새 판 = 채널을 비우고 칸.나라 로(노트북이 채널을 찾음) · 옛 판 = 채널 이름
      칸들.forEach(function (k) { var v = String(내[k.이름] || "").trim(); if (v) 칸[k.이름] = v.slice(0, k.이름 === "링크" ? 300 : 200); });
      if (틀보임 && 틀고.템플릿 && (틀고.템플릿 !== 틀들[0][0] || 틀고.색 || 틀고.크기)) { 칸.틀 = 틀고.템플릿; if (틀고.색) 칸.색 = 틀고.색; if (틀고.크기) 칸.크기 = 틀고.크기; }
      출발(새판 ? "" : m.채널, 칸, (나이름 ? 나이름 + " · " : "") + 지금.이름, 내);
    });
    // 누르기 전에 무엇이 만들어지는지 한 장으로(고르거나 적을 때마다 바뀜) → 제작 단추가 화면의 맨 끝
    //   12/26 사장님 「장르가 많은데 제작시작 이라고 하는 게 좋을 듯」 「응 꾸며죠」 → 단추 글 = 「제작 시작」 하나 · 갈래·나라는 주문 카드 머리에
    var 주문 = el("div", "hp-card"); 주문.style.cssText = "padding:0;overflow:hidden;border-color:rgba(233,206,143,.42);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 22px 48px rgba(0,0,0,.5),0 0 44px rgba(201,162,75,.12)"; b.appendChild(주문);
    var 머 = el("div"); 머.style.cssText = "display:flex;align-items:center;gap:14px;padding:18px 18px 16px;background:linear-gradient(120deg,rgba(233,206,143,.2),rgba(233,206,143,.03) 70%)";
    var 동 = el("span", "", 지금.아 || "🎞"); 동.style.cssText = "flex:none;display:flex;align-items:center;justify-content:center;width:54px;height:54px;border-radius:50%;font-size:26px;background:radial-gradient(circle at 32% 26%,rgba(246,227,176,.34),rgba(201,162,75,.08) 58%,rgba(0,0,0,.35));border:1px solid rgba(233,206,143,.55)";
    var 머글 = el("div"), 작 = el("div", "", 나이름 || "이번 주문"), 큰 = el("div", "", 지금.이름); 머글.style.cssText = "flex:1;min-width:0";
    작.style.cssText = "font-size:12.5px;font-weight:800;letter-spacing:.08em;color:#D9B96C"; 큰.style.cssText = "margin-top:2px;font-size:21px;font-weight:900;letter-spacing:-.03em;color:#FBF5E4;word-break:keep-all";
    머글.appendChild(작); 머글.appendChild(큰); 머.appendChild(동); 머.appendChild(머글);
    if (지금.걸린분) { var 분 = el("span", "", "약 " + 지금.걸린분 + "분"); 분.style.cssText = "flex:none;padding:6px 11px;border-radius:999px;font-size:12px;font-weight:800;color:#F6E3B0;border:1px solid rgba(233,206,143,.35);background:rgba(0,0,0,.3)"; 머.appendChild(분); }
    주문.appendChild(머);
    var 요카 = el("div"); 요카.style.cssText = "padding:8px 18px 4px"; 주문.appendChild(요카);
    요약 = function () {
      요카.innerHTML = "";
      var 줄들 = [];
      칸들.forEach(function (k) {
        var v = String(내[k.이름] || "").trim();
        if (k.고를것) v = (k.고를것.filter(function (o) { return o[0] === v; })[0] || ["", ""])[1];
        if (k.이름 === "링크" && !v) return;
        줄들.push([k.이름, v || (k.꼭 ? "아직 안 고름" : "알아서")]);
      });
      if (틀보임) {
        var 고른틀 = 틀들.filter(function (t) { return t[0] === 틀고.템플릿; })[0] || 틀들[0];
        줄들.push(["템플릿", 고른틀[1] + (틀고.색 ? " · " + 틀고.색 : "") + (틀고.크기 ? " · 자막 " + 틀고.크기 : "")]);
      }
      줄들.forEach(function (x, i) {
        var d = el("div"); d.style.cssText = "display:flex;gap:12px;padding:11px 0;font-size:14.5px;line-height:1.45" + (i ? ";border-top:1px solid rgba(255,255,255,.07)" : "");
        var a = el("span", "", x[0]), c = el("b", "", x[1]); a.style.cssText = "flex:0 0 56px;color:#8d8878"; c.style.cssText = "flex:1;text-align:right;color:" + (x[1] === "아직 안 고름" ? "#ff9c8e" : "#F3EBD6") + ";font-weight:700;word-break:break-word";
        d.appendChild(a); d.appendChild(c); 요카.appendChild(d);
      });
    };
    요약();
    var 단꼴 = "width:calc(100% - 28px);margin:10px 14px 0;min-height:62px;font-size:18.5px;border-radius:18px;letter-spacing:.01em";
    if (S.출발) {                                         // 첫 누름 뒤 5초 = 같은 자리를 한 번 더 누르면 보냄(한 편만) · 밑에 「취소」 · 그냥 두면 없던 일
      var 바 = 단추("", "go", 출발보냄); 바.id = "om2-chul"; 바.textContent = 출발글(); 바.style.cssText = 단꼴; 주문.appendChild(바);
      var 취 = 단추("✕ 취소", "red", function () { 출발지움(); 알림띠("취소했어요 — 아무것도 안 보냈어요"); });
      취.style.cssText = "width:calc(100% - 28px);margin:10px 14px 16px"; 주문.appendChild(취); return;
    }
    고.style.cssText = 단꼴; 주문.appendChild(고);
    var 끝글 = el("div", "hp-p", "두 번 누르면 시작돼요 · 오늘 " +((s.오늘 && s.오늘.쓴) || 0) + "/" + ((s.오늘 && s.오늘.한도) || 6) + "편"); 끝글.style.cssText = "margin:12px 14px 16px;text-align:center;font-size:12.5px"; 주문.appendChild(끝글);
    var 밑글 = el("div", "hp-p", "다 되면 「채널숏츠」 로 와요. 줄에 선 편은 「만드는 중」 에서 뺄 수 있어요."); 밑글.style.cssText = "margin:14px 4px 0;text-align:center;word-break:keep-all"; b.appendChild(밑글);
  }

  // ② 만드는 중
  function 굽는탭(b) {
    var s = S.소 || {};
    b.appendChild(el("div", "hp-h", "만드는 중"));
    var 굽 = s.굽는 || [];
    if (!굽.length) b.appendChild(카드("지금 굽는 편이 없어요", s.지금 && s.지금.상태 ? (s.지금.채널 || "") + " · " + s.지금.상태 : ""));
    굽.forEach(function (x) { var c = 카드(x.이름, (x.단계 || "") + (x.분 != null ? " · " + x.분 + "분째" : ""), "run"); c.insertBefore(el("div", "hp-lbl", "🔥 지금 굽는 편"), c.firstChild); b.appendChild(c); });
    if (s.고치는) b.appendChild(카드("🩹 고치는 중 " + s.고치는 + "편", "점검에서 걸린 편을 다시 손보고 있어요"));
    b.appendChild(줄(
      s.멈춤 ? 단추("▶ 다시 이어 가기", "sm go", function () { 명령("", "다시", {}, "다시 이어 가기"); }) : 단추("⏸ 멈춤", "sm red", function () { 두번(this, function () { 명령("", "멈춤", {}, "멈춤"); }); }),
      단추("📡 소식 새로", "sm", function () { 명령("", "소식", {}, "일꾼 소식 새로 받기"); })));
    if (!s.멈춤) b.appendChild(el("div", "hp-p", "멈춤 = 굽던 편만 마치고 멈춰요."));
    var 대 = s.대기 || [];
    b.appendChild(el("div", "hp-sec", "폰에서 넣은 대기 ")); b.lastChild.appendChild(el("i", "", 대.length + "개 · 뺄 수 있어요"));
    if (!대.length) b.appendChild(el("div", "hp-empty", "없어요"));
    대.forEach(function (x, i) {
      var c = 카드((i + 1) + ". " + (x.채널 || "") + " · " + (x.갈래 || ""), x.주제 || "주제는 일꾼이 고름");
      var r = 단추("🗑 줄에서 빼기", "sm red", function () { 두번(this, function () { 명령("", "빼기", { 뺄n: x.n }, "대기에서 빼기"); }); }); r.style.marginTop = "10px"; c.appendChild(r); b.appendChild(c);
    });
    var 노 = s.줄 || [];
    b.appendChild(el("div", "hp-sec", "노트북에서 넣은 줄 ")); b.lastChild.appendChild(el("i", "", 노.length + "개 · 폰에서는 못 빼요"));
    if (!노.length) b.appendChild(el("div", "hp-empty", "없어요"));
    노.forEach(function (x, i) { b.appendChild(카드((i + 1) + ". " + (typeof x === "string" ? x : (x.이름 || "")))); });
    var 답 = (s.답 || []).slice().reverse();               // 12/22 「됨」 띠는 12초 뒤 사라짐 → 노트북의 최근 답을 여기 남김
    b.appendChild(el("div", "hp-sec", "노트북이 보낸 최근 답 ")); b.lastChild.appendChild(el("i", "", 답.length + "개"));
    if (!답.length) b.appendChild(el("div", "hp-empty", "아직 없어요"));
    답.forEach(function (x) { b.appendChild(카드((x.됨 ? "✅ " : "❌ ") + (x.글 || (x.됨 ? "됐어요" : "안 됐어요")), x.때 || "")); });
  }

  // ③ 다 된 것
  function 다된탭(b) {
    var 다 = (S.소 && S.소.다된) || [];
    b.appendChild(el("div", "hp-h", "다 된 것")); b.appendChild(el("div", "hp-p", "오늘·어제 노트북에 구워진 편이에요. 점검·보내기 전이라, 올릴 카드는 「채널숏츠」 에 떠요."));
    if (!다.length) b.appendChild(el("div", "hp-empty", "아직 없어요"));
    다.forEach(function (x) { b.appendChild(카드((x.보류 ? "⏳ " : "✅ ") + (x.제목 || "(제목 없음)"), (x.채널 || "") + " · " + (x.때 || "") + (x.보류 ? " · 보류: " + (x.보류 === true ? "점검 중" : x.보류) : ""), x.보류 ? "hot" : "")); });
  }

  // ④ 자동
  function 자동탭(b) {
    var 목 = ((S.소 && S.소.채널) || []).filter(function (c) { return 되는채널.indexOf(c.이름) >= 0; });
    b.appendChild(el("div", "hp-h", "자동")); b.appendChild(el("div", "hp-p", "켜 두면 그 채널을 매일 정한 편수만큼 저절로 만들어요(하루 한도 안에서)."));
    if (!목.length) b.appendChild(el("div", "hp-empty", "채널 소식을 아직 못 받았어요 — ↻"));
    목.forEach(function (c) {
      var k = el("div", "hp-card"), row = el("div", "hp-sw"); row.style.borderBottom = "0";
      row.appendChild(el("span", "", c.이름.replace("해짜감동", "한국(해짜감동)")));
      var t = el("button", "hp-tg" + (c.자동 ? " on" : "")); t.type = "button";
      t.onclick = function () { c.자동 = !c.자동; t.className = "hp-tg" + (c.자동 ? " on" : ""); 명령(c.이름, c.자동 ? "자동켜기" : "자동끄기", {}, c.이름 + (c.자동 ? " 자동 켜기" : " 자동 끄기")); };
      row.appendChild(t); k.appendChild(row);
      k.appendChild(el("div", "hp-lbl", "하루 편수"));
      k.appendChild(나눔([[1, "1편"], [2, "2편"], [3, "3편"]], +c.하루편수 || 1, function (v) { c.하루편수 = v; 명령(c.이름, "편수", { 편수: v }, c.이름 + " 하루 " + v + "편"); 새로(true); }));
      b.appendChild(k);
    });
  }

  function 열기(d, 도움) {
    H = 도움;
    if (S.판 === d && d.querySelector(".hp")) { 폴(); return; }
    S.판 = d;
    try { var t = sessionStorage.getItem("hw_om2_tab"); if (t && 탭들.some(function (x) { return x[0] === t; })) S.탭 = t; } catch (e) {}
    try { var 옛 = JSON.parse(localStorage.getItem("hw_om2_list") || "null"); if (Array.isArray(옛) && 옛.length) S.소 = null; } catch (e) {}
    틀(); 새로(true); 폴();
    if (!S.돎) S.돎 = setInterval(function () {
      if (!S.판 || S.판.hidden || document.hidden) return;
      S.틱++;
      if ((기다리나() && S.틱 % 2 === 0) || S.틱 % 4 === 0) 폴();
    }, 5000);
  }
  window.HWOM2폰 = { 열기: 열기 };
})();
