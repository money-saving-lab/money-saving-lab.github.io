// 🎨 쇼츠 템플릿 고르기 (2026-12-26 · 사장님 「폰에서도 템플릿 고르고 · 글자색 정도는 내가 선택할 수 있게」)
//  한판폰.js(「한 번에 굽기」)와 OM2폰.js(「만들기」)가 같이 쓰는 고르기 판 · 템플릿 열 가지 값 = 한판 쇼츠틀.py 에서 뽑은 것(HW이사\한판돕기_1222\OM2용_쇼츠템플릿_1226\템플릿.json)
//  그림은 싣지 않고 색·띠·딱지 값으로 폰에서 바로 그림(한판 답을 기다리지 않음 · 색을 바꾸면 그 자리에서 바뀜) · 진짜 한 장은 한판폰의 「진짜 한 장 미리 보기」 로
//  쓰는 법 = HW틀.고르기(곳, 고른, 바뀜, 옵션) · 고른 = {템플릿:"", 색:"", 크기:""}(이 판이 그 칸을 바꿈) · 옵션 = {덧:[[키,이름,한줄]…](맨 앞 덧 타일), 크기칸:true}
(function () {
  "use strict";
  // [키, 이름, 한줄, 띠, 첫 줄 색, 둘째 줄 색, 제목 테, 첫 줄 뒤, 둘째 줄 형광, 자막 색, 자막 테, 자막 상자, 자막 강조, 딱지, 기울임]
  var 템플릿 = [
    ["시네마블랙", "시네마 블랙", "위아래 검은 띠 · 흰 제목에 노랑 한 줄", "#0B0B0F", "#FFFFFF", "#FFE14D", "", "", "", "#FFFFFF", "#000000", "", "#FFE14D", "", 0],
    ["화이트매거진", "화이트 매거진", "흰 띠 · 검정 제목에 빨강 한 줄", "#FFFFFF", "#111111", "#E8261C", "#FFFFFF", "", "", "#111111", "#FFFFFF", "", "#E8261C", "", 0],
    ["속보레드", "속보 레드", "빨간 띠 · 속보 딱지 · 상자 자막", "#D7191F", "#FFFFFF", "#FFE14D", "#111111", "", "", "#FFFFFF", "", "#111111", "#FFE14D", "속보", 0],
    ["옐로펀치", "옐로 펀치", "노란 띠 · 흰 테 스티커 글 · 통통 자막", "#FFD60A", "#111111", "#E8261C", "#FFFFFF", "", "", "#111111", "#FFFFFF", "", "#E8261C", "", 0],
    ["풀스크린", "풀스크린 임팩트", "띠 없이 화면 가득 · 큰 그림자 제목", "", "#FFFFFF", "#FFE14D", "#000000", "", "", "#FFE14D", "#000000", "", "#FFFFFF", "", 0],
    ["인스타화이트", "인스타 화이트", "넓은 흰 띠 · 깔끔한 검정 글", "#FFFFFF", "#111111", "#1F5BFF", "", "", "", "#111111", "#FFFFFF", "", "#E8261C", "", 0],
    ["형광펜", "형광펜 강조", "검은 띠 · 둘째 줄에 노란 형광펜", "#0B0B0F", "#FFFFFF", "#111111", "", "", "#FFE14D", "#111111", "", "#FFE14D", "#D7191F", "", 0],
    ["영화요약", "영화 요약", "검은 띠 · 크림색과 주황 · 아래 작품 글", "#0B0B0F", "#F4F3EF", "#FF951A", "", "", "", "#FFFFFF", "#000000", "", "#FFE14D", "", 0],
    ["스포츠중계", "스포츠 중계", "기울인 굵은 글 · 하늘색 한 줄 · 줄마다 색", "#0B0B0F", "#FFFFFF", "#4DE1FF", "#000000", "", "", "#FFFFFF", "#000000", "", "#FFE14D", "", 1],
    ["캡슐팝", "캡슐 팝", "첫 줄 분홍 캡슐 · 상자 자막 · 통통", "#0B0B0F", "#FFFFFF", "#FFFFFF", "#111111", "#FF3D9A", "", "#FFFFFF", "", "#111111", "#FFE14D", "", 0]
  ];
  // [이름, 첫 줄 색, 둘째 줄 색] — 한판 「색값」 과 같은 이름(이름을 그대로 보냄)
  var 글자색 = [["흰노랑", "#FFFFFF", "#FFE14D"], ["흰초록", "#FFFFFF", "#5DFF8A"], ["흰하늘", "#FFFFFF", "#4DE1FF"], ["흰핑크", "#FFFFFF", "#FF5CA8"], ["흰빨강", "#FFFFFF", "#FF3B3B"],
    ["흰주황", "#F4F3EF", "#FF951A"], ["노랑흰", "#FFE14D", "#FFFFFF"], ["모두흰", "#FFFFFF", "#FFFFFF"], ["검빨강", "#111111", "#E8261C"], ["검파랑", "#111111", "#1F5BFF"], ["모두검", "#111111", "#111111"]];
  var 크기들 = ["작게", "보통", "크게", "아주크게"];

  function el(t, c, g) { var e = document.createElement(t); if (c) e.className = c; if (g != null) e.textContent = g; return e; }
  function 꾸밈() {
    if (document.getElementById("hw-tl-css")) return;
    var s = document.createElement("style"); s.id = "hw-tl-css";
    s.textContent =
      ".tl-g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 12px}" +
      ".tl-t{border:2px solid #2a2b33;border-radius:12px;background:#12131a;padding:4px 4px 6px;text-align:center;cursor:pointer;font:inherit;color:#e6e3da;min-width:0}" +
      ".tl-t.on{border-color:#F2BE48;box-shadow:0 0 0 2px rgba(242,190,72,.35)}" +
      ".tl-n{font-size:11.5px;font-weight:800;margin-top:5px;line-height:1.25;word-break:keep-all}" +
      ".tl-m{position:relative;width:100%;aspect-ratio:9/16;border-radius:8px;overflow:hidden;background:linear-gradient(160deg,#8a8f98,#4b5058 55%,#2e3238);container-type:inline-size;font-size:10px}" +
      ".tl-m .b1,.tl-m .b2{position:absolute;left:0;right:0}.tl-m .b1{top:0;height:22%}.tl-m .b2{bottom:0;height:22%}" +
      ".tl-m .ti{position:absolute;left:3%;right:3%;top:4%;height:18%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font-weight:900;line-height:1.2;font-size:10px;font-size:9.5cqw}" +
      ".tl-m .ti span{padding:0 4px;border-radius:999px;white-space:nowrap}" +
      ".tl-m .dk{font-size:7px;font-size:6cqw;background:#FF3B30;color:#fff;border-radius:3px;padding:0 4px;font-weight:800}" +
      ".tl-m .su{position:absolute;left:4%;right:4%;top:64%;text-align:center;font-weight:900;font-size:8.5px;font-size:8cqw;line-height:1.3}" +
      ".tl-m .su span{padding:1px 4px;border-radius:2px}" +
      ".tl-m.x{box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:#1b1c24;color:#c9c9d2;font-size:11px;font-weight:800;padding:6px;text-align:center;line-height:1.35;word-break:keep-all}" +
      ".tl-c{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px;align-items:center}" +
      ".tl-c button{width:38px;height:38px;border-radius:50%;border:2px solid #3a3c48;padding:0;cursor:pointer;font:inherit}" +
      ".tl-c button.on{border-color:#F2BE48;box-shadow:0 0 0 3px rgba(242,190,72,.4)}" +
      ".tl-c button.z{width:auto;border-radius:999px;padding:0 12px;background:#12131a;color:#e6e3da;font-size:13px;font-weight:700}" +
      ".tl-c button.z.on{background:#F2BE48;color:#1a1204}" +
      ".tl-l{font-size:13px;font-weight:800;color:#F2BE48;margin:4px 0 6px}.tl-h{font-size:12.5px;color:#9a9aa6;margin:-6px 0 10px;line-height:1.4}" +
      // 12/26 새 판 = 가로로 넘기는 카드 줄 · 금색 가는 테 · 고른 카드만 또렷이
      ".tl-r{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch;padding:4px 16px 14px;margin:0 -16px 2px;scrollbar-width:none}.tl-r::-webkit-scrollbar{display:none}" +
      ".tl-r .tl-t{position:relative;flex:none;width:30%;min-width:102px;max-width:136px;scroll-snap-align:start;border:1.5px solid rgba(233,206,143,.16);border-radius:16px;background:linear-gradient(170deg,#18181e,#0d0d12);padding:5px 5px 9px;opacity:.78;transition:opacity .15s,transform .15s}" +
      ".tl-r .tl-t.on{opacity:1;border-color:#E9CE8F;box-shadow:0 0 0 2px rgba(233,206,143,.26),0 12px 26px rgba(0,0,0,.55);transform:translateY(-2px)}" +
      ".tl-r .tl-m{border-radius:11px}.tl-m img{display:block;width:100%;height:100%;object-fit:cover}" +
      ".tl-r .tl-n{font-size:12px;font-weight:800;margin-top:7px;color:#efe9da;letter-spacing:-.01em}.tl-r .tl-t.on .tl-n{color:#F6E3B0}" +
      ".tl-k{position:absolute;top:10px;left:10px;font-style:normal;font-size:10px;font-weight:800;line-height:1;padding:4px 7px;border-radius:999px;background:rgba(8,8,11,.8);color:#F6E3B0;border:1px solid rgba(233,206,143,.45)}.tl-k.d{color:#a9a9b3;border-color:#3a3c48}" +
      ".tl-w{font-size:12px;color:#9c8a5c;margin:-4px 0 10px}" +
      ".tl-l{font-size:11.5px;font-weight:800;color:#9c8a5c;letter-spacing:.08em;margin:6px 0 8px}.tl-h{color:#b9b3a3;margin:-2px 0 12px}" +
      ".tl-c{gap:9px}.tl-c button{width:36px;height:36px;border:1.5px solid rgba(255,255,255,.16)}.tl-c button.on{border-color:#F6E3B0;box-shadow:0 0 0 3px rgba(233,206,143,.32)}" +
      ".tl-c button.z{height:36px;background:#101015;color:#d9d3c4;border-color:rgba(233,206,143,.18)}.tl-c button.z.on{background:linear-gradient(135deg,#C9A24B,#F6E3B0);color:#1a1204;border-color:transparent}";
    document.head.appendChild(s);
  }
  function 테(색) { return 색 ? "-1px -1px 0 " + 색 + ",1px -1px 0 " + 색 + ",-1px 1px 0 " + 색 + ",1px 1px 0 " + 색 : "none"; }
  function 찾기(키) { for (var i = 0; i < 템플릿.length; i++) if (템플릿[i][0] === 키) return 템플릿[i]; return null; }
  function 색찾기(이름, 색들) { var 줄 = 색들 || 글자색; for (var i = 0; i < 줄.length; i++) if (줄[i][0] === 이름) return 줄[i]; return null; }
  // 12/27 밤 제목 글씨체(사장님 「각 분야별 쇼츠에 알맞게 배분 · 폰작업실에도 다 적용」) = OM2틀.js 의 글꼴 표 {이름: [보이는 이름, 주소]} · 쓰는 글꼴만 그때 받음 · 못 받으면 폰 기본 글꼴
  function 글꼴표(이름) { var f = window.HW_OM2틀 && window.HW_OM2틀.글꼴; return (이름 && f && f[이름]) || null; }
  function 글꼴입힘(e, 이름, 자간) {
    var f = 글꼴표(이름); if (!f) return;
    var id = "hw-f-" + 이름.replace(/\W+/g, "");
    if (!document.getElementById(id)) { var s = document.createElement("style"); s.id = id; s.textContent = '@font-face{font-family:"' + 이름 + '";src:url("' + f[1] + '");font-weight:100 900;font-display:swap}'; document.head.appendChild(s); }
    e.style.fontFamily = '"' + 이름 + '","Pretendard","Malgun Gothic",sans-serif'; e.style.letterSpacing = (자간 || 0) / 100 + "em"; e.setAttribute("data-f", 이름);
  }
  // 작은 본보기 그림(색·띠·딱지·자막 꼴만 흉내 · 진짜 굽기와 글 자리·크기는 다를 수 있음)
  function 그림(t, 색이름, 색들, 기본글꼴) {                    // 줄 끝 두 칸 = 제목 글꼴·자간 · 기본글꼴 = [글꼴, 자간](공통 열 가지에 그 갈래 글씨체를 입힐 때)
    var m = el("div", "tl-m"), c = 색찾기(색이름, 색들), 첫 = c ? c[1] : t[4], 둘 = c ? c[2] : t[5];
    if (t[3]) { var b1 = el("div", "b1"); b1.style.background = t[3]; m.appendChild(b1); if (t[3] === "#0B0B0F" || t[3] === "#060606") { var b2 = el("div", "b2"); b2.style.background = t[3]; m.appendChild(b2); } }
    var ti = el("div", "ti"); if (t[14]) ti.style.fontStyle = "italic";
    if (t[13]) ti.appendChild(el("div", "dk", t[13]));
    var a = el("span", "", "자신감 하나로"), b = el("span", "", "벌어진 참사");
    a.style.color = 첫; b.style.color = 둘; a.style.textShadow = b.style.textShadow = 테(t[6]);
    if (t[7]) a.style.background = t[7];
    if (t[8]) { b.style.background = t[8]; b.style.borderRadius = "2px"; b.style.textShadow = "none"; }
    if (t[7] && t[8]) a.style.borderRadius = "2px";                 // 두 줄 다 칸이면 네모 칸(정치 기본)
    글꼴입힘(ti, t[16] || (기본글꼴 || [])[0], t[16] ? t[17] : (기본글꼴 || [])[1]);
    if (/^Gmarket/.test(ti.getAttribute("data-f") || "")) { a.style.lineHeight = b.style.lineHeight = "1"; a.style.padding = b.style.padding = ".24em 4px .04em"; }   // 이 글꼴은 글자가 위로 붙어 색 칸 밖으로 나감
    ti.appendChild(a); ti.appendChild(b); m.appendChild(ti);
    var su = el("div", "su"), s1 = el("span", "", "여기서 "), s2 = el("span", "", "문제가");
    s1.style.color = t[9]; s2.style.color = t[12]; su.style.textShadow = 테(t[10]);
    var 줄 = el("span"); 줄.appendChild(s1); 줄.appendChild(s2); if (t[11]) { 줄.style.background = t[11]; s1.style.padding = s2.style.padding = "0"; 줄.style.padding = "1px 5px"; }
    su.appendChild(줄); m.appendChild(su);
    return m;
  }
  function 고르기(곳, 고른, 바뀜, 옵션) {
    꾸밈();
    var o = 옵션 || {}, 덧 = o.덧 || [["", "OM2 템플릿", "지금까지 굽던 꼴 그대로"]];   // 12/26 사장님 차례 = 1번 「OM2 템플릿」(기본) → 한판 열 가지
    // 12/26 새 판(사장님 「고급지고 있어 보이게 · 조작은 편하게」 · 한판 방 「갈래별 템플릿 · 그 갈래 장면으로 찍은 진짜 그림」)
    //   옵션.판 = 한판 보기 /api/쇼츠틀?폰=1&갈래=<키> 답({첫, 템플릿:[{키,이름,한줄,전용,안어울림,그림}]}) → 진짜 그림 카드 · 없으면 색 값으로 그린 공통 열 가지
    //   가로로 넘기는 카드 줄(한 손 엄지) · 고른 카드에 금색 테 · 그림은 공개 파일에 싣지 않고 보기 답으로만 받음
    var 판 = o.판 && o.판.템플릿 && o.판.템플릿.length ? o.판 : null;
    // 옵션.목록 = 이 목록만 적힌 차례 그대로(맨 앞 = 기본 · 줄 꼴은 위 「템플릿」 + 근거) · 옵션.색들 = 글자색 목록 · 옵션.크기말 = 크기 칸 이름 (12/26 OM2 통일표) · 옵션.글꼴 = [글꼴, 자간] 공통 열 가지 견본에 입힐 그 갈래 제목 글씨체(12/27)
    var 목록 = o.목록 && o.목록.length ? o.목록 : null, 색들 = o.색들 && o.색들.length ? o.색들 : 글자색;
    if (목록 && !목록.some(function (t) { return t[0] === 고른.템플릿; })) { 고른.템플릿 = 목록[0][0]; 고른.색 = ""; 고른.크기 = ""; }
    function 사진(주소) { var d = el("div", "tl-m"), im = el("img"); im.src = 주소; im.alt = ""; d.appendChild(im); return d; }
    function 그림인가(v) { return /^data:image\//.test(v || ""); }
    function 그리기() {
      var 옛 = 곳.querySelector(".tl-r"), 자리 = 옛 ? 옛.scrollLeft : -1;
      곳.innerHTML = "";
      var r = el("div", "tl-r");
      function 칸(키, 이름, 속, 딱) {
        var b = el("button", "tl-t" + ((고른.템플릿 || "") === 키 ? " on" : "")); b.type = "button";
        b.appendChild(속);
        if (딱) { var 딱지 = el("i", "tl-k" + (딱 === "덜 어울림" ? " d" : ""), 딱); if (목록) { 딱지.style.cssText = "top:auto;left:6px;bottom:7px"; 속.appendChild(딱지); } else b.appendChild(딱지); }   // 색 견본은 제목 두 줄이 위에 있어 딱지를 그림 아래로
        b.appendChild(el("div", "tl-n", 이름));
        b.onclick = function () { if ((고른.템플릿 || "") !== 키) { 고른.템플릿 = 키; if (!키) { 고른.색 = ""; 고른.크기 = ""; } } 그리기(); if (바뀜) 바뀜(); };
        r.appendChild(b);
      }
      if (목록) 목록.forEach(function (t, i) { 칸(t[0], t[1], t.length > 3 ? 그림(t, 고른.템플릿 === t[0] ? 고른.색 : "", 색들) : el("div", "tl-m x", t[2]), i === 0 ? "기본" : t[15] === "터진 편" ? "터진 편" : ""); });
      else if (판) {
        var 첫 =판.첫 || {};
        칸("", 첫.이름 || 덧[0][1], 그림인가(첫.그림) ? 사진(첫.그림) : el("div", "tl-m x", 덧[0][2] || 덧[0][1]), "기본");
        if (!o.색만) 판.템플릿.forEach(function (t) { 칸(t.키, t.이름, 그림인가(t.그림) ? 사진(t.그림) : el("div", "tl-m x", t.한줄 || t.이름), t.내것 ? "내 것" : t.전용 ? "전용" : t.안어울림 ? "덜 어울림" : ""); });
      } else {
        덧.forEach(function (d) { 칸(d[0], d[1], el("div", "tl-m x", d[2] || d[1]), "기본"); });
        if (!o.색만) (o.전용 || []).forEach(function (t) { 칸(t[0], t[1], el("div", "tl-m x", t[2] || t[1]), t[2] ? "내 것" : "전용"); });   // o.전용 = [[키, 이름]] 그림을 못 받았을 때 그 갈래 전용 템플릿을 이름 카드로(OM2)
        if (!o.색만) 템플릿.forEach(function (t) { 칸(t[0], t[1], 그림(t, 고른.템플릿 === t[0] ? 고른.색 : "", null, o.글꼴), ""); });   // 색만 = 열 가지는 숨기고 글자색만(OM2 나라 감동)
      }
      곳.appendChild(r);
      if (자리 >= 0) r.scrollLeft = 자리;
      else { var 켠 = r.querySelector(".on"); if (켠 && 켠.offsetLeft > r.clientWidth * 0.6) r.scrollLeft = 켠.offsetLeft - 20; }
      if (o.받는중) 곳.appendChild(el("div", "tl-w", o.받는중));
      var 고 = 고른.템플릿 || "", t = 목록 ? 목록.filter(function (x) { return x[0] === 고; })[0] : 찾기(고), 설명 = "";
      if (목록) 설명 = t ? t[1] + " — " + t[2] + (글꼴표(t[16]) ? " · 제목 글씨체 " + 글꼴표(t[16])[0] : "") : "";
      else if (판)판.템플릿.forEach(function (x) { if (x.키 === 고) { 설명 = x.이름 + " — " + (x.한줄 || "") + (x.안어울림 ? " · 이 갈래에는 덜 어울려요" : ""); t = t || x; } });
      else if (t) 설명 = t[1] + " — " + t[2];
      else (o.전용 || []).forEach(function (x) { if (x[0] === 고) { t = x; 설명 = x[1] + " — " + (x[2] || "이 갈래 전용 템플릿"); } });
      if ((!t || !고) && !o.색만) return;                            // 1번(기본 = 원래 꼴)을 고르면 색·크기 칸은 숨김 · 색만 판은 늘 색 칸
      if (설명) 곳.appendChild(el("div", "tl-h", 설명));
      if (!o.색없음) 곳.appendChild(el("div", "tl-l", "제목 글자색 (첫 줄 · 둘째 줄)"));
      var c = el("div", "tl-c"), z = el("button", "z" + (!고른.색 ? " on" : ""), t ? "템플릿 색 그대로" : "원래 색 그대로"); z.type = "button";
      z.onclick = function () { 고른.색 = ""; 그리기(); if (바뀜) 바뀜(); }; c.appendChild(z);
      색들.forEach(function (k) {
        var b = el("button", 고른.색 === k[0] ? "on" : ""); b.type = "button"; b.title = k[0]; b.setAttribute("aria-label", k[0]);
        b.style.background = "linear-gradient(90deg," + k[1] + " 50%," + k[2] + " 50%)";
        b.onclick = function () { 고른.색 = k[0]; 그리기(); if (바뀜) 바뀜(); }; c.appendChild(b);
      });
      if (!o.색없음) 곳.appendChild(c);                     // 색없음 = 제목이 없는 갈래(AI 숏드라마 · 자막만) → 크기만
      if (o.크기칸 && t) {
        곳.appendChild(el("div", "tl-l", o.크기말 || "제목 글자 크기"));
        var s = el("div", "tl-c");
        [["", "그대로"]].concat((o.크기들 || 크기들).map(function (x) { return [x, x]; })).forEach(function (k) {   // o.크기들 = 받는 쪽이 아는 크기만(OM2 = 작게·보통·크게)
          var b = el("button", "z" + ((고른.크기 || "") === k[0] ? " on" : ""), k[1]); b.type = "button";
          b.onclick = function () { 고른.크기 = k[0]; 그리기(); if (바뀜) 바뀜(); }; s.appendChild(b);
        });
        곳.appendChild(s);
      }
    }
    그리기();
  }
  // 이름(키, 판) = 판(한판 답)에 있는 전용 템플릿 이름 먼저 → 공통 열 가지
  function 이름(키, 판) {
    var 답 = ""; if (판 && 판.템플릿) 판.템플릿.forEach(function (x) { if (x.키 === 키) 답 = x.이름; });
    if (답) return 답; var t = 찾기(키); return t ? t[1] : "";
  }
  window.HW틀 = { 템플릿: 템플릿, 글자색: 글자색, 크기들: 크기들, 고르기: 고르기, 이름: 이름 };
})();
