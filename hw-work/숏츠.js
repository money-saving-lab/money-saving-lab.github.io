// 🎬 HW 작업실 첫 화면 = 숏츠 (11/22 사장님 「첫 페이지에 바로 숏츠 · 채널마다 구글 드라이브 폴더 · 메인폰은 다 · 채널 폰은 그 담당만」)
//  ./?k=<모두비밀>  = 메인폰: 채널 넷 전부 (all.json)
//  ./?k=<채널 비밀> = 채널 폰: 그 채널만 (list.json)
//  열쇠는 이 폰에 기억(홈 화면 앱으로 열어도 그대로) · 글은 깃허브 cp 가지 · 영상은 그 채널 구글 드라이브 폴더
//  올릴 곳 = 유튜브 · 클립 · 인스타 · 틱톡 (곳마다 복사 글 · 커버 ✗)
(function () {
  var REPO = "money-saving-lab/money-saving-lab.github.io", BR = "cp";
  var 곳들 = ["유튜브", "클립", "인스타", "틱톡"];
  var 아이폰 = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  function 기억(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function raw(p) { return "https://raw.githubusercontent.com/" + REPO + "/" + BR + "/" + p + "?t=" + Date.now(); }
  function el(태그, 반, 글) { var e = document.createElement(태그); if (반) e.className = 반; if (글 != null) e.textContent = 글; return e; }

  // 11/22 사장님 「메인폰은 어디를 열든 상관없게」 → 메인(모두) 링크를 한 번 연 폰은 「메인」 으로 굳음 →
  //   그 뒤 채널 링크를 열어도 늘 네 채널 전부 (열쇠 값은 이 파일에 안 박음 · 그 폰 기억에만)
  function 열쇠() {
    var m = location.search.match(/[?&]k=([a-f0-9]{8,64})/);
    // 12/3 R2 받기열쇠 = 폰 링크 #r=<64자> (서버로 안 감) → 그 k 이름으로 이 폰에만 기억 · 파일·저장소엔 없음
    var r = location.hash.match(/[#&]r=([a-f0-9]{64})/);
    if (m && r) 기억("hw_r2_" + m[1], r[1]);
    // 12/17 사장님 「바로가기를 예전과 같이 끝판K로」 = 채널 폰이 메인 링크를 열어 「메인」 으로 굳은 것 풀기 → 채널 링크 끝에 &solo 면 메인 기억을 지우고 그 채널 폰으로
    if (m && /[#&]solo/.test(location.hash)) { try { localStorage.removeItem("hw_os_main"); } catch (e) {} 기억("hw_os_key", m[1]); }
    // 11/22 아이폰 = 홈 화면 앱이 사파리와 기억을 따로 씀 → 주소에 열쇠를 남기고 manifest 를 떼어 「홈 화면에 추가」 가 지금 주소(열쇠 든)로 깔리게
    if (m && 아이폰 && 기억("hw_os_main") == null) {
      var 링 = document.querySelector('link[rel="manifest"]'); if (링) 링.remove();
      var 메 = document.createElement("meta"); 메.name = "apple-mobile-web-app-capable"; 메.content = "yes"; document.head.appendChild(메);
      try { history.replaceState(null, "", "./?app=hwwork2&k=" + m[1] + (r ? "#r=" + r[1] : "")); } catch (e) {}
    } else if (m) try { history.replaceState(null, "", "./?app=hwwork2"); } catch (e) {}
    var 메인 = 기억("hw_os_main");
    if (메인) return 메인;
    if (m) 기억("hw_os_key", m[1]);
    return (m && m[1]) || 기억("hw_os_key") || "";
  }
  // 11/22 사장님 「아이콘은 각각의 채널명이 들어가게」 → 채널 폰은 그 채널 아이콘·이름으로 깔림(메인폰은 기존 HW 작업실 그대로)
  function 채널얼굴(코드, 이름) {
    if (!/^[a-z0-9_]+$/.test(코드)) return;
    document.title = 이름;
    var t = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (!t) { t = document.createElement("meta"); t.name = "apple-mobile-web-app-title"; document.head.appendChild(t); }
    t.content = 이름;
    var a = document.querySelector('link[rel="apple-touch-icon"]'); if (a) a.href = "icons/ch/" + 코드 + "-180.png";
    var f = document.querySelector('link[rel="icon"]'); if (f) f.href = "icons/ch/" + 코드 + "-192.png";
    var m = document.querySelector('link[rel="manifest"]'); if (m) m.href = "m/" + 코드 + ".webmanifest";
  }
  function 메인으로(k) { 기억("hw_os_main", k); }

  function 눌림(b, 글) {                                // 11/23 사장님 「복사 누를 때 누르는 느낌 · 밋밋해」 = 떨림 + 초록 번쩍 + 단추 글자
    try { if (navigator.vibrate) navigator.vibrate(35); } catch (e) {}
    if (!b) return;
    var 옛 = b.getAttribute("data-old");
    if (옛 == null) { 옛 = b.innerHTML; b.setAttribute("data-old", 옛); }
    b.classList.remove("hw-hit"); void b.offsetWidth; b.classList.add("hw-hit");
    b.innerHTML = 글 || "✓ 복사됨!";
    clearTimeout(b._hwT);
    b._hwT = setTimeout(function () { b.classList.remove("hw-hit"); b.innerHTML = b.getAttribute("data-old"); b.removeAttribute("data-old"); }, 1100);
  }
  function 복사(글, m, 단추) {
    function 됨() { m.textContent = "복사했어요 ✓ 붙여 넣으세요"; m.className = (m.className.indexOf("mu-ok") >= 0 ? "mu-ok" : "os-msg ok"); 눌림(단추); }
    function 옛() {
      var t = document.createElement("textarea"); t.value = 글; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select(); t.setSelectionRange(0, 글.length);
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      t.remove(); if (ok) 됨(); else { m.textContent = "길게 눌러 복사해 주세요"; m.className = "os-msg"; }   // 실패해도 누른 느낌(떨림·톡)은 위에서 이미 줌
    }
    if (단추) { try { if (navigator.vibrate) navigator.vibrate(20); } catch (e) {} 단추.classList.remove("hw-tap"); void 단추.offsetWidth; 단추.classList.add("hw-tap"); }   // 누르는 그 순간 톡
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(글).then(됨, 옛); else 옛();
  }

  // ── 곳마다 글 (해시태그는 설명 끝 한 줄 · 유튜브 태그 칸은 쉼표 · #shorts 는 태그 칸에서 뺌) ──
  function 태그들(p) {
    var 본 = {};
    return (p.해시태그 || []).map(function (t) { return "#" + String(t).replace(/^#+/, "").trim(); })
      .filter(function (t) { if (t.length < 2 || 본[t]) return false; 본[t] = 1; return true; });
  }
  function 본문(p) {
    return String(p.설명 || "").split("\n").filter(function (줄) {
      var s = 줄.trim(); return !(s && (/^(#\S+\s*)+$/.test(s) || /^(원본|元動画|出典|출처)\s*[:：]/.test(s)));   // 해시태그만 있는 줄(끝에 한 번만) · 원본 출처 줄(11/22 사장님 「해짜들 안 씀 → 우리도 안 씀」) 뺌
    }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  function 제목들(p) { var a = (p.꼴 !== "롱폼" && p.제목후보 && p.제목후보.length ? p.제목후보 : [p.제목]).filter(Boolean); /* 12/6 롱폼 = 제목 하나만 */ return a.length ? a : [""]; }
  function 글들(p, 곳) {
    var t = 태그들(p), 해 = t.join(" "), 본 = 본문(p), 제 = 제목들(p);
    var 붙 = function (a) { return a.filter(Boolean).join("\n\n"); };
    if (곳 === "유튜브") {
      var r = 제.map(function (x, i) { return [제.length > 1 ? "제목 " + (i + 1) : "제목", x]; });
      if (롱폼(p)) {                                      // 12/3 영상공방 롱폼 = 설명란에 타임라인까지 한 번에 + 타임라인만 따로
        // 12/3 영상공방 「설명 칸에 설명·타임라인·해시태그를 다 붙여 넣음」 → 설명은 거르지 않고 통째 · 이미 든 것은 다시 안 붙임(두 번 ✗)
        var 원 = String(p.설명 || "").trim();
        var 타 = String(p.타임라인 || "").trim();
        var 덧 = [원];
        if (타 && 원.indexOf(타) < 0) 덧.push(타);
        var 남해 = t.filter(function (x) { return !new RegExp("(^|\\s)" + x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=\\s|$)").test(원); }).join(" ");
        if (남해) 덧.push(남해);
        r.push(["설명란 (한 번에 복사)", 붙(덧)]);
        if (!타) 타 = 원.split("\n").filter(function (줄) { return /^\s*\d{1,2}:\d{2}/.test(줄); }).join("\n").trim();   // 타임라인 칸이 비면 설명 속 「0:00 …」 줄을 뽑음
        if (타) r.push(["타임라인만", 타]);
        var 태 = (p.태그 && p.태그.length) ? p.태그 : t.map(function (x) { return x.slice(1); });
        r.push(["태그 (쉼표)", [].concat(태).map(function (x) { return String(x).replace(/^#+/, "").trim(); }).filter(Boolean).join(", ")]);
        r.push(["고정 댓글", p.고정댓글]);
        return r;
      }
      r.push(["설명 (해시태그 포함)", 붙([본, 해])]);
      r.push(["태그 (쉼표)", t.map(function (x) { return x.slice(1); }).filter(function (x) { return !/^(shorts|쇼츠)$/i.test(x); }).join(", ")]);
      r.push(["고정 댓글", p.고정댓글]);
      return r;
    }
    // 유튜브 말고는 #shorts 가 쓸모없음 → 제목·해시태그에서 뺌
    var 쇼 = /^#(shorts|쇼츠|숏츠)$/i;
    t = t.filter(function (x) { return !쇼.test(x); }); 해 = t.join(" ");
    제 = 제.map(function (x) { return String(x).replace(/\s*#(shorts|쇼츠|숏츠)/gi, "").trim(); });
    if (곳 === "클립") return [["제목", 제[0]], ["설명 (해시태그 포함)", 붙([본, 해])], ["해시태그만", 해]];
    if (곳 === "인스타") return [["캡션 (제목 + 설명 + 해시태그)", 붙([제[0], 본, 해])], ["첫 댓글", p.고정댓글]];
    return [["설명 (제목 + 설명 + 해시태그)", 붙([제[0], 본, 해])], ["고정 댓글", p.고정댓글]];   // 틱톡
  }

  // ③ 올림 모아 보기(11/22) — 누르면 이 폰에 기억 + ntfy 로 알림(로그인 ✗) → 메인폰이 바로 모아 봄 · PC 가 10분마다 목록에 새김
  var 편표 = {}, 채널표 = {};
  function 올렸나(id, 곳, v) {
    var k = "hw_os_done_" + id + "_" + 곳, p = 편표[id];
    if (v === undefined) return 기억(k) === "1" || !!(p && p.올림 && p.올림[곳]);
    기억(k, v ? "1" : "0");
    if (p) { p.올림 = p.올림 || {}; if (v) p.올림[곳] = 지금때(); else delete p.올림[곳]; }
    var ch = 채널표[id];
    return 신호(ch, "up " + id + " " + 곳 + " " + (v ? 1 : 0));
  }
  // 12/19 끝판K 「보고했는데 지우기가 안 돼」 = 신호가 PC 통로에 닿았는지 폰에 보여 줌(닿음 true · 못 닿음 false)
  function 신호(ch, 글) {
    if (!(ch && ch.알림)) return Promise.resolve(false);
    return 다리(ch.알림, 글);
  }
  // 12/19 ntfy.sh 가 폰·브라우저에서 보낸 글을 403 「blocked」 로 막음(PC 에서 보내면 됨) → 「HW 숏츠메이커 받기」 앱스스크립트가 대신 넣어 줌
  var 다리주소 = "https://script.google.com/macros/s/AKfycbwlflk1B_FEjBc__h3HReJ3fnFE1F4uQ-Pb0y0WViAwaMYK1PXTGJJd-sBOmjZ6Zc_EaA/exec";
  function 다리(통로, 글, 덧) {
    var 몸 = { act: "신호", t: 통로, m: 글 };
    if (덧) for (var k in 덧) 몸[k] = 덧[k];
    try {
      return fetch(다리주소, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(몸) })
        .then(function (r) { return r.json(); }).then(function (j) { return !!(j && j.됨); }, function () { return false; });
    } catch (e) { return Promise.resolve(false); }
  }
  window.HW신호다리 = 다리;
  // 11/24 사장님 「채널폰 업로드 끝나면 폰 화면에서 삭제」 = 이 폰에서 바로 숨김 + ntfy 「del <id>」 → PC 채널폰.py 가 10분 안에 드라이브 영상·글 휴지통 + 목록에서 뺌
  function 지웠나(id) { return 기억("hw_os_del_" + id) === "1" || !!(편표[id] && 편표[id]._지움); }
  // 12/19 confirm 창은 앱(칸 두 겹) 안에서 안 뜨는 폰이 있어 「두 번 누르기」 로 · 신호가 닿은 뒤에만 숨김 · 못 닿으면 다시 누르게
  function 지우기(p, b) {
    if (b && !b._한번) {
      b._한번 = true; b.textContent = "⚠ 한 번 더 누르면 목록에서 빠져요";
      setTimeout(function () { if (b._한번 && !b._보냄) { b._한번 = false; b.textContent = "🗑 다 올렸어요 · 목록에서 빼기"; } }, 5000);
      return;
    }
    if (b) { b._보냄 = true; b.disabled = true; b.textContent = "보내는 중…"; }
    신호(채널표[p.id], "del " + p.id).then(function (닿음) {
      if (!닿음) {
        if (b) { b._보냄 = false; b._한번 = false; b.disabled = false; b.textContent = "✗ 못 보냈어요 · 인터넷 확인 뒤 다시 눌러 주세요"; }
        return;
      }
      기억("hw_os_del_" + p.id, "1");
      if (편표[p.id]) 편표[p.id]._지움 = true;
      if (b) b.textContent = "✓ PC 에 보냈어요 · 10분 안에 목록에서 빠져요";
      setTimeout(다시, 1500);
    });
  }
  function 남은편(ch) { return (ch.편 || []).filter(function (p) { return !지웠나(p.id); }); }
  var 보고통로 = "hwreport787ad204254be5bece2a";        // 11/23 사장님 「올리고 보고하기 단추 · 나한테 알림 오게」 = 사장님 폰이 https://ntfy.sh/<이 통로> 구독
  function 보고(p, 곳) {
    var ch = 채널표[p.id] || 자료 || {};
    var 제 = (제목들(p)[0] || "").slice(0, 80);
    다리(보고통로, 제 + " (" + 지금때() + ")", { title: "📤 " + (ch.채널 || ch.코드 || "채널") + " · " + 곳 + " 올림", tags: "outbox_tray" });
  }
  function 지금때() { var d = new Date(), z = function (n) { return (n < 10 ? "0" : "") + n; }; return z(d.getMonth() + 1) + "/" + z(d.getDate()) + " " + z(d.getHours()) + ":" + z(d.getMinutes()); }
  function 새신호(채널들, 끝) {                        // 메인폰 = PC 를 기다리지 않고 ntfy 에서 바로 읽음(12시간 안)
    var 남 = 채널들.filter(function (c) { return c.알림; });
    if (!남.length) return 끝();
    var n = 남.length;
    남.forEach(function (c) {
      fetch("https://ntfy.sh/" + c.알림 + "/json?poll=1&since=12h").then(function (r) { return r.text(); }).then(function (t) {
        t.split("\n").forEach(function (줄) {
          try {
            var j = JSON.parse(줄), m = String(j.message || "").split(" ");
            if (m.length === 2 && m[0] === "del" && 편표[m[1]]) { 편표[m[1]]._지움 = true; return; }
            if (m.length !== 4 || m[0] !== "up" || !편표[m[1]]) return;
            var p = 편표[m[1]]; p.올림 = p.올림 || {};
            if (m[3] === "1") { var d = new Date(j.time * 1000), z = function (x) { return (x < 10 ? "0" : "") + x; };
              p.올림[m[2]] = z(d.getMonth() + 1) + "/" + z(d.getDate()) + " " + z(d.getHours()) + ":" + z(d.getMinutes()); }
            else delete p.올림[m[2]];
          } catch (e) {}
        });
      }).catch(function () {}).then(function () { if (--n === 0) 끝(); });
    });
  }
  var 고른곳 = {};
  // 11/22 사장님: 원본이 틱톡 소재인 편 = 「틱톡 소재」 표시 · 틱톡 칸 뺌(원본과 겹침)
  function 틱톡소재(p) { return !!(p && (p.틱톡소재 || p.원본곳 === "틱톡")); }
  function 롱폼(p) { return !!(p && (p.꼴 === "롱폼" || (채널표[p.id] && 채널표[p.id].꼴 === "롱폼"))); }   // 12/3 영상공방 롱폼 = 유튜브만
  function 그곳들(p) { if (롱폼(p)) return ["유튜브"]; var 바탕 = (p && p.곳들 && p.곳들.length) ? 곳들.filter(function (g) { return p.곳들.indexOf(g) >= 0; }) : 곳들; return 틱톡소재(p) ? 바탕.filter(function (g) { return g !== "틱톡"; }) : 바탕; }   // 11/23 채널마다 올릴 곳

  // 11/22 사장님 「배경음악 설명은 폰 앱에서 보이게」 = 올리기.json 「배경음악」(한판이 넣음) · 없으면 칸 감춤
  function 음악칸(c, p) {
    var m = p && p.배경음악;
    if (!m || typeof m !== "object") return;
    var 유 = (m.유튜브 || []).slice(0, 3), 틱 = 틱톡소재(p) ? [] : (m.틱톡 || []).slice(0, 3), 원 = m.원본 || null;
    if (!m.한줄 && !유.length && !틱.length && !원) return;
    if (!document.getElementById("os-music-css")) {       // 11/22 사장님 「업로드할 때 잘 읽을 수 있게」 = 크게 · 곡마다 카드 · 숫자 색 · 1번 추천 크게 · 큰 복사 단추 · 색은 직접 정해 밝은·어두운 화면 둘 다
      var st = document.createElement("style"); st.id = "os-music-css";
      st.textContent =
        ".mu{border:2px solid #F2BE48;border-radius:16px;padding:14px 13px;margin:14px 0 8px;background:#14141a;color:#ffffff;color-scheme:dark}" +
        ".mu-h{font-size:19px;font-weight:900;color:#F2BE48;margin-bottom:6px}" +
        ".mu-one{font-size:17px;font-weight:700;line-height:1.55;color:#ffffff;margin-bottom:10px}" +
        ".mu-sec{font-size:15px;font-weight:800;color:#FFDE8C;margin:16px 0 8px}" +
        ".mu-card{background:#24242c;border:1px solid #3a3a46;border-radius:14px;padding:13px 13px 12px;margin:0 0 12px}" +
        ".mu-card.top{background:#2b2410;border:2px solid #F2BE48;padding:16px 14px 14px}" +
        ".mu-tag{display:inline-block;background:#F2BE48;color:#1a1204;font-weight:900;font-size:13px;border-radius:8px;padding:3px 9px;margin-bottom:8px}" +
        ".mu-song{font-size:18px;font-weight:900;line-height:1.4;color:#ffffff;word-break:keep-all}" +
        ".mu-card.top .mu-song{font-size:22px}" +
        ".mu-artist{font-size:15.5px;color:#d8d8e0;margin-top:3px}" +
        ".mu-vol{display:inline-block;margin-top:8px;background:#3DDC84;color:#062b14;font-weight:900;font-size:15px;border-radius:8px;padding:4px 10px}" +
        ".mu-why{font-size:14.5px;line-height:1.6;color:#c4c4cc;margin-top:8px}" +
        ".mu-copy{display:block;width:100%;min-height:52px;margin-top:11px;border:0;border-radius:12px;background:#F2BE48;color:#1a1204;font:inherit;font-size:17px;font-weight:900;cursor:pointer}" +
        ".mu-ok{font-size:14px;color:#3DDC84;min-height:1em;margin-top:5px;text-align:center}" +
        ".mu-orig{font-size:14px;line-height:1.6;color:#b8b8c2;border-top:1px solid #33333c;margin-top:6px;padding-top:10px}" +
        ".mu-orig b{color:#3DDC84}";
      document.head.appendChild(st);
    }
    var 상 = el("div", "mu");
    상.appendChild(el("div", "mu-h", "🎵 배경음악"));
    if (m.한줄) 상.appendChild(el("div", "mu-one", m.한줄));
    function 줄들(머리, 목록) {
      목록 = 목록.filter(function (x) { return x && String(x.곡 || "").trim(); });
      if (!목록.length) return;
      상.appendChild(el("div", "mu-sec", 머리));
      목록.forEach(function (x, i) {
        var 곡 = String(x.곡).trim();
        var 카 = el("div", "mu-card" + (i === 0 ? " top" : ""));
        if (i === 0) 카.appendChild(el("div", "mu-tag", "⭐ 추천 1번"));
        else 카.appendChild(el("div", "mu-sec", (i + 1) + "번")).style.margin = "0 0 4px";
        카.appendChild(el("div", "mu-song", 곡));
        if (x.가수) 카.appendChild(el("div", "mu-artist", x.가수));
        if (x.크기퍼센트 != null) 카.appendChild(el("div", "mu-vol", "음악 크기 " + x.크기퍼센트 + "%"));
        if (x.까닭) 카.appendChild(el("div", "mu-why", x.까닭));
        var b = el("button", "mu-copy", "📋 곡 이름 복사"); b.type = "button";
        var 메 = el("div", "mu-ok");
        b.onclick = function () { 복사(곡 + (x.가수 ? " " + x.가수 : ""), 메, b); };
        카.appendChild(b); 카.appendChild(메);
        상.appendChild(카);
      });
    }
    줄들("▶ 유튜브 쇼츠 인기 곡", 유);
    줄들("🎵 틱톡 인기 곡", 틱);
    if (원) {
      var 원칸 = el("div", "mu-orig");
      원칸.appendChild(document.createTextNode("원본 음악: " + (원.곡 || "곡 이름 모름")));
      if (원.크기퍼센트 != null) { 원칸.appendChild(document.createTextNode(" · 크기 ")); 원칸.appendChild(el("b", null, 원.크기퍼센트 + "%")); }
      if (원.목소리보다dB != null) 원칸.appendChild(document.createTextNode(" · 목소리보다 " + 원.목소리보다dB + "dB"));
      상.appendChild(원칸);
    }
    c.appendChild(상);
  }

  // 12/3 R2 = 받기 칸 {c: 감싼 주소, 끝: "YYYY-MM-DD HH:MM"} → 이 폰의 받기열쇠로 풂 · 못 풀거나 끝났으면 드라이브 길
  function 받기살았나(p) {
    var b = p && p.받기; if (!b || !(b.c || (b.썸 && b.썸.length)) || !b.끝) return false;
    var t = new Date(b.끝.replace(" ", "T") + ":00"); return !isNaN(t) && t.getTime() > Date.now();
  }
  function 받기풀기(c) {
    var 키 = 기억("hw_r2_" + 열쇠());
    if (!키 || !window.crypto || !crypto.subtle) return Promise.reject(new Error("열쇠 없음"));
    var s = c.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "=";
    var 판 = Uint8Array.from(atob(s), function (ch) { return ch.charCodeAt(0); });
    var 키판 = new Uint8Array(키.match(/../g).map(function (h) { return parseInt(h, 16); }));
    return crypto.subtle.importKey("raw", 키판, "AES-GCM", false, ["decrypt"]).then(function (k) {
      return crypto.subtle.decrypt({ name: "AES-GCM", iv: 판.slice(0, 12) }, k, 판.slice(12));
    }).then(function (x) { var u = new TextDecoder().decode(x); if (!/^https:\/\//.test(u)) throw new Error("주소 꼴 아님"); return u; });
  }

  function 편카드(p, 채널) {
    var c = el("div", "os-card");
    var 위 = el("div", "os-meta");
    위.appendChild(el("span", "os-pill", p.올릴날 ? "올릴 날 " + p.올릴날.slice(5).replace("-", "/") : "새 편"));
    var 곳s = 그곳들(p);
    if (틱톡소재(p)) 위.appendChild(el("span", "os-pill", "🎵 틱톡 소재 · 틱톡엔 안 올림"));
    if (롱폼(p)) 위.appendChild(el("span", "os-pill", "🎬 롱폼 · 유튜브"));   // 12/3 영상공방 롱폼(인스타 ✗ 빨간 알약 대신)
    else if (p.인스타빼기 || (p.곳들 && p.곳들.length && p.곳들.indexOf("인스타") < 0)) {   // 11/25 한판 방 = 메타 저작권 차단 위험 편
      var 인 = el("span", "os-pill", "🚫 인스타 ✗ · 유튜브만"); 인.style.cssText = "background:#5a1d1d;color:#ffb4ab;border-color:#a33";
      if (p.인스타빼기) 인.title = p.인스타빼기;
      위.appendChild(인);
    }
    var 된 = 곳s.filter(function (g) { return 올렸나(p.id, g); }).length;
    위.appendChild(el("span", "os-pill" + (된 === 곳s.length ? " ok" : ""), "올림 " + 된 + "/" + 곳s.length));
    var 때들 = p.올림 ? Object.keys(p.올림).map(function (g) { return g + " " + p.올림[g]; }) : [];
    if (때들.length) 위.appendChild(el("span", "os-pill", 때들.join(" · ")));
    c.appendChild(위);
    c.appendChild(el("div", "os-title", 제목들(p)[0]));
    (function () {   // 12/6 사장님 「외국어 버전은 한글 번역도 밑에 · 복사는 안 되게」 = 보기 전용(글 선택·길게 눌러 복사·복사 단추 없음)
      var 줄들 = [p.제목_한글, p.요약_한글].filter(Boolean); if (!줄들.length) return;
      var k = document.createElement("div");
      k.setAttribute("style", "margin:-2px 0 10px;padding:8px 10px;border-radius:10px;background:rgba(242,190,72,.08);border:1px dashed rgba(242,190,72,.35);font-size:13.5px;line-height:1.5;color:#e9dcb8;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none");
      k.textContent = "🇰🇷 " + 줄들.join(String.fromCharCode(10)); k.style.whiteSpace = "pre-wrap";
      ["copy", "cut", "contextmenu", "selectstart", "dragstart"].forEach(function (n) { k.addEventListener(n, function (ev) { ev.preventDefault(); }); });
      c.appendChild(k);
    })();
    var 썸 = p.썸네일들 || [];
    var 드영 = p.드라이브영상 !== false;                    // 12/3 R2 만 온 편 = 드라이브엔 글·썸네일만
    var R2썸 = 0;
    if (받기살았나(p) && 기억("hw_r2_" + 열쇠())) {         // 12/3 R2 = 로그인 없이 바로 받기(주소는 감싸 와서 이 폰에서만 풂)
      function 받기단추(c글, 글, 큰) {
        var 바 = el("a", 큰 ? "os-big" : "os-copy", 글 + " (준비 중…)");
        바.href = "#"; 바.rel = "noopener noreferrer"; 바.target = "_blank"; 바.setAttribute("referrerpolicy", "no-referrer");
        if (!큰) 바.style.cssText = "display:block;text-align:center;text-decoration:none";
        바.onclick = function (ev) { if (바.getAttribute("href") === "#") ev.preventDefault(); };
        c.appendChild(바);
        받기풀기(c글).then(function (u) {
          바.href = u; 바.textContent = 글;
          if (큰) {   // 12/6 사장님 「구형 폰(LG V40)이 받다가 멈춤」 = 앱 안 새 창 대신 크롬에서 직접 받는 길(주소 복사 → 크롬 주소창에 붙여넣기)
            var 복 = el("button", "os-copy", "🔗 받다가 멈추면: 받기 주소 복사 → 크롬 주소창에 붙여넣기"), 복말 = el("div", "os-msg");
            복.type = "button"; 복.style.fontSize = "13px";
            복.onclick = function () { 복사(u, 복말, 복); };
            바.parentNode.insertBefore(복말, 바.nextSibling); 바.parentNode.insertBefore(복, 바.nextSibling);
          }
        })
          .catch(function () { 바.textContent = 글 + (드영 ? " · 안 됨(아래 드라이브로)" : " · 안 됨(이 채널 새 링크 #r= 를 다시 열어 주세요)"); 바.style.opacity = ".55"; });
      }
      if (p.받기.c) 받기단추(p.받기.c, "⬇ 영상 바로 받기", true);
      (p.받기.썸 || []).forEach(function (s, i) { 받기단추(s, "🖼 썸네일 " + (i + 1) + " 바로 받기", false); R2썸++; });   // 12/3 영상공방 롱폼 썸네일
      c.appendChild(el("div", "os-sub", "바로 받기 되는 때: " + p.받기.끝.slice(5).replace("-", "/") + " 까지" + (드영 ? " · 그 뒤는 드라이브" : " · 지나도 PC 가 저절로 새로 걸어요")));
    }
    // 12/17 사장님 「드라이브로 폴더 열기 · 그거 없애야 될 거 같아」(12/15 폰카드 = R2 로만 · 구글 드라이브 금지) → R2 로 온 편(드라이브영상 false)엔 드라이브 단추 ✗
    if (!드영) {
      if (!기억("hw_r2_" + 열쇠())) c.appendChild(el("div", "os-msg", "이 폰은 아직 받기열쇠가 없어요 · 이 채널 새 링크(끝 #r=)를 한 번 열면 「⬇ 영상 바로 받기」 단추가 떠요"));
      else if (!받기살았나(p)) c.appendChild(el("div", "os-msg", "받기 주소를 새로 거는 중이에요 · 10분 뒤 다시 열어 주세요"));
    } else if (드영 || (썸.length && !R2썸) || !받기살았나(p) || !기억("hw_r2_" + 열쇠())) {
      var 받 = el("a", "os-big", 드영 ? (썸.length ? "📂 드라이브에서 영상 · 썸네일 " + 썸.length + "장 받기" : "📂 드라이브에서 영상 받기") : (썸.length ? "📂 드라이브에서 썸네일 " + 썸.length + "장 받기" : "📂 드라이브 폴더 열기"));
      받.href = 채널.폴더링크 || "#"; 받.target = "_blank"; 받.rel = "noopener";
      if (받기살았나(p) && 기억("hw_r2_" + 열쇠())) 받.style.cssText = "background:#24242c;color:#F2BE48;border:1px solid #F2BE48";
      c.appendChild(받);
    }
    c.appendChild(el("div", "os-sub", "파일 이름: " + (p.파일 || "") + (아이폰 ? " · 다운로드 → 파일 앱 → 공유 → 비디오 저장" : " · 다운로드 → 갤러리")));
    if (썸.length) c.appendChild(el("div", "os-sub", "🖼 썸네일: " + 썸.join(" · ") + " — 같은 폴더에서 받아 유튜브 앱 「썸네일 수정」 에 넣으세요"));   // 12/3 영상공방 롱폼
    var 지금 = (곳s.indexOf(고른곳[p.id]) >= 0 && 고른곳[p.id]) || 곳s.filter(function (g) { return !올렸나(p.id, g); })[0] || 곳s[0];
    var 탭 = el("div", "os-tabs");
    곳s.forEach(function (g) {
      var b = el("button", "os-tab" + (g === 지금 ? " on" : ""), g + (올렸나(p.id, g) ? " ✓" : ""));
      b.type = "button"; b.onclick = function () { 고른곳[p.id] = g; 다시(); };
      탭.appendChild(b);
    });
    c.appendChild(탭);
    글들(p, 지금).forEach(function (x) {
      if (!x[1]) return;
      if (p.인스타빼기 && /^설명/.test(x[0])) {   // 11/25 한판 = 설명 칸 바로 위 빨간 경고(복사 글에는 안 들어감)
        var 경 = el("div", "os-sub", p.인스타빼기); 경.style.cssText = "color:#ff6b5e;font-weight:900;font-size:15px;margin:10px 0 4px";
        c.appendChild(경);
      }
      var b = el("button", "os-copy"); b.type = "button";
      b.appendChild(el("b", null, "복사")); b.appendChild(document.createTextNode(x[0]));
      var 보기 = el("div", "os-txt", x[1]), m = el("div", "os-msg");
      b.onclick = function () { 복사(x[1], m, b); };
      c.appendChild(b); c.appendChild(보기); c.appendChild(m);
    });
    if (지금 === "유튜브" && p.사운드검색어) c.appendChild(el("div", "os-sub", "🎵 유튜브 앱 사운드 검색어: " + p.사운드검색어));
    음악칸(c, p);
    var 했 = 올렸나(p.id, 지금);
    // 12/19 끝판K 사고 = 보고 뒤 같은 자리 단추가 「올림 지우기」 로 바뀌어 바로 또 누르면 보고가 취소됐다
    //   → 보고 뒤엔 같은 자리에 「✓ 보고됨」 (누를 수 없음) · 잘못 눌렀을 때 되돌리기는 맨 아래 작은 글씨로 따로
    if (했) {
      var 됨 = el("div", "os-done report", "✓ " + 지금 + " 올림 보고됨" + (p.올림 && p.올림[지금] ? " · " + p.올림[지금] : ""));
      됨.style.cursor = "default"; 됨.style.opacity = ".8";
      c.appendChild(됨);
    } else {
      var 끝 = el("button", "os-done report", "📤 " + 지금 + "에 올리고 보고하기");
      끝.type = "button";
      끝.onclick = function () {
        끝.disabled = true; 끝.textContent = "보내는 중…";
        올렸나(p.id, 지금, true).then(function (닿음) {
          if (!닿음) { 올렸나(p.id, 지금, false); 끝.disabled = false; 끝.textContent = "✗ 못 보냈어요 · 인터넷 확인 뒤 다시 눌러 주세요"; return; }
          보고(p, 지금); 눌림(끝, "✓ 보고했어요! 사장님께 알림 갔어요"); setTimeout(다시, 1500);
        });
      };
      c.appendChild(끝);
    }
    var 지 = el("button", "os-done os-del", "🗑 다 올렸어요 · 목록에서 빼기");
    지.type = "button";
    지.onclick = function () { 지우기(p, 지); };
    c.appendChild(지);
    if (했) {
      var 되 = el("button", "os-sub", "잘못 눌렀어요 · " + 지금 + " 보고 되돌리기");
      되.type = "button";
      되.setAttribute("style", "display:block;margin:14px auto 0;background:none;border:0;color:#777;font-size:12px;text-decoration:underline");
      되.onclick = function () { 올렸나(p.id, 지금, false); 다시(); };
      c.appendChild(되);
    }
    return c;
  }

  // 12/3 영상공방 새 채널 「채널 세팅 꾸러미」 = 채널폰.py 가 목록 「세팅」 칸(이름·핸들·소개·키워드·순서 + 감싼 R2 받기)
  //   채널 폰 = 맨 위에 펼쳐서 · 메인폰 = 접어서 · 「세팅 끝났어요」 누르면 이 폰에선 접힘(hw_set_done_<코드>)
  function 세팅카드(t, ch, 하나만) {
    var 끝키 = "hw_set_done_" + (ch.코드 || ""), 끝남 = 기억(끝키) === "1";
    var d = el("details", "os-card"); d.open = 하나만 && !끝남;
    var 머 = el("summary", "os-title", (끝남 ? "✅ " : "🛠 ") + "채널 세팅 꾸러미 · " + (t.이름 || ch.채널 || ""));
    머.style.cssText = "cursor:pointer;list-style:none"; d.appendChild(머);
    d.appendChild(el("div", "os-sub", [t.나라, t.언어, t.카테고리].filter(Boolean).join(" · ")));
    var 산 = t.받기 && t.받기.끝 && new Date(t.받기.끝.replace(" ", "T") + ":00").getTime() > Date.now() && 기억("hw_r2_" + 열쇠());
    function 받기(c글, 글, 큰) {
      var a = el("a", 큰 ? "os-big" : "os-copy", 글 + " (준비 중…)");
      a.href = "#"; a.target = "_blank"; a.rel = "noopener noreferrer"; a.setAttribute("referrerpolicy", "no-referrer");
      if (!큰) a.style.cssText = "display:block;text-align:center;text-decoration:none";
      a.onclick = function (ev) { if (a.getAttribute("href") === "#") ev.preventDefault(); };
      d.appendChild(a);
      받기풀기(c글).then(function (u) { a.href = u; a.textContent = 글; }).catch(function () { a.textContent = 글 + " · 안 됨(드라이브 폴더로)"; a.style.opacity = ".55"; });
    }
    if (산) {
      var 그 = t.받기.그림 || {};
      if (그.로고) 받기(그.로고, "🖼 프로필 사진(로고) 받기", true);
      if (그.배너) 받기(그.배너, "🖼 배너 그림 받기", false);
      if (t.받기.c) 받기(t.받기.c, "📦 꾸러미 통째(zip) 받기", false);
      d.appendChild(el("div", "os-sub", "바로 받기 되는 때: " + t.받기.끝.slice(5).replace("-", "/") + " 까지(지나도 PC 가 저절로 새로 걸어요)" + (아이폰 ? " · 그림은 길게 눌러 「사진에 저장」" : "")));
    } else d.appendChild(el("div", "os-sub", "이 폰은 아직 받기열쇠가 없어요 · 이 채널 새 링크(끝 #r=)를 한 번 열면 받기 단추가 떠요"));
    var 칸들 = [["채널 이름", t.이름]];
    (t.핸들들 || []).forEach(function (h, i) { 칸들.push(["핸들 " + (i + 1) + "순위", h]); });
    칸들.push(["소개 글(설명)", t.소개], ["키워드", t.키워드], ["배너 한 줄", t.배너글]);
    칸들.forEach(function (x) {
      if (!x[1]) return;
      var b = el("button", "os-copy"); b.type = "button";
      b.appendChild(el("b", null, "복사")); b.appendChild(document.createTextNode(x[0]));
      var 보 = el("div", "os-txt", x[1]), m = el("div", "os-msg");
      b.onclick = function () { 복사(x[1], m, b); };
      d.appendChild(b); d.appendChild(보); d.appendChild(m);
    });
    if (t.순서) { var 순 = el("div", "os-txt", t.순서); 순.style.whiteSpace = "pre-line"; d.appendChild(el("div", "os-sub", "📋 폰으로 세팅하는 순서")); d.appendChild(순); }
    var 끝 = el("button", "os-done" + (끝남 ? "" : " report"), 끝남 ? "↩ 「세팅 끝」 지우기" : "✅ 이 채널 세팅 끝났어요");
    끝.type = "button";
    끝.onclick = function () { 기억(끝키, 끝남 ? "0" : "1"); 다시(); };
    d.appendChild(끝);
    return d;
  }
  var 세팅폴더 = "0_채널세팅";

  function 채널칸(ch, 하나만) {
    var s = el("section", "os-ch");
    var h = el("div", "os-chhead");
    var 이름 = el("div", "os-chname", ch.채널 || ch.코드 || "채널");
    var 편들 = 남은편(ch);
    var 안올 = 0; 편들.forEach(function (p) { 그곳들(p).forEach(function (g) { if (!올렸나(p.id, g)) 안올++; }); });
    var 곁 = el("div", "os-sub", [ch.결, ch.폰, "영상 " + 편들.length + "편", 편들.length ? "안 올린 곳 " + 안올 : ""].filter(Boolean).join(" · "));
    var 왼 = el("div"); 왼.appendChild(이름); 왼.appendChild(곁);
    h.appendChild(왼);
    // 12/17 사장님 「드라이브로 폴더 열기 없애」 = 채널 머리 「📂 폴더」(구글 드라이브) 단추 ✗ · 폰카드는 R2 로만
    s.appendChild(h);
    if (ch.세팅) s.appendChild(세팅카드(ch.세팅, ch, 하나만));
    if (!편들.length) s.appendChild(el("div", "os-empty", "지금 올릴 영상이 없어요"));
    편들.forEach(function (p) { s.appendChild(편카드(p, ch)); });
    return s;
  }

  // ── 12/22 사장님(한판 방 전달) 「폰에서 채널 추가 · 만들면 바로 전용 폰 카드 링크」 ──
  //   신호 「addch {r,이름,꼴,갈래,곳들}」 → 다리 → ntfy(추가통로) → PC 채널폰.py(10분마다)가 코드·열쇠를 만들고 all.json 「새채널」 에 감싼 주소
  var 메인키 = "", 추가기다림 = null;
  function 추가대기(v) { if (v === undefined) { try { return JSON.parse(기억("hw_addch") || "[]"); } catch (e) { return []; } } 기억("hw_addch", JSON.stringify(v)); }
  function 새채널줄(x, 칸) {
    var c = el("div", "os-card");
    c.appendChild(el("div", "os-chname", "✅ " + x.이름 + " (" + (x.꼴 || "쇼츠") + ")"));
    c.appendChild(el("div", "os-sub", "만든 때 " + (x.때 || "") + " · 이 주소를 그 채널 폰에서 한 번 열면 그 채널 카드만 보여요"));
    var m = el("div", "os-msg"), 복 = el("button", "os-btn", "🔗 전용 폰 카드 링크 복사"); 복.type = "button";
    복.disabled = true; m.textContent = "링크 푸는 중…";
    받기풀기(x.c).then(function (u) { 복.disabled = false; m.textContent = ""; 복.onclick = function () { 복사(u, m, 복); }; },
      function () { m.textContent = "링크를 못 풀었어요 (메인 링크를 다시 열어 주세요)"; });
    c.appendChild(복); c.appendChild(m); 칸.appendChild(c);
  }
  function 채널추가칸() {
    var s = el("section", "os-ch"), h = el("div", "os-chhead");
    h.appendChild(el("div", "os-chname", "＋ 채널 추가"));
    s.appendChild(h);
    var 열기 = el("button", "os-btn", "＋ 새 채널 만들기"); 열기.type = "button";
    var 폼 = el("div"); 폼.style.display = "none";
    function 칸(이름, 안내) { var w = el("div"); w.style.margin = "6px 0"; w.appendChild(el("div", "os-sub", 이름)); var i = el("input"); i.placeholder = 안내 || ""; i.style.cssText = "width:100%;box-sizing:border-box;padding:9px;border-radius:9px;border:1px solid #555;background:#111;color:#eee;font-size:15px"; w.appendChild(i); 폼.appendChild(w); return i; }
    var 이름칸 = 칸("채널 이름", "예: 끝판K");
    var 꼴 = "쇼츠", 꼴줄 = el("div"); 꼴줄.style.margin = "6px 0";
    var 갈래칸;
    function 꼴그리기() { 꼴줄.innerHTML = ""; ["쇼츠", "롱폼"].forEach(function (g) { 꼴줄.appendChild(칩(g, 꼴 === g, function () { 꼴 = g; 꼴그리기(); 갈래칸.parentNode.style.display = 꼴 === "쇼츠" ? "" : "none"; })); }); }
    폼.appendChild(꼴줄);
    갈래칸 = 칸("쇼츠 갈래(결)", "예: 쇼핑 쇼츠 · 감동 · 동물");
    꼴그리기();
    var 곳들 = ["유튜브"], 곳줄 = el("div"); 곳줄.style.margin = "6px 0";
    function 곳그리기() { 곳줄.innerHTML = ""; 곳줄.appendChild(el("div", "os-sub", "올릴 곳")); ["유튜브", "인스타", "틱톡", "스레드", "페이스북"].forEach(function (g) { 곳줄.appendChild(칩(g, 곳들.indexOf(g) >= 0, function () { var i = 곳들.indexOf(g); if (i >= 0) 곳들.splice(i, 1); else 곳들.push(g); 곳그리기(); })); }); }
    곳그리기(); 폼.appendChild(곳줄);
    var 만들기 = el("button", "os-btn", "만들기"), m = el("div", "os-msg"); 만들기.type = "button";
    만들기.onclick = function () {
      var 이름 = (이름칸.value || "").trim();
      if (!이름) { m.textContent = "채널 이름을 넣어 주세요"; return; }
      if (!자료 || !자료.추가통로) { m.textContent = "아직 준비 중이에요 (PC 가 다음 차례에 통로를 만들어요 · 10분 뒤 다시)"; return; }
      var r = ""; for (var i = 0; i < 10; i++) r += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)];
      var 짐 = { r: r, 이름: 이름, 꼴: 꼴, 갈래: 꼴 === "쇼츠" ? (갈래칸.value || "").trim() : "", 곳들: 곳들.length ? 곳들 : ["유튜브"] };
      만들기.disabled = true; m.textContent = "보내는 중…";
      다리(자료.추가통로, "addch " + JSON.stringify(짐)).then(function (됨) {
        만들기.disabled = false;
        if (!됨) { m.textContent = "못 보냈어요 — 잠시 뒤 다시 눌러 주세요"; return; }
        var 대 = 추가대기(); 대.push({ r: r, 이름: 이름, 때: Date.now() }); 추가대기(대);
        이름칸.value = ""; 갈래칸.value = "";
        m.textContent = "✓ 보냈어요 · PC 가 만들면 여기에 전용 링크가 떠요(보통 10분 안 · 화면을 켜 두면 저절로)";
        기다리기();
      });
    };
    폼.appendChild(만들기); 폼.appendChild(m);
    열기.onclick = function () { 폼.style.display = 폼.style.display === "none" ? "" : "none"; };
    s.appendChild(열기); s.appendChild(폼);
    var 결 = el("div"), 대 = 추가대기(), 받은 = (자료 && 자료.새채널) || [];
    대.forEach(function (x) { if (Date.now() - x.때 < 864e5 && !받은.some(function (y) { return y.r === x.r; })) 결.appendChild(el("div", "os-sub", "⏳ 「" + x.이름 + "」 만드는 중 · 보통 10분 안")); });
    받은.slice().reverse().forEach(function (x) { 새채널줄(x, 결); });
    s.appendChild(결);
    return s;
  }
  function 기다리기() {
    if (추가기다림 || !메인키) return;
    var 번 = 0;
    추가기다림 = setInterval(function () {
      번++;
      var 대 = 추가대기();
      if (!대.length || 번 > 20) { clearInterval(추가기다림); 추가기다림 = null; return; }
      fetch(raw(메인키 + "/all.json")).then(function (r) { return r.json(); }).then(function (d) {
        var 받은 = d.새채널 || [], 남 = 대.filter(function (x) { return !받은.some(function (y) { return y.r === x.r; }) && Date.now() - x.때 < 864e5; });
        if (남.length !== 대.length) { 추가대기(남); 자료.새채널 = 받은; 자료.추가통로 = d.추가통로 || 자료.추가통로; 다시(); }
      }).catch(function () {});
    }, 60000);
  }

  var 자료 = null, 판 = null, 하나 = false, 보는꼴 = "숏츠";   // 12/3 사장님 「채널숏츠 옆에 채널롱폼 메뉴」 = 메인폰 아래 메뉴가 꼴로 나눔
  function 롱폼채널(ch) { return ch.꼴 === "롱폼" || (ch.편 || []).some(function (p) { return p.꼴 === "롱폼"; }); }
  function 다시() {
    if (!판 || !자료) return;
    var y = window.scrollY;
    판.innerHTML = "";
    var 채널들 = 하나 ? [자료] : (자료.채널들 || []).filter(function (ch) { return (보는꼴 === "롱폼") === 롱폼채널(ch); });
    if (!하나 && !채널들.length) 판.appendChild(el("div", "os-empty", 보는꼴 === "롱폼" ? "아직 롱폼 채널이 없어요" : "아직 숏츠 채널이 없어요"));
    if (!하나) {
      var 줄 = el("div", "os-jump");
      채널들.forEach(function (ch, i) {
        var a = el("a", "os-chip", (ch.채널 || ch.코드) + " " + 남은편(ch).length); a.href = "#os-ch-" + i; 줄.appendChild(a);
      });
      판.appendChild(줄);
    }
    채널들.forEach(function (ch, i) { var s = 채널칸(ch, 하나); s.id = "os-ch-" + i; 판.appendChild(s); });
    if (!하나) 판.appendChild(채널추가칸());               // 12/22 메인폰 맨 아래 「＋ 채널 추가」
    window.scrollTo(0, y);
  }

  // ── 12/3 🆕 HW롱폼 「스캐너」 = 한판 롱폼 스캐너(갈래마다) · 카드 = 해외쇼츠 스캐너 틀(링크 복사 · 원본 · 채널 방문) ──
  //   자료 = 채널폰.py 가 cp 가지 <메인 열쇠>/scan/목록.json · scan/<n>.json 에 올림(20시간마다 새로)
  var 스캔 = { 판: null, 목록: null, 자료: {}, 갈래: "", 거름: "", 말: "" };
  try { 스캔.갈래 = sessionStorage.getItem("hw_scan_kind") || ""; } catch (e) {}
  function 숫(n) { n = +n || 0; if (n >= 1e8) return (n / 1e8).toFixed(1).replace(/\.0$/, "") + "억"; if (n >= 1e4) return (n / 1e4).toFixed(n >= 1e5 ? 0 : 1).replace(/\.0$/, "") + "만"; return n.toLocaleString(); }
  function 길이(s) { s = +s || 0; var m = Math.round(s / 60); return m >= 60 ? Math.floor(m / 60) + "시간 " + (m % 60) + "분" : m + "분"; }
  var 말이름 = { ko: "🇰🇷 한국어", en: "🇺🇸 영어", ja: "🇯🇵 일본어" };
  var 크레딧글 = { "저렴": "💰 크레딧 저렴", "보통": "💳 크레딧 보통", "비쌈": "💸 크레딧 비쌈" };   // 12/5 한판 스캐너 「크레딧」 칸
  function 칩(글, 켬, 할일) { var a = el("button", "os-chip" + (켬 ? " on" : ""), 글); a.type = "button"; a.onclick = 할일; return a; }
  function 딱(글, 꼴) { return el("span", "sc-b" + (꼴 ? " " + 꼴 : ""), 글); }
  function 고리(글, 주소) { var a = el("a", "os-btn", 글); a.href = 주소 || "#"; a.target = "_blank"; a.rel = "noopener"; return a; }
  function 영상카드(r) {
    var c = el("div", "os-card");
    var 줄 = el("div", "sc-row");
    var 그 = el("img"); 그.loading = "lazy"; 그.alt = ""; 그.src = String(r.썸네일 || "").replace("maxresdefault", "mqdefault"); 줄.appendChild(그);
    var 글 = el("div"); 글.style.minWidth = "0";
    글.appendChild(el("div", "sc-t", r.제목 || ""));
    if (r.제목_한국어 && r.말 && r.말 !== "ko") 글.appendChild(el("div", "os-sub", "🇰🇷 " + r.제목_한국어));   // 12/5 외국 영상 = 한국어 번역 제목
    글.appendChild(el("div", "os-sub", [(r.채널 || "") + (r.채널_한국어 && r.말 !== "ko" ? "(" + r.채널_한국어 + ")" : "") + (r.구독 ? " · 구독 " + 숫(r.구독) : ""), "조회 " + 숫(r.조회), 길이(r.길이초), (r.올린지일 != null ? r.올린지일 + "일 전" : r.올린때 || "")].filter(Boolean).join(" · ")));
    if (r.스타일) 글.appendChild(el("div", "os-sub", "🎨 " + r.스타일));
    줄.appendChild(글); c.appendChild(줄);
    var 배 = el("div");
    if (r.크레딧) 배.appendChild(딱(크레딧글[r.크레딧] || ("💰 " + r.크레딧), r.크레딧 === "저렴" ? "n" : (r.크레딧 === "비쌈" ? "r" : "")));   // 12/5 kie 크레딧(저렴·보통·비쌈)
    if (r.배수) 배.appendChild(딱("🔥 평소의 " + r.배수 + "배", r.급 >= 3 ? "r" : "y"));
    if (r.씨앗) 배.appendChild(딱("⭐ 레퍼런스", "y"));
    if (r.신흥) 배.appendChild(딱("🌱 신흥", "n"));
    if (r.말 && r.말 !== "ko") 배.appendChild(딱(말이름[r.말] || r.말));
    c.appendChild(배);
    var 단 = el("div", "sc-btns"), m = el("div", "os-msg");
    var 복 = el("button", "os-btn", "🔗 링크 복사"); 복.type = "button"; 복.onclick = function () { 복사(r.주소, m, 복); };
    단.appendChild(복); 단.appendChild(고리("▶ 원본", r.주소)); 단.appendChild(고리("📺 채널 방문", r.채널주소));
    c.appendChild(단); c.appendChild(m);
    return c;
  }
  function 채널카드(h) {
    var c = el("div", "os-card");
    var 줄 = el("div", "sc-row");
    if (h.썸네일) { var 그 = el("img", "sc-ch"); 그.loading = "lazy"; 그.alt = ""; 그.src = h.썸네일; 줄.appendChild(그); }
    var 글 = el("div"); 글.style.minWidth = "0";
    글.appendChild(el("div", "sc-t", "📺 " + (h.채널 || h.id) + (h.채널_한국어 && h.말 && h.말 !== "ko" ? " (" + h.채널_한국어 + ")" : "")));
    if (h.스타일) 글.appendChild(el("div", "os-sub", "🎨 " + h.스타일));
    글.appendChild(el("div", "os-sub", ["구독 " + 숫(h.구독), "영상 " + 숫(h.영상수), "떡상 " + (h.떡상수 || 0) + "편", "평소 " + 숫(h.가운데조회) + "회", h.만든날 ? h.만든날.slice(0, 4) + "년 개설" : ""].filter(Boolean).join(" · ")));
    줄.appendChild(글); c.appendChild(줄);
    var 배 = el("div");
    if (h.크레딧) 배.appendChild(딱(크레딧글[h.크레딧] || ("💰 " + h.크레딧), h.크레딧 === "저렴" ? "n" : (h.크레딧 === "비쌈" ? "r" : "")));
    if (h.씨앗) 배.appendChild(딱("⭐ 레퍼런스", "y"));
    if (h.신흥) 배.appendChild(딱("🌱 신흥", "n"));
    if (h.말 && h.말 !== "ko") 배.appendChild(딱(말이름[h.말] || h.말));
    if (h.찾은곳 && !h.씨앗) 배.appendChild(딱(h.찾은곳));
    c.appendChild(배);
    var 단 = el("div", "sc-btns"); 단.appendChild(고리("📺 채널 방문", h.주소)); c.appendChild(단);
    return c;
  }
  function 스캔그리기() {
    var 판 = 스캔.판; if (!판) return;
    판.innerHTML = "";
    var 갈들 = (스캔.목록 && 스캔.목록.갈래들) || [];
    if (!갈들.length) { 판.appendChild(el("div", "os-empty", "스캐너 자료가 아직 없어요 — 한판 스캐너가 돌고 나면 저절로 떠요")); return; }
    var 지금 = 갈들.filter(function (g) { return g.갈래 === 스캔.갈래; })[0] || 갈들[0];
    if (갈들.length > 1) {                                   // 갈래(지식 · 운동 …)가 늘면 고르는 줄
      var g줄 = el("div", "os-jump");
      var 갈이름 = { "크레딧하": "💰 크레딧 하(저렴)", "크레딧중": "💳 크레딧 중(보통)", "크레딧상": "💸 크레딧 상(비쌈)" };   // 12/5 한판 크레딧 상·중·하
      갈들.forEach(function (g) { g줄.appendChild(칩(갈이름[g.갈래] || g.갈래, g === 지금, function () { 스캔.갈래 = g.갈래; try { sessionStorage.setItem("hw_scan_kind", g.갈래); } catch (e) {} 스캔그리기(); })); });
      판.appendChild(g줄);
    }
    var d = 스캔.자료[지금.파일];
    if (!d) {
      판.appendChild(el("div", "os-empty", "불러오는 중…"));
      fetch(raw(열쇠() + "/scan/" + 지금.파일)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { 스캔.자료[지금.파일] = j; 스캔그리기(); })
        .catch(function () { 판.innerHTML = '<div class="os-empty">스캐너를 못 불러왔어요 — 잠시 뒤 다시 열어 주세요</div>'; });
      return;
    }
    var 줄들 = d.줄 || [], 채널들 = d.채널들 || [];
    판.appendChild(el("div", "os-sub", "🔭 " + 지금.갈래 + " · " + (d.설명 || "") + " · " + (d.때 || "") + " 기준 · 떡상 " + (d.줄수 || 줄들.length) + "편 · 채널 " + (d.채널수 || 채널들.length) + "곳(레퍼런스 " + (d.씨앗수 || 0) + ")"));
    var 거 = [["", "전체", 줄들.length], ["씨앗", "⭐ 레퍼런스", 줄들.filter(function (r) { return r.씨앗; }).length], ["신흥", "🌱 신흥", 줄들.filter(function (r) { return r.신흥; }).length], ["급3", "🔥 10배↑", 줄들.filter(function (r) { return r.급 >= 3; }).length], ["저렴", "💰 크레딧 저렴", 줄들.filter(function (r) { return r.크레딧 === "저렴"; }).length], ["채널", "📺 채널 창고", 채널들.length]];
    if (!거[4][2]) 거.splice(4, 1);                          // 12/5 크레딧 칸이 없는 갈래는 칩 숨김
    var f줄 = el("div", "os-jump");
    거.forEach(function (x) { f줄.appendChild(칩(x[1] + " " + x[2], 스캔.거름 === x[0], function () { 스캔.거름 = x[0]; 스캔그리기(); })); });
    판.appendChild(f줄);
    var 말들 = []; (스캔.거름 === "채널" ? 채널들 : 줄들).forEach(function (r) { if (r.말 && 말들.indexOf(r.말) < 0) 말들.push(r.말); });
    if (말들.length > 1) {
      var l줄 = el("div", "os-jump");
      [""].concat(말들).forEach(function (k) { l줄.appendChild(칩(k ? (말이름[k] || k) : "🌐 모든 말", 스캔.말 === k, function () { 스캔.말 = k; 스캔그리기(); })); });
      판.appendChild(l줄);
    }
    var 말맞음 = function (r) { return !스캔.말 || r.말 === 스캔.말; };
    if (스캔.거름 === "채널") {
      var 창 = 채널들.filter(말맞음);
      if (!창.length) 판.appendChild(el("div", "os-empty", "이 조건엔 채널이 없어요"));
      창.slice(0, 200).forEach(function (h) { 판.appendChild(채널카드(h)); });
      return;
    }
    var s = 줄들.filter(function (r) { return 말맞음(r) && (!스캔.거름 || (스캔.거름 === "급3" ? r.급 >= 3 : 스캔.거름 === "저렴" ? r.크레딧 === "저렴" : r[스캔.거름])); });
    if (!s.length) 판.appendChild(el("div", "os-empty", "이 조건엔 영상이 없어요"));
    s.slice(0, 150).forEach(function (r) { 판.appendChild(영상카드(r)); });
    if (s.length > 150) 판.appendChild(el("div", "os-empty", "위 150편까지 보여요(전체 " + s.length + "편)"));
  }

  // ── 12/22 🌏 한판 조종 1단계(한판 방 꼴 · C:\HW한판\앱\폰조종.py 맨 위) ──
  //   폰 → 다리 → ntfy <한판 통로> 「hp <서명32> <명령 json>」 · 서명 = HMAC-SHA256(한판 열쇠 글, 명령 json) 16진 앞 32자
  //   한판 → R2 상태·스캐너 → (R2 는 사이트 읽기 막힘) PC 채널폰.py 가 10분마다 cp 가지 <메인 열쇠>/hp/ 로 옮김
  var 한 = { 판: null, 통로: "", 열쇠: "", 상태: null, 스캔: null, 스탭: "쇼츠", 갈래: "", 굽기: "롱폼", 엔진: "1", 후보n: "" };
  function 풀글(c) {
    var 키 = 기억("hw_r2_" + 열쇠());
    if (!키 || !c || !window.crypto || !crypto.subtle) return Promise.reject(new Error("열쇠 없음"));
    var s = c.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "=";
    var 판 = Uint8Array.from(atob(s), function (ch) { return ch.charCodeAt(0); });
    var 키판 = new Uint8Array(키.match(/../g).map(function (h) { return parseInt(h, 16); }));
    return crypto.subtle.importKey("raw", 키판, "AES-GCM", false, ["decrypt"]).then(function (k) {
      return crypto.subtle.decrypt({ name: "AES-GCM", iv: 판.slice(0, 12) }, k, 판.slice(12));
    }).then(function (x) { return new TextDecoder().decode(x); });
  }
  function 한보낸(v) { if (v === undefined) { try { return JSON.parse(기억("hw_hp_sent") || "[]"); } catch (e) { return []; } } 기억("hw_hp_sent", JSON.stringify(v.slice(-15))); }
  function 한명령(c, a, m) {
    if (!한.통로 || !한.열쇠) { if (m) m.textContent = "아직 한판 통로가 없어요(PC 가 다음 차례에 실어요 · 10분 뒤)"; return Promise.resolve(false); }
    var n = ""; for (var i = 0; i < 12; i++) n += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)];
    var 글 = JSON.stringify({ t: Math.floor(Date.now() / 1000), n: n, c: c, a: a || {} }), en = new TextEncoder();
    return crypto.subtle.importKey("raw", en.encode(한.열쇠), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
      .then(function (k) { return crypto.subtle.sign("HMAC", k, en.encode(글)); })
      .then(function (b) {
        var 서 = Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("").slice(0, 32);
        var 몸 = "hp " + 서 + " " + 글;
        if (몸.length > 400) { if (m) m.textContent = "글이 너무 길어요(400자 안) — 요청·대본을 줄여 주세요"; return false; }
        if (m) m.textContent = "보내는 중… (구글 다리 · 길면 1분 · 화면을 끄지 마세요)";
        return 다리(한.통로, 몸).then(function (됨) {
          if (됨) { var v = 한보낸(); v.push({ n: n, c: c, 때: Date.now(), 글: (a && (a.제목 || a.링크 || a.id)) || "" }); 한보낸(v); }
          var 말 = 됨 ? "✓ 「" + c + "」 보냈어요 · 한판에 닿기까지 1~2분 · 답은 「③ 보낸 명령」 에(화면 갱신은 최대 10분)" : "「" + c + "」 못 보냈어요 — 잠시 뒤 다시";
          if (m) m.textContent = 말;
          한.말 = 말; if (됨 && m && !document.body.contains(m)) 한그리기();
          return 됨;
        });
      });
  }
  function 한칸(이름) { var s = el("section", "os-ch"), h = el("div", "os-chhead"); h.appendChild(el("div", "os-chname", 이름)); s.appendChild(h); return s; }
  function 한입력(안내, 꼴) { var i = el(꼴 === "area" ? "textarea" : "input"); i.placeholder = 안내; i.style.cssText = "width:100%;box-sizing:border-box;margin:5px 0;padding:10px;border-radius:9px;border:1px solid #555;background:#111;color:#eee;font:inherit;font-size:15px" + (꼴 === "area" ? ";min-height:60px" : ""); return i; }
  function 한단(글, 할일) { var b = el("button", "os-btn", 글); b.type = "button"; b.onclick = 할일; return b; }
  function 한답(n) { return ((한.상태 && 한.상태.답) || []).filter(function (x) { return x.n === n; })[0]; }
  function 한그리기() {
    var d = 한.판; if (!d) return;
    var y = d.scrollTop; d.innerHTML = "";
    var 안 = el("div"); 안.style.padding = "10px 12px 30px"; d.appendChild(안);
    var 상 = 한.상태 || {};
    var 머 = 한칸("🌏 한판 조종");
    머.appendChild(el("div", "os-sub", (상.한판켜짐 ? "🟢 한판 켜짐" : "⚪ 한판 꺼짐(또는 소식 없음)") + (상.때 ? " · 상태 " + 상.때 : "") + " · 누른 뒤 한판에 닿기까지 1~2분 · " + (상.빠름 ? "굽기 줄·답은 1분마다 새로(편 목록·예약·설정은 최대 10분)" : "이 화면 상태는 최대 10분 늦어요")));
    if (한.말) 머.appendChild(el("div", "os-msg", 한.말));
    머.appendChild(한단("↻ 새로 읽기", function () { 한읽기(true); }));
    var 새m = el("div", "os-msg");
    머.appendChild(한단("📡 한판에 지금 상태 보내라고 하기", function () { 한명령("새로고침", {}, 새m); })); 머.appendChild(새m);
    if (상.알림) 머.appendChild(el("div", "os-sub", "🔔 " + (typeof 상.알림 === "string" ? 상.알림 : JSON.stringify(상.알림))));
    안.appendChild(머);
    // ① 링크 넣고 굽기
    var 굽 = 한칸("① 링크 넣고 굽기"), 링 = 한입력("영상 링크(유튜브·틱톡 …)");
    링.value = 한.링 || ""; 링.oninput = function () { 한.링 = 링.value; };
    var 고줄 = el("div"); 고줄.style.margin = "6px 0";
    ["롱폼", "바로굽기", "해짜"].forEach(function (g) { 고줄.appendChild(칩(g, 한.굽기 === g, function () { 한.굽기 = g; 한그리기(); })); });
    굽.appendChild(링); 굽.appendChild(고줄);
    var 요, 길, 채, gm = el("div", "os-msg");
    if (한.굽기 === "롱폼") { 요 = 한입력("요청(없으면 비움)"); 길 = 한입력("길이(분 · 없으면 비움)"); 길.inputMode = "numeric"; 굽.appendChild(요); 굽.appendChild(길); }
    if (한.굽기 === "바로굽기") {
      var 엔 = el("div"); 엔.appendChild(el("div", "os-sub", "엔진"));
      [["1", "엔진1 영상자동화"], ["2", "엔진2 통합"], ["3", "엔진3 빠른한판"]].forEach(function (x) { 엔.appendChild(칩(x[1], 한.엔진 === x[0], function () { 한.엔진 = x[0]; 한그리기(); })); });
      채 = 한입력("채널(없으면 비움)"); 굽.appendChild(엔); 굽.appendChild(채);
    }
    굽.appendChild(한단(한.굽기 === "바로굽기" ? "제목 후보 셋 받기" : "굽기 시작", function () {
      var u = (링.value || "").trim(); if (!/^https?:\/\//.test(u)) { gm.textContent = "링크를 넣어 주세요"; return; }
      if (한.굽기 === "롱폼") { var a = { 링크: u }; if (요.value.trim()) a.요청 = 요.value.trim().slice(0, 150); if (+길.value) a.길이분 = +길.value; 한명령("롱폼", a, gm); }
      else if (한.굽기 === "해짜") 한명령("해짜", { 링크: u }, gm);
      else 한명령("바로후보", { 링크: u, 채널: (채.value || "").trim() }, gm).then(function (됨) { if (됨) { var v = 한보낸(); v[v.length - 1].엔진 = 한.엔진; v[v.length - 1].링크 = u; v[v.length - 1].채널 = (채.value || "").trim(); 한보낸(v); } });
    }));
    굽.appendChild(gm); 안.appendChild(굽);
    // ③ 굽기 줄
    var 줄 = 한칸("② 굽기 줄");
    var 도 = 상.도는편;
    줄.appendChild(el("div", "os-sub", 도 ? "▶ 지금: " + (도.이름 || 도.id || "") + (도.단계 ? " · " + 도.단계 : "") + (도.글 ? " · " + 도.글 : "") : "지금 도는 편 없음"));
    var 대 = 상.대기실 || [];
    if (!대.length) 줄.appendChild(el("div", "os-empty", "대기실이 비었어요"));
    대.forEach(function (x) {
      var c = el("div", "os-card");
      c.appendChild(el("div", "os-chname", (x.차례 != null ? x.차례 + ". " : "") + (x.편 || x.id)));
      c.appendChild(el("div", "os-sub", [x.방, x.상태, x.예상분 ? "약 " + x.예상분 + "분" : "", x.메모].filter(Boolean).join(" · ")));
      var m = el("div", "os-msg"), 단 = el("div", "sc-btns");
      ["위", "아래", "맨앞", "다시", "멈춤", "빼기"].forEach(function (동) {
        단.appendChild(한단(동, function () { if (동 === "빼기" && !confirm("「" + (x.편 || x.id) + "」 을 대기실에서 뺄까요?")) return; 한명령("대기실", { id: x.id, 동작: 동 }, m); }));
      });
      c.appendChild(단); c.appendChild(m); 줄.appendChild(c);
    });
    안.appendChild(줄);
    // 12/22 2단계 = 편들(제목 고르기 · 다시 · 멈춤 · 카드 짓기)
    var 편칸 = 한칸("② -2 편들"), 편 = 상.편들 || [];
    if (!편.length) 편칸.appendChild(el("div", "os-empty", "편이 없어요"));
    편.slice(0, 15).forEach(function (p) {
      var c = el("div", "os-card"), m = el("div", "os-msg"), 기 = p.기다림;
      c.appendChild(el("div", "os-chname", (p.다됨 ? "✅ " : 기 ? "⏳ " : "▶ ") + (p.이름 || p.id)));
      c.appendChild(el("div", "os-sub", [p.모양, p.때, 기 && 기.종류 ? "기다림: " + 기.종류 : (typeof 기 === "string" ? 기 : "")].filter(Boolean).join(" · ")));
      if (기 && 기.종류 === "제목고르기" && (기.제목후보 || []).length) {
        c.appendChild(el("div", "os-sub", "제목을 골라 주세요 → 대본 시작"));
        기.제목후보.forEach(function (t) { c.appendChild(한단("✔ " + t, function () { 한명령("제목확정", { id: p.id, 제목: String(t).slice(0, 120) }, m); })); });
      }
      var 단 = el("div", "sc-btns");
      var 단계 = el("select"); ["분석", "대본", "목소리", "장면", "굽기", "완성"].forEach(function (s) { var o = el("option", null, s); o.value = s; 단계.appendChild(o); });
      단계.style.cssText = "padding:8px;border-radius:9px;background:#111;color:#eee;border:1px solid #555";
      단.appendChild(단계);
      단.appendChild(한단("이 단계부터 다시", function () { if (confirm("「" + (p.이름 || p.id) + "」 을 " + 단계.value + " 단계부터 다시 할까요?")) 한명령("편다시", { id: p.id, 단계: 단계.value }, m); }));
      단.appendChild(한단("멈춤", function () { 한명령("편멈춤", { id: p.id }, m); }));
      if (p.다됨) 단.appendChild(한단("📇 카드 짓기", function () { 한.카드편 = 한.카드편 === p.id ? "" : p.id; 한그리기(); }));
      c.appendChild(단);
      if (한.카드편 === p.id) {
        var 롱 = ((한.모두 && 한.모두.채널들) || (자료 && 자료.채널들) || []).filter(function (x) { return x.꼴 === "롱폼"; });
        var 코 = el("select"); 코.style.cssText = 단계.style.cssText;
        롱.forEach(function (x) { var o = el("option", null, x.채널 || x.코드); o.value = x.코드; 코.appendChild(o); });
        var 제 = 한입력("유튜브 제목"); 제.value = p.제목 || "";
        var 이 = 한입력("카드 이름(없으면 비움)"), 꼴 = "까", 꼴줄 = el("div");
        function 꼴그림() { 꼴줄.innerHTML = ""; ["까", "진짜이유"].forEach(function (g) { 꼴줄.appendChild(칩(g, 꼴 === g, function () { 꼴 = g; 꼴그림(); })); }); }
        꼴그림();
        c.appendChild(코); c.appendChild(제); c.appendChild(꼴줄); c.appendChild(이);
        c.appendChild(한단("카드 폴더 짓기", function () {
          if (!코.value || !제.value.trim()) { m.textContent = "채널과 제목을 넣어 주세요"; return; }
          var a = { id: p.id, 코드: 코.value, 제목: 제.value.trim().slice(0, 120), 꼴: 꼴 }; if (이.value.trim()) a.이름 = 이.value.trim().slice(0, 40);
          한명령("카드짓기", a, m);
        }));
        c.appendChild(el("div", "os-sub", "카드 폴더까지만 지어요 · 폰으로 보내기는 썸네일 눈 확인 뒤 총괄이 해요"));
      }
      c.appendChild(m); 편칸.appendChild(c);
    });
    안.appendChild(편칸);
    // 12/22 2단계 = 예약
    var 예칸 = 한칸("② -3 예약"), 예 = 상.예약 || [];
    예.forEach(function (x) {
      var c = el("div", "os-card"), m = el("div", "os-msg"), 단 = el("div", "sc-btns");
      c.appendChild(el("div", "os-chname", x.제목 || x.링크 || x.id));
      c.appendChild(el("div", "os-sub", [x.상태, x.모양, x.엔진 ? "엔진" + x.엔진 : "", x.글].filter(Boolean).join(" · ")));
      ["위", "아래", "맨앞", "다시", "빼기"].forEach(function (동) { 단.appendChild(한단(동, function () { if (동 === "빼기" && !confirm("예약을 뺄까요?")) return; 한명령("예약동작", { id: x.id, 동작: 동 }, m); })); });
      c.appendChild(단); c.appendChild(m); 예칸.appendChild(c);
    });
    if (!예.length) 예칸.appendChild(el("div", "os-empty", "예약이 없어요"));
    var 예링 = 한입력("예약할 영상 링크"), 예제 = 한입력("제목(없으면 비움)"), 예요 = 한입력("요청(없으면 비움)"), 예길 = 한입력("길이(분)"), 예m = el("div", "os-msg");
    예길.inputMode = "numeric";
    [예링, 예제, 예요, 예길].forEach(function (x) { 예칸.appendChild(x); });
    예칸.appendChild(한단("예약 넣기", function () {
      var u = 예링.value.trim(); if (!/^https?:\/\//.test(u)) { 예m.textContent = "링크를 넣어 주세요"; return; }
      var a = { 링크: u }; if (예제.value.trim()) a.제목 = 예제.value.trim().slice(0, 100); if (예요.value.trim()) a.요청 = 예요.value.trim().slice(0, 100); if (+예길.value) a.길이분 = +예길.value;
      if ((상.설정 || {}).기본_모양) a.모양 = 상.설정.기본_모양;
      한명령("예약넣기", a, 예m);
    }));
    예칸.appendChild(예m); 안.appendChild(예칸);
    // 12/22 3단계 = 총괄과 대화 · 설정
    var 대칸 = 한칸("💬 한판 총괄에게 말하기"), 말칸 = 한입력("하고 싶은 말(200자 안)", "area"), 대m = el("div", "os-msg");
    대칸.appendChild(말칸);
    대칸.appendChild(한단("보내기", function () { var t = 말칸.value.trim(); if (!t) return; 한명령("대화", { 말: t.slice(0, 200) }, 대m).then(function (됨) { if (됨) 말칸.value = ""; }); }));
    대칸.appendChild(대m);
    ((상.답 || []).filter(function (x) { return x.c === "대화"; }).slice(-3)).forEach(function (x) { 대칸.appendChild(el("div", "os-card", "🤖 " + (x.글 || ""))); });
    안.appendChild(대칸);
    var 설칸 = 한칸("⚙ 한판 설정"), 설 = 상.설정 || {}, 설m = el("div", "os-msg");
    ["클로드길", "GPT구독길", "제미나이구독길", "GPT먼저", "아침굽기막기", "검수기다림"].forEach(function (k) {
      if (!(k in 설)) return;
      var 줄 = el("div"); 줄.style.margin = "4px 0";
      줄.appendChild(el("span", "os-sub", k + " "));
      줄.appendChild(칩("켬", 설[k] === true, function () { if (설[k] !== true) 한명령("설정", (function () { var o = {}; o[k] = true; return o; })(), 설m); }));
      줄.appendChild(칩("끔", 설[k] === false, function () { if (설[k] !== false) 한명령("설정", (function () { var o = {}; o[k] = false; return o; })(), 설m); }));
      설칸.appendChild(줄);
    });
    ["기본_모양", "목소리_길", "브루성우"].forEach(function (k) {
      if (!(k in 설)) return;
      var 입 = 한입력(k); 입.value = 설[k] == null ? "" : String(설[k]);
      설칸.appendChild(el("div", "os-sub", k)); 설칸.appendChild(입);
      설칸.appendChild(한단(k + " 바꾸기", function () { var o = {}; o[k] = 입.value.trim().slice(0, 60); 한명령("설정", o, 설m); }));
    });
    if (!Object.keys(설).length) 설칸.appendChild(el("div", "os-empty", "설정 값을 아직 못 받았어요"));
    설칸.appendChild(el("div", "os-sub", "켬/끔은 지금 값 · 바꾸면 한판에 닿은 뒤 다음 상태(최대 10분)에 보여요"));
    설칸.appendChild(설m); 안.appendChild(설칸);
    // ④ 보낸 명령 답
    var 답칸 = 한칸("③ 보낸 명령");
    var 보 = 한보낸().slice().reverse();
    if (!보.length) 답칸.appendChild(el("div", "os-empty", "아직 보낸 명령이 없어요"));
    보.forEach(function (x) {
      var 답 = 한답(x.n), c = el("div", "os-card");
      c.appendChild(el("div", "os-chname", x.c + (x.글 ? " · " + String(x.글).slice(0, 40) : "")));
      c.appendChild(el("div", "os-sub", new Date(x.때).toLocaleString("ko-KR") + " · " + (답 ? (답.됨 ? "✅ 됨" : "❌ 안 됨") + (답.글 ? " · " + 답.글 : "") : "⏳ 아직 답 없음(1~2분 + 화면 최대 10분)")));
      if (답 && 답.후보 && 답.후보.length && x.c === "바로후보") {
        var m = el("div", "os-msg");
        답.후보.forEach(function (t) { var 제 = typeof t === "string" ? t : (t.제목 || JSON.stringify(t)); c.appendChild(한단("이 제목으로 굽기: " + 제, function () { 한명령("바로시작", { 엔진: x.엔진 || "1", 제목: 제, 링크: x.링크 || "", 채널: x.채널 || "" }, m); })); });
        c.appendChild(m);
      }
      답칸.appendChild(c);
    });
    안.appendChild(답칸);
    // ⑤ 스캐너
    var 스 = 한칸("④ 스캐너 · 이걸로 만들기"), sc = 한.스캔;
    if (!sc) 스.appendChild(el("div", "os-empty", "스캐너 자료를 아직 못 받았어요"));
    else {
      var 탭 = el("div"); 탭.style.margin = "6px 0";
      ["쇼츠", "롱폼"].forEach(function (g) { 탭.appendChild(칩(g, 한.스탭 === g, function () { 한.스탭 = g; 한.갈래 = ""; 한그리기(); })); });
      스.appendChild(탭);
      var 묶 = (sc[한.스탭 === "쇼츠" ? "쇼츠" : "롱폼"]) || {}, 키들 = Object.keys(묶);
      var 이름표 = {}; (sc.본부갈래 || []).forEach(function (g) { 이름표[g.키] = g.이름; });
      if (!한.갈래 || 키들.indexOf(한.갈래) < 0) 한.갈래 = 키들[0] || "";
      var 갈 = el("div"); 갈.style.margin = "4px 0 8px";
      키들.forEach(function (k) { 갈.appendChild(칩(이름표[k] || k, 한.갈래 === k, function () { 한.갈래 = k; 한그리기(); })); });
      스.appendChild(갈);
      (묶[한.갈래] || []).slice(0, 40).forEach(function (r) {
        var 쇼 = 한.스탭 === "쇼츠", 주 = 쇼 ? "https://www.youtube.com/shorts/" + r.id : "https://www.youtube.com/watch?v=" + r.id;
        var c = el("div", "os-card");
        c.appendChild(el("div", "sc-t", r.제목 || ""));
        if (r.뜻 || r.원제) c.appendChild(el("div", "os-sub", r.뜻 || r.원제));
        c.appendChild(el("div", "os-sub", [r.채널, r.조회 ? "조회 " + 숫(r.조회) : "", r.배수 ? "🔥 " + r.배수 + "배" : "", r.나라 || r.말 || "", r.길이초 ? 길이(r.길이초) : "", r.올린때 || ""].filter(Boolean).join(" · ")));
        var m = el("div", "os-msg"), 단 = el("div", "sc-btns");
        단.appendChild(고리("▶ 보기", 주));
        if (쇼) 단.appendChild(한단("이걸로 해짜", function () { 한명령("해짜", { 링크: 주 }, m); }));
        else { 단.appendChild(한단("이걸로 롱폼", function () { 한명령("롱폼", { 링크: 주 }, m); })); 단.appendChild(한단("바로굽기 제목 받기", function () { 한명령("바로후보", { 링크: 주, 채널: "" }, m).then(function (됨) { if (됨) { var v = 한보낸(); v[v.length - 1].엔진 = 한.엔진; v[v.length - 1].링크 = 주; 한보낸(v); } }); })); }
        c.appendChild(단); c.appendChild(m); 스.appendChild(c);
      });
      if (sc.때) 스.appendChild(el("div", "os-sub", "스캐너 " + sc.때));
    }
    안.appendChild(스);
    d.scrollTop = y;
  }
  function 한읽기(강제) {
    var k = 열쇠(); if (!k) { 한.판.innerHTML = '<div class="os-empty">메인 링크로 연 폰에서만 보여요</div>'; return; }
    fetch(raw(k + "/all.json")).then(function (r) { return r.json(); }).then(function (a) {
      var h = a.한판 || {}; 한.모두 = a;
      return Promise.all([h.통로 ? 풀글(h.통로) : "", h.열쇠 ? 풀글(h.열쇠) : "", h.상태통로 ? 풀글(h.상태통로) : ""]).then(function (x) { 한.통로 = x[0]; 한.열쇠 = x[1]; 한.상태통로 = x[2]; }, function () {});
    }).catch(function () {}).then(function () {
      return Promise.all([
        fetch(raw(k + "/hp/state.json")).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
        (강제 || !한.스캔) ? fetch(raw(k + "/hp/scan.json")).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }) : Promise.resolve(한.스캔)
      ]);
    }).then(function (x) { 한.상태 = x[0]; 한.스캔 = x[1]; 한빠른(); });
  }
  // 12/22 한판 짧은 상태 = ntfy <상태통로> 마지막 「hs <json>」(1분마다 · 바뀔 때만 올라옴) → cp state.json(최대 10분 늦음) 위에 덮음
  function 한빠른() {
    if (!한.상태통로) { 한그리기(); return; }
    fetch("https://ntfy.sh/" + 한.상태통로 + "/json?poll=1&since=4h", { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (t) {
      var 끝 = null;
      t.split(String.fromCharCode(10)).forEach(function (l) { try { var j = JSON.parse(l); if (j.message && j.message.indexOf("hs ") === 0) 끝 = JSON.parse(j.message.slice(3)); } catch (e) {} });
      if (끝) {
        var 상 = 한.상태 = 한.상태 || {};
        if (/^\d\d-\d\d /.test(String(끝.때 || ""))) 끝.때 = new Date().getFullYear() + "-" + 끝.때;   // 한판 짧은 상태 때 = 「MM-DD HH:MM:SS」 → 해 붙여 견줌
        if (!상.때 || String(끝.때 || "") >= String(상.때)) {
          상.한판켜짐 = !!끝.켜짐; 상.도는편 = 끝.도는편 || null; 상.때 = 끝.때 || 상.때;
          if (끝.대기실) { var 옛 = {}; (상.대기실 || []).forEach(function (x) { 옛[x.id] = x; }); 상.대기실 = 끝.대기실.map(function (x) { var o = 옛[x.id] || {}; for (var k in x) o[k] = x[k]; return o; }); }
          if (끝.답) { var 있 = {}; (상.답 || []).forEach(function (x) { 있[x.n] = x; }); 끝.답.forEach(function (x) { 있[x.n] = x; }); 상.답 = Object.keys(있).map(function (n) { return 있[n]; }); }
          상.빠름 = true;
        }
      }
    }).catch(function () {}).then(한그리기);
  }
  function 한판판(d, 옛주소) {
    if (한.판 === d && d.dataset.on === "1") { 한읽기(false); return; }
    한.판 = d; d.dataset.on = "1";
    d.innerHTML = '<div class="os-empty">한판 상태 불러오는 중…</div>';
    한읽기(true);
    if (!한.돎) { 한.번 = 0; 한.돎 = setInterval(function () {
      var a = document.activeElement;
      if (!(한.판 && !한.판.hidden) || (a && 한.판.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) return;   // 치는 중엔 다시 그리지 않음
      한.번++;
      if (한.번 % 5 === 0) 한읽기(false); else 한빠른();          // 1분마다 짧은 상태(ntfy) · 5분마다 전체(cp)
    }, 60000); }
  }

  window.HW숏츠 = {
    한판: 한판판,
    열쇠: 열쇠,
    스캐너: function (판칸) {
      스캔.판 = 판칸;
      if (!열쇠()) { 판칸.innerHTML = '<div class="os-empty">메인 링크로 연 폰에서만 보여요</div>'; return; }
      판칸.innerHTML = '<div class="os-empty">불러오는 중…</div>';
      fetch(raw(열쇠() + "/scan/" + encodeURIComponent("목록.json"))).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { 스캔.목록 = j; 스캔.자료 = {}; 스캔그리기(); })
        .catch(function () { 스캔.목록 = { 갈래들: [] }; 스캔그리기(); });
    },
    꼴: function (m) { 보는꼴 = m === "롱폼" ? "롱폼" : "숏츠"; 다시(); },
    열기: function (k, 판칸, 머리) {
      판 = 판칸;
      판.innerHTML = '<div class="os-empty">불러오는 중…</div>';
      // 메인폰 열쇠면 all.json · 아니면 그 채널 list.json
      fetch(raw(k + "/all.json")).then(function (r) {
        if (r.ok) return r.json().then(function (d) { 하나 = false; 메인으로(k); 메인키 = k; setTimeout(기다리기, 0); return d; });   // 모두 열쇠 = 이 폰은 메인으로 굳힘
        return fetch(raw(k + "/list.json")).then(function (r2) { if (!r2.ok) throw new Error(r2.status); 하나 = true; return r2.json(); });
      }).then(function (d) {
        자료 = d;
        편표 = {}; 채널표 = {};
        (하나 ? [d] : (d.채널들 || [])).forEach(function (c) { (c.편 || []).forEach(function (p) { 편표[p.id] = p; 채널표[p.id] = c; }); });
        if (하나 && d.코드) 채널얼굴(d.코드, d.채널 || "채널");
        if (머리) 머리(하나 ? (d.채널 || "채널") : "숏츠 · 채널 " + (d.채널들 || []).length + "개", 하나);
        다시();
        if (!하나) 새신호(d.채널들 || [], 다시);
      }).catch(function () { 판.innerHTML = '<div class="os-empty">목록을 못 불러왔어요 — 잠시 뒤 다시 열어 주세요</div>'; });
    }
  };
})();
