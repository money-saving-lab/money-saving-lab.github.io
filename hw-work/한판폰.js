// 📱 폰 한판 조종 — 새 판 (2026-12-22 밤 · 사장님 「폰화면이 애매함 · 별루야」 「한판 모든 기능을 거의 폰에 다 넣는다고 생각해줘」 「폰화면 확실히 잘 짜」)
//  짜임 = 맨 위 한 줄 상태(어느 탭에서나) · 가운데 그 탭 일만 · 알림 띠(보냄 → 닿는 중 → 됨/안 됨) · 아래 탭 다섯(만들기 · 소재 · 굽는 중 · 다 된 것 · 관리)
//  보내기 = 폰 → 구글 다리 → ntfy <한판 통로> 「hp <서명32> <명령 json>」(400자 안) · 한판 폰조종이 1분마다 읽음(C:\HW한판\앱\폰조종.py)
//  읽기   = ① ntfy <상태통로> 「hs <json>」 20초마다(켜짐·도는편·대기실·답) ② cp 가지 <메인 열쇠>/hp/state.json·scan.json(전체 · PC 채널폰.py 가 실음) ③ 「보기」 결과 = hp/v/<n>.json
//  쓰는 곳 = 숏츠.js 의 HW숏츠.한판 → HW한판폰.열기(판, 도움) · 도움 = {el, 기억, raw, 열쇠, 다리, 풀글, 저장소, 가지}
//  12/26 한판 방 읽기 점검 고침 = 목소리 길 값(TTS·일레븐·자체) · 평 「좋다」 · 대기 줄 단추 상태 가림 · 해외 쇼츠 = 유튜브만 · 예약 줄 요청·때·까닭 · 한판 알림 줄(상태.알림) · 빈 칸 막기(외국어판 주제·게시물 채널) · 일레븐 확인 물음 · 한 번에 굽기 유물·감동 (백업 지침\_백업\인계_1226\한판폰_1226_한판요청전.js)
(function () {
  "use strict";
  var H = null;                                   // 숏츠.js 가 준 도움 함수
  var S = { 판: null, 탭: "만들기", 상태: null, 스캔: null, 통로: "", 열쇠: "", 상태통로: "", 띠: [], 뒤: {}, 시트: null, 시트그리기: null,
    만: { 꼴: "", 링: "", 요청: "", 길이: "10", 엔진: "3", 채널: "", 예약: false, 후보: null, 후보n: "" },
    소: { 꼴: "쇼츠", 갈래: "", 몇: 30 }, 굽: {}, 편상세: {}, 본부: {}, 관: {}, 스크롤: {}, 틱: 0, 폴중: false, 깃쓴: [] };

  // ── 생김새 ──
  var CSS = "" +
    ".hp{position:absolute;inset:0;display:flex;flex-direction:column;background:#07080d;color:#f3efe6;font-size:15px;line-height:1.45}" +
    ".hp *{box-sizing:border-box}" +
    ".hp-top{flex:none;display:flex;align-items:center;gap:8px;padding:9px 12px;background:#0c1330;border-bottom:1px solid rgba(242,190,72,.35)}" +
    ".hp-dot{flex:none;width:11px;height:11px;border-radius:50%;background:#666}.hp-dot.on{background:#3ddc84;box-shadow:0 0 8px #3ddc84}" +
    ".hp-now{flex:1;min-width:0;font-size:13.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".hp-now small{display:block;font-weight:500;color:#8f93a0;font-size:11.5px;overflow:hidden;text-overflow:ellipsis}" +
    ".hp-cnt{flex:none;padding:5px 10px;border-radius:999px;background:#15151a;border:1px solid #33343c;font-size:12.5px;font-weight:800;color:#FFDE8C}" +
    ".hp-re{flex:none;width:40px;height:40px;border-radius:12px;border:1px solid rgba(242,190,72,.45);background:none;color:#FFDE8C;font-size:18px}" +
    ".hp-note{flex:none;display:flex;align-items:flex-start;gap:8px;padding:8px 6px 8px 12px;background:#1d1a0f;border-bottom:1px solid rgba(242,190,72,.4);color:#FFDE8C;font-size:13px;font-weight:700;line-height:1.4}" +
    ".hp-note.bad{background:#261211;border-bottom-color:#7a3530;color:#ff9c8e}.hp-note span{flex:1;min-width:0;word-break:break-all;max-height:5.6em;overflow-y:auto}" +
    ".hp-note button{flex:none;background:none;border:0;color:inherit;font-size:20px;line-height:1;min-width:38px;min-height:34px}" +
    ".hp-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 14px 24px}" +
    ".hp-h{font-size:19px;font-weight:900;color:#F2BE48;margin:4px 0 4px}.hp-p{color:#8f93a0;font-size:13px;margin:0 0 12px}" +
    ".hp-sec{font-size:14px;font-weight:900;color:#FFDE8C;margin:20px 0 8px;display:flex;align-items:center;gap:6px}.hp-sec i{font-style:normal;color:#8f93a0;font-weight:600;font-size:12px}" +
    ".hp-card{background:#12131a;border:1px solid #262833;border-radius:16px;padding:14px;margin:0 0 10px}" +
    ".hp-card.hot{border-color:#F2BE48;background:linear-gradient(180deg,#1d1a0f,#12131a)}" +
    ".hp-card.run{border-color:#3ddc84;background:linear-gradient(180deg,#0e1d16,#12131a)}" +
    ".hp-t{font-weight:800;font-size:15.5px;word-break:break-all}.hp-s{color:#8f93a0;font-size:12.5px;margin-top:3px;word-break:break-all}" +
    ".hp-in{width:100%;min-height:50px;margin:0 0 8px;padding:12px 13px;border-radius:13px;border:1px solid #3a3c48;background:#0b0c11;color:#f3efe6;font:inherit;font-size:16px}" +
    ".hp-in:focus{outline:none;border-color:#F2BE48}textarea.hp-in{min-height:84px;resize:vertical}select.hp-in{appearance:auto}" +
    ".hp-b{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:52px;padding:10px 14px;border-radius:14px;border:1px solid rgba(242,190,72,.5);background:#0c1330;color:#FFDE8C;font:inherit;font-size:16px;font-weight:800;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}" +
    ".hp-b:active{transform:scale(.97);filter:brightness(1.3)}" +
    ".hp-b.go{background:linear-gradient(135deg,#F2BE48,#FFDE8C);color:#1a1204;border:0;box-shadow:0 8px 22px rgba(242,190,72,.25)}" +
    ".hp-b.red{border-color:#7a3530;color:#ff9c8e;background:#1c0f0e}.hp-b.sm{min-height:48px;width:auto;flex:1;font-size:14.5px;padding:8px 10px}" +
    ".hp-b[disabled]{opacity:.45}" +
    ".hp-row{display:flex;gap:8px;margin:0 0 8px}.hp-row>*{flex:1;min-width:0}" +
    ".hp-pick{display:block;width:100%;text-align:left;padding:14px;margin:0 0 9px;border-radius:16px;border:1.5px solid #2c2e3a;background:#12131a;color:#f3efe6;font:inherit;cursor:pointer}" +
    ".hp-pick b{display:block;font-size:17px;font-weight:900}.hp-pick span{display:block;color:#8f93a0;font-size:12.5px;margin-top:3px}" +
    ".hp-pick.on{border-color:#F2BE48;background:#1d1a0f}.hp-pick.on b{color:#F2BE48}" +
    ".hp-seg{display:flex;gap:6px;margin:0 0 10px}.hp-seg button{flex:1;min-height:48px;border-radius:12px;border:1px solid #33343c;background:#12131a;color:#c9c9d2;font:inherit;font-size:14.5px;font-weight:800}" +
    ".hp-seg button.on{background:#F2BE48;color:#1a1204;border-color:#F2BE48}" +
    ".hp-chips{display:flex;gap:7px;overflow-x:auto;padding:2px 0 10px;margin:0 -14px;padding-left:14px;padding-right:14px;scrollbar-width:none}.hp-chips::-webkit-scrollbar{display:none}" +
    ".hp-chip{flex:none;min-height:42px;padding:8px 14px;border-radius:999px;border:1px solid #33343c;background:#12131a;color:#e6e3da;font:inherit;font-size:14px;font-weight:700;white-space:nowrap}" +
    ".hp-chip.on{background:#F2BE48;color:#1a1204;border-color:#F2BE48}" +
    ".hp-th{display:block;width:100%;padding:0;margin:0 0 12px;border-radius:16px;overflow:hidden;border:1px solid #262833;background:#12131a;color:inherit;font:inherit;text-align:left;cursor:pointer}" +
    ".hp-th .im{position:relative;aspect-ratio:16/9;background:#000 center/cover no-repeat}" +
    ".hp-th .bd{position:absolute;left:8px;top:8px;display:flex;gap:5px;flex-wrap:wrap}.hp-tag{padding:3px 8px;border-radius:8px;background:rgba(0,0,0,.72);font-size:12px;font-weight:800;color:#fff}" +
    ".hp-tag.r{background:#e5484d}.hp-tag.g{background:#F2BE48;color:#1a1204}" +
    ".hp-th .tx{padding:10px 12px 12px}" +
    ".hp-lbl{font-size:12.5px;color:#8f93a0;font-weight:700;margin:6px 0 5px}" +
    ".hp-sw{display:flex;align-items:center;gap:10px;min-height:54px;padding:6px 0;border-bottom:1px solid #1f2029}.hp-sw span{flex:1;font-weight:700}" +
    ".hp-tg{flex:none;width:58px;height:34px;border-radius:999px;border:0;background:#33343c;position:relative}.hp-tg:after{content:'';position:absolute;top:4px;left:4px;width:26px;height:26px;border-radius:50%;background:#fff;transition:left .15s}" +
    ".hp-tg.on{background:#3ddc84}.hp-tg.on:after{left:28px}" +
    ".hp-step{display:flex;gap:4px;margin:10px 0}.hp-step div{flex:1;text-align:center;font-size:11.5px;padding:7px 2px;border-radius:9px;background:#1a1b23;color:#8f93a0;font-weight:700}" +
    ".hp-step .d{background:#143524;color:#6fe3a5}.hp-step .r{background:#F2BE48;color:#1a1204}.hp-step .x{background:#4a1c1a;color:#ff9c8e}" +
    ".hp-pre{white-space:pre-wrap;word-break:break-all;background:#0b0c11;border:1px solid #262833;border-radius:12px;padding:12px;font-size:13.5px;max-height:46vh;overflow:auto;margin:0 0 10px}" +
    ".hp-toast{flex:none;max-height:38%;overflow-y:auto;background:#0b0c11;border-top:1px solid #262833}" +
    ".hp-ti{display:flex;align-items:flex-start;gap:9px;padding:10px 12px;border-bottom:1px solid #1a1b23;font-size:13.5px}.hp-ti b{display:block;font-size:14px}" +
    ".hp-ti .ic{flex:none;width:22px;text-align:center;font-size:16px}.hp-ti.wait .ic{animation:hpsp 1.2s linear infinite}.hp-ti.ok{background:#0e1d16}.hp-ti.no{background:#261211}" +
    ".hp-ti span{color:#a9acb8;word-break:break-all}.hp-ti .x{flex:none;background:none;border:0;color:#8f93a0;font-size:20px;min-width:36px;min-height:36px}" +
    "@keyframes hpsp{to{transform:rotate(360deg)}}" +
    ".hp-tabs{flex:none;display:flex;background:#0c1330;border-top:1px solid rgba(242,190,72,.35)}" +
    ".hp-tab{flex:1;min-height:58px;padding:6px 0 7px;border:0;background:none;color:#8f93a0;font:inherit;font-size:11.5px;font-weight:800;position:relative}" +
    ".hp-tab em{display:block;font-style:normal;font-size:21px;line-height:1.25}.hp-tab.on{color:#F2BE48}.hp-tab.on:before{content:'';position:absolute;left:22%;right:22%;top:0;height:3px;border-radius:0 0 3px 3px;background:#F2BE48}" +
    ".hp-n{position:absolute;top:5px;left:54%;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#e5484d;color:#fff;font-size:11px;line-height:18px}" +
    ".hp-dim{position:absolute;inset:0;background:rgba(0,0,0,.6);z-index:5;display:flex;align-items:flex-end}" +
    ".hp-sheet{width:100%;max-height:88%;overflow-y:auto;overscroll-behavior:contain;background:#12131a;border-radius:22px 22px 0 0;border-top:1px solid rgba(242,190,72,.5);padding:8px 16px 26px;animation:hpup .2s ease-out}" +
    ".hp-sheet:before{content:'';display:block;width:44px;height:5px;border-radius:3px;background:#3a3c48;margin:4px auto 12px}" +
    "@keyframes hpup{from{transform:translateY(40%);opacity:.3}}" +
    ".hp-empty{color:#8f93a0;text-align:center;padding:30px 10px;font-size:14px}";

  function el(t, c, g) { var e = document.createElement(t); if (c) e.className = c; if (g != null) e.textContent = g; return e; }
  function 단추(글, 반, 할일) { var b = el("button", "hp-b" + (반 ? " " + 반 : ""), 글); b.type = "button"; b.onclick = 할일; return b; }
  function 입력(안내, 값, 바뀜, 꼴) {
    var i = el(꼴 === "area" ? "textarea" : "input", "hp-in"); i.placeholder = 안내; i.value = 값 || "";
    if (꼴 === "num") i.inputMode = "numeric";
    i.oninput = function () { if (바뀜) 바뀜(i.value); }; return i;
  }
  function 고름(옵션, 값, 바뀜) {
    var s = el("select", "hp-in"); 옵션.forEach(function (o) { var p = el("option", "", o[1] || o[0]); p.value = o[0]; if (o[0] === 값) p.selected = true; s.appendChild(p); });
    s.onchange = function () { 바뀜(s.value); }; return s;
  }
  function 나눔(옵션, 값, 바뀜) {
    var d = el("div", "hp-seg"); 옵션.forEach(function (o) { var b = el("button", o[0] === 값 ? "on" : "", o[1] || o[0]); b.type = "button"; b.onclick = function () { 바뀜(o[0]); }; d.appendChild(b); }); return d;
  }
  function 줄() { var d = el("div", "hp-row"); for (var i = 0; i < arguments.length; i++) if (arguments[i]) d.appendChild(arguments[i]); return d; }
  function 카드(제목, 밑, 반) { var c = el("div", "hp-card" + (반 ? " " + 반 : "")); if (제목) c.appendChild(el("div", "hp-t", 제목)); if (밑) c.appendChild(el("div", "hp-s", 밑)); return c; }
  function 수(n) { n = +n || 0; return n >= 1e8 ? (n / 1e8).toFixed(1) + "억" : n >= 1e4 ? Math.round(n / 1e4) + "만" : String(n); }
  function 치는중() { var a = document.activeElement; return !!(a && S.판 && S.판.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName)); }
  function 링크인가(u) { return /^https?:\/\//.test((u || "").trim()); }

  // ── 보내기 · 알림 띠 ──
  function 서명(글) {
    var en = new TextEncoder();
    return crypto.subtle.importKey("raw", en.encode(S.열쇠), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
      .then(function (k) { return crypto.subtle.sign("HMAC", k, en.encode(글)); })
      .then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("").slice(0, 32); });
  }
  // 명령(c, a, 이름표, 뒤) → 띠에 「보냄 → 닿는 중 → 됨/안 됨」 · 뒤(답) = 답이 왔을 때 부름
  function 명령(c, a, 이름표, 뒤, 조용히) {
    var 띠 = { n: "", c: c, 이름: 이름표 || c, 상: "보냄", 글: "구글 다리로 보내는 중…", 때: Date.now(), 숨김: !!조용히 };
    for (var i = 0; i < 12; i++) 띠.n += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)];
    if (!S.통로 || !S.열쇠) { 띠.상 = "안됨"; 띠.글 = "아직 한판 통로가 없어요 — PC 가 다음 차례(10분 안)에 실어요"; S.띠.unshift(띠); 띠그리기(); return Promise.resolve(null); }
    var 글 = JSON.stringify({ t: Math.floor(Date.now() / 1000), n: 띠.n, c: c, a: a || {} });
    if (("hp " + "x".repeat(32) + " " + 글).length > 2000) { 띠.상 = "안됨"; 띠.글 = "글이 너무 길어요(폰은 2,000자까지) — 상세페이지 글을 줄이거나 PC 한판에서 넣어 주세요"; S.띠.unshift(띠); 띠그리기(); return Promise.resolve(null); }
    S.띠.unshift(띠); if (뒤) S.뒤[띠.n] = 뒤; 띠그리기();
    return 서명(글).then(function (서) { return H.다리(S.통로, "hp " + 서 + " " + 글); }).then(function (됨) {
      if (됨) { 띠.상 = "닿는중"; 띠.글 = "한판에 닿는 중 · 1~2분"; S.틱 = 0; setTimeout(폴, 15000); }
      else { 띠.상 = "안됨"; 띠.글 = "못 보냈어요(인터넷·구글 다리) — 다시 눌러 주세요"; delete S.뒤[띠.n]; }
      띠그리기(); return 됨 ? 띠.n : null;
    }, function () { 띠.상 = "안됨"; 띠.글 = "못 보냈어요 — 다시 눌러 주세요"; 띠그리기(); return null; });
  }
  function 하기(길, 몸, 이름표, 뒤) { return 명령("하기", { 길: 길, 몸: 몸 || {} }, 이름표, 뒤); }
  // 보기(길, 이름표) → 한판 서버 읽기 길의 답(json) · 「보기」 명령 → 답 → cp 가지 hp/v/<n>.json
  function 보기(길, 이름표, 조용히) {                       // 길 = "/api/…" 또는 {길:"파일", id, 파일}(편 폴더의 글 파일)
    return new Promise(function (풀, 못) {
      명령("보기", typeof 길 === "string" ? { 길: 길 } : 길, 이름표 || "가져오기", function (답) {
        if (!답 || !답.됨) return 못(new Error((답 && 답.글) || "못 가져옴"));
        var 번 = 0, k = H.열쇠();
        (function 받기() {
          다리답(답.보기 || 답.n).then(function (j) { return j; }, function () { return 깃읽기(k + "/hp/v/" + (답.보기 || 답.n) + ".json", 번); }).then(function (j) { 풀(j && j.답 !== undefined ? j.답 : j); }, function () {
            if (++번 > 24) return 못(new Error("가져온 것을 폰에 싣지 못했어요 — 다시 눌러 주세요")); setTimeout(받기, 번 < 4 ? 3000 : 6000);
          });
        })();
      }, 조용히).then(function (n) { if (!n) 못(new Error("못 보냄")); });
    });
  }
  // 12/23 = 시간 제한 붙인 fetch(폰에서 응답 없는 연결이 영영 매달려 다음 읽기까지 막던 것)
  function 제한(주소, 옵션, 초) {
    var c = window.AbortController ? new AbortController() : null, o = 옵션 || {}; if (c) o.signal = c.signal;
    var t = setTimeout(function () { if (c) c.abort(); }, (초 || 12) * 1000);
    return fetch(주소, o).then(function (r) { clearTimeout(t); return r; }, function (e) { clearTimeout(t); throw e; });
  }
  // 12/23 = 「보기」 답 내용을 구글 다리에서(PC 채널폰.한판싣기 가 조각으로 적음 · 깃허브를 안 거침)
  function 다리답(n) {
    if (!(H.다리 && H.다리.주소 && S.상태통로 && window.crypto && crypto.subtle)) return Promise.reject(new Error("다리 없음"));
    var 읽 = function (t) { return 제한(H.다리.주소 + "?act=" + encodeURIComponent("읽기") + "&t=" + t, null, 15).then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.m) throw new Error("없음"); return j.m; }); };
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(S.상태통로 + ":" + n)).then(function (b) {
      var 통 = "hwhpv" + Array.prototype.map.call(new Uint8Array(b), function (v) { return ("0" + v.toString(16)).slice(-2); }).join("").slice(0, 20);
      return 읽(통).then(function (수) { var a = []; for (var i = 0; i < +수; i++) a.push(읽(통 + "_" + i)); return Promise.all(a); });
    }).then(function (조각) { var j = JSON.parse(조각.join("")); return j && j.답 !== undefined ? j : { 답: j }; });
  }
  // 깃허브 API(캐시 없음 · 시간당 60번) 먼저 → 넘으면 raw(최대 5분 늦음)
  function 깃읽기(길, 번) {                          // 번 = 다시 해 보는 차례(있으면 raw 길에 캐시 깨기 꼬리 · 새 파일의 「없음」 이 5분 캐시에 남지 않게)
    var 지금 = Date.now(); S.깃쓴 = S.깃쓴.filter(function (t) { return 지금 - t < 3600000; });
    var 옛길 = function () { return 제한(H.raw(길), { cache: "no-store" }, 15).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); };
    if (S.깃쓴.length >= 45) return 옛길();
    S.깃쓴.push(지금);
    return 제한("https://api.github.com/repos/" + H.저장소 + "/contents/" + 길.split("/").map(encodeURIComponent).join("/") + "?ref=" + H.가지 + "&t=" + 지금, { headers: { Accept: "application/vnd.github.raw" }, cache: "no-store" })
      .then(function (r) { if (r.status === 403 || r.status === 429) return 옛길(); if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function 띠그리기() {
    var t = S.판 && S.판.querySelector(".hp-toast"); if (!t) return;
    t.innerHTML = "";
    S.띠.filter(function (x) { return !x.숨김; }).slice(0, 4).forEach(function (x) {
      var d = el("div", "hp-ti " + (x.상 === "됨" ? "ok" : x.상 === "안됨" ? "no" : "wait"));
      d.appendChild(el("div", "ic", x.상 === "됨" ? "✅" : x.상 === "안됨" ? "❌" : "◌"));
      var m = el("div"); m.style.flex = "1"; m.style.minWidth = "0";
      m.appendChild(el("b", "", x.이름 + " — " + (x.상 === "됨" ? "됨" : x.상 === "안됨" ? "안 됨" : x.상 === "닿는중" ? "닿는 중" : "보냄")));
      m.appendChild(el("span", "", x.글 || "")); d.appendChild(m);
      var c = el("button", "x", "×"); c.type = "button"; c.onclick = function () { S.띠 = S.띠.filter(function (y) { return y !== x; }); 띠그리기(); }; d.appendChild(c);
      t.appendChild(d);
    });
  }
  // 12/23 기다림 줄 = 지난 초가 보이게(멈춘 것처럼 보이지 않게) · 90초 넘으면 까닭 안내
  function 기다림줄(글, 작게) {
    var d = el("div", 작게 ? "hp-s" : "hp-empty"), t0 = Date.now();
    function 그() {
      if (!d.isConnected && Date.now() - t0 > 1500) return clearInterval(돎);
      var 초 = Math.round((Date.now() - t0) / 1000);
      d.textContent = "⏳ " + 글 + " · " + 초 + "초째" + (초 > 90 ? " — 늦어지고 있어요. 컴퓨터의 한판이 꺼져 있거나 인터넷이 느릴 수 있어요" : " (보통 30초~1분)");
    }
    var 돎 = setInterval(그, 1000); 그(); return d;
  }
  function 편기억(id, 값) {                           // 편 자세히 = 지난번 받은 것을 폰에 기억(다시 열면 바로 보임 · 최근 12편)
    try {
      var 모 = JSON.parse(localStorage.getItem("hw_hp_ep") || "{}");
      if (값 === undefined) return 모[id] ? 모[id].d : null;
      모[id] = { d: 값, t: Date.now() };
      var 키 = Object.keys(모).sort(function (a, b) { return 모[b].t - 모[a].t; }); 키.slice(12).forEach(function (k) { delete 모[k]; });
      localStorage.setItem("hw_hp_ep", JSON.stringify(모));
    } catch (e) {}
    return null;
  }
  function 기다리나() { return S.띠.some(function (x) { return x.상 === "닿는중"; }); }

  // ── 읽기 ──
  function 전체(스캔도) {
    var k = H.열쇠(); if (!k) return Promise.resolve();
    return fetch(H.raw(k + "/all.json")).then(function (r) { return r.json(); }).then(function (a) {
      var h = a.한판 || {}; S.모두 = a;
      return Promise.all([h.통로 ? H.풀글(h.통로) : "", h.열쇠 ? H.풀글(h.열쇠) : "", h.상태통로 ? H.풀글(h.상태통로) : ""]).then(function (x) { S.통로 = x[0]; S.열쇠 = x[1]; S.상태통로 = x[2]; }, function () {});
    }).catch(function () {}).then(function () {
      return Promise.all([
        깃읽기(k + "/hp/state.json").catch(function () { return null; }),
        (스캔도 || !S.스캔) ? fetch(H.raw(k + "/hp/scan.json")).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }) : S.스캔
      ]);
    }).then(function (x) {
      if (x[0]) { var 옛 = S.상태; S.상태 = x[0]; if (옛 && 옛.빠름 && String(옛.때) > String(x[0].때)) { ["한판켜짐", "도는편", "대기실", "때", "빠름"].forEach(function (k2) { S.상태[k2] = 옛[k2]; }); 답합치기(옛.답); } }
      if (x[1]) S.스캔 = x[1];
      return 폴();
    });
  }
  function 답합치기(새) {
    var 상 = S.상태 = S.상태 || {}, 있 = {}; (상.답 || []).forEach(function (x) { 있[x.n] = x; }); (새 || []).forEach(function (x) { 있[x.n] = x; });
    상.답 = Object.keys(있).map(function (n) { return 있[n]; });
  }
  function 폴() {
    if (!S.상태통로 || S.폴중) { 답맞추기(); 새로(); return Promise.resolve(); }
    S.폴중 = true;
    // 12/22 밤 = 짧은 상태를 두 곳에서 읽어 새 것 · ① ntfy 「hs」 ② 구글 다리 「읽기」(PC 채널폰.한판싣기 가 적음 · ntfy 하루 한도에 걸려도 답이 닿게)
    var 구 = (H.다리 && H.다리.주소 && window.crypto && crypto.subtle) ? crypto.subtle.digest("SHA-256", new TextEncoder().encode(S.상태통로)).then(function (b) {
      var x = Array.prototype.map.call(new Uint8Array(b), function (v) { return ("0" + v.toString(16)).slice(-2); }).join("").slice(0, 16);
      return 제한(H.다리.주소 + "?act=" + encodeURIComponent("읽기") + "&t=hwhpst" + x, null, 15).then(function (r) { return r.json(); }).then(function (j) { return j && j.m ? JSON.parse(j.m) : null; });
    }).catch(function () { return null; }) : Promise.resolve(null);
    var 엔 = 제한("https://ntfy.sh/" + S.상태통로 + "/json?poll=1&since=2h", { cache: "no-store" }, 8).then(function (r) { return r.text(); }).catch(function () { return ""; });
    return Promise.all([엔, 구]).then(function (둘) {
      var t = 둘[0] || "", 끝 = null, 답들 = [];
      t.split(String.fromCharCode(10)).forEach(function (l) { try { var j = JSON.parse(l); if (j.message && j.message.indexOf("hs ") === 0) { 끝 = JSON.parse(j.message.slice(3)); (끝.답 || []).forEach(function (x) { 답들.push(x); }); } } catch (e) {} });
      if (끝 && /^\d\d-\d\d /.test(String(끝.때 || ""))) 끝.때 = new Date().getFullYear() + "-" + 끝.때;
      if (둘[1]) { (둘[1].답 || []).forEach(function (x) { 답들.push(x); }); if (!끝 || String(둘[1].때 || "") > String(끝.때 || "")) 끝 = 둘[1]; }
      if (끝) {
        var 상 = S.상태 = S.상태 || {};
        if (/^\d\d-\d\d /.test(String(끝.때 || ""))) 끝.때 = new Date().getFullYear() + "-" + 끝.때;
        if (!상.때 || String(끝.때) >= String(상.때)) {
          상.한판켜짐 = !!끝.켜짐; 상.도는편 = 끝.도는편 || null; 상.때 = 끝.때; 상.빠름 = true;
          if (끝.알림 !== undefined) 상.알림 = 끝.알림;                    // 12/26 짧은 상태에 알림이 실려 오면 그것으로(지금은 전체 상태에만 옴)
          if (끝.대기실) { var 옛 = {}; (상.대기실 || []).forEach(function (x) { 옛[x.id] = x; }); 상.대기실 = 끝.대기실.map(function (x) { var o = 옛[x.id] || {}; for (var k in x) o[k] = x[k]; return o; }); }
        }
        답합치기(답들);
      }
    }).catch(function () {}).then(function () { S.폴중 = false; 답맞추기(); 새로(); });
  }
  function 답맞추기() {
    var 답 = {}; ((S.상태 && S.상태.답) || []).forEach(function (x) { 답[x.n] = x; });
    var 바뀜 = false;
    S.띠.forEach(function (x) {
      if (x.상 === "닿는중" && 답[x.n]) {
        var a = 답[x.n]; x.상 = a.됨 ? "됨" : "안됨"; x.글 = a.글 || (a.됨 ? "됐어요" : "안 됐어요"); 바뀜 = true;
        if (S.뒤[x.n]) { try { S.뒤[x.n](a); } catch (e) {} delete S.뒤[x.n]; }
        if (a.됨 && x.c !== "보기") setTimeout(function () { 전체(false); }, 20000);         // 바뀐 전체 상태(편들·예약·설정)를 한 번 더
        if (a.됨) setTimeout(function () { S.띠 = S.띠.filter(function (y) { return y !== x; }); 띠그리기(); }, 12000);
      } else if (x.상 === "닿는중" && Date.now() - x.때 > 6 * 60000) { x.상 = "안됨"; x.글 = "6분째 답이 없어요 — 한판이 꺼져 있거나 다리가 밀렸어요"; 바뀜 = true; if (S.뒤[x.n]) { try { S.뒤[x.n](null); } catch (e) {} delete S.뒤[x.n]; } }
    });
    if (바뀜) 띠그리기();
  }

  // ── 큰 틀 ──
  var 탭들 = [["만들기", "✨"], ["소재", "🔭"], ["굽는 중", "🔥"], ["다 된 것", "🎞"], ["관리", "⚙"]];
  function 틀() {
    var d = S.판; d.innerHTML = "";
    멋();
    var w = el("div", "hp"); d.appendChild(w); d.style.overflow = "hidden";
    var top = el("div", "hp-top"); top.appendChild(el("i", "hp-dot")); top.appendChild(el("div", "hp-now")); top.appendChild(el("div", "hp-cnt"));
    var re = el("button", "hp-re", "↻"); re.type = "button"; re.title = "새로 읽기"; re.onclick = function () { re.textContent = "…"; 명령("새로고침", {}, "한판 상태 새로 받기"); 전체(true).then(function () { re.textContent = "↻"; }); }; top.appendChild(re);
    w.appendChild(top);
    var note = el("div", "hp-note"); note.style.display = "none"; w.appendChild(note);      // 12/26 한판 알림 줄(상태.알림 · 머리() 가 채움 · 어느 탭에서나)
    var body = el("div", "hp-body"); body.onscroll = function () { S.스크롤[S.탭] = body.scrollTop; }; w.appendChild(body);
    w.appendChild(el("div", "hp-toast"));
    var tabs = el("div", "hp-tabs");
    탭들.forEach(function (t) {
      var b = el("button", "hp-tab"); b.type = "button"; b.dataset.t = t[0]; b.appendChild(el("em", "", t[1])); b.appendChild(document.createTextNode(t[0]));
      b.onclick = function () { S.탭 = t[0]; try { sessionStorage.setItem("hw_hp_tab", t[0]); } catch (e) {} 새로(true); };
      tabs.appendChild(b);
    });
    w.appendChild(tabs);
  }
  function 머리() {
    var 상 = S.상태 || {}, w = S.판; if (!w.querySelector(".hp-top")) return;
    var 줄들 = (상.대기실 || []).filter(function (x) { return x && x.id; });
    var 도는 = 줄들.filter(function (x) { return /굽는중|도는중/.test(x.상태 || ""); })[0];
    w.querySelector(".hp-dot").className = "hp-dot" + (상.한판켜짐 ? " on" : "");
    var now = w.querySelector(".hp-now"); now.innerHTML = "";
    now.appendChild(document.createTextNode(!S.상태 ? "한판 상태 불러오는 중…" : !상.한판켜짐 ? "한판 꺼짐(또는 소식 없음)" : 도는 ? "🔥 " + 도는.편 : 상.도는편 ? "⚙ " + (상.도는편.이름 || 상.도는편.id || "만드는 중") : "쉬는 중 — 굽는 편 없음"));
    now.appendChild(el("small", "", 상.때 ? "상태 " + String(상.때).slice(5, 16) + (상.빠름 ? " · 20초마다 새로" : "") : ""));
    // 12/26 사장님 폰 「굽는 중 5개는 뭐야」 = 멈춤·실패·손기다림 줄까지 세고 있었음 → 굽는 중·대기 줄만 셈(멈춘 줄은 「굽는 중」 탭 아래 「멈춘 일감」 에 따로)
    var 대기 = 줄들.filter(function (x) { return x !== 도는 && !/멈춤|실패|손기다림/.test(x.상태 || ""); }).length;
    w.querySelector(".hp-cnt").textContent = "대기 " + 대기;
    알림줄(w.querySelector(".hp-note"), 상.알림);
    var 기다림 = ((상.편들) || []).filter(function (p) { return p.기다림; }).length;
    Array.prototype.forEach.call(w.querySelectorAll(".hp-tab"), function (b) {
      b.className = "hp-tab" + (b.dataset.t === S.탭 ? " on" : "");
      var n = b.querySelector(".hp-n"); if (n) n.remove();
      var 몇 = b.dataset.t === "굽는 중" ? 대기 + (도는 ? 1 : 0) : b.dataset.t === "다 된 것" ? 기다림 : 0;
      if (몇) b.appendChild(el("span", "hp-n", String(몇)));
    });
  }
  // 12/26 한판 방 = 상태.알림(한판이 뒤에서 돌린 일의 마지막 소식 · 외국어판·스캐너 돌리기 실패 등)을 눈에 띄는 한 줄로
  //   꼴 = 지금은 글자열(「03:10 글」) · 목록·{글} 꼴이 와도 안전하게 읽음 · × = 그 글을 본 것으로(폰에 기억) → 새 글이 오면 다시 뜸
  function 알림글(v) {
    if (!v) return "";
    if (typeof v === "string") return v.trim();
    if (Array.isArray(v)) return v.map(알림글).filter(Boolean).slice(-3).join(" / ");
    if (typeof v === "object") return 알림글(v.글 || v.알림 || v.말 || "");
    return String(v);
  }
  function 알림줄(nt, v) {
    if (!nt) return;
    var 글 = 알림글(v).slice(0, 300);
    if (S.알림본 === undefined) { try { S.알림본 = localStorage.getItem("hw_hp_note") || ""; } catch (e) { S.알림본 = ""; } }
    if (!글 || 글 === S.알림본) { nt.style.display = "none"; nt._글 = ""; return; }
    if (nt._글 === 글 && nt.style.display !== "none") return;                    // 같은 글이면 다시 그리지 않음
    nt._글 = 글; nt.innerHTML = ""; nt.style.display = "";
    nt.className = "hp-note" + (/실패|오류|걸림|막힘|못 |못했|못함|안 됨|안 됐|❌|⚠|⛔/.test(글) ? " bad" : "");
    nt.appendChild(el("span", "", "📣 한판 알림 · " + 글));
    var x = el("button", "", "×"); x.type = "button"; x.title = "알림 닫기";
    x.onclick = function () { S.알림본 = 글; try { localStorage.setItem("hw_hp_note", 글); } catch (e) {} nt.style.display = "none"; nt._글 = ""; };
    nt.appendChild(x);
  }
  // 새로(강제) = 머리는 늘 · 몸은 치는 중·시트 열림이면 건드리지 않음
  function 새로(강제) {
    if (!S.판 || !S.판.querySelector(".hp")) return;
    머리();
    if (!강제 && (치는중() || S.시트)) return;
    var body = S.판.querySelector(".hp-body"); body.innerHTML = "";
    ({ "만들기": 만들기탭, "소재": 소재탭, "굽는 중": 굽는탭, "다 된 것": 다된탭, "관리": 관리탭 })[S.탭](body);
    body.scrollTop = S.스크롤[S.탭] || 0;
  }
  function 시트(제목, 채움) {
    닫기();
    var dim = el("div", "hp-dim"), sh = el("div", "hp-sheet");
    dim.onclick = function (e) { if (e.target === dim) 닫기(); };
    S.시트 = dim; S.시트그리기 = function () { sh.innerHTML = ""; if (제목) sh.appendChild(el("div", "hp-h", 제목)); 채움(sh); sh.appendChild(단추("닫기", "", 닫기)); };
    S.시트그리기(); dim.appendChild(sh); S.판.querySelector(".hp").appendChild(dim);
  }
  function 닫기() { if (S.시트) { S.시트.remove(); S.시트 = null; S.시트그리기 = null; 새로(); } }
  function 시트다시() { if (S.시트그리기) S.시트그리기(); }

  // ══ ① 만들기 ══  (12/22 밤 사장님 「해외쇼츠는 쇼츠 본부로 · 누르면 링크 넣는 것도 안 나오고 · 본부 굽는 길 다 이은 거야?」 → 다시 짬)
  //   긴 영상 = 롱폼·바로굽기(카드 안에 링크 칸) · 쇼츠 본부 = PC 한판 「쇼츠판」 열두 갈래 그대로 + 소재 길 셋 · 몸 칸 이름 = PC 화면\쇼츠.js 부르기 줄 그대로
  var 길들 = [
    ["롱폼", "🎬 한판 롱폼", "잘 된 영상 링크 → 분석·대본·목소리·굽기까지 (9~12분 영상)"],
    ["바로", "⚡ 바로굽기", "링크 → 제목 셋 → 하나 고르면 옛 엔진으로 빠르게 (50분 안)"]
  ];
  var 기본갈래 = [                                   // 쇼츠판을 아직 못 받았을 때 보일 목록(12/23 밤 PC 값 · 한판 방 전달) · 받으면 그 목록으로 바뀜
    { 키: "해짜", 아이콘: "🌏", 이름: "해외 쇼츠 (해짜)", 상태: "굽기", 보기: "해외" },
    { 키: "유물", 아이콘: "🏺", 이름: "유물쇼츠 (옛 레전드)", 상태: "굽기", 판: "채굴" },
    { 키: "쇼핑", 아이콘: "🛒", 이름: "쇼핑 쇼츠", 상태: "굽기", 판: "쇼핑" },
    { 키: "감동", 아이콘: "💗", 이름: "나라 감동 9곳", 상태: "굽기", 판: "감동" },
    { 키: "국뽕", 아이콘: "🇰🇷", 이름: "국뽕 (컨트리볼 수다형)", 상태: "굽기", 소재: "국뽕" },
    { 키: "인물이슈", 아이콘: "🧑", 이름: "인물 이슈", 상태: "굽기", 소재: "인물이슈", 판: "인물" },
    { 키: "정치썰", 아이콘: "🏛", 이름: "정치 쇼츠", 상태: "짓는중", 소재: "정치썰" },
    { 키: "영드", 아이콘: "🎬", 이름: "영드 (영화·드라마)", 상태: "짓는중", 소재: "영드" },
    { 키: "스케치코미디", 아이콘: "😂", 이름: "스케치 코미디", 상태: "짓는중", 소재: "스케치코미디" },
    { 키: "동화", 아이콘: "🧸", 이름: "동화", 상태: "굽기", 소재: "동화" },
    { 키: "영드짜", 아이콘: "🎞", 이름: "영드짜 (그 나라 옛 영화 명장면)", 상태: "짓는중", 판: "영드" },
    { 키: "게시물", 아이콘: "📝", 이름: "게시물 (유튜브 커뮤니티)", 상태: "굽기", 판: "게시물" }
  ];
  var 상태말 = { 굽기: "✅ 굽는 중", 짓는중: "🔧 준비 중", OM2: "💻 노트북 OM2", 프리셋: "🧩 프리셋만" };
  function 링크칸(m, 안내) {                         // 카드·시트 안에 넣는 링크 칸 + 붙여넣기(화면 맨 위 하나만 있던 것을 카드마다) · 12/26 안내 = 그 자리 안내 글(해외 쇼츠 = 유튜브만)
    var d = el("div");
    var 링 = 입력(안내 || "영상 링크 붙여넣기 (유튜브·틱톡 …)", m.링, function (v) { m.링 = v; }); 링.inputMode = "url";
    var 붙 = 단추("📋 붙여넣기", "sm", function () { if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(function (t) { if (t) { m.링 = t.trim(); 링.value = m.링; } }, function () { 알림띠("붙여넣기가 막혀 있어요 — 칸을 길게 눌러 붙여 주세요"); }); else 알림띠("칸을 길게 눌러 붙여 주세요"); });
    d.appendChild(el("div", "hp-lbl", "영상 링크")); d.appendChild(링); d.appendChild(줄(붙, 단추("지우기", "sm", function () { m.링 = ""; 링.value = ""; })));
    return d;
  }
  function 복사(글) { try { navigator.clipboard.writeText(글).then(function () { 알림띠("주소를 복사했어요"); }, function () { 알림띠(글); }); } catch (e) { 알림띠(글); } }
  function 쇼판가져오기(조용히) {
    if (S.쇼판중) return; S.쇼판중 = true; if (!조용히) 새로(true);
    보기("/api/쇼츠판", "쇼츠 본부 목록", 조용히).then(function (j) { S.쇼판중 = false; if (j && j.갈래) { S.쇼판 = j; try { localStorage.setItem("hw_hp_shorts", JSON.stringify({ 갈래: j.갈래, 소재길: j.소재길, 채굴: j.채굴, 장부: j.장부 })); } catch (e) {} } 새로(); 시트다시(); }, function () { S.쇼판중 = false; 새로(); });
  }
  function 만들기탭(b) {
    var m = S.만;
    if (!S.쇼판) { try { S.쇼판 = JSON.parse(localStorage.getItem("hw_hp_shorts") || "null"); } catch (e) {} }
    if (!S.쇼판받음 && S.통로) { S.쇼판받음 = 1; 쇼판가져오기(true); }      // 이 화면을 처음 열 때 한 번 PC 목록으로 맞춤(1~2분 · 그동안은 지난 목록)
    b.appendChild(el("div", "hp-h", "무엇을 만들까요?")); b.appendChild(el("div", "hp-p", "긴 영상은 위 두 길, 쇼츠는 아래 쇼츠 본부에서 갈래를 고르세요."));
    b.appendChild(el("div", "hp-sec", "긴 영상"));
    길들.forEach(function (g) {
      var p = el("button", "hp-pick" + (m.꼴 === g[0] ? " on" : "")); p.type = "button"; p.appendChild(el("b", "", g[1])); p.appendChild(el("span", "", g[2]));
      p.onclick = function () { m.꼴 = m.꼴 === g[0] ? "" : g[0]; m.후보 = null; 새로(true); }; b.appendChild(p);
      if (m.꼴 !== g[0]) return;
      var c = el("div", "hp-card hot");
      c.appendChild(링크칸(m));
      if (g[0] === "롱폼") {
        c.appendChild(el("div", "hp-lbl", "요청 (없으면 비워 두세요)")); c.appendChild(입력("예: 일본 시청자용 · 도입 더 세게", m.요청, function (v) { m.요청 = v; }, "area"));
        c.appendChild(el("div", "hp-lbl", "길이")); c.appendChild(나눔([["9", "9분"], ["10", "10분"], ["12", "12분"], ["15", "15분"]], m.길이, function (v) { m.길이 = v; 새로(true); }));
        c.appendChild(나눔([["", "지금 바로"], ["1", "📅 예약에 넣기"]], m.예약 ? "1" : "", function (v) { m.예약 = !!v; 새로(true); }));
        c.appendChild(단추(m.예약 ? "📅 예약에 넣기" : "🎬 롱폼 만들기 시작", "go", function () {
          if (!링크인가(m.링) && !m.요청) return 알림띠("링크나 요청 중 하나는 넣어 주세요");
          if (m.예약) 명령("예약넣기", { 링크: m.링.trim(), 요청: m.요청, 모양: "롱폼", 길이분: +m.길이 }, "예약 넣기");
          else 명령("롱폼", { 링크: m.링.trim(), 요청: m.요청, 길이분: +m.길이, 모양: "롱폼" }, "롱폼 시작");
        }));
      } else {
        c.appendChild(el("div", "hp-lbl", "엔진")); c.appendChild(나눔([["1", "① 영상자동화"], ["2", "② 통합"], ["3", "③ 빠른한판"]], m.엔진, function (v) { m.엔진 = v; 새로(true); }));
        c.appendChild(el("div", "hp-lbl", "채널 (없으면 비워 두세요)")); c.appendChild(입력("예: 왜랩", m.채널, function (v) { m.채널 = v; }));
        c.appendChild(단추("① 제목 후보 셋 받기", m.후보 ? "" : "go", function () {
          if (!링크인가(m.링)) return 알림띠("링크를 먼저 넣어 주세요");
          m.후보 = "기다림"; 새로(true);
          명령("바로후보", { 링크: m.링.trim(), 채널: m.채널 }, "제목 후보 받기", function (답) { m.후보 = 답 && 답.됨 && 답.후보 && 답.후보.length ? 답.후보 : null; if (!m.후보) 알림띠((답 && 답.글) || "후보를 못 받았어요"); 새로(true); });
        }));
        if (m.후보 === "기다림") c.appendChild(el("div", "hp-empty", "제목을 짓는 중 — 1~3분 걸려요. 다른 탭을 봐도 돼요."));
        else if (m.후보) {
          c.appendChild(el("div", "hp-lbl", "② 마음에 드는 제목을 누르면 바로 굽기 시작"));
          m.후보.forEach(function (t) {
            var 제 = typeof t === "string" ? t : (t.제목 || "");
            var p2 = el("button", "hp-pick"); p2.type = "button"; p2.appendChild(el("b", "", 제)); if (t.까닭 || t.한줄) p2.appendChild(el("span", "", t.까닭 || t.한줄));
            p2.onclick = function () { 명령("바로시작", { 엔진: +m.엔진, 제목: 제, 링크: m.링.trim(), 채널: m.채널 }, "바로굽기 시작"); m.후보 = null; 새로(true); };
            c.appendChild(p2);
          });
        }
      }
      b.appendChild(c);
    });
    var 갈 = (S.쇼판 && S.쇼판.갈래 && S.쇼판.갈래.length) ? S.쇼판.갈래 : 기본갈래;
    b.appendChild(el("div", "hp-sec", "쇼츠 본부 ")); b.lastChild.appendChild(el("i", "", 갈.length + "갈래 · 소재 찾기 → 편 → 굽기" + (S.쇼판중 ? " · PC 목록 받는 중…" : "")));
    갈.forEach(function (g) {
      var 준 = g.상태 !== "굽기";
      var p = el("button", "hp-pick"); p.type = "button"; if (준) p.style.opacity = ".55";
      p.appendChild(el("b", "", (g.아이콘 || "") + " " + g.이름)); p.appendChild(el("span", "", (상태말[g.상태] || g.상태 || "") + (g.설명 ? " · " + g.설명 : "")));
      p.onclick = function () { 갈래시트(g); }; b.appendChild(p);
    });
    b.appendChild(el("div", "hp-sec", "쇼츠 소재 찾는 길"));
    [["🔭 숏츠 스캐너", "지금 터지는 쇼츠 목록 (소재 탭)", function () { S.탭 = "소재"; 새로(true); }],
     ["🏺 옛 레전드 채굴", "조회 100만↑ 옛 세로 영상 캐기", function () { 채굴시트(); }],
     ["📚 벤치 채널 소재", "잘 나가는 채널·갈래별 소재 찾기", function () { 벤치시트(""); }]].forEach(function (x) {
      var p = el("button", "hp-pick"); p.type = "button"; p.appendChild(el("b", "", x[0])); p.appendChild(el("span", "", x[1])); p.onclick = x[2]; b.appendChild(p);
    });
    b.appendChild(단추("↻ 쇼츠 본부 목록 PC 에서 다시 받기", "sm", function () { 쇼판가져오기(); }));
  }
  function 알림띠(글) { S.띠.unshift({ n: "x" + Date.now(), c: "", 이름: "알림", 상: "안됨", 글: 글, 때: Date.now() }); 띠그리기(); var x = S.띠[0]; setTimeout(function () { S.띠 = S.띠.filter(function (y) { return y !== x; }); 띠그리기(); }, 5000); }

  // 12/24 ⚡ 한 번에 굽기 = 소재 찾기 → 대본 → 목소리 → 편집까지 굽기 대기실 일감 하나(하기 /api/한번에 {갈래, 글} · 한판 방 전달)
  //   한번에켬 = 한판 서버·폰조종이 새로 켜져 이 길을 알아들을 때 true(그 전엔 단추를 아예 안 보임) · 짓는중 = 흐리게 · 꼭 = 글이 비면 안 보냄
  var 한번에켬 = true;
  var 한번에표 = {
    국뽕: { 말: "오늘 기사에서 소재를 스스로 찾아요." },
    정치썰: { 칸: "주제 (비워 두면 스스로 찾음)", 말: "최근 공공 브리핑에서 소재를 스스로 찾아요." },
    인물이슈: { 칸: "인물 이름 (꼭 적어 주세요)", 꼭: "인물 이름을 적어 주세요", 말: "이름 하나면 사진·대본·편집까지 이어서 해요." },
    동화: { 칸: "이야기 이름 (예: 해와 달이 된 오누이)", 꼭: "이야기 이름을 적어 주세요", 말: "이야기 이름 하나면 대본·그림·편집까지 이어서 해요." },
    유물: { 말: "채굴해 둔 옛 레전드 후보에서 스스로 골라요." },                      // 12/26 = 한판은 유물·감동도 됨(한번에갈래 키 「유물」·「감동」) · 「짓는중」 으로 막혀 있던 것을 풂
    감동: { 고름: ["ko", "ja", "vi", "th", "hi", "bn", "tr"], 말: "어느 나라 말로 구울지 고르면 채굴해 둔 감동 영상에서 스스로 골라요." }   // 고름 = PC 한판이 묻는 말 일곱(글 칸에 그 말 코드가 감 · 기본 ko)
  };
  function 한번에칸(sh, 키) {
    var 표 = 한번에켬 && 한번에표[키]; if (!표) return;
    var 글들 = S.한번에글 = S.한번에글 || {};
    var c = 카드("⚡ 한 번에 굽기", 표.짓는중 ? "아직 짓는 중이에요. 다 되면 여기서 바로 눌러요." : 표.말 + " 누르면 굽기 대기실에 들어가요.", "");
    if (표.고름) { if (표.고름.indexOf(글들[키]) < 0) 글들[키] = 표.고름[0]; c.appendChild(고름(표.고름.map(function (k) { return [k, (말이름[k] || k) + " (" + k + ")"]; }), 글들[키], function (v) { 글들[키] = v; })); }
    else if (표.칸) c.appendChild(입력(표.칸, 글들[키] || "", function (v) { 글들[키] = v; }));
    var b = 단추("⚡ 한 번에 굽기", "go", function () {
      var 글 = (글들[키] || "").trim();
      if (표.꼭 && !글) return 알림띠(표.꼭);
      // 12/26 사장님 「템플릿을 고르고 바로 굽는 쪽」 = 누르면 템플릿·글자색 고르기 → 「이 꼴로 굽기」 · 국뽕은 색이 정해진 갈래라 고르기 없이 바로(한판 「안됨」)
      if (window.HW틀 && !틀없는갈래[키]) return 틀시트(키, 글, function () { 글들[키] = ""; });
      두번(this, function () { 하기("/api/한번에", { 갈래: 키, 글: 글 }, 키 + " 한 번에 굽기"); 글들[키] = ""; 닫기(); S.탭 = "굽는 중"; 새로(true); });
    });
    b.style.marginTop = "10px"; if (표.짓는중) { b.disabled = true; c.style.opacity = ".5"; }
    c.appendChild(b); sh.appendChild(c);
  }

  // 12/26 🎨 템플릿 고르고 바로 굽기(한판 방 전달 · 틀고르기.js) — 1번 = 「OM2 템플릿」(기본 · 쇼핑은 「쇼핑 확정 템플릿」) → 한판 열 가지 · 글자색·크기
  //   보내는 것 = 하기 /api/한번에 몸에 고른틀:{템플릿:"<키>", 꾸밈:{색, 크기}} · 1번 = {템플릿:"", 꾸밈:{}} · 그 일감에만 붙음(여러 편을 줄 세워도 안 섞임)
  var 틀없는갈래 = { 국뽕: 1 };
  function 고른틀값(고) {
    var 틀 = { 템플릿: 고.템플릿 || "", 꾸밈: {} };
    if (틀.템플릿 && 고.색) 틀.꾸밈.색 = 고.색;
    if (틀.템플릿 && 고.크기) 틀.꾸밈.크기 = 고.크기;
    return 틀;
  }
  function 틀시트(키, 글, 보낸뒤) {
    var 모음 = S.틀고름 = S.틀고름 || {}, 고 = 모음[키] = 모음[키] || { 템플릿: "", 색: "", 크기: "" }, st = { 그림: "", 중: false };
    시트("🎨 어떤 꼴로 구울까요", function (sh) {
      sh.appendChild(el("div", "hp-s", "1번이 지금까지 굽던 꼴이에요. 다른 꼴을 누르면 글자색도 고를 수 있어요. 고른 꼴은 이번 한 편에만 들어가요."));
      var 곳 = el("div"), 밑 = el("div");
      function 밑그리기() {
        밑.innerHTML = "";
        if (고.템플릿) {
          밑.appendChild(단추(st.중 ? "⏳ 가져오는 중… (1~2분)" : "🖼 진짜 한 장 미리 보기 (1~2분)", "sm", function () {
            if (st.중) return; st.중 = true; st.그림 = ""; 밑그리기();
            보기("/api/쇼츠틀?폰=1&템플릿=" + 고.템플릿 + (고.색 ? "&색=" + 고.색 : "") + (고.크기 ? "&크기=" + 고.크기 : ""), "템플릿 미리 보기").then(function (j) { st.중 = false; st.그림 = (j && j.그림) || ""; if (!st.그림) 알림띠("미리 보기 그림이 안 왔어요"); 밑그리기(); }, function (e) { st.중 = false; 알림띠("미리 보기 못 가져옴 — " + ((e && e.message) || "")); 밑그리기(); });
          }));
          if (st.그림 && /^data:image\//.test(st.그림)) { var im = el("img"); im.src = st.그림; im.alt = "미리 보기"; im.style.cssText = "display:block;width:62%;margin:10px auto;border-radius:12px;border:1px solid #33343c"; 밑.appendChild(im); }
        }
        var 이름 = 고.템플릿 ? HW틀.이름(고.템플릿) + (고.색 ? " · " + 고.색 : "") + (고.크기 ? " · " + 고.크기 : "") : (키 === "쇼핑" ? "쇼핑 확정 템플릿" : "OM2 템플릿");
        var b = 단추("🔥 「" + 이름 + "」 꼴로 굽기", "go", function () {
          두번(this, function () { 하기("/api/한번에", { 갈래: 키, 글: 글, 고른틀: 고른틀값(고) }, 키 + " 한 번에 굽기"); if (보낸뒤) 보낸뒤(); 닫기(); S.탭 = "굽는 중"; 새로(true); });
        });
        b.style.marginTop = "10px"; 밑.appendChild(b);
      }
      HW틀.고르기(곳, 고, function () { st.그림 = ""; 밑그리기(); }, { 덧: [["", 키 === "쇼핑" ? "쇼핑 확정 템플릿" : "OM2 템플릿", 키 === "쇼핑" ? "위 노랑 제목 두 줄 · 아래 흰 자막 · 끝 화살표" : "지금까지 굽던 꼴 그대로"]], 크기칸: true });
      sh.appendChild(곳); 밑그리기(); sh.appendChild(밑);
    });
  }

  // 쇼츠 본부 — 갈래 하나를 누르면: 해외 = 링크 넣고 만들기 · 판이 있는 갈래 = 그 판(소재 찾기 → 편 → 굽기) · 준비 중 = 안내 + 소재 찾기만
  function 갈래시트(g) {
    if (g.보기 === "해외") return 해외시트(g);
    if (g.판 === "채굴") return 채굴시트(g);
    if (g.판 && 본부길[g.판]) return 본부시트(g.판, (g.아이콘 || "") + " " + g.이름, g);
    if (g.키 === "정치썰" || g.키 === "정치") return 본부시트("정치", "🏛 정치 쇼츠", g);      // 12/23 사장님 「정치프리셋도 만들고 폰에도 추가」
    시트((g.아이콘 || "") + " " + g.이름, function (sh) {
      한번에칸(sh, g.키);
      if (한번에켬 && 한번에표[g.키]) { /* 위 칸에서 바로 구움 = 「폰에서는 소재 찾기까지」 안내 안 보임 */ }
      else if (g.상태 === "굽기") sh.appendChild(카드("🖥 PC 한판에서 굽는 갈래", "굽는 길은 완성돼 PC 한판에서 굽고 있어요. 폰에서는 지금 소재 찾기까지 돼요.", ""));
      else sh.appendChild(카드("🔧 준비 중", "PC 한판에서 이 갈래의 굽는 길을 아직 짓고 있어요. 지금은 소재 찾기까지만 돼요.", "hot"));
      if (g.소재) sh.appendChild(단추("🔎 " + g.소재 + " 소재 찾기", "go", function () { 닫기(); 벤치시트(g.소재); }));
    });
  }
  function 해외시트(g) {
    var m = S.만;
    시트("🌏 해외 쇼츠", function (sh) {
      sh.appendChild(el("div", "hp-s", "해외에서 터진 유튜브 쇼츠 링크 하나면 돼요(유튜브만 돼요). 한국어·일본어 쇼츠로 만들어 채널 폰 카드로 보내요."));
      sh.appendChild(링크칸(m, "유튜브 쇼츠 링크 붙여넣기"));
      var go = 단추("🌏 해외 쇼츠 만들기", "go", function () { if (!링크인가(m.링)) return 알림띠("링크를 먼저 넣어 주세요"); 명령("해짜", { 링크: m.링.trim() }, "해외 쇼츠 만들기"); m.링 = ""; 닫기(); S.탭 = "굽는 중"; 새로(true); });
      go.style.marginTop = "10px"; sh.appendChild(go);
      sh.appendChild(el("div", "hp-p", "소재가 없으면 「소재」 탭의 숏츠 스캐너에서 골라 바로 보낼 수도 있어요."));
      sh.appendChild(단추("🔭 숏츠 스캐너에서 고르기", "", function () { 닫기(); S.탭 = "소재"; 새로(true); }));
    });
  }
  var 채갈래 = [["drama", "드라마"], ["film", "영화"], ["variety", "예능"], ["animation", "애니메이션"], ["sketch", "스케치코미디"]];
  var 채나라 = [["KR", "🇰🇷 한국"], ["US", "🇺🇸 미국"], ["JP", "🇯🇵 일본"]];
  var 채기간 = [["3", "3~6개월 전"], ["6", "6개월~1년 전"], ["12", "1~2년 전"], ["24", "2~3년 전"], ["36", "3~4년 전"], ["48", "4년 넘게"]];
  function 결과줄(sh, 줄들) {
    (줄들 || []).slice(0, 40).forEach(function (r, i) {
      var c = 카드((i + 1) + ". " + (r.제목 || ""), (r.채널 || "") + (r.업로드 ? " · " + String(r.업로드).slice(0, 10) : r.올린 ? " · " + r.올린 : "") + ((r.길이 || r.초) ? " · " + Math.round(r.길이 || r.초) + "초" : "") + " · 조회 " + 수(r.조회) + (r.점수 != null ? " · " + r.점수 + "점" : ""));
      var a = el("a", "hp-b sm", "▶ 보기"); a.href = r.주소; a.target = "_blank"; a.rel = "noopener"; a.style.textDecoration = "none"; a.style.textAlign = "center";
      var r2 = 줄(a, 단추("주소 복사", "sm", function () { 복사(r.주소); }), 단추("🌏 해외 쇼츠로", "sm", function () { S.만.링 = r.주소; 닫기(); 해외시트(); })); r2.style.marginTop = "10px"; c.appendChild(r2); sh.appendChild(c);
    });
  }
  function 채굴시트() {
    var st = S.본부.채굴 = S.본부.채굴 || { 갈래: "drama", 나라: "KR", 기간: "12", 작품: "", 몇: "50", 결과: null, 기록: "" };
    시트("🏺 옛 레전드 채굴", function (sh) {
      한번에칸(sh, "유물");
      var 장 = S.쇼판 && S.쇼판.장부;
      sh.appendChild(el("div", "hp-s", "유튜브 앱 검색에 안 나오는 · 조회 100만↑ · 세로 · 3분 안" + (장 && 장.오늘단위 != null ? " · 오늘 유튜브 " + 수(장.오늘단위) + " / " + 수(장.상한) + " 단위(한 번 ≈ 1,800)" : "")));
      sh.appendChild(el("div", "hp-lbl", "갈래 · 나라 · 기간")); sh.appendChild(줄(고름(채갈래, st.갈래, function (v) { st.갈래 = v; }), 고름(채나라, st.나라, function (v) { st.나라 = v; }))); sh.appendChild(고름(채기간, st.기간, function (v) { st.기간 = v; }));
      sh.appendChild(el("div", "hp-lbl", "작품 이름 (없어도 됨 · 여러 이름은 | 로)")); sh.appendChild(입력("예: 응답하라 1988", st.작품, function (v) { st.작품 = v; }));
      sh.appendChild(el("div", "hp-lbl", "몇 개")); sh.appendChild(나눔([["50", "50"], ["100", "100"], ["150", "150"]], st.몇, function (v) { st.몇 = v; 시트다시(); }));
      var go = 단추(S.쇼판 && S.쇼판.채굴도는중 ? "⏳ 채굴 중…" : "⛏ 채굴 시작", "go", function () { 두번(this, function () { 하기("/api/유물채굴", { 갈래: st.갈래, 나라: st.나라, 기간: +st.기간, 작품: st.작품.trim(), 몇: +st.몇 }, "채굴 시작", function () { setTimeout(function () { 쇼판가져오기(true); }, 90000); }); }); });
      go.style.marginTop = "10px"; sh.appendChild(go);
      sh.appendChild(줄(단추("📜 채굴 기록 보기", "sm", function () { st.기록 = "가져오는 중…"; 시트다시(); 보기("/api/유물기록", "채굴 기록").then(function (j) { st.기록 = String((j && j.글) || "기록 없음").split(String.fromCharCode(10)).slice(-8).join(String.fromCharCode(10)); 시트다시(); }, function (e) { st.기록 = e.message; 시트다시(); }); }), 단추("↻ 결과 목록 새로", "sm", function () { 쇼판가져오기(); })));
      if (st.기록) { var pr = el("div", "hp-s", st.기록); pr.style.whiteSpace = "pre-wrap"; sh.appendChild(pr); }
      sh.appendChild(el("div", "hp-sec", "채굴 결과"));
      var 목 = (S.쇼판 && S.쇼판.채굴) || [];
      if (!목.length) sh.appendChild(el("div", "hp-empty", S.쇼판 ? "아직 채굴한 것이 없어요" : "PC 목록을 받는 중이에요 — 1~2분"));
      var ch = el("div", "hp-chips"); ch.style.flexWrap = "wrap"; ch.style.overflow = "visible";
      목.slice(0, 20).forEach(function (c) {
        var k = el("button", "hp-chip" + (st.결과 && st.결과.파일 === c.파일 ? " on" : ""), c.때 + " · " + c.갈래 + " · " + c.나라 + (c.작품 ? " · " + c.작품 : "") + " (" + c.몇 + ")"); k.type = "button";
        k.onclick = function () { st.결과 = { 파일: c.파일, 기다림: 1 }; 시트다시(); 보기("/api/유물결과?파일=" + c.파일, "채굴 결과").then(function (j) { st.결과 = { 파일: c.파일, 줄: (j && j.결과) || [] }; 시트다시(); }, function (e) { st.결과 = null; 알림띠(e.message); 시트다시(); }); };
        ch.appendChild(k);
      });
      if (목.length) sh.appendChild(ch);
      if (st.결과 && st.결과.기다림) sh.appendChild(기다림줄("결과를 가져오는 중"));
      else if (st.결과) { if (!st.결과.줄.length) sh.appendChild(el("div", "hp-empty", "이 채굴에는 결과가 없어요")); 결과줄(sh, st.결과.줄); }
    });
  }
  function 벤치시트(갈래) {
    var st = S.본부.벤치 = S.본부.벤치 || { 판: null, 갈래: "", 결과: null, 기록: "" };
    if (갈래) st.갈래 = 갈래;
    function 가져오기() { st.판 = "기다림"; 시트다시(); 보기("/api/벤치판", "벤치 소재 판").then(function (j) { st.판 = j || {}; if (!st.갈래 && j && j.갈래 && j.갈래.length) st.갈래 = j.갈래[0]; 시트다시(); }, function (e) { st.판 = null; st.못 = e.message; 시트다시(); }); }
    시트("📚 벤치 채널·갈래 소재", function (sh) {
      if (st.판 === "기다림") return sh.appendChild(기다림줄("한판에서 가져오는 중"));
      if (!st.판) { if (st.못) sh.appendChild(el("div", "hp-s", st.못)); return; }
      var 판 = st.판, 결들 = [];
      (판.채널 || []).forEach(function (c) { if (결들.indexOf(c.결) < 0) 결들.push(c.결); });
      sh.appendChild(el("div", "hp-lbl", "① 벤치 채널에서 찾기 (잘 나가는 채널의 최근 영상)"));
      if (!결들.length) sh.appendChild(el("div", "hp-empty", "벤치 채널이 없어요"));
      결들.forEach(function (g) { sh.appendChild(단추("🔎 " + g + " 벤치에서 찾기 (" + 판.채널.filter(function (c) { return c.결 === g; }).length + "곳)", "", function () { 하기("/api/벤치소재", { 결: g }, g + " 벤치 소재 찾기"); })); });
      sh.appendChild(el("div", "hp-lbl", "② 갈래 소재 찾기"));
      var 갈 = (판.갈래 || []).map(function (x) { return [x, x]; });
      if (갈.length && !갈.some(function (x) { return x[0] === st.갈래; })) { var 닮 = 갈.filter(function (x) { return x[0].indexOf(st.갈래) === 0; })[0]; st.갈래 = 닮 && st.갈래 ? 닮[0] : 갈[0][0]; }
      sh.appendChild(줄(고름(갈, st.갈래, function (v) { st.갈래 = v; }), 단추(판.도는중 ? "⏳ 찾는 중…" : "🔎 찾기", "sm go", function () { 하기("/api/벤치소재", { 갈래: st.갈래 }, st.갈래 + " 소재 찾기"); })));
      sh.appendChild(줄(단추("📜 찾기 기록", "sm", function () { st.기록 = "가져오는 중…"; 시트다시(); 보기("/api/소재기록", "소재 기록").then(function (j) { st.기록 = String((j && j.글) || "기록 없음").split(String.fromCharCode(10)).slice(-8).join(String.fromCharCode(10)); 시트다시(); }, function (e) { st.기록 = e.message; 시트다시(); }); }), 단추("↻ 다시 가져오기", "sm", 가져오기)));
      if (st.기록) { var pr = el("div", "hp-s", st.기록); pr.style.whiteSpace = "pre-wrap"; sh.appendChild(pr); }
      if (판.소식 && 판.소식.목록) {
        sh.appendChild(el("div", "hp-sec", "📡 OM2 오늘 뜨는 ")); sh.lastChild.appendChild(el("i", "", 판.소식.날 || ""));
        판.소식.목록.slice(0, 8).forEach(function (mm) {
          var c = 카드(mm.이름, (mm.거름 || "") + " · " + (mm.영상 || []).length + "개");
          (mm.영상 || []).slice(0, 5).forEach(function (v) { var u = "https://www.youtube.com/shorts/" + v.id; var r = 줄(el("div", "hp-s", v.글), 단추("복사", "sm", function () { 복사(u); }), 단추("🌏", "sm", function () { S.만.링 = u; 닫기(); 해외시트(); })); r.firstChild.style.flex = "1"; r.children[1].style.flex = "none"; r.children[2].style.flex = "none"; c.appendChild(r); });
          sh.appendChild(c);
        });
      }
      sh.appendChild(el("div", "hp-sec", "찾은 소재"));
      var 목 = 판.결과 || [];
      if (!목.length) sh.appendChild(el("div", "hp-empty", "아직 찾은 소재가 없어요"));
      var ch = el("div", "hp-chips"); ch.style.flexWrap = "wrap"; ch.style.overflow = "visible";
      목.slice(0, 20).forEach(function (c) {
        var k = el("button", "hp-chip" + (st.결과 && st.결과.파일 === c.파일 ? " on" : ""), c.때 + " · " + c.이름 + " (" + c.몇 + ")"); k.type = "button";
        k.onclick = function () { st.결과 = { 파일: c.파일, 기다림: 1 }; 시트다시(); 보기("/api/소재결과?파일=" + c.파일, "소재 결과").then(function (j) { st.결과 = { 파일: c.파일, 줄: (j && j.줄) || [] }; 시트다시(); }, function (e) { st.결과 = null; 알림띠(e.message); 시트다시(); }); };
        ch.appendChild(k);
      });
      if (목.length) sh.appendChild(ch);
      if (st.결과 && st.결과.기다림) sh.appendChild(기다림줄("결과를 가져오는 중"));
      else if (st.결과) 결과줄(sh, st.결과.줄);
    });
    if (!st.판 || st.판 === null) 가져오기();
  }

  // 갈래 판(인물·감동·쇼핑·영드·게시물) = 열면 바로 PC 판을 가져와 「소재 찾기 → 편 목록 → 굽기」 · 몸 칸 = PC 쇼츠.js 그대로
  var 본부길 = { 인물: ["/api/인물판", "/api/인물굽기"], 감동: ["/api/감동판", "/api/감동굽기"], 쇼핑: ["/api/쇼핑판", "/api/쇼핑굽기"], 영드: ["/api/영드판", "/api/영드굽기"], 게시물: ["/api/게시물판", ""], 정치: ["/api/정치판", "/api/정치굽기"] };
  function 본부시트(키, 이름, g) {
    var st = S.본부[키] = S.본부[키] || { 판: null, 말: "", 개수: "", 갈래: "썰", 주제: "", 채널: "", 인물편: "", 이름: "", 영문: "", 나라: "", 작품: "", 코드: "" };
    function 가져오기() { st.판 = "기다림"; 시트다시(); 보기(본부길[키][0], 이름 + " 판 가져오기").then(function (j) { st.판 = j || {}; 시트다시(); }, function (e) { st.판 = null; st.못 = e.message; 시트다시(); }); }
    function 넣기(sh, p, 몸, 빔) {
      var r = 줄(단추("🔥 굽기 넣기", "sm go", function () { var b = this; 두번(b, function () { if (빔) 알림띠("⚠ 사진 권리·인물확인 칸이 비어 있어 판정 보류가 될 수 있어요"); 몸.마른 = false; 하기(본부길[키][1], 몸, "굽기 대기실에 넣기"); }); }),
        단추("🧪 마른 굽기", "sm", function () { var m2 = {}; for (var k in 몸) m2[k] = 몸[k]; m2.마른 = true; 하기(본부길[키][1], m2, "마른 굽기 넣기"); }));
      r.style.marginTop = "10px"; return r;
    }
    시트(이름, function (sh) {
      한번에칸(sh, { 인물: "인물이슈", 정치: "정치썰", 감동: "감동" }[키]);
      if (g && g.상태 !== "굽기") sh.appendChild(카드("🔧 굽는 길 짓는 중", "PC 한판에서 이 갈래를 아직 다듬고 있어요. 소재 찾기·편 만들기까지는 되고, 굽기는 걸림이 날 수 있어요.", "hot"));
      var 판 = st.판 && st.판 !== "기다림" ? st.판 : null;
      if (st.판 === "기다림") sh.appendChild(기다림줄("한판에서 가져오는 중"));
      else if (!판) { if (st.못) sh.appendChild(el("div", "hp-s", st.못)); sh.appendChild(단추("📥 다시 가져오기", "go", 가져오기)); return; }
      if (!판) return;
      if (키 === "인물") {
        sh.appendChild(el("div", "hp-lbl", "① 인물 후보 찾기 (네이버 뉴스 · 1~3분)"));
        sh.appendChild(줄(고름([["6", "6명"], ["10", "10명"]], st.개수 || "6", function (v) { st.개수 = v; }), 단추(판.도는중 ? "⏳ 도는 중…" : "🔎 인물 후보 찾기", "sm go", function () { 하기("/api/인물소재", { 개수: +(st.개수 || 6) }, "인물 후보 찾기"); })));
        sh.appendChild(el("div", "hp-lbl", "또는 이름을 직접")); sh.appendChild(줄(입력("인물 이름", st.이름, function (v) { st.이름 = v; }), 입력("영문 이름(없어도 됨)", st.영문, function (v) { st.영문 = v; })));
        sh.appendChild(단추("📥 이 이름으로 모으기", "sm", function () { if (!st.이름.trim()) return 알림띠("인물 이름을 적어 주세요"); 하기("/api/인물모으기", { 인물: st.이름.trim(), 영문: st.영문.trim() }, st.이름 + " 모으기"); }));
        sh.appendChild(el("div", "hp-sec", "후보 ")); sh.lastChild.appendChild(el("i", "", "사람 이름이 맞는지 눈으로 보고 고르세요"));
        if (!(판.후보 || []).length) sh.appendChild(el("div", "hp-empty", "후보가 없어요 — 위에서 찾기를 눌러 주세요"));
        (판.후보 || []).slice(0, 12).forEach(function (h) {
          var c = 카드(h.이름, "하루 " + (h.하루 || 0) + " · 7일 " + (h["7일"] || 0) + " · " + ((h.제목 || []).slice(0, 2).join(" / ")));
          var r = 단추("✅ 이 사람 모으기", "sm", function () { var b = this; 두번(b, function () { 하기("/api/인물모으기", { 인물: h.이름, 영문: "" }, h.이름 + " 모으기"); }); }); r.style.marginTop = "10px"; c.appendChild(r); sh.appendChild(c);
        });
      }
      if (키 === "감동") {
        var 나 = (판.나라 || []).map(function (n) { return [n.말, n.이름 + " (" + n.말 + ")"]; });
        if (나.length && !나.some(function (x) { return x[0] === st.말; })) st.말 = 나[0][0];
        sh.appendChild(el("div", "hp-lbl", "① 나라를 고르고 기사 찾아 소재 만들기 (1~3분)"));
        sh.appendChild(줄(고름(나, st.말, function (v) { st.말 = v; }), 고름([["1", "1편"], ["2", "2편"], ["3", "3편"]], st.개수 || "1", function (v) { st.개수 = v; })));
        sh.appendChild(단추(판.도는중 ? "⏳ 찾는 중…" : "🔎 기사 찾아 소재 만들기", "go", function () { 하기("/api/감동소재", { 말: st.말, 개수: +(st.개수 || 1) }, "감동 기사 찾기"); }));
      }
      if (키 === "쇼핑") {                          // 12/23 한판 「/api/쇼핑편」 {링크, 상품, 상품명, 상세} = 폰에서 새 편 시작 · 영상은 PC 가 뒤에서 받음(1~3분)
        st.링 = st.링 || ""; st.상품 = st.상품 || ""; st.상품명 = st.상품명 || ""; st.상세 = st.상세 || "";
        sh.appendChild(el("div", "hp-lbl", "① 새 쇼핑 편 만들기 — 상품 「영상」 링크 (틱톡·더우인·샤오훙수·유튜브 · 여섯 개까지 · 한 줄에 하나)"));
        var 링 = 입력("영상 링크 붙여넣기 (쿠팡·아마존 상품 주소는 영상이 아니라 안 돼요)", st.링, function (v) { st.링 = v; }, "area"); sh.appendChild(링);
        sh.appendChild(줄(단추("📋 붙여넣기(덧붙임)", "sm", function () { if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(function (x) { if (x) { st.링 = (st.링 ? st.링.trim() + String.fromCharCode(10) : "") + x.trim(); 링.value = st.링; } }, function () { 알림띠("칸을 길게 눌러 붙여 주세요"); }); else 알림띠("칸을 길게 눌러 붙여 주세요"); }), 단추("지우기", "sm", function () { st.링 = ""; 링.value = ""; })));
        sh.appendChild(el("div", "hp-lbl", "상품 이름 (꼭 · 흔히 부르는 이름 · 예: 채칼)")); sh.appendChild(입력("예: 채칼", st.상품, function (v) { st.상품 = v; }));
        sh.appendChild(el("div", "hp-lbl", "브랜드·모델 이름 (없어도 됨 · 유튜브 상품 태그 이름)")); sh.appendChild(입력("없으면 비워 두세요", st.상품명, function (v) { st.상품명 = v; }));
        sh.appendChild(el("div", "hp-lbl", "상세페이지 글 (없어도 됨 · 넣으면 값·구성 숫자를 대본에 씀)")); sh.appendChild(입력("상세페이지 글을 붙여넣기 — 안 넣으면 숫자 없는 대본", st.상세, function (v) { st.상세 = v; }, "area"));
        var 새 = 단추("🛒 새 쇼핑 편 만들기", "go", function () {
          var 줄들 = st.링.split(/\s+/).filter(function (x) { return /^https?:\/\//i.test(x); });
          if (!줄들.length) return 알림띠("상품 영상 링크를 먼저 넣어 주세요");
          if (줄들.length > 6) return 알림띠("링크는 여섯 개까지예요 (지금 " + 줄들.length + "개)");
          if (줄들.some(function (x) { return /coupang\.com|amazon\.|amzn\.to|smartstore\.naver|shopping\.naver/i.test(x); })) return 알림띠("쿠팡·아마존·네이버 상품 주소는 영상이 아니에요 — 영상 링크를 넣어 주세요");
          if (!st.상품.trim() && !st.상품명.trim()) return 알림띠("상품 이름을 적어 주세요 (예: 채칼)");
          하기("/api/쇼핑편", { 링크: 줄들.join(String.fromCharCode(10)), 상품: st.상품.trim(), 상품명: st.상품명.trim(), 상세: st.상세.trim() }, "새 쇼핑 편 만들기", function (답) {
            if (답 && 답.됨) { st.링 = ""; st.상품 = ""; st.상품명 = ""; st.상세 = ""; 알림띠("편을 만들었어요 — 영상 받는 중(1~3분) · 잠시 뒤 목록을 다시 가져오세요"); setTimeout(가져오기, 75000); }
          });
        });
        새.style.marginTop = "10px"; sh.appendChild(새);
        sh.appendChild(el("div", "hp-p", "지금 쇼핑 굽기는 한국어 · 유튜브 쇼핑 태그 채널용이에요(아마존용 영어·일본어 대본은 아직 없어요)."));
      }
      if (키 === "정치") {                          // 하기 /api/정치편 {주소, 제목, 시작, 끝, 기사, 시각, 채널} · 원본 = 공공·공식 채널 먼저
        ["주소", "제목", "시작", "끝", "기사", "시각"].forEach(function (k) { st[k] = st[k] || ""; });
        sh.appendChild(el("div", "hp-lbl", "① 새 정치 편 만들기 — 원본 영상 주소 하나 (KTV·국회방송·정당 공식 채널 먼저)"));
        var 정링 = 입력("원본 영상 주소", st.주소, function (v) { st.주소 = v; }); 정링.inputMode = "url"; sh.appendChild(정링);
        sh.appendChild(줄(단추("📋 붙여넣기", "sm", function () { if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(function (x) { if (x) { st.주소 = x.trim(); 정링.value = st.주소; } }, function () { 알림띠("칸을 길게 눌러 붙여 주세요"); }); else 알림띠("칸을 길게 눌러 붙여 주세요"); }), 단추("지우기", "sm", function () { st.주소 = ""; 정링.value = ""; })));
        sh.appendChild(el("div", "hp-lbl", "제목 (꼭 · 무슨 일인지 한 줄)")); sh.appendChild(입력("예: ○○ 장관 국회 답변", st.제목, function (v) { st.제목 = v; }));
        sh.appendChild(el("div", "hp-lbl", "쓸 구간 (긴 영상은 꼭 · 초 90 또는 분:초 1:30)")); sh.appendChild(줄(입력("시작 (예: 1:30)", st.시작, function (v) { st.시작 = v; }), 입력("끝 (예: 2:20)", st.끝, function (v) { st.끝 = v; })));
        sh.appendChild(el("div", "hp-lbl", "기사 주소 (없어도 됨 · 다섯 개까지 · 한 줄에 하나)")); sh.appendChild(입력("사실 확인에 쓸 기사 주소", st.기사, function (v) { st.기사 = v; }, "area"));
        sh.appendChild(el("div", "hp-lbl", "시각 (없어도 됨 · 비우면 어느 편도 들지 않아요)")); sh.appendChild(입력("비워 두면 중립", st.시각, function (v) { st.시각 = v; }));
        sh.appendChild(el("div", "hp-lbl", "채널 (없어도 됨)")); sh.appendChild(입력("없으면 비워 두세요", st.채널, function (v) { st.채널 = v; }));
        var 정새 = 단추("🏛 새 정치 편 만들기", "go", function () {
          var 주 = st.주소.trim().split(/\s+/)[0] || "";
          if (!/^https?:\/\//i.test(주)) return 알림띠("원본 영상 주소를 먼저 넣어 주세요");
          if (!st.제목.trim()) return 알림띠("제목을 한 줄 적어 주세요");
          var 기 = st.기사.split(/\s+/).filter(function (x) { return /^https?:\/\//i.test(x); });
          if (기.length > 5) return 알림띠("기사 주소는 다섯 개까지예요");
          하기("/api/정치편", { 주소: 주, 제목: st.제목.trim(), 시작: st.시작.trim(), 끝: st.끝.trim(), 기사: 기.join(String.fromCharCode(10)), 시각: st.시각.trim(), 채널: st.채널.trim() }, "새 정치 편 만들기", function (답) {
            if (답 && 답.됨) { ["주소", "제목", "시작", "끝", "기사", "시각"].forEach(function (k) { st[k] = ""; }); setTimeout(가져오기, 30000); }
          });
        });
        정새.style.marginTop = "10px"; sh.appendChild(정새);
        sh.appendChild(el("div", "hp-p", "편 줄에 ⛔ 걸림이 뜨거나 판정이 「보류」 면 올리지 마세요(비방 낱말 · 발언과 다름 · 저작권 초)."));
      }
      if (키 === "영드") {
        var 영 = (판.나라 || []).map(function (n) { return [n.이름, n.이름 + " (" + n.말 + ")"]; });
        if (영.length && !영.some(function (x) { return x[0] === st.나라; })) st.나라 = 영[0][0];
        sh.appendChild(el("div", "hp-lbl", "① 편 폴더 만들기 (원본.mp4 는 PC 에서 그 폴더에 넣어야 해요)"));
        sh.appendChild(고름(영, st.나라, function (v) { st.나라 = v; })); sh.appendChild(입력("작품 이름 (예: 옛 영화 제목)", st.작품, function (v) { st.작품 = v; }));
        sh.appendChild(단추("📁 편 폴더 만들기", "", function () { if (!st.작품.trim()) return 알림띠("작품 이름을 적어 주세요"); 하기("/api/영드편", { 나라: st.나라, 작품: st.작품.trim() }, "영드짜 편 폴더"); }));
      }
      if (키 === "게시물") {
        sh.appendChild(el("div", "hp-lbl", "① 새 게시물 짓기 (그림 4~10장 · 1~3분)"));
        sh.appendChild(나눔([["썰", "썰"], ["밸런스", "밸런스"], ["카드", "카드뉴스"], ["인물", "인물"]], st.갈래, function (v) { st.갈래 = v; 시트다시(); }));
        sh.appendChild(나눔([["ko", "한국어"], ["ja", "일본어"]], st.말 === "ja" ? "ja" : "ko", function (v) { st.말 = v; 시트다시(); }));
        sh.appendChild(입력("채널 이름 (마지막 장 카드)", st.채널, function (v) { st.채널 = v; }));
        if (st.갈래 === "인물") { var 인 = (판.인물편 || []).map(function (n) { return [n, n]; }); if (인.length && !인.some(function (x) { return x[0] === st.인물편; })) st.인물편 = 인[0][0]; sh.appendChild(인.length ? 고름(인, st.인물편, function (v) { st.인물편 = v; }) : el("div", "hp-s", "인물 이슈 편이 없어요 — 인물 이슈에서 먼저 모아 주세요")); }
        else sh.appendChild(입력(st.갈래 === "밸런스" ? "주제 한 줄 (A vs B · 예: 평생 라면만 vs 평생 치킨만)" : "주제 한 줄 (예: 명절 시어머니와 며느리)", st.주제, function (v) { st.주제 = v; }));
        if (st.갈래 === "밸런스") { sh.appendChild(el("div", "hp-lbl", "장 수 (A vs B 고르기 · 3~5장)")); sh.appendChild(나눔([["3", "3장"], ["4", "4장"], ["5", "5장"]], st.장 || "4", function (v) { st.장 = v; 시트다시(); })); }
        sh.appendChild(단추(판.도는중 ? "⏳ 짓는 중…" : "✍ 짓기", "go", function () { if (!(st.채널 || "").trim()) return 알림띠("채널 이름을 적어 주세요 (마지막 장 카드에 들어가요)"); if (st.갈래 !== "인물" && !st.주제.trim()) return 알림띠("주제를 한 줄 적어 주세요"); var 몸 = { 갈래: st.갈래, 말: st.말 === "ja" ? "ja" : "ko", 채널: st.채널.trim(), 주제: st.주제.trim(), 인물편: st.갈래 === "인물" ? st.인물편 : "" }; if (st.갈래 === "밸런스") 몸.장 = +(st.장 || 4); 하기("/api/게시물짓기", 몸, "게시물 짓기"); }));
      }
      sh.appendChild(el("div", "hp-sec", 키 === "게시물" ? "지은 게시물" : "편 → 굽기"));
      var 편 = 판.편 || [];
      if (!편.length) sh.appendChild(el("div", "hp-empty", "아직 편이 없어요"));
      편.slice(0, 25).forEach(function (p) {
        var 대 = p.대기실 && p.대기실.id ? " · 🧾 " + (p.대기실.상태 || "대기") + (p.대기실.마른 ? "(마른)" : "") : "", c;
        if (키 === "인물") { var 빔 = (p.권리빔 || 0) + (p.확인전 || 0); c = 카드(p.인물 || p.폴더, (p.때 || "") + " · 기사 " + (p.기사 || 0) + " · 사진 " + (p.사진 || 0) + (빔 ? " · ⚠ 권리 빈 칸 " + (p.권리빔 || 0) + " · 인물확인 전 " + (p.확인전 || 0) : " · 권리·인물확인 ✓") + (p.완성 ? " · 완성 ✓" : "") + 대); c.appendChild(넣기(sh, p, { 폴더: p.폴더 }, 빔)); }
        else if (키 === "감동") { c = 카드((p.나라 || "") + " · " + (p.제목 || p.폴더), (p.때 || "") + " · " + (p.매체 || "") + " · 사진 " + (p.사진 || 0) + (p.대본 ? " · 대본 ✓" : "") + (p.완성 ? " · 완성 ✓" : "") + (p.판정 ? " · 판정 " + p.판정 : "") + 대); c.appendChild(넣기(sh, p, { 폴더: p.폴더 })); }
        else if (키 === "쇼핑") {
          var 고 = { v: "" }; c = 카드((p.상품 || p.폴더) + (p.상품명 ? " · " + p.상품명 : ""), (p.때 || "") + " · 재료 " + (p.재료 || 0) + (p.받기 && p.받기.상태 ? " · 영상 " + p.받기.상태 + (p.받기.모두 ? " " + (p.받기.받음 || 0) + "/" + p.받기.모두 : "") : "") + (p.수창 ? "" : " · ⚠ 수창 false") + (p.대본수 ? " · 대본 " + p.대본수 + "개" : "") + (p.완성 ? " · 완성 ✓" : "") + 대);
          if (p.대본수) { var 옵 = [["", "추천 대본"]]; for (var i = 1; i <= p.대본수; i++) 옵.push([String(i), i + "번 대본"]); c.appendChild(고름(옵, "", function (v) { 고.v = v; })); }
          ((p.받기 && p.받기.못받음) || []).slice(0, 6).forEach(function (f) { c.appendChild(el("div", "hp-s", "⚠ 못 받음: " + String(f.주소 || "").slice(0, 60) + (f.까닭 ? " — " + f.까닭 : ""))); });
          if (p.받기 && p.받기.상태 && p.받기.상태 !== "끝") c.appendChild(el("div", "hp-s", p.받기.상태 === "받는 중" ? "⏳ 영상을 받는 중이에요 — 다 받으면 굽기 단추가 나와요(목록 다시 가져오기)" : "⛔ 영상을 못 받아서 굽기를 넣을 수 없어요 — 다른 링크로 새 편을 만들어 주세요"));
          else { var 몸 = { 폴더: p.폴더, 대본: null }; var rr = 넣기(sh, p, 몸); rr.addEventListener("click", function () { 몸.대본 = 고.v ? +고.v : null; }, true); c.appendChild(rr); }
        }
        else if (키 === "영드") {
          c = 카드((p.나라 || "") + " · " + (p.작품 || p.폴더) + (p.연도 ? " (" + p.연도 + ")" : ""), (p.때 || "") + (p.원본 ? " · 원본 ✓" : " · ⚠ 원본.mp4 없음") + (p.장면 ? " · 장면 ✓" : "") + (p.편집안 ? " · 짜기 ✓" : "") + (p.길이 ? " · " + p.길이 + "초 " + (p.통과 ? "✅" : "⛔ " + (p.걸림 || []).join(" / ")) : "") + 대);
          if (p.원본) c.appendChild(넣기(sh, p, { 폴더: p.폴더 })); else c.appendChild(el("div", "hp-s", "PC 에서 이 편 폴더에 원본.mp4 를 넣으면 굽기 단추가 나와요."));
        }
        else if (키 === "정치") {
          c = 카드(p.제목 || p.폴더, (p.원본채널 || "") + (p.원본종류 ? " · 원본 " + p.원본종류 : "") + (p.구간 ? " · " + (typeof p.구간 === "string" ? p.구간 : JSON.stringify(p.구간)) : "") + (p.완성 ? " · 완성 ✓" : "") + (p.판정 ? " · 판정 " + p.판정 : "") + 대);
          if (p.판정 && /보류/.test(p.판정)) { var 보 = el("div", "hp-s", "⛔ 판정 보류 — 올리지 마세요"); 보.style.cssText = "color:#ff8a80;font-weight:700"; c.appendChild(보); }
          (p.걸림 || []).slice(0, 8).forEach(function (g2) { var 걸 = el("div", "hp-s", (/^⛔|^⚠/.test(g2) ? "" : "⛔ ") + g2); 걸.style.color = "#ff8a80"; c.appendChild(걸); });
          c.appendChild(넣기(sh, p, { 폴더: p.폴더 }));
        }
        else {
          c = 카드((p.갈래 || "") + " · " + (p.제목 || p.폴더), (p.채널 || "") + " · " + (p.말 || "") + " · " + (p.장 || 0) + "장");
          var 코 = 입력("채널 코드 (예: whyko)", st.코드 || (localStorage.getItem("hw_hp_gcode") || "") || "", function (v) { st.코드 = v; });
          var bb = 단추("📱 폰 카드로 보내기", "sm", function () { var k = (st.코드 || (localStorage.getItem("hw_hp_gcode") || "") || "").trim(); if (!k) return 알림띠("채널 코드를 적어 주세요"); try { localStorage.setItem("hw_hp_gcode", k); } catch (e) {} 하기("/api/게시물폰", { 폴더: p.폴더, 코드: k }, "게시물 폰 카드로"); });
          var r3 = 줄(코, bb); r3.style.marginTop = "10px"; bb.style.flex = "none"; c.appendChild(r3);
        }
        sh.appendChild(c);
      });
      sh.appendChild(단추("↻ 목록 다시 가져오기", "", 가져오기));
    });
    if (!st.판) 가져오기();
  }

  // ══ ② 소재 ══  (12/22 밤 한판 방 「폰 스캐너를 완벽하게」 = 나라 거름 · 차례 고르기 · 만든 것 흐리게/숨기기 · 50줄씩 · 뜻 늘 보임)
  function 숫자(v) { if (typeof v === "number") return v; var x = String(v == null ? "" : v).replace(/,/g, "").trim(), m = parseFloat(x); if (isNaN(m)) return 0; if (/억/.test(x)) m *= 1e8; else if (/만/.test(x)) m *= 1e4; else if (/천/.test(x)) m *= 1e3; else if (/[kK]$/.test(x)) m *= 1e3; else if (/[mM]$/.test(x)) m *= 1e6; return m; }
  var 말이름 = { ko: "한국어", en: "영어", ja: "일본어", hi: "힌디어", pt: "포르투갈어", es: "스페인어", de: "독일어", fr: "프랑스어", id: "인니어", vi: "베트남어", th: "태국어", tr: "튀르키예어", ru: "러시아어", ar: "아랍어", zh: "중국어", bn: "벵골어", it: "이탈리아어" };
  function 전에(시) { 시 = 숫자(시); if (!시) return ""; return 시 < 24 ? Math.round(시) + "시간 전" : Math.round(시 / 24) + "일 전"; }
  function 소재탭(b) {
    var s = S.소, 스 = S.스캔;
    if (!s.차례) s.차례 = "배수"; if (s.나라 == null) s.나라 = "";
    b.appendChild(el("div", "hp-h", "소재 찾기")); b.appendChild(el("div", "hp-p", "지금 터지는 영상이에요. 카드를 누르면 바로 만들 수 있어요." + (스 && 스.때 ? " (스캐너 " + String(스.때).slice(5, 16) + ")" : "")));
    b.appendChild(나눔([["쇼츠", "📱 숏츠 스캐너"], ["롱폼", "🎬 롱폼 스캐너"]], s.꼴, function (v) { s.꼴 = v; s.갈래 = ""; s.나라 = ""; s.몇 = 50; S.스크롤["소재"] = 0; 새로(true); }));
    if (!스) { b.appendChild(el("div", "hp-empty", "스캐너 자료를 불러오는 중이에요 — 잠시 뒤 ↻")); return; }
    var 묶 = 스[s.꼴] || {}, 이름표 = {}; (스.본부갈래 || []).forEach(function (g) { 이름표[g.키] = g; });
    var 키들 = Object.keys(묶).filter(function (k) { return (묶[k] || []).length; });
    if (s.꼴 === "쇼츠") 키들.sort(function (a, c) { var o = (스.본부갈래 || []).map(function (g) { return g.키; }); return (o.indexOf(a) + 99) % 99 - (o.indexOf(c) + 99) % 99; });
    if (!s.갈래 || 키들.indexOf(s.갈래) < 0) s.갈래 = 키들[0] || "";
    if (!(s.몇 >= 50)) s.몇 = 50;
    var ch = el("div", "hp-chips");
    키들.forEach(function (k) { var c = el("button", "hp-chip" + (k === s.갈래 ? " on" : ""), (이름표[k] ? 이름표[k].이름 : k) + " " + 묶[k].length); c.type = "button"; c.onclick = function () { s.갈래 = k; s.나라 = ""; s.몇 = 50; S.스크롤["소재"] = 0; 새로(true); }; ch.appendChild(c); });
    b.appendChild(ch);
    if (이름표[s.갈래] && s.꼴 === "쇼츠") b.appendChild(el("div", "hp-p", 이름표[s.갈래].설명));
    var 모두 = 묶[s.갈래] || [];
    function 곳(x) { return x.나라 || (x.말 ? (말이름[x.말] || x.말) : "") || "그 밖"; }
    // ① 나라(말) 거름 칩 — 많은 순
    var 셈 = {}; 모두.forEach(function (x) { var k = 곳(x); 셈[k] = (셈[k] || 0) + 1; });
    var 나라들 = Object.keys(셈).sort(function (a, c) { return 셈[c] - 셈[a]; });
    if (s.나라 && !셈[s.나라]) s.나라 = "";
    if (나라들.length > 1) {
      var nc = el("div", "hp-chips");
      [""].concat(나라들).forEach(function (k) { var c = el("button", "hp-chip" + (k === s.나라 ? " on" : ""), k ? k + " " + 셈[k] : "🌐 전체 " + 모두.length); c.type = "button"; c.onclick = function () { s.나라 = k; s.몇 = 50; S.스크롤["소재"] = 0; 새로(true); }; nc.appendChild(c); });
      b.appendChild(nc);
    }
    // ② 차례 고르기 ③ 만든 것 숨기기
    b.appendChild(나눔([["배수", "🔥 급등 배수"], ["조회", "👁 조회"], ["최신", "🕐 최신"]], s.차례, function (v) { s.차례 = v; s.몇 = 50; S.스크롤["소재"] = 0; 새로(true); }));
    var 만든수 = 모두.filter(function (x) { return x.만듦; }).length;
    if (만든수) { var 숨 = 단추(s.숨김 ? "👁 만든 것도 보기 (" + 만든수 + "개 숨김)" : "🙈 이미 만든 것 숨기기 (" + 만든수 + "개)", "sm", function () { s.숨김 = !s.숨김; 새로(true); }); 숨.style.margin = "8px 0"; b.appendChild(숨); }
    var 목 = 모두.filter(function (x) { return (!s.나라 || 곳(x) === s.나라) && !(s.숨김 && x.만듦); });
    function 때값(x) { if (x.시간 !== undefined && x.시간 !== "") return 숫자(x.시간) || 1e9; if (x.올린때) { var d = Date.parse(x.올린때); return isNaN(d) ? 1e9 : (Date.now() - d) / 3600000; } return 1e9; }
    목 = 목.slice().sort(function (x, y) { return s.차례 === "조회" ? 숫자(y.조회) - 숫자(x.조회) : s.차례 === "최신" ? 때값(x) - 때값(y) : 숫자(y.배수) - 숫자(x.배수); });
    b.appendChild(el("div", "hp-p", 목.length + "개" + (s.나라 ? " · " + s.나라 : "") + " · " + ({ 배수: "급등 배수 큰 순", 조회: "조회 많은 순", 최신: "새로 올린 순" })[s.차례]));
    if (!목.length) b.appendChild(el("div", "hp-empty", "이 조건에는 없어요"));
    목.slice(0, s.몇).forEach(function (x, i) {
      var t = el("button", "hp-th"); t.type = "button"; if (x.만듦) t.style.opacity = ".45";
      var im = el("div", "im"); im.style.backgroundImage = "url(https://i.ytimg.com/vi/" + x.id + "/mqdefault.jpg)";
      var bd = el("div", "bd"), 배 = 숫자(x.배수), 길 = 숫자(x.길이초), 초 = 숫자(x.초); bd.appendChild(el("span", "hp-tag g", (i + 1) + "위"));
      if (배) bd.appendChild(el("span", "hp-tag" + (배 >= 100 ? " r" : ""), (배 >= 100 ? "🔥 급등 " : "") + 수(Math.round(배)) + "배"));
      if (길) bd.appendChild(el("span", "hp-tag", Math.round(길 / 60) + "분")); else if (초) bd.appendChild(el("span", "hp-tag", Math.round(초) + "초"));
      if (x.만듦) bd.appendChild(el("span", "hp-tag", "✅ 만듦"));
      im.appendChild(bd); t.appendChild(im);
      var tx = el("div", "tx"), 원 = x.원제 || (x.뜻 ? x.제목 : ""), 뜻 = x.뜻 || (x.원제 ? x.제목 : "");
      tx.appendChild(el("div", "hp-t", (x.뜻 || x.원제) ? (원 || x.제목 || "") : (x.제목 || "")));                 // 제목(원문)
      if (뜻 && 뜻 !== 원) { var 뜻줄 = el("div", "hp-s", "뜻 · " + 뜻); 뜻줄.style.cssText = "color:#F2BE48;font-weight:600;white-space:normal;overflow:visible;display:block;margin-top:3px"; tx.appendChild(뜻줄); }   // ⑤ 뜻은 늘 보이게
      var 언 = x.시간 !== undefined && x.시간 !== "" ? 전에(x.시간) : (x.올린때 || "");
      tx.appendChild(el("div", "hp-s", "조회 " + 수(숫자(x.조회)) + " · " + 곳(x) + (x.결 ? " · " + x.결 : "") + (언 ? " · " + 언 : "")));
      t.appendChild(tx); t.onclick = function () { 소재시트(x, s.꼴); }; b.appendChild(t);
    });
    if (목.length > s.몇) b.appendChild(단추("더 보기 (" + (목.length - s.몇) + "개 남음)", "", function () { s.몇 += 50; 새로(true); }));
    if (s.꼴 === "롱폼" && s.갈래) { var 돌 = 단추("🔄 「" + s.갈래 + "」 스캐너 다시 돌리기", "", function () { 두번(this, function () { 하기("/api/롱폼스캐너돌리기", { 갈래: s.갈래, 화면만: false }, "스캐너 다시 돌리기"); }); }); 돌.style.marginTop = "10px"; b.appendChild(돌); }
  }
  function 소재시트(x, 꼴) {
    var 주소 = "https://www.youtube.com/" + (꼴 === "쇼츠" ? "shorts/" : "watch?v=") + x.id;
    시트("", function (sh) {
      var im = el("div"); im.style.cssText = "aspect-ratio:16/9;border-radius:14px;margin:0 0 10px;background:#000 center/cover url(https://i.ytimg.com/vi/" + x.id + "/mqdefault.jpg)"; sh.appendChild(im);
      sh.appendChild(el("div", "hp-t", x.뜻 || x.제목 || "")); if (x.뜻 && x.제목) sh.appendChild(el("div", "hp-s", x.제목)); else if (x.원제) sh.appendChild(el("div", "hp-s", x.원제));
      if (x.만듦) sh.appendChild(el("div", "hp-s", "✅ 이미 만든 원본이에요 — 다시 만들면 겹칠 수 있어요"));
      sh.appendChild(el("div", "hp-s", "조회 " + 수(x.조회) + (x.배수 ? " · 구독 대비 " + Math.round(x.배수) + "배" : "") + (x.채널 ? " · " + x.채널 : "")));
      var sp = el("div"); sp.style.height = "12px"; sh.appendChild(sp);
      function 가(c, a, 이름) { return function () { 명령(c, a, 이름); 닫기(); S.탭 = "굽는 중"; 새로(true); }; }
      if (꼴 === "쇼츠") sh.appendChild(단추("🌏 이걸로 해외 쇼츠 만들기", "go", 가("해짜", { 링크: 주소 }, "해외 쇼츠 만들기")));
      else sh.appendChild(단추("🎬 이걸로 롱폼 만들기", "go", 가("롱폼", { 링크: 주소, 요청: "", 길이분: 10, 모양: "롱폼" }, "롱폼 시작")));
      sh.appendChild(줄(
        단추("⚡ 바로굽기로", "sm", function () { S.만.링 = 주소; S.만.꼴 = "바로"; S.만.후보 = null; 닫기(); S.탭 = "만들기"; S.스크롤["만들기"] = 0; 새로(true); }),
        단추("📅 예약에", "sm", function () { 명령("예약넣기", { 링크: 주소, 모양: 꼴 === "쇼츠" ? "쇼츠" : "롱폼" }, "예약 넣기"); 닫기(); })));
      var a = el("a", "hp-b", "▶ 원본 영상 보기"); a.href = 주소; a.target = "_blank"; a.rel = "noopener"; a.style.textDecoration = "none"; a.style.marginBottom = "8px"; sh.appendChild(a);
    });
  }

  // ══ ③ 굽는 중 ══
  function 굽는탭(b) {
    var 상 = S.상태 || {}, 줄들 = (상.대기실 || []).filter(function (x) { return x && x.id; });
    var 도는 = 줄들.filter(function (x) { return /굽는중|도는중/.test(x.상태 || ""); })[0];
    b.appendChild(el("div", "hp-h", "굽는 중"));
    if (도는) {
      var c = 카드(도는.편, 도는.메모 || "", "run"); c.insertBefore(el("div", "hp-lbl", "🔥 지금 굽는 편"), c.firstChild);
      c.appendChild(el("div", "hp-s", (도는.경과초 ? "지난 시간 " + Math.round(도는.경과초 / 60) + "분 · " : "") + (도는.예상분 ? "예상 " + 도는.예상분 + "분" : "")));
      c.appendChild(줄(단추("⏸ 멈춤", "sm red", function () { 두번(this, function () { 명령("대기실", { id: 도는.id, 동작: "멈춤" }, "굽기 멈춤"); }); })));
      b.appendChild(c);
    } else b.appendChild(카드("지금 굽는 편이 없어요", 상.도는편 ? "만드는 중: " + (상.도는편.이름 || 상.도는편.id || "") : "「만들기」 나 「소재」 에서 시작해 보세요"));
    var 모든작업 = (상.편들 || []).filter(function (p) { return !p.다됨; });
    var 묵음 = function (p) {                        // 「12-15 00:50」 꼴 · 사흘 넘게 그대로면 오래 멈춘 편
      var m = String(p.때 || "").match(/(\d\d)-(\d\d) (\d\d):(\d\d)$/); if (!m) return false;
      var 지 = new Date(), t = new Date(지.getFullYear(), +m[1] - 1, +m[2], +m[3], +m[4]); if (t > 지) t.setFullYear(지.getFullYear() - 1);
      return 지 - t > 3 * 86400000;
    };
    var 작업 = 모든작업.filter(function (p) { return !묵음(p); }).slice(0, 8), 옛작업 = 모든작업.filter(묵음);
    if (작업.length) { b.appendChild(el("div", "hp-sec", "만드는 중인 편")); 작업.forEach(function (p) { b.appendChild(편카드(p)); }); }
    if (옛작업.length) {
      b.appendChild(el("div", "hp-sec", "오래 멈춘 편 ")); b.lastChild.appendChild(el("i", "", 옛작업.length + "개 · 사흘 넘게 그대로"));
      if (S.옛편보기) 옛작업.slice(0, 20).forEach(function (p) { b.appendChild(편카드(p)); });
      b.appendChild(단추(S.옛편보기 ? "접기" : "오래 멈춘 편 " + 옛작업.length + "개 보기", "sm", function () { S.옛편보기 = !S.옛편보기; 새로(true); }));
    }
    // 12/26 한판 방 = 멈춤·실패·손기다림 줄은 대기 줄에 섞지 않고 「멈춘 일감」 으로 따로(단추 = 다시 넣기 · 치우기(동작 빼기 = 한판이 줄에서 치우고 지난 일감 기록으로 옮김))
    var 멈춘줄 = 줄들.filter(function (x) { return x !== 도는 && /멈춤|실패|손기다림/.test(x.상태 || ""); });
    var 대기 = 줄들.filter(function (x) { return x !== 도는 && 멈춘줄.indexOf(x) < 0; });
    if (멈춘줄.length) {
      b.appendChild(el("div", "hp-sec", "멈춘 일감 ")); b.lastChild.appendChild(el("i", "", 멈춘줄.length + "개 · 굽지 않고 서 있어요 · 다시 넣거나 치워요"));
      멈춘줄.forEach(function (x) {
        var c = 카드(x.편, (x.상태 || "") + (x.방 ? " · " + x.방 : "") + (x.메모 ? " · " + String(x.메모).slice(0, 60) : ""));
        c.appendChild(줄(단추("🔁 다시 넣기", "sm go", function () { 명령("대기실", { id: x.id, 동작: "다시" }, "다시 넣기"); }),
          단추("🗑 치우기", "sm", function () { 두번(this, function () { 명령("대기실", { id: x.id, 동작: "빼기" }, "멈춘 일감 치우기"); }); })));
        c.lastChild.style.marginTop = "10px"; b.appendChild(c);
      });
    }
    b.appendChild(el("div", "hp-sec", "굽기 대기 줄 ")); b.lastChild.appendChild(el("i", "", 대기.length + "개 · 위에서부터 차례로"));
    if (!대기.length) b.appendChild(el("div", "hp-empty", "기다리는 편이 없어요"));
    대기.forEach(function (x, i) {
      var c = 카드((i + 1) + ". " + x.편, (x.상태 || "") + (x.방 ? " · " + x.방 : "") + (x.예상분 ? " · 예상 " + x.예상분 + "분" : ""));
      c.appendChild(줄(단추("▲", "sm", function () { 명령("대기실", { id: x.id, 동작: "위" }, "차례 위로"); }), 단추("▼", "sm", function () { 명령("대기실", { id: x.id, 동작: "아래" }, "차례 아래로"); }),
        단추("⋯", "sm", function () {
          // 12/26 한판 방 = 상태에 맞는 단추만(굽기 대기실 상태 칸 = 대기·굽는중·멈춤·실패·끝·취소) · 멈춤 = 굽는 중인 줄에만 · 다시 = 멈춘·실패 줄에만 · 상태를 모르면 예전처럼 둘 다
          var 상태 = String(x.상태 || ""), 굽는 = /굽는중|도는중/.test(상태), 멈춘 = /멈춤|실패|손기다림/.test(상태), 모름 = !상태;   // 손기다림 = 엔진이 사장님 손을 기다리며 멈춘 것(한판 방 12/26 · 다시 넣기 됨)
          var 목 = [["⏫ 맨 앞으로", "맨앞"]];
          if (멈춘 || 모름) 목.push(["🔁 다시 넣기", "다시"]);
          if (굽는 || 모름) 목.push(["⏸ 멈춤", "멈춤"]);
          목.push(["🗑 줄에서 빼기", "빼기", 1]);
          동작시트(x.편, 목, function (동) { 명령("대기실", { id: x.id, 동작: 동 }, "대기실 " + 동); });
        })));
      c.lastChild.style.marginTop = "10px"; b.appendChild(c);
    });
    var 예 = 상.예약 || [];
    b.appendChild(el("div", "hp-sec", "예약 ")); b.lastChild.appendChild(el("i", "", 예.length + "개 · 줄이 비면 차례로 시작"));
    if (!예.length) b.appendChild(el("div", "hp-empty", "예약이 없어요 — 「만들기」 에서 「예약에 넣기」"));
    예.forEach(function (x) {
      // 12/26 한판 방 = 예약 줄에 요청·넣은 때·걸림 까닭(글)이 옴 → 있으면 보여 줌(없으면 예전처럼)
      var 제 = x.제목 || x.요청 || x.링크 || x.id, 요 = String(x.요청 || "").trim(), 까 = String(x.글 || "").trim(), 때 = String(x.때 || "");
      var 걸린 = /걸림|실패/.test(String(x.상태 || ""));
      var c = 카드(제, (x.모양 || "") + (x.상태 ? " · " + x.상태 : "") + (때 ? " · 넣은 때 " + (/^\d{4}-/.test(때) ? 때.slice(5) : 때) : ""));
      if (요 && 요 !== 제) c.appendChild(el("div", "hp-s", "요청 · " + (요.length > 120 ? 요.slice(0, 120) + "…" : 요)));
      if (까) { var 까줄 = el("div", "hp-s", (걸린 ? "⛔ 걸림 까닭 · " : "진행 · ") + (까.length > 200 ? 까.slice(0, 200) + "…" : 까)); if (걸린) 까줄.style.cssText = "color:#ff8a80;font-weight:700"; c.appendChild(까줄); }
      c.appendChild(줄(단추("▲", "sm", function () { 명령("예약동작", { id: x.id, 동작: "위" }, "예약 위로"); }), 단추("▼", "sm", function () { 명령("예약동작", { id: x.id, 동작: "아래" }, "예약 아래로"); }),
        단추("⋯", "sm", function () { 동작시트(x.제목 || x.요청 || x.링크 || "예약", [["⏫ 맨 앞으로", "맨앞"], ["🔁 다시", "다시"], ["🗑 예약 빼기", "빼기", 1]], function (동) { 명령("예약동작", { id: x.id, 동작: 동 }, "예약 " + 동); }); })));
      c.lastChild.style.marginTop = "10px"; b.appendChild(c);
    });
  }
  function 동작시트(제목, 목록, 함) {
    시트(제목, function (sh) { 목록.forEach(function (o) { sh.appendChild(단추(o[0], o[2] ? "red" : "", function () { var b = this; if (o[2]) 두번(b, function () { 함(o[1]); 닫기(); }); else { 함(o[1]); 닫기(); } })); sh.lastChild.style.marginBottom = "8px"; }); });
  }
  function 두번(b, 함) { if (b._한번) { 함(); return; } b._한번 = 1; var 옛 = b.textContent; b.textContent = "한 번 더 누르면 실행"; setTimeout(function () { b._한번 = 0; b.textContent = 옛; }, 3500); }

  // ══ ④ 다 된 것 (편 목록 · 편 화면) ══
  function 편이름(p) { return String(p.이름 || p.id || "").replace(/_/g, " "); }
  function 편카드(p) {
    var c = el("button", "hp-card" + (p.기다림 ? " hot" : "")); c.type = "button"; c.style.cssText = "display:block;width:100%;text-align:left;color:inherit;font:inherit;cursor:pointer";
    if (p.기다림) c.appendChild(el("div", "hp-lbl", "✋ 사장님 차례 — " + (typeof p.기다림 === "string" ? p.기다림 : (p.기다림.종류 || "확인 기다림"))));
    c.appendChild(el("div", "hp-t", 편이름(p))); c.appendChild(el("div", "hp-s", (p.모양 || "") + " · " + String(p.때 || "").slice(5) + (p.다됨 ? " · ✅ 완성" : " · 만드는 중")));
    c.onclick = function () { 편시트(p); }; return c;
  }
  function 다된탭(b) {
    var 편 = (S.상태 && S.상태.편들) || [];
    b.appendChild(el("div", "hp-h", "다 된 것")); b.appendChild(el("div", "hp-p", "편을 누르면 진행 단계·제목 고르기·카드 짓기·다시 하기가 나와요."));
    var 기 = 편.filter(function (p) { return p.기다림; });
    if (기.length) { b.appendChild(el("div", "hp-sec", "✋ 사장님이 골라 주셔야 하는 편")); 기.forEach(function (p) { b.appendChild(편카드(p)); }); }
    var 끝 = 편.filter(function (p) { return p.다됨 && !p.기다림; }), 중 = 편.filter(function (p) { return !p.다됨 && !p.기다림; });
    b.appendChild(el("div", "hp-sec", "완성된 편 ")); b.lastChild.appendChild(el("i", "", 끝.length + "편"));
    if (!끝.length) b.appendChild(el("div", "hp-empty", "아직 없어요"));
    끝.forEach(function (p) { b.appendChild(편카드(p)); });
    if (중.length) { b.appendChild(el("div", "hp-sec", "만드는 중")); 중.forEach(function (p) { b.appendChild(편카드(p)); }); }
  }
  var 단계들 = ["분석", "대본", "목소리", "장면", "굽기", "완성"];
  function 편시트(p) {
    var st = S.편상세[p.id] = S.편상세[p.id] || { d: null, 도구: "", 제목: "", 장: "", 카: { 코드: "whyko", 꼴: "까", 제목: "", 이름: "" }, 말: "", 다시: "대본" };
    function 가져오기() {
      var 옛 = 편기억(p.id); st.못 = "";
      if (옛) { st.d = 옛; st.새로중 = true; } else st.d = "기다림";
      시트다시();
      보기("/api/편?id=" + p.id, "편 자세히 가져오기", !!옛).then(function (j) { st.d = j || {}; st.새로중 = false; 편기억(p.id, st.d); if (!치는중()) 시트다시(); },
        function (e) { st.새로중 = false; if (!옛) st.d = null; st.못 = e.message; if (!치는중()) 시트다시(); });
    }
    시트(편이름(p), function (sh) {
      sh.appendChild(el("div", "hp-s", (p.모양 || "") + " · " + (p.때 || "") + (p.다됨 ? " · ✅ 완성" : "")));
      var d = st.d && st.d !== "기다림" ? st.d : null;
      if (d && st.새로중) sh.appendChild(기다림줄("지난번 내용이에요 · 새 내용 받는 중", true));
      if (d && !st.새로중 && st.못) sh.appendChild(el("div", "hp-s", "⚠ 새 내용을 못 받았어요(지난번 내용) — " + st.못));
      if (st.d === "기다림") sh.appendChild(기다림줄("한판에서 가져오는 중"));
      else if (!d) { if (st.못) sh.appendChild(el("div", "hp-s", st.못)); var g = 단추("📥 진행 단계·기다리는 것 가져오기", "go", 가져오기); g.style.margin = "12px 0"; sh.appendChild(g); }
      else {
        var sp = el("div", "hp-step");
        단계들.forEach(function (n) { var x = (d.단계 || {})[n] || {}, s = x.상태 || x || ""; sp.appendChild(el("div", s === "끝" ? "d" : /도는/.test(s) ? "r" : /걸림|실패|멈춤/.test(s) ? "x" : "", n)); });
        sh.appendChild(sp);
        단계들.forEach(function (n) { var x = (d.단계 || {})[n] || {}; if (x.글 && x.상태 !== "줄섬") sh.appendChild(el("div", "hp-s", n + " — " + (x.글.length > 80 ? x.글.slice(0, 80) + "…" : x.글))); });
        var w = d.기다림;
        if (w && w.종류 === "제목고르기") {
          sh.appendChild(el("div", "hp-sec", "✋ 제목을 골라 주세요"));
          (w.제목후보 || []).forEach(function (t) { var pb = el("button", "hp-pick" + (st.제목 === t ? " on" : "")); pb.type = "button"; pb.appendChild(el("b", "", t)); pb.appendChild(el("span", "", t.length + "자")); pb.onclick = function () { st.제목 = t; 시트다시(); }; sh.appendChild(pb); });
          sh.appendChild(입력("직접 쓰기", st.제목, function (v) { st.제목 = v; }));
          sh.appendChild(단추("✓ 이 제목으로 확정", "go", function () { if (!st.제목.trim()) return 알림띠("제목을 고르거나 써 주세요"); 명령("제목확정", { id: p.id, 제목: st.제목.trim() }, "제목 확정"); 닫기(); }));
          (w.주제후보 || []).forEach(function (x, i) { var c = 카드((i + 1) + ") " + (x.추천 ? "★ " : "") + (x.제목 || ""), x.한줄 || ""); c.appendChild(단추("이 주제로 바꿔 다시", "sm", function () { 하기("/api/주제바꾸기", { id: p.id, 고름: String(i + 1) }, "주제 바꾸기"); 닫기(); })); sh.appendChild(c); });
        } else if (w && w.종류 === "검수기다림") {
          sh.appendChild(el("div", "hp-sec", "✋ 대본 검수를 기다려요")); if (w.글) sh.appendChild(el("div", "hp-s", w.글));
          sh.appendChild(줄(단추("✓ 검수 끝 — 목소리로", "sm go", function () { 하기("/api/검수끝", { id: p.id, 판: w.판 }, "검수 끝"); 닫기(); }), 단추("대본 한 판 더", "sm", function () { 하기("/api/다시", { id: p.id, 단계: "대본", 판수: 1 }, "대본 한 판 더"); 닫기(); })));
        } else if (w && w.종류) sh.appendChild(카드("✋ 기다림: " + w.종류, (w.글 || "") + " — 이것은 PC 한판에서 골라 주세요", "hot"));
        if (d.확정제목) sh.appendChild(el("div", "hp-s", "확정 제목: " + d.확정제목));
      }
      sh.appendChild(el("div", "hp-sec", "이 편으로 할 일"));
      var 도구들 = [["대본", "📜 대본 보기"], ["다시", "🔁 다시 하기"], ["고친장", "🩹 고친 장만"], ["카드", "📇 폰 카드"], ["외국어", "🌐 외국어판"], ["취향", "💛 평 남기기"], ["대화", "💬 총괄에게"], ["더", "⋯ 더"]];
      var ch = el("div", "hp-chips"); 도구들.forEach(function (o) { var c = el("button", "hp-chip" + (st.도구 === o[0] ? " on" : ""), o[1]); c.type = "button"; c.onclick = function () { st.도구 = st.도구 === o[0] ? "" : o[0]; 시트다시(); }; ch.appendChild(c); }); sh.appendChild(ch);
      var c2 = el("div", "hp-card");
      if (st.도구 === "대본") {
        var 파일들 = ((d && d.파일) || []).map(function (f) { return typeof f === "string" ? f : (f.이름 || f.파일 || ""); }).filter(function (f) { return /\.(md|txt|srt)$/.test(f); });
        if (!파일들.length) 파일들 = ["대본/대본_최종.md", "대본/목소리대본.txt"];
        var 먼저 = 파일들.filter(function (f) { return /대본_최종|목소리대본/.test(f); }).concat(파일들.filter(function (f) { return !/대본_최종|목소리대본/.test(f); })).slice(0, 12);
        c2.appendChild(el("div", "hp-lbl", "볼 글을 고르세요"));
        var fc = el("div", "hp-chips"); 먼저.forEach(function (f) { var cc = el("button", "hp-chip" + (st.파일 === f ? " on" : ""), f.split("/").pop()); cc.type = "button"; cc.onclick = function () {
          st.파일 = f; st.글 = "기다림"; 시트다시();
          보기({ 길: "파일", id: p.id, 파일: f }, "대본 가져오기").then(function (j) { st.글 = (j && j.글) || "(빈 글)"; 시트다시(); }, function (e) { st.글 = "못 가져왔어요: " + e.message; 시트다시(); });
        }; fc.appendChild(cc); }); c2.appendChild(fc);
        if (st.글 === "기다림") c2.appendChild(기다림줄("한판에서 가져오는 중"));
        else if (st.글) { var pre = el("div", "hp-pre", st.글); pre.style.maxHeight = "60vh"; c2.appendChild(pre); }
      } else if (st.도구 === "취향") {
        c2.appendChild(el("div", "hp-s", "이 편이 어땠는지 남기면 다음 편에 반영돼요.")); c2.appendChild(입력("한마디 (예: 도입이 느려요)", st.평말, function (v) { st.평말 = v; }, "area"));
        c2.appendChild(줄(단추("👍 좋아요", "sm", function () { 하기("/api/취향", { id: p.id, 평: "좋다", 말: (st.평말 || "").slice(0, 150) }, "평 남기기"); }), 단추("👎 별로", "sm", function () { 하기("/api/취향", { id: p.id, 평: "별로", 말: (st.평말 || "").slice(0, 150) }, "평 남기기"); })));
      } else if (st.도구 === "다시") {
        c2.appendChild(el("div", "hp-lbl", "어느 단계부터 다시 할까요?")); c2.appendChild(고름(단계들.slice(0, 5).map(function (n) { return [n, n + "부터"]; }), st.다시, function (v) { st.다시 = v; }));
        c2.appendChild(단추("🔁 다시 시작", "", function () { var b2 = this; 두번(b2, function () { 명령("편다시", { id: p.id, 단계: st.다시 }, st.다시 + "부터 다시"); 닫기(); }); }));
      } else if (st.도구 === "고친장") {
        c2.appendChild(el("div", "hp-s", "틀린 장만 다시 구워 완성본에 끼워요(소리 그대로).")); c2.appendChild(입력("장 번호 (예: 17,109-120 · 비우면 설계 바뀐 장만)", st.장, function (v) { st.장 = v; }));
        c2.appendChild(줄(단추("무엇을 굽나 보기", "sm", function () { 하기("/api/고친장", { id: p.id, 동작: "시험", 장: st.장 }, "고친 장 미리 보기"); }), 단추("🧾 대기실에 넣기", "sm go", function () { 하기("/api/고친장", { id: p.id, 동작: "대기실", 장: st.장 }, "고친 장 굽기"); })));
        c2.appendChild(단추("↶ 고치기 전으로 되돌리기", "red", function () { var b2 = this; 두번(b2, function () { 하기("/api/고친장", { id: p.id, 동작: "되돌리기", 장: "" }, "고치기 전으로"); }); }));
      } else if (st.도구 === "카드") {
        var 코 = ((S.모두 && S.모두.채널들) || []).filter(function (x) { return x.꼴 === "롱폼" && x.코드; }).map(function (x) { return [x.코드, (x.채널 || x.코드)]; }); if (!코.length) 코 = [["whyko", "whyko"]];
        c2.appendChild(el("div", "hp-s", "영상 + 올리기 글로 폰 카드 폴더를 지어요(폰으로 보내기는 총괄이 썸네일 확인 뒤).")); c2.appendChild(고름(코, st.카.코드, function (v) { st.카.코드 = v; }));
        c2.appendChild(나눔([["까", "~까?"], ["진짜이유", "진짜 이유"]], st.카.꼴, function (v) { st.카.꼴 = v; 시트다시(); }));
        c2.appendChild(입력("그 나라 말 제목 한 줄", st.카.제목, function (v) { st.카.제목 = v; })); c2.appendChild(입력("편 이름(없으면 비움)", st.카.이름, function (v) { st.카.이름 = v; }));
        c2.appendChild(단추("📇 카드 짓기", "go", function () { if (!st.카.제목.trim()) return 알림띠("제목을 넣어 주세요"); 명령("카드짓기", { id: p.id, 코드: st.카.코드, 제목: st.카.제목.trim(), 꼴: st.카.꼴, 이름: st.카.이름 }, "카드 짓기"); }));
      } else if (st.도구 === "외국어") {
        st.말들 = st.말들 || { ja: 1, en: 1, es: 1, pt: 1, de: 1 };
        c2.appendChild(el("div", "hp-s", "영상공방 편 재료 + 외국어판 대본으로 만들어 대기실에 넣어요.")); c2.appendChild(입력("영상공방 편 (ep_…)", st.공방, function (v) { st.공방 = v; })); c2.appendChild(입력("주제 (꼭 · 편 이름 꼬리)", st.주제, function (v) { st.주제 = v; }));
        var ch2 = el("div", "hp-chips"); [["ja", "🇯🇵 일본"], ["en", "🇺🇸 영어"], ["es", "🇪🇸 스페인"], ["pt", "🇧🇷 브라질"], ["de", "🇩🇪 독일"]].forEach(function (o) { var cc = el("button", "hp-chip" + (st.말들[o[0]] ? " on" : ""), o[1]); cc.type = "button"; cc.onclick = function () { st.말들[o[0]] = !st.말들[o[0]]; 시트다시(); }; ch2.appendChild(cc); }); c2.appendChild(ch2);
        c2.appendChild(단추("🌐 대기실에 넣기", "go", function () { var 말들 = Object.keys(st.말들).filter(function (k) { return st.말들[k]; }); if (!말들.length || !(st.공방 || "").trim()) return 알림띠("영상공방 편과 나라를 넣어 주세요"); if (!(st.주제 || "").trim()) return 알림띠("주제(편 이름 꼬리)를 적어 주세요 — 비면 한판이 받지 않아요"); 하기("/api/외국어판", { 공방: st.공방.trim(), 주제: (st.주제 || "").trim(), 말들: 말들, 굽기: true }, "외국어판 넣기"); }));
      } else if (st.도구 === "대화") {
        c2.appendChild(입력("이 편에 대해 총괄에게 할 말 (200자 안)", st.말, function (v) { st.말 = v; }, "area"));
        c2.appendChild(단추("💬 보내기", "go", function () { if (!st.말.trim()) return; 명령("대화", { id: p.id, 말: st.말.trim().slice(0, 200) }, "총괄에게 말하기", function (답) { st.답 = 답 && 답.글; 시트다시(); }); st.말 = ""; 시트다시(); }));
        if (st.답) c2.appendChild(el("div", "hp-pre", st.답));
      } else if (st.도구 === "더") {
        c2.appendChild(단추("⏸ 이 편 멈춤", "", function () { 명령("편멈춤", { id: p.id }, "편 멈춤"); })); c2.lastChild.style.marginBottom = "8px";
        c2.appendChild(단추("🗑 휴지통으로 (되살릴 수 있어요)", "red", function () { var b2 = this; 두번(b2, function () { 하기("/api/휴지", { id: p.id }, "휴지통으로"); 닫기(); }); }));
      }
      if (st.도구) sh.appendChild(c2);
    });
    if (!st.d) 가져오기();
  }

  // ══ ⑤ 관리 ══
  var 설이름 = { 클로드길: "클로드 길 쓰기", GPT구독길: "GPT 구독 길 쓰기", 제미나이구독길: "제미나이 구독 길 쓰기", GPT먼저: "GPT 를 먼저 쓰기", 아침굽기막기: "아침(07:00~09:30) 굽기 막기", 검수기다림: "대본 검수 기다리기" };
  function 관리탭(b) {
    var 설 = (S.상태 && S.상태.설정) || {}, r = S.관;
    b.appendChild(el("div", "hp-h", "관리"));
    b.appendChild(el("div", "hp-sec", "설정"));
    var c = el("div", "hp-card");
    Object.keys(설이름).forEach(function (k) {
      if (!(k in 설)) return;
      var row = el("div", "hp-sw"); row.appendChild(el("span", "", 설이름[k]));
      var t = el("button", "hp-tg" + (설[k] ? " on" : "")); t.type = "button"; t.onclick = function () { 설[k] = !설[k]; t.className = "hp-tg" + (설[k] ? " on" : ""); var a = {}; a[k] = 설[k]; 명령("설정", a, 설이름[k] + (설[k] ? " 켜기" : " 끄기")); }; row.appendChild(t); c.appendChild(row);
    });
    // 12/26 한판 방 = 돈 드는 값(물음표에 있는 것)으로 바꿀 땐 한 번 더 물음 · 「아니요」 면 고른 칸을 되돌리고 보내지 않음
    var 물음표 = { 목소리_길: { 일레븐: "일레븐은 글자 수만큼 돈이 드는 유료 목소리예요. 기본 목소리 길을 일레븐으로 바꿀까요?" } };
    function 고칸(k, 이름, 옵션) {
      if (!(k in 설)) return; c.appendChild(el("div", "hp-lbl", 이름)); if (옵션.every(function (o) { return o[0] !== 설[k]; })) 옵션.unshift([설[k], 설[k]]);
      var 셀 = 고름(옵션, 설[k], function (v) {
        var 물 = 물음표[k] && 물음표[k][v];
        if (물 && v !== 설[k] && !window.confirm(물)) { 셀.value = 설[k]; return; }
        설[k] = v; var a = {}; a[k] = v; 명령("설정", a, 이름 + " = " + v);
      });
      c.appendChild(셀);
    }
    고칸("기본_모양", "기본 모양", [["롱폼", "롱폼"], ["쇼츠", "쇼츠"]]);
    고칸("목소리_길", "목소리 길", [["TTS", "TTS(브루 자동)"], ["일레븐", "일레븐(유료)"], ["자체", "자체(컴퓨터 안 목소리)"]]);   // 12/26 한판이 받는 값 = TTS·일레븐·자체(옛 「받기」 는 한판에 없는 값)
    고칸("브루성우", "브루 성우", [["만보", "만보"], ["제이슨", "제이슨"], ["이시바시", "이시바시"]]);
    if (!Object.keys(설).length) c.appendChild(el("div", "hp-empty", "설정을 아직 못 읽었어요 — ↻"));
    b.appendChild(c);
    b.appendChild(el("div", "hp-sec", "총괄에게 말하기"));
    var c2 = el("div", "hp-card"); c2.appendChild(입력("한판 총괄에게 시킬 말·물음 (200자 안)", r.말, function (v) { r.말 = v; }, "area"));
    c2.appendChild(단추("💬 보내기", "go", function () { if (!(r.말 || "").trim()) return; 명령("대화", { 말: r.말.trim().slice(0, 200) }, "총괄에게 말하기", function (답) { r.답 = 답 && 답.글; 새로(true); }); r.말 = ""; 새로(true); }));
    if (r.답) c2.appendChild(el("div", "hp-pre", r.답)); b.appendChild(c2);
    b.appendChild(el("div", "hp-sec", "채널 · 목소리 · 취향 ")); b.lastChild.appendChild(el("i", "", "누르면 한판에서 가져와요(1~2분)"));
    [["스타일", "🎨 채널 스타일", "/api/스타일들"], ["목소리", "🎙 목소리", "/api/목소리들"], ["취향", "💛 취향 기록", "/api/취향"], ["휴지", "🗑 휴지통", "/api/목록?휴지=1"]].forEach(function (o) {
      var p = el("button", "hp-pick"); p.type = "button"; p.appendChild(el("b", "", o[1])); p.onclick = function () { 목록시트(o[0], o[1], o[2]); }; b.appendChild(p);
    });
    b.appendChild(el("div", "hp-sec", "한판이 보낸 답 (최근)"));
    var 답 = ((S.상태 && S.상태.답) || []).slice().sort(function (a, c3) { return String(c3.때 || "").localeCompare(String(a.때 || "")); }).slice(0, 8);
    if (!답.length) b.appendChild(el("div", "hp-empty", "아직 없어요"));
    답.forEach(function (a) { b.appendChild(카드((a.됨 ? "✅ " : "❌ ") + (a.c || ""), (a.때 || "") + " · " + (a.글 || ""))); });
  }
  function 목록시트(키, 이름, 길) {
    var st = S.관[키] = S.관[키] || { j: null };
    function 가져오기() { st.j = "기다림"; 시트다시(); 보기(길, 이름 + " 가져오기").then(function (j) { st.j = j || []; 시트다시(); }, function (e) { st.j = null; st.못 = e.message; 시트다시(); }); }
    시트(이름, function (sh) {
      if (키 === "스타일") {
        st.새 = st.새 || { 주소: "", 컨셉: "", 이름: "", 모양: "롱폼" };
        var nc = el("div", "hp-card"); nc.appendChild(el("div", "hp-lbl", "새 채널 스타일 짓기 (본보기 채널을 분석해 공식으로)"));
        nc.appendChild(입력("본보기 채널 주소 (유튜브)", st.새.주소, function (v) { st.새.주소 = v; })); nc.appendChild(입력("스타일 이름", st.새.이름, function (v) { st.새.이름 = v; })); nc.appendChild(입력("컨셉 한 줄 (없으면 비움)", st.새.컨셉, function (v) { st.새.컨셉 = v; }));
        nc.appendChild(나눔([["롱폼", "롱폼"], ["쇼츠", "쇼츠"]], st.새.모양, function (v) { st.새.모양 = v; 시트다시(); }));
        nc.appendChild(단추("🎨 스타일 짓기 시작", "go", function () { if (!링크인가(st.새.주소) || !st.새.이름.trim()) return 알림띠("채널 주소와 이름을 넣어 주세요"); 하기("/api/스타일새", { 주소: st.새.주소.trim(), 컨셉: st.새.컨셉.slice(0, 120), 이름: st.새.이름.trim(), 모양: st.새.모양 }, "스타일 짓기"); }));
        sh.appendChild(nc);
      }
      if (st.j === "기다림") return void sh.appendChild(기다림줄("한판에서 가져오는 중"));
      if (!st.j) { if (st.못) sh.appendChild(el("div", "hp-s", st.못)); return void sh.appendChild(단추("📥 가져오기", "go", 가져오기)); }
      var 목 = Array.isArray(st.j) ? st.j : (st.j.목록 || st.j.편 || []);
      if (!목.length) sh.appendChild(el("div", "hp-empty", "비어 있어요"));
      목.slice(0, 60).forEach(function (x) {
        if (typeof x === "string") return void sh.appendChild(카드(x));
        var c = 카드(x.이름 || x.편 || x.제목 || x.id || "", 키 === "스타일" ? (x.채널 || "") + " · " + (x.갈래 || "") + " · " + (x.글 || x.상태 || "") + (x.한줄 ? " — " + x.한줄 : "") : 키 === "취향" ? (x.때 || "") + " · " + (x.평 || "") + " · " + (x.말 || "") : (x.만든때 || x.때 || "") + " · " + (x.모양 || ""));
        if (키 === "휴지" && x.id) c.appendChild(단추("↩ 되살리기", "sm", function () { 하기("/api/되살리기", { id: x.id }, "되살리기"); }));
        sh.appendChild(c);
      });
      sh.appendChild(단추("↻ 다시 가져오기", "", 가져오기)); sh.lastChild.style.marginBottom = "8px";
    });
    if (!st.j) 가져오기();
  }

  // ── 열기 ──
  function 열기(d, 도움) {
    H = 도움;
    if (S.판 === d && d.querySelector(".hp")) { 전체(false); return; }
    S.판 = d;
    if (!H.열쇠()) { d.innerHTML = '<div class="os-empty">메인 링크로 연 폰에서만 보여요</div>'; return; }
    try { var t = sessionStorage.getItem("hw_hp_tab"); if (t && 탭들.some(function (x) { return x[0] === t; })) S.탭 = t; } catch (e) {}
    틀(); 새로(true); 전체(true);
    if (!S.돎) S.돎 = setInterval(function () {
      if (!S.판 || S.판.hidden || document.hidden) return;
      S.틱++;
      if (S.틱 % 60 === 0) 전체(false);                        // 5분마다 전체
      else if ((기다리나() && S.틱 % 2 === 0) || S.틱 % 4 === 0) 폴();   // 답 기다릴 땐 10초마다 · 평소 20초마다(ntfy 한도 안)
    }, 5000);
  }
  function 멋() { if (!document.getElementById("hp-css")) { var st = el("style"); st.id = "hp-css"; st.textContent = CSS; document.head.appendChild(st); } }
  // 12/23 폰 뒤로가기 = 열린 시트 닫기 → 첫 탭으로 · 닫은 게 있으면 true(index.html 이 앱 닫힘을 막음)
  function 뒤로() {
    if (!S.판 || !S.판.isConnected || !S.판.getClientRects().length) return false;
    if (S.시트) { 닫기(); return true; }
    if (S.탭 !== "만들기") { S.탭 = "만들기"; try { sessionStorage.setItem("hw_hp_tab", "만들기"); } catch (e) {} 새로(true); return true; }
    return false;
  }
  window.HW한판폰 = { 열기: 열기, 멋: 멋, 뒤로: 뒤로 };
})();
