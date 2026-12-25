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
    var 엔 = fetch("https://ntfy.sh/" + H.상태통로 + "/json?poll=1&since=12h", { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (txt) {
      var 끝 = null;
      txt.split(String.fromCharCode(10)).forEach(function (l) { try { var j = JSON.parse(l); if (j.event === "message" && j.message) 끝 = j; } catch (e) {} });
      if (!끝) return null;
      return (끝.attachment && 끝.attachment.url ? fetch(끝.attachment.url).then(function (r) { return r.text(); }) : Promise.resolve(끝.message)).then(function (글) { var s = JSON.parse(글); s._받은 = 끝.time; return s; });
    }).catch(function () { return null; });
    var 구 = (H.다리 && H.다리.주소 ? fetch(H.다리.주소 + "?act=" + encodeURIComponent("읽기") + "&t=" + H.상태통로).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.m) return null; var s = JSON.parse(j.m); s._받은 = Math.floor((j.w || 0) / 1000); return s;
    }) : Promise.resolve(null)).catch(function () { return null; });
    return Promise.all([엔, 구]).then(function (둘) {
      var s = null;
      둘.forEach(function (x) { if (x && (!s || String(x.때 || "") > String(s.때 || "") || (String(x.때 || "") === String(s.때 || "") && (x._받은 || 0) > (s._받은 || 0)))) s = x; });
      if (!s) { S.소 = S.소 || {}; S.없음 = true; return; }
      S.소 = s; S.없음 = false;
      try { if (s.채널 && s.채널.length) localStorage.setItem("hw_om2_list", JSON.stringify(s.채널)); } catch (e) {}
    }).catch(function () {}).then(function () { S.폴중 = false; 답맞추기(); 새로(); });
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
    var body = S.판.querySelector(".hp-body"); body.innerHTML = "";
    ({ "만들기": 만들기탭, "만드는 중": 굽는탭, "다 된 것": 다된탭, "자동": 자동탭 })[S.탭](body);
    body.scrollTop = S.스크롤[S.탭] || 0;
  }
  function 채널들() { var 있 = ((S.소 && S.소.채널) || []).map(function (c) { return c.이름; }); return 되는채널.filter(function (n) { return !있.length || 있.indexOf(n) >= 0; }); }

  // ① 만들기
  function 만들기탭(b) {
    var m = S.만, s = S.소 || {}, 채 = 채널들();
    b.appendChild(el("div", "hp-h", "OM2 쇼츠 만들기")); b.appendChild(el("div", "hp-p", "노트북 일꾼이 만들어요 · 한 편 약 13크레딧 · 10~40분 · 하루 " + ((s.오늘 && s.오늘.한도) || 6) + "편까지(자동 포함) · 폰에서 OM2 사이트는 열지 마세요"));
    if (s.알림) b.appendChild(카드("🔔 " + (typeof s.알림 === "string" ? s.알림 : JSON.stringify(s.알림)), "", "hot"));
    b.appendChild(el("div", "hp-lbl", "① 채널"));
    if (!m.채널 || 채.indexOf(m.채널) < 0) m.채널 = 채[0] || "";
    var ch = el("div", "hp-chips"); ch.style.flexWrap = "wrap"; ch.style.overflow = "visible";
    채.forEach(function (n) { var c = el("button", "hp-chip" + (n === m.채널 ? " on" : ""), n.replace("해짜감동", "한국(해짜감동)")); c.type = "button"; c.onclick = function () { m.채널 = n; 새로(true); }; ch.appendChild(c); });
    b.appendChild(ch);
    b.appendChild(el("div", "hp-lbl", "② 갈래"));
    var 갈 = (s.갈래 && s.갈래.length ? s.갈래 : ["감동", "급등", "이슈"]).map(function (g) { return [g, g]; });
    if (!갈.some(function (g) { return g[0] === m.갈래; })) m.갈래 = 갈[0][0];
    b.appendChild(나눔(갈, m.갈래, function (v) { m.갈래 = v; 새로(true); }));
    b.appendChild(el("div", "hp-lbl", "③ 주제 (비워 두면 일꾼이 알아서 골라요)"));
    var 주 = el("textarea", "hp-in"); 주.placeholder = "예: 기차에서 쓰러진 승객을 구한 간호사"; 주.value = m.주제; 주.maxLength = 200; 주.oninput = function () { m.주제 = 주.value; }; b.appendChild(주);
    b.appendChild(el("div", "hp-lbl", "④ 성우"));
    b.appendChild(나눔([["", "알아서"], ["여성", "여성"], ["남성", "남성"]], m.성우, function (v) { m.성우 = v; 새로(true); }));
    // 12/26 🎨 템플릿 고르기(사장님 「폰에서 내가 om2한테 시킬 때 템플릿도 고르는 메뉴가 꼭 필요」 · 틀고르기.js) — 1번 「OM2 템플릿」(기본 = 칸을 안 보냄) → 한판 열 가지 + 글자색
    //   보내는 것 = 칸.틀 = "<템플릿 키>" · 칸.색 = "<글자색 이름>" · 고르지 않으면 안 넣음 · 국뽕 = 칸 숨김 · 감동(나라 감동) = 열 가지 숨기고 글자색만
    //   ★OM2틀켬 = 노트북 일꾼이 새 칸을 받을 준비가 됐다고 한판 방이 알린 뒤에만 true(그 전엔 화면에 안 보이고 아무것도 안 보냄)★
    var 틀보임 = OM2틀켬 && window.HW틀 && m.갈래 !== "국뽕", 틀고 = m.틀고름 = m.틀고름 || { 템플릿: "", 색: "", 크기: "" };
    if (틀보임) {
      var 색만 = m.갈래 === "감동"; if (색만) 틀고.템플릿 = "";
      b.appendChild(el("div", "hp-lbl", "⑤ 템플릿" + (색만 ? " (나라 감동은 글자색만 골라요)" : " (1번이 지금까지 굽던 꼴)")));
      var 틀곳 = el("div"); b.appendChild(틀곳);
      HW틀.고르기(틀곳, 틀고, null, { 색만: 색만 });
    }
    var 고 = 단추("🎬 " + m.채널 + " · " + m.갈래 + " 한 편 만들기", "go", function () {
      if (!m.채널) return 알림띠("채널을 골라 주세요");
      var btn = this;
      두번(btn, function () { var 칸 = { 갈래: m.갈래 }; if (m.주제.trim()) 칸.주제 = m.주제.trim().slice(0, 200); if (m.성우) 칸.성우 = m.성우; if (틀보임 && 틀고.템플릿) 칸.틀 = 틀고.템플릿; if (틀보임 && 틀고.색) 칸.색 = 틀고.색; 명령(m.채널, "만들기", 칸, m.채널 + " 만들기"); m.주제 = ""; S.탭 = "만드는 중"; 새로(true); });
    });
    고.style.marginTop = "6px"; b.appendChild(고);
    b.appendChild(el("div", "hp-p", "크레딧이 드는 단추라 두 번 눌러야 보내져요. 다 되면 「채널숏츠」 로 와요."));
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
