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
    // 12/26 사장님 「폰 기능 깔끔하게 좀」 = 만들기 탭 갈래를 개발 메모가 긴 줄 대신 두 칸 타일로(아이콘 · 짧은 이름 · 한 줄)
    ".hp-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 12px}.hp-grid.g3{grid-template-columns:1fr 1fr 1fr}" +
    ".hp-tile{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-height:112px;padding:12px 12px 11px;border-radius:16px;border:1.5px solid #2c2e3a;background:#12131a;color:#f3efe6;font:inherit;text-align:left;cursor:pointer;min-width:0}" +
    ".hp-tile:active{border-color:#F2BE48;background:#1d1a0f}" +
    ".hp-tile .ic{font-size:26px;line-height:1.1}.hp-tile b{font-size:15.5px;font-weight:900;line-height:1.25;word-break:keep-all}" +
    ".hp-tile .s{color:#8f93a0;font-size:12px;line-height:1.35;word-break:keep-all;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
    ".hp-tile .st{position:absolute;top:10px;right:10px;font-style:normal;font-size:11px;font-weight:800;color:#9a9aa6;background:#22232c;border-radius:999px;padding:2px 8px}" +
    ".hp-tile .st.n{color:#F2BE48;background:rgba(242,190,72,.14)}" +
    ".hp-tile.off{opacity:.55}.hp-grid.g3 .hp-tile{min-height:86px;padding:10px 8px;align-items:center;text-align:center}.hp-grid.g3 .hp-tile b{font-size:13.5px}.hp-grid.g3 .hp-tile .ic{font-size:22px}" +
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
    ".hp-empty{color:#8f93a0;text-align:center;padding:30px 10px;font-size:14px}" +
    // ══ 12/26 고급 판(사장님 「고급지고 있어 보이게 · 허접 ㄴㄴ · 럭셔리 · 조작은 편하게」) — 위 규칙을 덮어씀: 칠흑 바탕 · 샴페인 금 가는 선 · 유리 느낌 카드 · 금박 글씨 · 엄지 닿는 큰 단추
    ".hp{background:radial-gradient(130% 46% at 50% -8%,rgba(201,162,75,.17),rgba(201,162,75,0) 62%),linear-gradient(180deg,#0b0b0f,#060608);color:#f1ece0;letter-spacing:-.01em}" +
    ".hp-top{background:rgba(9,9,12,.86);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border-bottom:1px solid rgba(233,206,143,.2);padding:11px 14px}" +
    ".hp-dot{width:9px;height:9px;background:#5b5b63}.hp-dot.on{background:#57e39a;box-shadow:0 0 0 4px rgba(87,227,154,.14),0 0 12px #57e39a}" +
    ".hp-now{font-size:14px;font-weight:800;color:#f6f1e4}.hp-now small{color:#8d8878;font-size:11px;letter-spacing:.02em}" +
    ".hp-cnt{background:rgba(233,206,143,.08);border:1px solid rgba(233,206,143,.28);color:#F6E3B0;font-size:12px;padding:6px 11px}" +
    ".hp-re{width:38px;height:38px;border-radius:50%;border:1px solid rgba(233,206,143,.32);color:#E9CE8F;font-size:17px;background:rgba(233,206,143,.05)}" +
    ".hp-note{background:rgba(201,162,75,.1);border-bottom:1px solid rgba(233,206,143,.25);color:#F6E3B0;font-weight:600}" +
    ".hp-body{padding:18px 16px 30px}" +
    ".hp-hero{padding:8px 2px 4px}.hp-eb{font-size:10.5px;font-weight:800;letter-spacing:.34em;color:#9c8a5c;margin:0 0 9px}" +
    ".hp-h{font-size:23px;font-weight:900;letter-spacing:-.03em;margin:0 0 6px;color:#E9CE8F;background:linear-gradient(100deg,#F8E9BE 0%,#C9A24B 46%,#F6E3B0 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}" +
    ".hp-p{color:#8d8878;font-size:13px;margin:0 0 6px}" +
    ".hp-sec{font-size:11.5px;font-weight:800;letter-spacing:.2em;color:#C9A24B;margin:26px 0 12px;gap:10px}.hp-sec i{letter-spacing:0;color:#77736a;font-weight:600;font-size:11.5px}" +
    ".hp-sec:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(233,206,143,.34),rgba(233,206,143,0))}" +
    ".hp-card{background:linear-gradient(165deg,rgba(255,255,255,.045),rgba(255,255,255,.012));border:1px solid rgba(233,206,143,.13);border-radius:20px;padding:16px;margin:0 0 12px;box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 14px 30px rgba(0,0,0,.38)}" +
    ".hp-card.hot{border-color:rgba(233,206,143,.55);background:linear-gradient(165deg,rgba(201,162,75,.14),rgba(255,255,255,.012))}" +
    ".hp-card.run{border-color:rgba(87,227,154,.5);background:linear-gradient(165deg,rgba(87,227,154,.1),rgba(255,255,255,.012))}" +
    ".hp-t{font-size:15.5px;font-weight:800;color:#f6f1e4}.hp-s{color:#99948a;font-size:12.5px;line-height:1.5;margin-top:4px}" +
    ".hp-lbl{font-size:11px;letter-spacing:.1em;color:#9c8a5c;font-weight:800;margin:12px 0 7px}.hp-card>.hp-lbl:first-child{margin-top:0}" +
    ".hp-in{min-height:52px;border-radius:15px;border:1px solid rgba(255,255,255,.1);background:rgba(0,0,0,.38);color:#f6f1e4;padding:13px 15px}.hp-in::placeholder{color:#6f6b62}" +
    ".hp-in:focus{border-color:#E9CE8F;box-shadow:0 0 0 3px rgba(233,206,143,.16)}textarea.hp-in{min-height:92px;line-height:1.5}" +
    ".hp-b{min-height:54px;border-radius:16px;border:1px solid rgba(233,206,143,.3);background:linear-gradient(165deg,rgba(233,206,143,.1),rgba(233,206,143,.03));color:#F6E3B0;font-size:15.5px;letter-spacing:-.01em}" +
    ".hp-b:active{transform:scale(.975);filter:brightness(1.25)}" +
    ".hp-b.go{background:linear-gradient(135deg,#B38A34 0%,#F3DFA6 48%,#C9A24B 100%);color:#1b1304;border:0;font-weight:900;box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 12px 30px rgba(201,162,75,.3)}" +
    ".hp-b.ghost{background:none;border-color:rgba(255,255,255,.13);color:#cfc9ba;font-weight:700}" +
    ".hp-b.red{border-color:rgba(255,120,104,.4);color:#ff9c8e;background:rgba(255,90,70,.07)}.hp-b.sm{min-height:48px;border-radius:14px;font-size:14px}" +
    ".hp-seg{gap:0;padding:4px;border-radius:15px;background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.07);margin:0 0 4px}" +
    ".hp-seg button{min-height:44px;border:0;border-radius:11px;background:none;color:#8d8878;font-size:14px;font-weight:800}" +
    ".hp-seg button.on{background:linear-gradient(135deg,#C9A24B,#F3DFA6);color:#1b1304;box-shadow:0 4px 14px rgba(201,162,75,.28)}" +
    ".hp-chips{margin:0 -16px;padding:2px 16px 8px}.hp-card .hp-chips{margin:0 -16px;padding:2px 16px 4px}" +
    ".hp-chip{min-height:42px;padding:8px 16px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);color:#d9d3c4;font-weight:700}" +
    ".hp-chip.on{background:linear-gradient(135deg,#C9A24B,#F3DFA6);color:#1b1304;border-color:transparent;font-weight:900}" +
    ".hp-pick{border:1px solid rgba(233,206,143,.14);border-radius:18px;background:linear-gradient(165deg,rgba(255,255,255,.045),rgba(255,255,255,.012));padding:15px 16px;margin:0 0 10px}" +
    ".hp-pick b{font-size:15.5px;line-height:1.35}.hp-pick span{color:#99948a;line-height:1.45}.hp-pick.on{border-color:#E9CE8F;background:linear-gradient(165deg,rgba(201,162,75,.16),rgba(255,255,255,.012))}.hp-pick.on b{color:#F6E3B0}" +
    ".hp-grid{gap:12px;margin:0 0 6px}" +
    ".hp-tile{min-height:132px;gap:4px;padding:14px 14px 13px;border-radius:22px;border:1px solid rgba(233,206,143,.14);background:linear-gradient(160deg,rgba(255,255,255,.06),rgba(255,255,255,.012) 62%);box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 16px 32px rgba(0,0,0,.42);transition:transform .12s,border-color .12s}" +
    ".hp-tile:active{transform:scale(.97);border-color:#E9CE8F;background:linear-gradient(160deg,rgba(201,162,75,.18),rgba(255,255,255,.012) 62%)}" +
    ".hp-tile .ic{display:flex;align-items:center;justify-content:center;width:46px;height:46px;margin:0 0 8px;border-radius:50%;font-size:22px;line-height:1;background:radial-gradient(circle at 32% 26%,rgba(246,227,176,.26),rgba(201,162,75,.05) 58%,rgba(0,0,0,.3));border:1px solid rgba(233,206,143,.36);box-shadow:inset 0 1px 0 rgba(255,255,255,.14)}" +
    ".hp-tile b{font-size:16px;font-weight:900;color:#f6f1e4;letter-spacing:-.02em}.hp-tile .s{color:#8d8878;font-size:12px;line-height:1.4}" +
    ".hp-tile .st{top:14px;right:13px;font-size:10.5px;font-weight:800;color:#8d8878;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);padding:3px 9px}" +
    ".hp-tile .st.n{color:#F6E3B0;background:rgba(233,206,143,.1);border-color:rgba(233,206,143,.3)}" +
    ".hp-tile.off{opacity:.5}.hp-tile.off .ic{filter:grayscale(1)}" +
    ".hp-grid.g3 .hp-tile{min-height:104px;padding:13px 8px 12px;border-radius:20px}.hp-grid.g3 .hp-tile .ic{width:42px;height:42px;font-size:20px;margin-bottom:6px}.hp-grid.g3 .hp-tile b{font-size:13px}" +
    ".hp-th{border-radius:20px;border:1px solid rgba(233,206,143,.13);background:linear-gradient(165deg,rgba(255,255,255,.045),rgba(255,255,255,.012));box-shadow:0 14px 30px rgba(0,0,0,.38)}" +
    ".hp-tag.g{background:linear-gradient(135deg,#C9A24B,#F3DFA6);color:#1b1304}" +
    ".hp-sw{border-bottom:1px solid rgba(255,255,255,.06);min-height:58px}.hp-tg{background:#2a2a30}.hp-tg.on{background:linear-gradient(135deg,#C9A24B,#F3DFA6)}.hp-tg.on:after{background:#1b1304}" +
    ".hp-step div{background:rgba(255,255,255,.05);border-radius:10px;color:#8d8878}.hp-step .r{background:linear-gradient(135deg,#C9A24B,#F3DFA6);color:#1b1304}" +
    ".hp-pre{background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.08);border-radius:15px}" +
    ".hp-toast{background:rgba(9,9,12,.96);border-top:1px solid rgba(233,206,143,.18)}.hp-ti{border-bottom:1px solid rgba(255,255,255,.05)}" +
    ".hp-tabs{background:rgba(8,8,11,.92);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border-top:1px solid rgba(233,206,143,.2);padding:2px 4px calc(4px + env(safe-area-inset-bottom))}" +
    ".hp-tab{min-height:60px;color:#77736a;font-size:11px;font-weight:700;letter-spacing:.02em}.hp-tab em{font-size:20px;opacity:.62;filter:grayscale(.85)}" +
    ".hp-tab.on{color:#F6E3B0;font-weight:900}.hp-tab.on em{opacity:1;filter:none}.hp-tab.on:before{left:36%;right:36%;height:2px;background:linear-gradient(90deg,#C9A24B,#F6E3B0);border-radius:2px}" +
    ".hp-n{background:linear-gradient(135deg,#C9A24B,#F3DFA6);color:#1b1304;font-weight:900}" +
    ".hp-dim{background:rgba(0,0,0,.66);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}" +
    ".hp-sheet{max-height:92%;background:linear-gradient(180deg,#17171c,#0b0b0f 38%);border-radius:28px 28px 0 0;border-top:1px solid rgba(233,206,143,.5);box-shadow:0 -24px 60px rgba(0,0,0,.6);padding:8px 16px 26px}" +
    ".hp-sheet:before{width:40px;height:4px;background:rgba(233,206,143,.4);margin:4px auto 6px}" +
    ".hp-shd{position:sticky;top:-8px;z-index:3;display:flex;align-items:center;gap:10px;margin:0 -16px 8px;padding:12px 16px 10px;background:#16161b;border-bottom:1px solid rgba(233,206,143,.1)}" +
    ".hp-sheet>.hp-b,.hp-sheet>.hp-row{margin-bottom:10px}.hp-sheet>.hp-s{margin:0 0 12px}.hp-sheet>.hp-p{margin:6px 0 12px}" +
    ".hp-shd .hp-h{flex:1;min-width:0;margin:0;font-size:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".hp-x{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.04);color:#cfc9ba;font-size:21px;line-height:1}" +
    ".hp-bk{flex:none;height:46px;padding:0 15px 0 12px;border-radius:23px;border:1px solid rgba(233,206,143,.42);background:rgba(233,206,143,.09);color:#f3dfa6;font-family:inherit;font-size:15px;font-weight:800;line-height:1;white-space:nowrap}" +
    ".hp-wz{display:flex;align-items:center;gap:10px;margin:22px 0 11px}.hp-shd+.hp-wz,.hp-shd+.hp-s+.hp-wz{margin-top:14px}" +
    ".hp-wz b{flex:none;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;color:#1b1304;background:linear-gradient(135deg,#C9A24B,#F3DFA6);box-shadow:0 4px 12px rgba(201,162,75,.3)}" +
    ".hp-wz span{font-size:16px;font-weight:900;color:#f6f1e4;letter-spacing:-.02em}.hp-wz i{font-style:normal;font-size:12px;color:#77736a}" +
    ".hp-wz:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(233,206,143,.28),rgba(233,206,143,0))}" +
    ".hp-cta{position:sticky;bottom:-26px;z-index:3;display:flex;gap:10px;margin:18px -16px -26px;padding:16px 16px calc(18px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(11,11,15,0),#0b0b0f 34%)}" +
    ".hp-cta .hp-b{flex:1;min-height:58px;font-size:16.5px;border-radius:18px}.hp-cta .hp-b.ghost{flex:.62;font-size:14.5px}" +
    ".hp-pv{display:block;width:58%;margin:4px auto 6px;border-radius:16px;border:1px solid rgba(233,206,143,.4);box-shadow:0 18px 40px rgba(0,0,0,.6)}" +
    ".hp-empty{color:#77736a}" +
    // 🎬 편 작업실(12/27) — 흐름 점 두 줄 · 대화 말풍선 · 맨 아래 입력 칸(글판이 올라오면 .kb = 위쪽을 접음)
    ".hp-sheet.ws{display:flex;flex-direction:column;height:94%;max-height:94%;overflow:hidden;padding:8px 0 0}.hp-sheet.ws .hp-shd{flex:none;margin:0;top:0;padding:8px 14px 10px;background:none}.hp-sheet.ws .hp-shd .hp-h{font-size:17px}" +
    ".ws-flow{flex:none;padding:12px 10px 10px;border-bottom:1px solid rgba(255,255,255,.06)}.ws-dots{display:grid;row-gap:9px}" +
    ".ws-d{text-align:center;font-size:10.5px;line-height:1.25;color:#6d6a63;word-break:keep-all;position:relative}.ws-d i{display:block;width:13px;height:13px;margin:0 auto 4px;border-radius:50%;border:2px solid #4a4840;background:#0f0f13;position:relative;z-index:1}" +
    ".ws-d:not(.first):before{content:'';position:absolute;top:6px;left:-50%;width:100%;height:1px;background:rgba(255,255,255,.12)}" +
    ".ws-d.d{color:#b9b19c}.ws-d.d i{background:#C9A24B;border-color:#C9A24B}.ws-d.n{color:#7df0b4;font-weight:800}.ws-d.n i{background:#2fe38a;border-color:#2fe38a;box-shadow:0 0 0 4px rgba(47,227,138,.2)}" +
    ".ws-m{text-align:center;font-size:12px;color:#99948a;margin-top:9px}" +
    ".ws-st{flex:none;display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.06)}.ws-st div{flex:1;min-width:0}.ws-st b{display:block;font-size:13.5px;color:#f6f1e4}" +
    ".ws-st span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12.5px;color:#a9a392;margin-top:2px;word-break:break-word}.ws-st button{flex:none;min-height:42px;padding:6px 14px;border-radius:13px;border:1px solid rgba(255,120,104,.4);background:rgba(255,90,70,.07);color:#ff9c8e;font:inherit;font-size:13px;font-weight:800}" +
    ".ws-log{flex:1;min-height:90px;overflow-y:auto;overscroll-behavior:contain;padding:14px;display:flex;flex-direction:column;gap:9px}" +
    ".ws-b{align-self:flex-start;max-width:88%;padding:10px 13px;border-radius:16px 16px 16px 5px;background:rgba(255,255,255,.065);font-size:14.5px;line-height:1.5;white-space:pre-wrap;word-break:break-word;color:#ece6d8}.ws-b em{display:block;font-style:normal;font-size:10.5px;opacity:.6;margin-top:4px}" +
    ".ws-b.me{align-self:flex-end;border-radius:16px 16px 5px 16px;background:linear-gradient(135deg,#C9A24B,#EBD08E);color:#1b1304;font-weight:600}.ws-b.me.w{opacity:.72}.ws-b.me.x{background:#3a1916;color:#ffb3a8}" +
    ".ws-go{align-self:flex-start;max-width:92%;padding:10px 13px;border-radius:16px 16px 16px 5px;border:1.5px dashed rgba(47,227,138,.5);background:rgba(47,227,138,.06);color:#a9efca;font-size:14px;line-height:1.5;word-break:break-word}.ws-go em{display:block;font-style:normal;font-size:11.5px;color:#99948a;margin-top:4px}" +
    ".ws-b.bk{max-width:100%;background:rgba(255,90,70,.12);border:1px solid rgba(255,120,104,.4);color:#ffb3a8}" +
    ".ws-b.al{max-width:100%;padding:3px 9px;border-radius:8px;background:rgba(47,227,138,.1);color:#8fe8bb;font-size:12.5px}.ws-b.al em{display:inline;margin-left:6px}.ws-b.q{max-width:100%;background:rgba(255,196,0,.14);border:1px solid rgba(255,196,0,.35);color:#ffe9b0}" +
    ".ws-a{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.ws-a button{min-height:44px;padding:8px 16px;border-radius:13px;border:0;background:#F6E3B0;color:#1b1304;font:inherit;font-size:14px;font-weight:800}.ws-a button[disabled]{opacity:.45}" +
    ".ws-hand{flex:none;max-height:42%;overflow-y:auto;padding:4px 14px 12px;border-top:1px solid rgba(255,255,255,.06)}.ws-tools{flex:none;border-top:1px solid rgba(255,255,255,.06);padding:9px 0 0}.ws-tools .hp-chips{margin:0;padding:0 14px 8px}.ws-tools .hp-chip{font-size:13px;padding:8px 13px}.ws-tools .hp-chip[disabled]{opacity:.4}" +
    ".ws-in{flex:none;display:flex;gap:8px;align-items:flex-end;padding:6px 12px calc(12px + env(safe-area-inset-bottom))}.ws-in textarea.hp-in{flex:1;min-height:52px;max-height:128px;margin:0;resize:none}.ws-in .hp-b{flex:none;width:76px;min-height:52px;padding:0}" +
    ".ws-top{flex:none;display:flex;gap:8px;padding:10px 14px 0}.ws-top button{flex:1;min-height:42px;padding:6px 10px;border-radius:13px;border:1px solid rgba(242,190,72,.32);background:rgba(242,190,72,.07);color:#F6E3B0;font:inherit;font-size:13.5px;font-weight:800}.ws-top i{font-style:normal;margin-left:7px;padding:2px 8px;border-radius:999px;background:#2fe38a;color:#05251a;font-size:11.5px}" +
    ".ws-link{flex:none;border-top:1px solid rgba(255,255,255,.06);padding:10px 12px 4px}.ws-link .hp-s{margin:0 2px 7px;color:#e8cf8f}.ws-l{display:flex;gap:8px}.ws-l .hp-in{flex:1;min-width:0;min-height:50px;margin:0}.ws-l button{flex:none;width:76px;border-radius:14px;border:1px solid rgba(242,190,72,.35);background:rgba(242,190,72,.08);color:#F6E3B0;font:inherit;font-size:13px;font-weight:800}" +
    ".ws-vid{flex:none;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.06)}.ws-vid video{display:block;width:100%;max-height:38vh;border-radius:12px;background:#000}.ws-vid .hp-b{margin:0;width:100%}.ws-vid .hp-s{margin:7px 2px 0}.ws.kb .ws-vid{display:none}" +
    ".rc-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.rc-h b{font-size:16.5px;color:#f6f1e4}.rc-h i{font-style:normal;font-size:11.5px;font-weight:800;padding:3px 9px;border-radius:999px;background:linear-gradient(135deg,#C9A24B,#EBD08E);color:#1b1304}.rc-p{font-size:14px;line-height:1.6;color:#d8d2c4;margin-top:8px;word-break:break-word}.rc-p b{color:#e8cf8f}.rc details{margin-top:10px}.rc summary{font-size:13.5px;font-weight:700;color:#F6E3B0;padding:8px 0}.rc a{color:#8fc7ff}" +
    ".ch-row .hp-chips{margin:0 -2px;padding:2px 2px 8px}.ch-row .hp-chip{min-height:40px;font-size:13.5px;padding:7px 14px}.ch-row .hp-chip.add{border-style:dashed;border-color:rgba(242,190,72,.5);color:#F6E3B0}.ch-b{display:flex;gap:7px}.ch-b button{flex:none;min-height:38px;padding:6px 12px;border-radius:12px;border:1px solid rgba(242,190,72,.3);background:rgba(242,190,72,.06);color:#F6E3B0;font:inherit;font-size:13px;font-weight:700}.ch-b button.t{flex:1;min-width:0;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ch-b button.x{color:#e8a29b;border-color:rgba(232,120,110,.35);background:transparent}.ch-row .hp-s{margin:6px 2px 0}" +
    ".hp-pick.bs{border-color:rgba(242,190,72,.5);background:linear-gradient(135deg,rgba(242,190,72,.17),rgba(242,190,72,.05))}.hp-pick.bs b{color:#F6E3B0}" +
    ".us{margin-top:16px;padding:13px 15px}.us-h{display:flex;justify-content:space-between;align-items:baseline}.us-h b{font-size:13px;color:#e8cf8f}.us-h i{font-style:normal;font-size:11.5px;color:#77736a}.us-n{font-size:12.5px;font-weight:700;color:#cfc8b8;margin:10px 0 4px}.us-r{display:grid;grid-template-columns:86px 1fr 36px 84px;gap:8px;align-items:center;font-size:11.5px;color:#99948a;padding:3px 0}.us-r b{color:#e6e0d2;text-align:right}.us-r em{font-style:normal;text-align:right;white-space:nowrap}.us-b{height:6px;border-radius:3px;background:rgba(255,255,255,.09);overflow:hidden}.us-b i{display:block;height:100%;border-radius:3px;background:#C9A24B}.us-b i.o{background:#f0913a}.us-b i.r{background:#ff5a4e}" +
    ".ws-k{margin:0 0 6px;padding:0 0 4px;border-bottom:1px solid rgba(255,255,255,.06)}.ws-k .hp-chips{margin:0 -2px;padding:2px 2px 7px}.ws-k .hp-chip{min-height:40px;font-size:13.5px;padding:7px 14px}.ws-k .hp-s{margin:0 2px 7px}" +
    ".vo-r{display:flex;align-items:center;gap:11px;padding:11px 4px;border-bottom:1px solid rgba(255,255,255,.06)}.vo-r.on{margin:0 -10px;padding:11px 14px;border-radius:14px;background:rgba(242,190,72,.11);border-bottom:0}.vo-p{flex:none;width:46px;height:46px;border-radius:50%;border:1px solid rgba(242,190,72,.45);background:rgba(242,190,72,.09);color:#F6E3B0;font:inherit;font-size:16px;padding:0}.vo-p.w{width:74px;border-radius:14px;font-size:11.5px;line-height:1.25;font-weight:800}.vo-p[disabled]{opacity:.4}.vo-t{flex:1;min-width:0}.vo-t b{font-size:15px;color:#f6f1e4;margin-right:6px;word-break:break-word}.vo-t span{display:block;font-size:12.5px;line-height:1.45;color:#a9a392;margin-top:3px}" +
    ".vo-w .hp-chips{flex-wrap:wrap;overflow:visible;margin:0;padding:2px 0 6px}.vo-w .hp-chip.on{box-shadow:0 0 0 2px rgba(243,223,166,.35)}.vo-n{margin-top:10px;padding:11px 13px;border-radius:12px;background:rgba(240,145,58,.13);color:#ffd2a6;font-size:13.5px;line-height:1.5}" +
    ".vo-t em{display:inline-block;font-style:normal;font-size:11px;font-weight:800;color:#fff;background:#2563c9;border-radius:6px;padding:2px 7px;margin:0 4px 0 0}.vo-t em.i{background:#7a3fd0}.vo-g{flex:none;min-height:42px;padding:6px 13px;border-radius:12px;border:1px solid rgba(242,190,72,.35);background:none;color:#F6E3B0;font:inherit;font-size:13px;font-weight:800}.vo-g[disabled]{border-color:transparent;color:#e8cf8f}.vo-m{font-size:12.5px;font-weight:800;color:#e8cf8f;margin:18px 0 4px}.vo-f .hp-chips{flex-wrap:wrap;overflow:visible;margin:0;padding:2px 0 8px}" +
    ".ws.nw .ws-log{min-height:0}.ws.nw .ws-ch{flex:0 1 auto;min-height:112px;overflow-y:auto}.ws-ch{flex:none;border-top:1px solid rgba(255,255,255,.06);padding:9px 14px 7px}.ch-wide .tl-m{aspect-ratio:16/9}.ch-wide .tl-r .tl-t{width:62%;max-width:250px}.ch-grid .tl-r{flex-wrap:wrap;overflow:visible;margin:0;padding:4px 0 10px}.ch-grid .tl-r .tl-t{width:calc(33.3% - 7px);min-width:0}.ch-grid.ch-wide .tl-r .tl-t{width:calc(50% - 5px)}" +
    ".tm-pv{position:sticky;top:54px;z-index:2;margin:0 -16px 10px;padding:8px 16px 8px;background:#16161b}.tm-pv .p{position:relative;border-radius:12px;overflow:hidden;background:#0c0c10;display:flex;align-items:center;justify-content:center;aspect-ratio:16/9}.tm-pv.s .p{aspect-ratio:auto;height:252px}.tm-pv.s.b .p{height:62vh}.tm-pv img{display:block;width:100%;height:100%;object-fit:contain;transition:opacity .2s}.tm-pv.d img{opacity:.4}.tm-pv u{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-decoration:none;white-space:nowrap;font-size:13px;font-weight:800;color:#F6E3B0;background:rgba(8,8,11,.82);border-radius:999px;padding:8px 14px}" +
    ".tm-c{display:flex;align-items:center;gap:12px;min-height:46px;font-size:14px;color:#e6e0d2}.tm-c input{flex:none;width:52px;height:36px;padding:0;border:1px solid rgba(255,255,255,.2);border-radius:10px;background:none}.tm-c span{flex:1}.tm-c button{flex:none;min-height:36px;padding:4px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:none;color:#cfc8b8;font:inherit;font-size:12.5px}.tm-w .hp-chips{flex-wrap:wrap;overflow:visible}" +
    "@media (max-height:820px){.hp-sheet.ws{height:100%;max-height:100%;overflow-y:auto;padding-top:0;border-radius:18px 18px 0 0}.hp-sheet.ws:before{display:none}.hp-sheet.ws .hp-shd{padding:6px 14px}.ws-log{min-height:52px;padding:10px 14px}.ws-flow{padding:8px 10px}}" +      // 12/27 키 작은 폰에서 맨 아래 글 칸이 가려지던 것
    ".ws.kb .ws-ch,.ws.kb .ws-top,.ws.kb .ws-flow,.ws.kb .ws-tools,.ws.kb .ws-hand{display:none}" +
    // 12/30 v121 최근 완성본 카드(본보기 = 한판 폰작업실2)
    ".fv{position:relative;margin:0 0 16px;border:1px solid rgba(233,206,143,.14);border-radius:22px;overflow:hidden;background:linear-gradient(165deg,rgba(255,255,255,.055),rgba(255,255,255,.015));box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 16px 32px rgba(0,0,0,.42)}" +
    ".fv-b{display:block;position:relative;width:100%;padding:0;border:0;background:#000;color:#fff;font:inherit;cursor:pointer}.fv video{display:block;width:100%;max-height:66vh;background:#000}" +
    ".fv-t{position:relative;display:grid;place-items:center;aspect-ratio:16/9;overflow:hidden;background:radial-gradient(circle at 50% 40%,#2b2417,#0c0b0c 72%)}.fv-t.v{background:#000}.fv-t img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.fv-t.v img{object-fit:contain}.fv-t>span{font-size:38px;opacity:.5}" +
    ".fv-p{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px}.fv-p i{font-style:normal;width:60px;height:60px;padding-left:4px;border-radius:50%;display:grid;place-items:center;font-size:23px;color:#1b1304;background:linear-gradient(135deg,#C9A24B,#F3DFA6);box-shadow:0 6px 24px rgba(0,0,0,.6)}.fv-p em{font-style:normal;font-size:14px;font-weight:800;padding:4px 12px;border-radius:99px;background:rgba(0,0,0,.78)}.fv-p em:empty{display:none}" +
    ".fv-on .fv-p{background:rgba(0,0,0,.45)}.fv-on .fv-p i{animation:fvb 1.2s infinite}@keyframes fvb{50%{opacity:.45}}" +
    ".fv-l{position:absolute;right:9px;bottom:9px;padding:3px 8px;border-radius:8px;background:rgba(0,0,0,.8);font-size:12.5px;font-weight:800;color:#fff}" +
    ".fv-g{padding:14px 15px 15px}.fv-g>b{display:block;font-size:17px;line-height:1.42;letter-spacing:-.02em;color:#f7f2e6;overflow-wrap:anywhere}.fv-n{display:flex;align-items:center;gap:7px;margin:5px 0 7px}.fv-n span{padding:4px 10px;border-radius:99px;font-size:12.5px;font-weight:800;background:rgba(255,255,255,.08);color:#d9d3c4;white-space:nowrap}.fv-n .g{background:linear-gradient(135deg,#C9A24B,#F3DFA6);color:#1b1304;overflow:hidden;text-overflow:ellipsis}" +
    ".fv-n button{margin-left:auto;min-height:40px;padding:4px 2px 4px 10px;border:0;background:none;color:#c9b27c;font:inherit;font-size:13px;font-weight:800;white-space:nowrap}.fv-g .hp-b{width:100%;margin:0}" +
    ".fv3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.fv3 button{min-width:0;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.fv3 .fv-t{border-radius:13px;border:1px solid rgba(233,206,143,.16)}.fv3 .fv-t>span{font-size:24px}.fv3 b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;line-height:1.4;font-weight:700;margin:7px 2px 0;color:#e6e0d2}" +
    // 12/30 v122 맨 밑 「지금 하는 일」 띠
    ".hp-job{flex:none;border-top:1px solid rgba(47,227,138,.32);background:linear-gradient(180deg,#10201a,#0b1310);color:#e9f7ef}.hp-job.w{border-color:rgba(242,190,72,.5);background:linear-gradient(180deg,#251d0d,#15110a)}.hp-job.e{border-color:rgba(255,255,255,.14);background:#111115}" +
    ".hp-sheet .hp-job{position:sticky;bottom:-26px;z-index:4;margin:16px -16px -26px;padding-bottom:env(safe-area-inset-bottom)}" +
    ".jb-m{display:flex;align-items:center;gap:11px;width:100%;min-height:60px;padding:9px 14px;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.jb-m>i{flex:none;width:11px;height:11px;border-radius:50%;background:#2fe38a;animation:fvb 1.2s infinite}.w .jb-m>i{background:#F2BE48}.e .jb-m>i{background:#8d8878;animation:none}" +
    ".jb-m div{flex:1;min-width:0}.jb-m b{display:block;font-size:14px;font-weight:800;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.jb-m span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;line-height:1.4;color:#a9efca;overflow-wrap:anywhere}.w .jb-m span{color:#F3DFA6}.e .jb-m span{color:#b9b3a5}" +
    ".jb-m em{flex:none;font-style:normal;font-size:12.5px;font-weight:800;color:#d9d3c4;text-align:right;line-height:1.4;font-variant-numeric:tabular-nums}.jb-m em u{display:block;text-decoration:none;color:#c9b27c}" +
    ".jb-s{display:flex;gap:4px;margin-top:6px}.jb-s i{flex:1;height:4px;border-radius:2px;background:rgba(255,255,255,.13)}.jb-s i.d{background:#2fe38a}.jb-s i.n{background:#2fe38a;animation:fvb 1.2s infinite}" +
    ".jb-l{max-height:42vh;overflow-y:auto;padding:2px 14px 12px;border-top:1px solid rgba(255,255,255,.08)}.jb-j{padding:11px 0 4px}.jb-j+.jb-j{border-top:1px solid rgba(255,255,255,.08)}.jb-j>b{display:block;font-size:14px;overflow-wrap:anywhere}.jb-j p{display:flex;gap:8px;margin:5px 0 0;font-size:13px;line-height:1.4;color:#99a69f;overflow-wrap:anywhere}.jb-j p time{flex:none;color:#77736a;font-variant-numeric:tabular-nums}.jb-j p.n{color:#e9f7ef;font-weight:700}.jb-j button{min-height:42px;padding:4px 0;border:0;background:none;color:#E9CE8F;font:inherit;font-size:13.5px;font-weight:800}" +
    ".gn>u{display:block;text-decoration:none;margin:11px 0 3px;font-size:12.5px;font-weight:800;color:#E9CE8F}.gn>div{font-size:13px;line-height:1.5;color:#b9c4be;overflow-wrap:anywhere}.gn>div b{color:#f1ece0}.gn>div small{display:block;font-size:12px;color:#857f73;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gn .l{color:#e9f7ef;font-weight:700}" +
    ".lab-b{margin:10px 0 4px;display:grid;gap:6px}.lab-b>div{display:grid;grid-template-columns:104px 1fr 62px;align-items:center;gap:10px;font-size:12.5px;color:#b9b2a4}.lab-b u{display:block;height:5px;border-radius:3px;background:rgba(255,255,255,.09);overflow:hidden}.lab-b u i{display:block;height:5px;border-radius:3px;background:#C9A45C}.lab-b em{font-style:normal;text-align:right;white-space:nowrap}" +
    ".ws-go p{margin:3px 0 0;font-size:12.5px;color:#7fae96}" +
    ".hp-sec .more{margin-left:auto;order:3;min-height:40px;padding:4px 0 4px 8px;border:0;background:none;color:#c9b27c;font:inherit;font-size:13px;letter-spacing:0;font-weight:800}" +
    ".ws-bar{display:flex;gap:3px;margin-top:11px}.ws-bar i{flex:1;height:5px;border-radius:3px;background:rgba(255,255,255,.09)}.ws-bar i.d{background:#C9A24B}.ws-bar i.n{background:#2fe38a}";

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
  function 하기(길, 몸, 이름표, 뒤) { 하는급(); return 명령("하기", { 길: 길, 몸: 몸 || {} }, 이름표, 뒤); }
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
    w.appendChild(el("div", "hp-toast")); w.appendChild(하는칸());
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
    now.appendChild(el("small", "", 상.때 ? "마지막 바뀜 " + String(상.때).slice(5, 16) + (상.빠름 ? " · 20초마다 확인" : "") : ""));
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
    if (!강제 && (치는중() || S.시트 || S.판.querySelector(".hp-body .fv-on, .hp-body .fv video"))) return;      // 12/30 완성본을 트는 동안에도 그대로 둠
    var body = S.판.querySelector(".hp-body"); if (S.전탭 && S.전탭 !== S.탭) S.스크롤[S.전탭] = body.scrollTop; body.innerHTML = "";
    ({ "만들기": 만들기탭, "소재": 소재탭, "굽는 중": 굽는탭, "다 된 것": 다된탭, "관리": 관리탭 })[S.탭](body);
    body.scrollTop = S.스크롤[S.탭] || 0;
    if (S.전탭 && S.전탭 !== S.탭 && window.HW뒤) (function (전, 자리, 장) {      // 탭이 바뀌면 앞 탭(과 거기 열려 있던 창)을 기억 → ← 뒤로 가 그 자리로
      HW뒤.쌓기(function () { S.탭 = S.전탭 = 전; try { sessionStorage.setItem("hw_hp_tab", 전); } catch (e) {} 새로(true); 자리맞춤(S.판.querySelector(".hp-body"), 자리); if (장) 장열기(장); });
    })(S.전탭, S.스크롤[S.전탭] || 0, S.탭 === "굽는 중" ? null : S.방금장);      // 「굽는 중」 = 이미 보낸 창이라 다시 안 엶(두 번 보내지 않게)
    S.전탭 = S.탭;
  }
  // ══ ← 뒤로 ══ (12/27 사장님 「들어오면 뒤로가기 버튼이 있어야지 · 폰작업실도 다 뒤로가기 넣어주고」)
  //   모든 창은 시트() 를 지나므로 여기서만 기억함: S.장 = 지금 창 {표, 앞(바로 앞 창), 스(스크롤), 열(다시 여는 법)} · 같은 표의 창이 앞에 이미 있으면 그 창으로 돌아온 것
  //   S.방금장 = 같은 순간에 「닫고 다른 창·탭을 엶」 일 때 닫힌 창(× 로 닫으면 비움) · 창이 정해 둔 S.시트뒤 가 있으면 그것이 먼저 · 탭·아래 메뉴는 index.html 의 HW뒤
  function 자리맞춤(칸, 자리) {                          // 내용이 늦게 차도 보던 스크롤 자리로(4초까지 · 손을 대면 멈춤)
    if (!칸 || !자리) return; var 끝 = Date.now() + 4000, 멈 = false; ["touchstart", "wheel"].forEach(function (n) { 칸.addEventListener(n, function () { 멈 = true; }, { passive: true, once: true }); });
    (function 맞() { if (멈 || !칸.isConnected) return; 칸.scrollTop = 자리; if (칸.scrollTop < 자리 - 2 && Date.now() < 끝) setTimeout(맞, 150); })();
  }
  function 장열기(장) { S.방금장 = 장; 장.열(); }
  function 장버림() { if (S.방금장) S.방금장 = S.방금장.앞; }      // 지운 편·옮긴 방 = 돌아갈 곳에서 뺌
  function 끝닫기() { 닫기(); S.방금장 = null; }
  function 시트뒤로() {
    if (!S.시트) return false; var 뒤 = S.시트뒤, 장 = S.장; 닫기();
    if (뒤) { S.뒤중 = 장; try { 뒤(); } finally { S.뒤중 = null; } } else if (장 && 장.앞) 장열기(장.앞); else S.방금장 = null;
    return true;
  }
  function 시트(제목, 채움, 옵션) {
    닫기();
    var dim = el("div", "hp-dim"), sh = el("div", "hp-sheet"), 표 = (옵션 && 옵션.표) || ((옵션 && 옵션.이름) || "") + "|" + 제목, 앞 = S.방금장 || null, 찾 = 앞;
    while (찾 && 찾.표 !== 표) 찾 = 찾.앞;
    if (찾) 앞 = 찾.앞; else if (S.뒤중) 앞 = S.뒤중.앞 ? S.뒤중.앞.앞 : null;
    var 장 = S.장 = { 표: 표, 앞: 앞, 스: 0, 열: (옵션 && 옵션.다시) || function () { if (돌) S.다음돌 = 돌; 시트(제목, 채움, 옵션); } }; S.방금장 = null;
    dim.onclick = function (e) { if (e.target === dim) 끝닫기(); };
    // 12/26 머리 = 제목 + × (늘 위에 붙어 있음) · 옵션.끝닫기 false = 맨 아래 「닫기」 대신 제작 단추가 붙는 시트
    S.시트이름 = (옵션 && 옵션.이름) || "";            // 늦게 온 답이 다른 시트를 다시 그리지 않게(연예시트가 봄)
    var 돌 = S.시트돌 = S.다음돌 || null; S.다음돌 = null; if (돌) S.시트뒤 = 돌;      // 12/27 작업실 「자세히 고르기」 에서 연 시트 = 머리에 ‹(작업실로) · 뒤로가기도 작업실로
    S.시트 = dim; S.시트그리기 = function () {
      var 자리 = sh.scrollTop; sh.innerHTML = "";
      var hd = el("div", "hp-shd"), 뒤단 = el("button", "hp-bk", "← 뒤로"); 뒤단.type = "button"; 뒤단.onclick = 시트뒤로; hd.appendChild(뒤단); hd.appendChild(el("div", "hp-h", 제목 || "")); var x = el("button", "hp-x", "×"); x.type = "button"; x.title = "모두 닫기"; x.setAttribute("aria-label", "모두 닫기"); x.onclick = 끝닫기; hd.appendChild(x); sh.appendChild(hd);
      채움(sh); if (!(옵션 && 옵션.끝닫기 === false)) { sh.appendChild(단추("닫기", "ghost", 끝닫기)); sh.appendChild(하는칸()); }
      sh.scrollTop = 자리;
    };
    S.시트그리기(); dim.appendChild(sh); S.판.querySelector(".hp").appendChild(dim);
    if (찾 && 찾.스) { 장.스 = 찾.스; 자리맞춤(sh, 찾.스); }      // 돌아온 창 = 보던 자리 그대로
  }
  function 닫기() { if (S.시트) { var 끝 = S.시트끝, 닫힌 = S.장; if (닫힌) { 닫힌.스 = S.시트.firstChild ? S.시트.firstChild.scrollTop : 0; S.장 = null; S.방금장 = 닫힌; setTimeout(function () { if (S.방금장 === 닫힌) S.방금장 = null; }, 0); } S.시트끝 = S.시트뒤 = S.시트돌 = null; if (끝) 끝(); S.시트.remove(); S.시트 = null; S.시트그리기 = null; S.시트이름 = ""; 새로(); } }      // 시트끝 = 닫힐 때 멈출 것 · 시트뒤 = 뒤로가기로 돌아갈 화면(12/27 편 작업실)
  function 시트다시() { if (S.시트그리기) S.시트그리기(); }

  // ══ ① 만들기 ══  (12/22 밤 사장님 「해외쇼츠는 쇼츠 본부로 · 누르면 링크 넣는 것도 안 나오고 · 본부 굽는 길 다 이은 거야?」 → 다시 짬)
  //   긴 영상 = 롱폼·바로굽기(카드 안에 링크 칸) · 쇼츠 본부 = PC 한판 「쇼츠판」 열두 갈래 그대로 + 소재 길 셋 · 몸 칸 이름 = PC 화면\쇼츠.js 부르기 줄 그대로
  var 기본갈래 = [                                   // 쇼츠판을 아직 못 받았을 때 보일 목록(12/23 밤 PC 값 · 한판 방 전달) · 받으면 그 목록으로 바뀜
    // 12/26 한판 값(열셋 · 짧은 이름·한 줄 · 「폰」 칸 = 한판이 실어 주는 것과 같은 꼴) — 비상용일 뿐, 받으면 한판 목록이 그대로 쓰임
    { 키: "해짜", 아이콘: "🌏", 이름: "해외 쇼츠", 한줄: "해외에서 터진 쇼츠를 우리말 더빙판으로", 상태: "굽기", 보기: "해외" },
    { 키: "유물", 아이콘: "🏺", 이름: "유물 쇼츠", 한줄: "몇 해 전 크게 터진 실화를 다시 꺼내기", 상태: "굽기", 판: "채굴" },
    { 키: "역사", 아이콘: "📜", 이름: "역사쇼츠(유물)", 한줄: "1~2년 전 크게 터진 역사 이야기를 다시 터뜨리기", 상태: "굽기", 폰: { 작업실: "역사", 칸: "비우면 스스로 고름 (또는 역사 쇼츠 주소 · 주제)", 말: "1~2년 전에 크게 터진 역사 이야기를 한판 클로드가 다시 만들어요." } },
    { 키: "쇼핑", 아이콘: "🛒", 이름: "쇼핑 쇼츠", 한줄: "상품 영상 링크로 만드는 리뷰 쇼츠", 상태: "굽기", 판: "쇼핑", 폰: { 말: "만들어 둔 편을 골라 구워요.", 틀: true } },
    { 키: "감동", 아이콘: "💗", 이름: "나라 감동", 한줄: "가족·이웃·낯선 사람, 보통 사람의 따뜻한 실화 · 나라 고르기", 상태: "굽기", 판: "감동", 폰: { 한번에: true, 고름: ["ko", "ja", "vi", "th", "hi", "bn", "tr", "eg", "sa"], 말: "나라를 고르면 보통 사람의 따뜻한 실화를 찾아 만들어요. 유명인 이야기는 「나라별 인물이슈」 「한국 인물이슈」 에서 해요.", 틀: true } },
    // 12/27 00:3x 사장님 「쇼츠도 안 열렸네 폰에는 · 나라별이랑 감동인물이슈 스케치코미디」(한판 방이 전함) = 신호가 끊겨 목록을 못 받으면 이 비상용 목록이 보이는데 아래 셋(각국인물·감동인물·일본정치)이 없었음 → 한판 서버 값(12/27 00:26) 그대로
    { 키: "각국인물", 아이콘: "🌟", 이름: "나라별 인물이슈", 한줄: "각국 유명인 · 그 나라 사람이면 다 아는 유명인 · 나라 고르기", 상태: "굽기", 폰: { 한번에: true, 고름: ["vi", "th", "ja", "hi", "bn", "tr", "eg", "sa"], 말: "나라를 고르면 그 나라 사람이면 다 아는 유명인 한 사람의 실화를 찾아 그 나라 말로 만들어요.", 틀: true } },
    { 키: "감동인물", 아이콘: "🫶", 이름: "감동 인물 이슈", 한줄: "요즘 화제 감동 · 요즘 화제가 된 사람의 감동 실화 · 나라 고르기", 상태: "굽기", 폰: { 한번에: true, 고름: ["ko", "ja", "vi", "th", "hi", "bn", "tr", "eg", "sa"], 말: "나라를 고르면 요즘 화제가 된 사람의 감동 실화를 찾아 그 나라 말로 만들어요.", 틀: true } },
    { 키: "일본정치", 아이콘: "🎌", 이름: "일본 정치 쇼츠", 한줄: "총리·대신 회견의 받아치기 한 장면", 상태: "굽기", 폰: { 한번에: true, 칸: "비우면 회견에서 찾음 (또는 국회 · 총리 · 외무 · 방위 · 주소)", 말: "총리 · 외무 · 방위 · 디지털 · 어린이청 다섯 곳의 최근 회견에서 재미있는 대목을 스스로 골라요. 출처는 화면과 설명란에 저절로 들어가요.", 틀: true } },
    { 키: "국뽕", 아이콘: "🇰🇷", 이름: "국뽕", 한줄: "컨트리볼이 수다 떠는 한국 이야기", 상태: "굽기", 소재: "국뽕" },
    { 키: "인물이슈", 아이콘: "🧑", 이름: "한국 인물이슈", 한줄: "한국 화제 인물 · 한국 뉴스에서 지금 화제인 한 사람 · 한국어", 상태: "굽기", 소재: "인물이슈", 판: "인물" },
    { 키: "정치썰", 아이콘: "🏛", 이름: "정치 쇼츠", 한줄: "공식 영상 원본에 우리 해설", 상태: "굽기", 소재: "정치썰" },
    { 키: "동화", 아이콘: "🧸", 이름: "동화", 한줄: "직접 그린 그림으로 읽어 주는 옛이야기", 상태: "굽기", 소재: "동화" },
    { 키: "게시물", 아이콘: "📝", 이름: "게시물", 한줄: "커뮤니티에 올리는 썰·밸런스·카드뉴스", 상태: "굽기", 판: "게시물" },
    { 키: "숏드라마", 아이콘: "🎭", 이름: "AI 숏드라마", 한줄: "사람이 연기하는 90초 사이다 드라마", 상태: "준비", 보기: "숏드라마" },
    { 키: "영드", 아이콘: "🎬", 이름: "영드", 한줄: "영화·드라마 명장면을 다시 편집", 상태: "짓는중", 소재: "영드" },
    { 키: "스케치코미디", 아이콘: "😂", 이름: "스케치 코미디", 한줄: "웃긴 장면만 골라 다시 편집", 상태: "굽기", 소재: "스케치코미디", 폰: { 한번에: true, 칸: "비우면 스스로 찾음 (또는 공식 콩트 영상 주소)", 틀: true } },
    { 키: "급등", 아이콘: "🔥", 이름: "급등 쇼츠", 한줄: "해외에서 이번 주에 크게 뜬 실화를 스스로 골라 새로 편집", 상태: "굽기", 폰: { 한번에: true, 고름: ["ko", "ja", "vi", "th", "hi", "bn", "tr", "eg", "sa"], 틀: true } },
    { 키: "영드짜", 아이콘: "🎞", 이름: "영드짜", 한줄: "외국 영화·드라마를 나라별로 다시 편집", 상태: "짓는중", 판: "영드" }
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
    if (S.쇼판중) return; S.쇼판중 = true; S.쇼판물음 = Date.now(); if (!조용히) 새로(true);
    빠른판("쇼츠판", function (j, 때) {
      if (!j || !j.갈래) return;
      S.쇼판 = j; S.쇼판받음 = 때; try { localStorage.setItem("hw_hp_shorts", JSON.stringify({ 때: 때, 갈래: j.갈래, 소재길: j.소재길, 채굴: j.채굴, 장부: j.장부, 폰메뉴: j.폰메뉴 })); } catch (e) {}
    }).then(function () { S.쇼판중 = false; 새로(); if (S.시트 && !S.시트이름 && !치는중()) 시트다시(); }, function () { S.쇼판중 = false; 새로(); });
  }
  // 12/27 아침 = 통째 판도 작업실과 같은 빠른 길로 받음(전엔 폰조종 「보기」 1~2분 · 그동안 뒤의 신호까지 밀림) · PC 가 10분마다 미리 적어 두어 보통 1~2초 · 앱을 열면 이 신호가 PC 폰작업실을 미리 깨움
  function 목록신호(갈래) {
    var n = ""; for (var i = 0; i < 12; i++) n += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)];
    var 몸 = JSON.stringify({ t: Math.floor(Date.now() / 1000), n: n, c: "작업실", a: { 일: "목록", 갈래: 갈래, 이름: "", 판: 판번호 } });
    return 서명(몸).then(function (서) { return H.다리(S.통로, "hp " + 서 + " " + 몸); }).then(function (됨) { return !!됨; }, function () { return false; });
  }
  function 목록읽기(갈래) {
    return 작업칸(갈래, "*목록").then(function (c) { return 제한(H.다리.주소 + "?act=" + encodeURIComponent("읽기") + "&t=" + c, null, 15); }).then(function (r) { return r.json(); }).then(function (j) { return j && j.m ? JSON.parse(j.m) : null; });
  }
  function 빠른판(이름, 받음) {
    var 연때 = Date.now(), 본 = 0; 목록신호(이름);
    return new Promise(function (풀, 못) {
      (function 받기() {
        목록읽기(이름).catch(function () { return null; }).then(function (v) {
          if (v && v.때 !== 본 && v.판) { var 새 = 본 || v.때 > 연때 - 600000; 본 = v.때; 받음(v.판, v.때); if (새) return 풀(); }      // 10분 안에 미리 적어 둔 것이면 그것으로 끝
          if (Date.now() - 연때 > 150000) return 못(new Error("컴퓨터에서 아직 답이 없어요"));
          setTimeout(받기, 3000);
        });
      })();
    });
  }
  // 🔢 판 번호(12/27 아침 · 한판 방 부탁 「폰이 지금 몇 판인지 보이면」) = sw.js 의 V 와 늘 같이 올림 · 앱을 안 닫고 두면 옛 화면이 며칠 남으므로 새 판이 나오면 누르는 줄을 띄움
  var 판번호 = "v124";
  function 새판보기() {
    if (Date.now() - (S.판본때 || 0) < 600000) return; S.판본때 = Date.now();
    제한("sw.js", { cache: "no-store" }, 10).then(function (r) { return r.text(); }).then(function (t) {
      var m = /V = "hwwork-v(\d+)"/.exec(t), 눌 = ""; try { 눌 = localStorage.getItem("hw_hp_newv") || ""; } catch (e) {}
      if (m && +m[1] > +판번호.slice(1) && 눌 !== m[1]) { S.새판 = m[1]; 새로(); }
    }).catch(function () {});
  }
  function 새판열기() {                                 // 저장본을 비우고 새 파일을 받은 뒤 다시 엶 · 한 번 눌렀는데도 옛 판이면 같은 줄을 또 띄우지 않음
    try { localStorage.setItem("hw_hp_newv", S.새판); } catch (e) {}
    Promise.all(["./", "sw.js", "숏츠.js", "한판폰.js", "OM2폰.js", "틀고르기.js", "OM2틀.js"].map(function (u) { return 제한(u, { cache: "reload" }, 15).catch(function () {}); })).then(function () { location.reload(); });
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && S.판 && S.판.isConnected) 새판보기(); });
  // 12/27 = 폰에 남은 지난 목록이 기본갈래 값(기본갈래때)보다 옛것이면, 그 목록에 없거나 닫혀 있던 갈래를 기본갈래 것으로 채움 · 이번에 받은 목록·더 새 목록은 그대로
  var 기본갈래때 = 1798398000000;                    // 2026-12-28 04:00 한국 — 기본갈래 값을 새로 맞추면 이 때도 같이
  function 쇼츠목록() {
    var 받 = S.쇼판 && S.쇼판.갈래 && S.쇼판.갈래.length ? S.쇼판.갈래 : null;
    if (!받) return 기본갈래;
    if (S.쇼판받음 || (S.쇼판.때 || 0) > 기본갈래때) return 받;
    var 목 = 받.map(function (g) { var 기 = 기본갈래.filter(function (x) { return x.키 === g.키; })[0]; return 기 && 기.상태 === "굽기" && g.상태 !== "굽기" ? 기 : g; });
    return 목.concat(기본갈래.filter(function (x) { return !받.some(function (g) { return g.키 === x.키; }); }));
  }
  function 만들기탭(b) {
    var m = S.만;
    if (!S.쇼판) { try { S.쇼판 = JSON.parse(localStorage.getItem("hw_hp_shorts") || "null"); } catch (e) {} }
    // 이 화면을 열 때 PC 목록으로 맞춤(1~2분 · 그동안은 지난 목록) · 12/27 = 못 받으면 90초 뒤 다시 물음(전엔 한 번 실패하면 앱을 새로 켤 때까지 옛 목록) · 받은 지 30분 지나면 새로
    if (S.통로 && !S.쇼판중 && Date.now() - (S.쇼판받음 || 0) > 1800000 && Date.now() - (S.쇼판물음 || 0) > 90000) 쇼판가져오기(true);
    // 12/26 새 판 (사장님 「고급지고 있어 보이게 · 조작은 편하게 · 갈래 고르고 → 템플릿(글씨 크기·색) → 제작 누르면 끝 · 롱폼도 마찬가지 · 모든 기능」)
    //   짜임 = PC 한판 메뉴 차례: 롱폼(한판 롱폼 · 바로굽기 · 연예이슈 · 스포츠이슈 = 한판 「폰메뉴」 그대로) → 쇼츠 갈래 타일(한판 목록 그대로 저절로 늘어남) → 소재 찾기
    새판보기();
    if (S.새판) b.appendChild(단추("🆕 새 화면(v" + S.새판 + ")이 나왔어요 · 눌러서 바꾸기", "go", function () { this.disabled = true; this.textContent = "새 화면을 받는 중…"; 새판열기(); }));
    var 히 = el("div", "hp-hero"); 히.appendChild(el("div", "hp-eb", "HW 한판 스튜디오 · " + 판번호)); 히.appendChild(el("div", "hp-h", "무엇을 만들까요")); 히.appendChild(el("div", "hp-p", "누르고 · 고르고 · 제작. 세 번이면 끝나요.")); b.appendChild(히);
    var 비단 = el("button", "hp-pick bs"); 비단.type = "button"; 비단.appendChild(el("b", "", "💬 한판 클로드에게 말하기")); 비단.appendChild(el("span", "", "새 편 맡기기 · 진행 묻기 · 고치기 · 멈추기를 말로 해요")); 비단.onclick = function () { 작업실("비서", "대화", { 편: { 이름: "대화", 제목: "한판 클로드", 흐름: [] } }); }; b.appendChild(비단);      // 12/28 v114 사장님 「폰작업실에도 클로드를 붙일 수 없나」(한판 방 전함) · PC 와 같은 대화
    var 메 = (S.쇼판 && S.쇼판.폰메뉴 && S.쇼판.폰메뉴.length) ? S.쇼판.폰메뉴.slice() : 기본메뉴;
    메 = 메.map(function (x) { var 실 = x.작업실 || (x.키 === "스포츠이슈" ? "스포츠롱폼" : ""); return !롱폼길[x.키] && 롱폼길[실] ? Object.assign({}, x, { 키: 실 }) : x; });      // 12/28 v113 = 한판이 「정치이슈」(작업실 정치롱폼)로 실어 같은 카드가 두 번 나오지 않게
    [["정치롱폼", "연예이슈"], ["해외인터뷰", "정치롱폼"], ["스포츠롱폼", "해외인터뷰"]].forEach(function (o) { var 키들 = 메.map(function (x) { return x.키; }), 앞 = 키들.indexOf(o[1]); if (키들.indexOf(o[0]) < 0) 메.splice(앞 < 0 ? 메.length : 앞 + 1, 0, 기본메뉴.filter(function (x) { return x.키 === o[0]; })[0]); });      // 12/27 밤 v110·v112 = 한판 「폰메뉴」 에 아직 없는 것을 제자리에 끼움(한판이 실으면 그것을 씀)
    최근완성(b);
    b.appendChild(el("div", "hp-sec", "롱폼"));
    var 판0 = el("div", "hp-grid");
    메.filter(function (x) { return !메뉴밖[x.키]; }).forEach(function (x) {
      var 됨 = !!롱폼길[x.키] && (x.상태 === "됨" || !!먼저연길[x.키]);
      판0.appendChild(타일(x.아이콘, x.키 === "한판" ? "한판 롱폼" : x.이름, x.한줄, 됨 ? (x.메인 ? "메인" : "") : "준비 중", !됨, function () {
        if (됨) 롱폼길[x.키](); else 알림띠(x.이름 + " — PC 한판에서 짓는 중이에요. 길이 열리면 여기서 바로 눌러요.");
      }));
    });
    b.appendChild(판0);
    var 갈 = 쇼츠목록();
    var 열림 = function (g) { return g.상태 === "굽기" || g.보기 === "숏드라마"; };      // AI 숏드라마 = 콘티까지는 폰에서 다 됨(영상만 컴퓨터)
    var 되는 = 갈.filter(열림), 아직 = 갈.filter(function (g) { return !열림(g); });
    b.appendChild(el("div", "hp-sec", "쇼츠 ")); b.lastChild.appendChild(el("i", "", "갈래 " + 되는.length + "개" + (S.쇼판중 ? " · PC 목록 받는 중…" : "")));
    var 갈타일 = function (g) {
      var 준 = !열림(g);
      return 타일(g.아이콘, 갈래이름(g), g.한줄, 준 ? "준비 중" : (g.편수 ? g.편수 + "편" : ""), 준, function () { 갈래시트(g); });
    };
    var 판1 = el("div", "hp-grid"); 되는.forEach(function (g) { 판1.appendChild(갈타일(g)); }); b.appendChild(판1);
    if (아직.length) {
      b.appendChild(el("div", "hp-sec", "곧 열리는 갈래 ")); b.lastChild.appendChild(el("i", "", 아직.length + "개"));
      var 판2 = el("div", "hp-grid"); 아직.forEach(function (g) { 판2.appendChild(갈타일(g)); }); b.appendChild(판2);
    }
    b.appendChild(el("div", "hp-sec", "목소리"));
    var 목단 = el("button", "hp-pick"); 목단.type = "button"; 목단.appendChild(el("b", "", "🎙 목소리 듣고 고르기")); 목단.appendChild(el("span", "", "갈래마다 따로 정해요 · 브루 · 일레븐랩스 · 그래픽카드")); 목단.onclick = function () { 목소리시트("모두"); }; b.appendChild(목단);
    b.appendChild(el("div", "hp-sec", "소재 찾기"));
    var 판3 = el("div", "hp-grid g3"); 판3.style.gridTemplateColumns = "1fr 1fr";
    판3.appendChild(타일("🔭", "스캐너", "", "", false, function () { S.탭 = "소재"; 새로(true); }));
    판3.appendChild(타일("🏺", "옛 레전드 채굴", "", "", false, function () { 채굴시트(); }));
    판3.appendChild(타일("📚", "벤치 채널 소재", "", "", false, function () { 벤치시트(""); }));
    판3.appendChild(타일("🧭", "신규카테고리연구실", "", "", false, function () { 연구실시트(); }));
    b.appendChild(판3);
    b.appendChild(단추("↻ 메뉴·갈래 목록 PC 에서 다시 받기", "sm ghost", function () { 쇼판가져오기(); }));
    b.appendChild(el("div", "hp-sec", "게임"));
    var 겜단 = el("button", "hp-pick"); 겜단.type = "button"; 겜단.appendChild(el("b", "", "🎮 스팀게임개발")); 겜단.appendChild(el("span", "", "게임 만드는 클로드와 이야기해요 · 게임 켜기는 컴퓨터에서")); 겜단.onclick = function () { 작업실("게임", "새작업_1228_0500_game1", { 편: { 이름: "새작업_1228_0500_game1", 제목: "스팀게임개발", 흐름: [] } }); }; b.appendChild(겜단);
    var 총단 = el("button", "hp-pick"); 총단.type = "button"; 총단.style.marginTop = "10px"; 총단.appendChild(el("b", "", "🛠 작업실")); 총단.appendChild(el("span", "", "한판을 고치고 발전시키는 클로드와 이야기해요")); 총단.onclick = function () { 작업실("총괄", "새작업_1229_1800_main1", { 편: { 이름: "새작업_1229_1800_main1", 제목: "작업실", 흐름: [] } }); }; b.appendChild(총단);
    사용량칸(b);
  }
  // 📊 구독 사용량(12/28 v113 · 사장님 「클로드 사용량 gpt 사용량도 나오게」(한판 방 전함) · 보기 /api/사용량 · 토큰 안 듦) = 첫 화면 맨 아래 작게 · 60 넘으면 주황 · 85 넘으면 빨강
  function 사용량칸(b) {
    var u = S.사용량; if (!u) { try { u = S.사용량 = JSON.parse(localStorage.getItem("hw_hp_use") || "null"); } catch (e) {} }
    if (S.통로 && !S.사용량중 && Date.now() - (S.사용량물음 || 0) > 600000) {
      S.사용량중 = true; S.사용량물음 = Date.now();
      빠른판("사용량", function (j) { if (!j || !Array.isArray(j.들)) return; S.사용량 = j; try { localStorage.setItem("hw_hp_use", JSON.stringify(j)); } catch (e) {} 새로(); }).catch(function () {}).then(function () { S.사용량중 = false; });
    }
    if (!u || !(u.들 || []).length) return;
    var c = el("div", "hp-card us"), 머 = el("div", "us-h"); 머.appendChild(el("b", "", "구독 사용량")); 머.appendChild(el("i", "", u.때글 ? u.때글 + " 기준" : "")); c.appendChild(머);
    // 12/28 v116 · 사장님 「구독사용량 오류 있는 거 같은데」 = 대화 기록에서 옮겨 온 값(잰때)이 첫 계정과 새로 차는 때까지 같으면 다른 계정 숫자가 섞인 것 → 안 보임 · 지금 못 읽어 남겨 둔 값(옛값)은 그렇다고 밝힘
    var 첫 = ((u.들[0] || {}).줄 || [])[0];
    u.들.forEach(function (x, n) {
      if (n && x.잰때 && 첫 && 첫.다시 && ((x.줄 || [])[0] || {}).다시 === 첫.다시) x = { 이름: x.이름, 오류: "숫자가 섞여 숨겼어요" };
      c.appendChild(el("div", "us-n", x.이름 + (x.잰때 ? " · " + x.잰때 + " 값" : x.옛값 ? " · 앞에 읽은 값" : ""))); if (x.오류) c.appendChild(el("div", "hp-s", "✗ " + x.오류));
      (x.줄 || []).forEach(function (z) {
        var 몫 = Math.max(0, Math.min(100, +z.쓴 || 0)), r = el("div", "us-r"); r.appendChild(el("span", "", z.말)); var 막 = el("div", "us-b"), i = el("i", 몫 > 85 ? "r" : 몫 > 60 ? "o" : ""); i.style.width = 몫 + "%"; 막.appendChild(i); r.appendChild(막);
        r.appendChild(el("b", "", 몫 + "%")); r.appendChild(el("em", "", z.다시 ? z.다시 + " 새로" : "")); c.appendChild(r);
      });
    });
    b.appendChild(c);
  }
  // 작은 부품 — 타일(아이콘 원 · 이름 · 한 줄 · 딱지) · 걸음(① ② ③ 머리) · 칩줄(가로로 넘기는 고르기) · 끝단추(시트 맨 아래에 늘 붙는 제작 단추)
  function 타일(아, 이름, 한줄, 딱지, 흐림, 할일) {
    var p = el("button", "hp-tile" + (흐림 ? " off" : "")); p.type = "button";
    p.appendChild(el("span", "ic", 아 || "🎞")); p.appendChild(el("b", "", 이름));
    if (한줄) p.appendChild(el("span", "s", 한줄));
    if (딱지) p.appendChild(el("i", "st" + (흐림 ? "" : " n"), 딱지));
    p.onclick = 할일; return p;
  }
  function 걸음(n, 글, 덤) { var d = el("div", "hp-wz"); d.appendChild(el("b", "", String(n))); d.appendChild(el("span", "", 글)); if (덤) d.appendChild(el("i", "", 덤)); return d; }
  function 칩줄(옵션, 값, 바뀜) {
    var d = el("div", "hp-chips");
    옵션.forEach(function (o) { var k = el("button", "hp-chip" + (o[0] === 값 ? " on" : ""), o[1] || o[0]); k.type = "button"; k.onclick = function () { 바뀜(o[0]); }; d.appendChild(k); });
    return d;
  }
  function 끝단추(sh) { var d = el("div", "hp-cta"); for (var i = 1; i < arguments.length; i++) if (arguments[i]) d.appendChild(arguments[i]); sh.appendChild(d); return d; }
  function 보냄끝() { 닫기(); S.탭 = "굽는 중"; 새로(true); }
  var 기본메뉴 = [                                   // 한판 「폰메뉴」 를 아직 못 받았을 때(12/26 한판 값)
    { 키: "한판", 아이콘: "🎬", 이름: "한판 (롱폼)", 한줄: "주제 한 줄이나 링크로 메인 롱폼", 상태: "됨", 메인: true },
    { 키: "바로굽기", 아이콘: "⚡", 이름: "바로굽기", 한줄: "링크 하나로 빠르게 한 편", 상태: "됨", 작업실: "빠른", 종류: [["빠른한판", "링크 영상의 뼈대와 박자로"], ["빠른한판(해외)", "나라를 고르면 그 나라 말로"], ["역사", "한국사 · 14~18분"], ["국뽕경제", "한국 경제 자부심"], ["재테크경제", "내 돈 이야기"]] },
    { 키: "연예이슈", 아이콘: "🌟", 이름: "연예이슈", 한줄: "연예 소식을 롱폼 한 편으로", 상태: "됨" },
    { 키: "정치롱폼", 아이콘: "🏛", 이름: "정치이슈", 한줄: "지금 뜨는 정치 이슈를 한 편으로", 상태: "됨" },
    { 키: "해외인터뷰", 아이콘: "🎙", 이름: "해외인터뷰", 한줄: "해외 유명인 인터뷰를 롱폼 한 편으로", 상태: "됨" },
    { 키: "스포츠롱폼", 아이콘: "⚽", 이름: "스포츠이슈", 한줄: "지고 있던 우리 선수가 뒤집은 순간을 롱폼 한 편으로", 상태: "됨" }
  ];
  var 메뉴밖 = { 목소리: 1, 숏드라마: 1, 쇼츠: 1, 대기실: 1, 예약: 1, 목록: 1 };      // 폰메뉴 가운데 롱폼 묶음이 아닌 것(쇼츠 타일·아래 탭에 이미 있음)
  var 롱폼길 = { 한판: function () { 작업열기("한판", "한판", "한판 롱폼", 롱폼시트); }, 바로굽기: function () { 바로열기(""); }, 연예이슈: function () { 작업열기("연예이슈", "연예", "연예이슈", 연예시트); }, 정치롱폼: function () { 작업열기("정치롱폼", "정치롱폼", "정치이슈", null); }, 해외인터뷰: function () { 작업열기("해외인터뷰", "해외인터뷰", "해외인터뷰", null); }, 스포츠롱폼: function () { 작업열기("스포츠롱폼", "스포츠롱폼", "스포츠이슈", null); } };   // 폰에서 바로 여는 롱폼 길 · 한판이 새 길을 「됨」 으로 열면 여기에 한 줄
  function 바로열기(링) { if (링) S.채울링 = 링; 작업열기("빠른", "빠른", "바로굽기", null, null, !!링); }      // 12/28 v113 = 바로굽기도 한판 클로드 작업실(옛 엔진1·2 화면은 뺌) · 링 = 소재 화면에서 넘어온 링크
  // ⚡ 갈래의 「종류」(한판 폰메뉴가 실어 줌 · 지금은 바로굽기만) → 첫 말 맨 앞 줄 「종류: …」
  function 종류목록(갈래) { var L = ((S.쇼판 && S.쇼판.폰메뉴) || []).concat(기본메뉴).filter(function (x) { return x.작업실 === 갈래 && (x.종류 || []).length; })[0]; return L ? L.종류 : []; }
  // 외국어 빠른한판 = 나라 · 말 · 브루 성우(한판 화면\바로.js 「나라들」 과 같음 · 앞 성우가 기본)
  var 바로나라 = { ja: ["🇯🇵 일본", "일본어", ["쿄코 2", "이시바시"]], en: ["🇺🇸 미국", "영어", ["소여", "캐서디"]], es: ["🇪🇸 스페인·중남미", "스페인어", ["브래드포드", "제인"]], pt: ["🇧🇷 브라질", "포르투갈어", ["소여", "캐서디"]], de: ["🇩🇪 독일", "독일어", ["브래드포드", "제인"]], vi: ["🇻🇳 베트남", "베트남어", ["알리시아", "메이지"]], th: ["🇹🇭 태국", "태국어", ["탈리아", "엘라라"]],
    hi: ["🇮🇳 인도", "힌디어", ["캐서디"]], bn: ["🇧🇩 방글라데시", "벵골어", ["아니카"]], tr: ["🇹🇷 튀르키예", "튀르키예어", ["주니퍼"]], sa: ["🇸🇦 사우디", "아랍어", ["브래드포드", "소여"], "ar"], eg: ["🇪🇬 이집트", "아랍어", ["엘라라", "메이지"], "ar"] };
  var 소재먼저 = "소재부터 찾아 줘. 굽지 말고, 실제로 터진 영상의 조회수를 붙인 후보 셋을 물음으로 올려 줘.";
  // 12/30 v121 = PC 바로.js 글짓기 첫 줄과 같게(구독 적은데 조회 터진 것 · 우리 스캐너부터)
  function 소재먼저글(종) { return 소재먼저 + " 먼저 `python -X utf8 C:\\HW한판\\앱\\스캐너뜬것.py " + (!종 || /^빠른한판/.test(종) ? "레퍼런스" : 종) + "` 로 우리 스캐너가 찾은, 구독자는 적은데 조회수가 터진 영상을 보고 셋 가운데 둘은 거기서 출발해 줘(구독의 몇 배인지 같이 적기)."; }
  function 종류칸(곳, 갈래, st, 바뀜) {
    var L = 종류목록(갈래), 지 = L.filter(function (o) { return o[0] === st.종류; })[0] || L[0]; st.종류 = 지[0];
    var c = el("div", "ws-k"), 칩 = 칩줄(L.map(function (o) { return [o[0], o[0]]; }), 지[0], function (v) { st.종류 = v; 바뀜(); }); c.appendChild(칩); c.appendChild(el("div", "hp-s", 지[1]));
    if (/해외/.test(지[0])) {
      if (!바로나라[st.나라]) st.나라 = "ja"; var n = 바로나라[st.나라]; if (n[2].indexOf(st.성우) < 0) st.성우 = n[2][0];
      c.appendChild(칩줄(Object.keys(바로나라).map(function (k) { return [k, 바로나라[k][0]]; }), st.나라, function (v) { st.나라 = v; st.성우 = ""; 바뀜(); }));
      c.appendChild(칩줄(n[2].map(function (v, i) { return [v, "🎙 " + v + (i ? "" : " (기본)")]; }), st.성우, function (v) { st.성우 = v; 바뀜(); }));
    }
    곳.appendChild(c); [].forEach.call(c.querySelectorAll(".on"), function (b) { if (b.offsetLeft > 200) b.parentNode.scrollLeft = b.offsetLeft - 60; });
  }
  function 종류줄(갈래, st) {                          // 첫 말 앞에 붙일 줄
    if (!종류목록(갈래).length || !st.종류) return []; var n = /해외/.test(st.종류) && 바로나라[st.나라];
    return ["종류: " + st.종류].concat(n ? ["나라와 말: " + n[0].split(" ").slice(1).join(" ") + " · " + n[1] + "(--말 " + (n[3] || st.나라) + ")" + (n[3] ? " · 녹음 전에 대본\\모음표시.txt" : "") + " · 목소리: 브루 " + (st.성우 || n[2][0])] : []);
  }
  var 먼저연길 = { 연예이슈: 1, 정치롱폼: 1, 해외인터뷰: 1, 스포츠롱폼: 1 };      // 12/26 한판이 「들어왔다」 고 알렸는데 「폰메뉴」 상태는 아직 「준비 중」 인 길(한판이 「됨」 으로 바꾸면 이 줄은 없어도 됨)

  // 🌟 연예이슈 롱폼 — 한판 「/api/연예판」 = {편:[{이름,말이름,채널,옷,자리(0~8),단계,대기실:{상태},때,표,컷,초,완성때,완성MB,도는중,끝줄,오류}], 꾸러미:[{자리,이름,제목,굽기됨}], 단계들, 말}
  //   폰에서 되는 일 = 새편·짜기·표·굽기 넷(한판 폰조종 「연예일」) + 12/27 편을 누르면 작업실(흐름 · 한판 클로드와 대화 · 맡기기) · 폴더·완성본·컷 표 그림 보기 = PC 에서

  // ══ 🎬 편 작업실 ══ (12/27 사장님 「갈래를 누르면 작업실과 내가 채팅을 쓸 수 있는 칸 · 작업 과정이 보이고 내가 볼 수 있게」 · 요청서 C:\HW공용\한판_폰작업실_요청_1227.md)
  //   갈래를 가리지 않는 한 부품 = 작업실(갈래, 이름, {편, 뒤, 손}) · 새 갈래 = 「작업실갈래」 한 줄 + PC 폰작업실.py 「갈래길」 한 줄
  //   길 = 보냄: 「hp <서명> {c:"작업실", a:{일:보기|말|멈춤, 갈래, 이름, 글}}」 · 받음: PC 폰작업실.py 가 다리 잠깐 칸(작업칸)에 적은 {편, 감독, 답, 때} 를 3초(일하는 중)·12초마다 읽음
  var 맡길말 = [
    ["처음부터 끝까지", "이 편을 처음부터 끝까지 맡아 주세요. 스킬을 읽고 지금 끝난 단계 다음부터 이어서 하고, 단계마다 알림을 남겨 주세요."],
    ["검수만", "지금 완성본을 스킬의 검수 차례대로 검사하고, 걸린 것과 고칠 것을 숫자와 함께 알려 주세요. 고치지는 말고 보고만."],
    ["썸네일·제목·설명", "이 편의 썸네일 짝 두 벌과 제목 두 개, 설명문을 스킬대로 만들어 보관 폴더에 넣어 주세요."],
    ["저장·뒷정리", "완성본·썸네일·SEO(·쇼츠와 쇼츠 SEO)만 D:\\완성영상 의 그 채널 폴더에 남기고 편 폴더의 찌꺼기를 휴지통으로 정리해 주세요."]];      // PC 한판 연예.js 「맡길말」 과 같은 글
  // 12/27 새벽 사장님 「모든 한판에 다 에이전트 붙이는 거다 · 폰 작업실까지 싹 다 해 놔」(한판 방 덧) = 나머지 갈래 열넷도 같은 부품 · 맡기는 글 둘은 PC 한판 연예.js 「맡김들」 과 같은 글(보관 자리가 갈래마다 달라서)
  var 맡길말갈래 = [맡길말[0], 맡길말[1],
    ["썸네일·제목·설명", "이 편의 제목과 올릴 글(필요한 갈래면 썸네일도)을 스킬대로 만들어 편 폴더에 넣어 주세요."],
    ["저장·뒷정리", "완성본 영상·썸네일·SEO(올릴 글)만 남기고 이 편의 찌꺼기를 뒷정리 스킬대로 휴지통으로 정리해 주세요."]];
  var 작업실갈래 = { 연예: { 맡: 맡길말, 예: "한판 클로드에게 말하기 (예: 도입을 더 세게)" }, 나머지: { 맡: 맡길말갈래, 예: "한판 클로드에게 말하기 (예: 첫 장면을 더 세게)" },
    숏드라마: { 맡: 맡길말갈래, 예: "한판 클로드에게 말하기", 두번: true },
    // 홀 = 방이 하나뿐인 대화(12/28 v114) → 흐름·링크·채널·지우기·완성본 없이 대화와 글 칸만 · 맡 셋째 칸 = 「말」 이 아닌 일
    비서: { 홀: true, 그림: "💬", 맡: [["지금 어때요?", "지금 한판에서 무엇을 만들고 있는지 알려 주세요."], ["답할 것 있어요?", "제 답을 기다리는 편이 있으면 무엇을 묻는지 알려 주세요."], ["🧹 새 대화", "", "새로"]], 예: "예: 역사쇼츠 하나 만들어 줘", 빈: "무엇이든 말씀하세요. 새 편을 맡기거나, 만드는 편이 어디까지 갔는지 묻거나, 고치고 멈추라고 하시면 돼요. 컴퓨터의 「한판 클로드」 와 같은 대화예요." },
    게임: { 홀: true, 그림: "🎮", 맡: [["어디까지 됐어요?", "지금 어디까지 됐는지, 제가 해 볼 것과 다음에 할 일을 쉬운 말로 알려 주세요. 아직 고치지는 마세요."]], 예: "예: 화약통을 더 세게 해 줘", 빈: "게임에 대해 하실 말씀을 적어 주세요." },
    총괄: { 홀: true, 그림: "🛠", 맡: [["지금 뭐 하고 있어요?", "지금 무엇을 하고 있는지, 다 된 것과 남은 것을 쉬운 말로 알려 주세요. 아직 고치지는 마세요."]], 예: "예: 이 화면 좀 고쳐 줘", 빈: "한판에서 고치거나 더하고 싶은 것을 적어 주세요. 컴퓨터 한판 메뉴의 「작업실」 과 같은 대화예요." } };      // 두번 = 답 한마디로 크레딧이 나갈 수 있는 갈래 → 답 단추·보내기도 두 번 눌러야 나감(12/26 사장님)
  // 폰 갈래 키 → 한판 작업실 키(앱\작업실.py 갈래표) · 여기 없는 갈래(게시물)는 편 목록이 안 보임
  var 작업실키 = { 빠른: "빠른", 역사: "역사", 한판: "한판", 정치롱폼: "정치롱폼", 해외인터뷰: "해외인터뷰", 스포츠롱폼: "스포츠롱폼", 바로굽기: "바로굽기", 해짜: "해짜", 유물: "유물", 쇼핑: "쇼핑", 감동: "감동", 각국인물: "감동", 감동인물: "감동", 급등: "감동", 일본정치: "일본정치", 국뽕: "국뽕",
    인물이슈: "인물", 정치썰: "정치", 정치: "정치", 동화: "동화", 숏드라마: "숏드라마", 스케치코미디: "스케치", 영드: "영드", 영드짜: "영드" };
  var 감독말 = { 막힘: "🧱 막힘 · 총감독이 봐요", 손기다림: "🙋 답을 기다림", 오류: "✗ 오류", 멈춤: "⏹ 멈춤", 끊김: "⚠ 끊김", 쉼: "💤 쉼", 줄섬: "🧾 대기실", 도는중: "⏳ 일하는 중" };      // 줄섬 = 12/30 v119 두 편이 도는 동안 새 편이 기다리는 줄(한판 앱\편감독.py) · 앞 편이 끝나면 저절로 시작
  function 줄선(g) { return !!g && !g.도는중 && g.상태 === "줄섬"; }
  function 지금말(g) { var t = String(g.지금 || "").replace(/\*\*/g, ""); return 줄선(g) ? t.replace(/^🧾 대기실\s*/, "") : t; }      // 「🧾 대기실」 이 두 번 보이지 않게
  function 몇분전(분) { return 분 == null ? "" : 분 < 1 ? "방금" : 분 < 60 ? 분 + "분 전" : 분 < 1440 ? Math.floor(분 / 60) + "시간 전" : Math.floor(분 / 1440) + "일 전"; }
  function 흐름값(x, 길) {                             // 옛 판 한판(흐름 칸 없음)이면 단계 여덟으로
    var n = +x.자리 || 0;
    if (x.흐름 && x.흐름.length) return { 줄: x.흐름, 지금: Math.max(0, Math.min(x.흐름.length, +x.지금 || 0)) };
    return { 줄: (길 || ["꾸러미", "대본", "목소리", "꼴 짜기", "시간표", "컷 표", "굽기", "완성"]).map(function (g, i) { return [g, i < n]; }), 지금: n };
  }
  function 흐름한줄(x, f) {
    var 움 = 몇분전(x.움직임분), 빈 = f.줄.filter(function (p) { return !p[1]; }).map(function (p) { return p[0]; });      // 빈 = 뒤 단계는 됐는데 가운데가 안 된 것(숏드라마 「영상 만들기」) → 「모든 단계 끝」 이라 하지 않음
    return (f.지금 >= f.줄.length ? (빈.length ? "아직 빈 단계 = " + 빈.slice(0, 3).join(" · ") + (빈.length > 3 ? " 밖 " + (빈.length - 3) : "") : "모든 단계 끝") : (x.굽는중 ? "굽는 중 · " : "지금 = ") + f.줄[f.지금][0]) + (움 ? " · 마지막 움직임 " + 움 : "");
  }
  function 작업칸(갈래, 이름) {                        // PC 폰작업실.py 자리() 와 같은 셈
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(S.상태통로 + ":작업실:" + 갈래 + ":" + 이름)).then(function (b) {
      return "hwhpv" + Array.prototype.map.call(new Uint8Array(b), function (v) { return ("0" + v.toString(16)).slice(-2); }).join("").slice(0, 20);
    });
  }
  function 편단추(x, 숫자글, 길, 할일) {                // 편 한 줄 = 이름 · 숫자 · 흐름 막대 · 한판 클로드 한 줄(연예이슈와 나머지 갈래가 같이 씀)
    var f = 흐름값(x, 길), g = x.감독 || {}, c = el("button", "hp-pick"); c.type = "button";
    if (x.도는중 || g.도는중 || 줄선(g) || x.굽는중 || /대기|굽는/.test((x.대기실 && x.대기실.상태) || "")) c.style.borderColor = "rgba(87,227,154,.5)";
    c.appendChild(el("b", "", x.제목 ? String(x.제목).replace(/_/g, " ") : 편이름(x))); if (숫자글) c.appendChild(el("span", "", 숫자글));
    var 막 = el("div", "ws-bar"); f.줄.forEach(function (p, i) { 막.appendChild(el("i", i === f.지금 ? "n" : p[1] ? "d" : "")); });
    if (f.줄.length) { c.appendChild(막); c.appendChild(el("span", "", 흐름한줄(x, f))); }
    if (g.상태 || g.도는중) c.appendChild(el("span", "", "🤖 " + (g.도는중 ? 감독말.도는중 : 감독말[g.상태] || g.상태) + (g.지금 ? " · " + 지금말(g).slice(0, 70) : "")));
    if (x.오류) c.appendChild(el("span", "", "✗ " + x.오류));
    c.onclick = 할일; return c;
  }
  // 🗂 갈래의 편 목록(12/27 새벽) — 시트 안에 한 칸으로 들어감 · 보이는 동안만 다리를 읽음(PC 폰작업실.py 「목록」) · 지난 목록을 먼저 보여 주고 뒤에서 새로 받음
  //   편칸(시트, 갈래 키, 돌아갈 화면, 모두) = 모두가 아니면 둘만 + 「모두 보기」 · 만들기 칸이 밑으로 밀리지 않게
  //   옵(12/27 아침 · 연예이슈) = {숫자: 편 한 줄 숫자 글, 열기: 편을 눌렀을 때, 받은뒤: 새로 받을 때마다} · st.덤 = 편 목록과 같이 온 것(꾸러미·단계들·말)
  function 편칸(sh, 키, 뒤, 모두, 옵) {
    if (!키) return; 옵 = 옵 || {};
    var 모 = S.작목 = S.작목 || {}, st = 모[키];
    if (!st) {
      st = 모[키] = { 편: null, 때: 0, 본: 0, 산: 0, 알린: 0, 연: 0, 돎: 0, 못: "" };
      try { var 옛 = JSON.parse(localStorage.getItem("hw_hp_ws") || "{}")[키]; if (옛 && 옛.편) { st.편 = 옛.편; st.때 = 옛.때; st.덤 = 옛.덤; } } catch (e) {}
    }
    var 곳 = el("div"), 지문 = ""; sh.appendChild(곳); st.곳 = 곳;
    function 이어짐() { return Date.now() - st.산 < 90000; }
    function 급한순(x) { var g = x.감독 || {}; return g.도는중 || g.상태 === "손기다림" || g.상태 === "막힘" || x.굽는중 ? 0 : 줄선(g) ? 1 : 2; }      // 일하는 중·답을 기다리는 편을 맨 위로 · 그다음 대기실
    function 그림() {
      if (st.곳 !== 곳) return;
      var 줄들 = (st.편 || []).map(function (x, i) { return [급한순(x), i, x]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (v) { return v[2]; });
      var 채들 = [], 채없 = false; if (모두) 줄들.forEach(function (x) { if (!x.채널) 채없 = true; else if (채들.indexOf(x.채널) < 0) 채들.push(x.채널); });
      if (st.채거름 && st.채거름 !== "*없음" && 채들.indexOf(st.채거름) < 0) st.채거름 = "";
      if (모두 && st.채거름) 줄들 = 줄들.filter(function (x) { return st.채거름 === "*없음" ? !x.채널 : x.채널 === st.채거름; });
      var 이 = 이어짐(), 늦 = !이 && Date.now() - st.연 > 150000, 새 = JSON.stringify([st.채거름, 줄들, 모두 && [st.지운, st.되 && st.되.번호], 이, 늦, st.못, 이 ? 0 : Math.floor((Date.now() - st.때) / 60000)]);
      if (새 === 지문) return; 지문 = 새;                   // 안 바뀌면 그대로(누르려던 줄이 안 움직이게)
      곳.innerHTML = ""; var 머 = el("div", "hp-sec", "만든 편 "); if (st.편 && !이) 머.appendChild(el("i", "", 몇분전(Math.floor((Date.now() - st.때) / 60000)) + " 받은 것")); 곳.appendChild(머);
      if (st.못) 곳.appendChild(el("div", "hp-s", "✗ " + st.못));
      else if (늦) 곳.appendChild(el("div", "hp-s", "컴퓨터에서 아직 답이 없어요. 컴퓨터나 한판이 꺼져 있을 수 있어요."));
      else if (!이) 곳.appendChild(기다림줄(st.편 ? "새로 받는 중" : "편 목록을 가져오는 중 (처음엔 30초~1분)", true));
      if (채들.length) 곳.appendChild(칩줄([["", "전체"]].concat(채들.map(function (c) { return [c, "📺 " + c]; }), 채없 ? [["*없음", "채널 없음"]] : []), st.채거름 || "", function (v) { st.채거름 = v; 그림(); }));      // 12/27 채널별로 보기
      if (st.편 && !줄들.length) 곳.appendChild(el("div", "hp-empty", "아직 만든 편이 없어요"));
      줄들.slice(0, 모두 ? 30 : 2).forEach(function (x) {
        곳.appendChild(편단추(x, 옵.숫자 ? 옵.숫자(x) : [x.채널, x.완성때 && "완성 " + x.완성때 + (x.완성MB ? " · " + x.완성MB + "MB" : ""), x.대기실 && x.대기실.상태 && "대기실 " + x.대기실.상태].filter(Boolean).join(" · "), (st.덤 || {}).단계들, function () { if (옵.열기) 옵.열기(x); else 작업실(키, x.이름, { 편: x, 뒤: 뒤 }); }));
      });
      if (!모두 && 줄들.length > 2) 곳.appendChild(단추("🗂 만든 편 모두 보기 (" + 줄들.length + "편)", "sm ghost", function () { 편목록시트(키, 뒤); }));
      if (모두 && 키 === "빠른") 곳.appendChild(단추("🗄 옛 엔진으로 만든 편 보기", "sm ghost", function () { 편목록시트("바로굽기", function () { 편목록시트("빠른", 뒤); }); }));
      if (모두 && (st.지운 || []).length) {                // 🗑 12/27 지운 편 = 14일 안에는 되돌림(한판이 보관)
        곳.appendChild(el("div", "hp-sec", "지운 편"));
        st.지운.forEach(function (z) {
          var 중 = st.되 && st.되.번호 === z.번호, b = 단추(중 ? "⏳ 되돌리는 중 · " + 편이름(z) : "↩ " + 편이름(z) + " 되돌리기" + (z.때 ? " (" + z.때 + " 지움)" : ""), "sm ghost", function () {
            if (st.되) return; var 되 = st.되 = { n: 번호열둘(), 번호: z.번호, 때: Date.now() }; 그림(); clearTimeout(st.돎); st.돎 = setTimeout(차례, 1500);
            채널신호("되돌리기", 키, z.번호, 되.n).then(function (됨) { if (!됨 && st.되 === 되) { st.되 = null; 알림띠("못 보냈어요(인터넷) — 다시 눌러 주세요"); 그림(); } });
          });
          b.disabled = !!st.되; 곳.appendChild(b);
        });
        곳.appendChild(el("div", "hp-s", "지운 뒤 14일 동안만 되돌릴 수 있어요."));
      }
    }
    function 차례() {
      st.돎 = 0;
      if (!st.곳 || !st.곳.isConnected) return;           // 화면을 떠나면 멈춤
      function 다음(초) { clearTimeout(st.돎); st.돎 = setTimeout(차례, 초); }
      if (document.hidden) return 다음(3000);
      if (!S.통로 || !S.열쇠 || !S.상태통로) { st.그림(); return 다음(3000); }
      if (Date.now() - st.알린 > 100000) { st.알린 = Date.now(); 목록신호(키).then(function (됨) { if (!됨) st.알린 = 0; }); }
      목록읽기(키).then(function (v) {
        if (!v || v.때 === st.본) return;
        if (st.본 || Date.now() - v.때 < 90000) st.산 = Date.now();
        st.본 = v.때; st.못 = v.오류 || "";
        var 답 = st.되 && (v.답 || []).filter(function (a) { return a.n === st.되.n; })[0];
        if (답) { st.되 = null; if (답.됨) S.지움 = {}; 알림띠(답.됨 ? 답.글 || "되돌렸어요" : "✗ " + (답.글 || "안 됐어요")); }
        else if (st.되 && Date.now() - st.되.때 > 150000) { st.되 = null; 알림띠("컴퓨터에서 답이 없어요 — 잠시 뒤 다시 눌러 주세요"); }
        if (v.목록) v.목록 = v.목록.filter(function (x) { return !(((S.지움 || {})[키 + "|" + x.이름] || 0) > v.때); });      // 방금 지운 편이 옛 목록에서 다시 보이지 않게
        if (v.목록 && 키 === "빠른") v.목록 = v.목록.filter(function (x) { return x.새작업 || /빠른/.test(x.이름); });      // 메인 한판과 같은 폴더라 빠른한판 편만
        if (v.목록 && v.때 >= st.때) st.지운 = v.지운 || [];
        if (v.목록 && v.때 >= st.때) { st.편 = v.목록; st.때 = v.때; st.덤 = v.덤; try { var 다 = JSON.parse(localStorage.getItem("hw_hp_ws") || "{}"); 다[키] = { 편: v.목록, 때: v.때, 덤: v.덤 }; localStorage.setItem("hw_hp_ws", JSON.stringify(다)); } catch (e) {} }
      }).catch(function () {}).then(function () { if (st.받은뒤) st.받은뒤(); st.그림(); 다음(이어짐() && !st.되 ? 12000 : 3000); });
    }
    st.그림 = 그림; st.받은뒤 = 옵.받은뒤 || null; 그림();
    if (st.급) { st.급 = 0; clearTimeout(st.돎); st.돎 = 0; }
    if (!st.돎) { st.연 = Date.now(); if (Date.now() - st.알린 > 15000) st.알린 = 0; st.돎 = setTimeout(차례, 0); }      // 화면을 새로 열면 바로 알림(PC 는 편을 열면 목록 보기를 멈춤)
  }
  function 편지움(갈래, 이름) {                         // 지운 편을 폰에 기억된 목록·「하던 작업방」 에서도 뺌
    (S.지움 = S.지움 || {})[갈래 + "|" + 이름] = Date.now();
    var 남 = function (x) { return x.이름 !== 이름; }, 목 = (S.작목 || {})[갈래]; if (목 && 목.편) 목.편 = 목.편.filter(남); if (목) { 목.급 = 1; 목.알린 = 목.산 = 0; }      // 급 = 목록을 열면 기다리던 차례를 건너뛰고 바로 새로 받음
    try {
      var 다 = JSON.parse(localStorage.getItem("hw_hp_ws") || "{}"); if (다[갈래] && 다[갈래].편) { 다[갈래].편 = 다[갈래].편.filter(남); localStorage.setItem("hw_hp_ws", JSON.stringify(다)); }
      var 방들 = JSON.parse(localStorage.getItem("hw_hp_room") || "{}"); Object.keys(방들).forEach(function (k) { if (방들[k].방 === 이름) delete 방들[k]; }); localStorage.setItem("hw_hp_room", JSON.stringify(방들));
    } catch (e) {}
  }
  function 편목록시트(키, 뒤) {
    function 여기() { 편목록시트(키, 뒤); }
    시트("🗂 만든 편", function (sh) {
      sh.appendChild(el("div", "hp-s", "편을 누르면 작업실이 열려요. 어디까지 됐는지 보고, 한판 클로드에게 맡기거나 말할 수 있어요."));
      if (키 === "감동") sh.appendChild(el("div", "hp-s", "나라 감동 · 나라별 인물이슈 · 감동 인물 이슈 · 급등 쇼츠가 여기 함께 있어요."));
      편칸(sh, 키, 여기, true, 키 === "연예" ? { 숫자: 연예숫자, 열기: function (x) { 연예시트(x, 여기); } } : null);
    }, { 이름: "편목록" });
    S.시트뒤 = 뒤 || null;
  }
  // ══ 🚪 새 작업방 ══ (12/27 사장님 「내가 폰에서 작업을 시작할때 바로 작업실이 나와야지 링크붙이는거랑 현황 그리고 채팅창」 「응 중복터치가 걱정인데 그런걸 니가 잘 파악해줘」)
  //   갈래를 누르면 = 작업열기(폰 갈래 키, 한판 키, 보이는 이름, 옛 만들기 시트, 갈래) → 하던 작업방이 있으면 그 방, 없으면 빈 새 방 · 방 이름은 폰이 지음(한판 앱\작업실.py 방꼴) · 첫 「말」 이 오면 PC 가 시작
  //   두 번 누름 = 누르는 즉시 잠금 + 다시 보내도 같은 방 이름·같은 번호 + PC 가 「같은방」 을 돌려주면 그 방을 엶
  var 방꼴 = /^새작업_\d{4}_\d{4}_[0-9a-z]{3,8}$/;
  var 방단계 = {                                     // PC 답이 오기 전 몇십 초 동안 보일 빈 흐름(한판 앱\작업실.py _흐름 · 오면 한판 것으로)
    연예: ["꾸러미", "대본", "목소리", "꼴 짜기", "시간표", "컷 표", "굽기", "완성"],
    한판: ["소재·분석", "대본", "목소리", "장면 짜기", "굽기", "완성", "썸네일", "제목·설명"], 숏드라마: ["기획안", "대본", "콘티", "컷 준비", "영상 만들기", "마무리", "올릴 글"],
    해짜: ["원본 받기", "영상 이해", "대본·자막", "목소리", "굽기", "검수", "올릴 글"], 나머지: ["소재", "재료", "대본", "목소리", "굽기", "검수", "올릴 글"] };
  방단계.바로굽기 = 방단계.빠른 = 방단계.한판; 방단계.역사 = 방단계.해짜;
  방단계.정치롱폼 = 방단계.해외인터뷰 = 방단계.스포츠롱폼 = ["재료", "사실 확인", "대본", "목소리", "연출 그림", "시간표", "장면 표", "굽기", "검수", "썸네일", "제목·설명"];
  function 새방이름() {
    var d = new Date(), 둘 = function (n) { return ("0" + n).slice(-2); }, 끝 = ""; for (var i = 0; i < 5; i++) 끝 += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)];
    return "새작업_" + 둘(d.getMonth() + 1) + 둘(d.getDate()) + "_" + 둘(d.getHours()) + 둘(d.getMinutes()) + "_" + 끝;
  }
  function 방기억(폰키, 값) {                          // 시작한 방 이름(폰에 남음 · 사흘) · 값 "" = 잊음(다 끝난 방)
    try {
      var 모 = JSON.parse(localStorage.getItem("hw_hp_room") || "{}"), x = 모[폰키];
      if (값 === undefined) return x && Date.now() - x.때 < 3 * 86400000 ? x.방 : "";
      if (값) 모[폰키] = { 방: 값, 때: Date.now() }; else delete 모[폰키];
      localStorage.setItem("hw_hp_room", JSON.stringify(모));
    } catch (e) {}
    return "";
  }
  function 작업열기(폰키, 키, 이름, 자세히, g, 새로) {
    var 새방 = S.새방 = S.새방 || {}, 방 = 새로 ? "" : 방기억(폰키), 문 = { 폰키: 폰키, 이름: 이름, 자세히: 자세히, g: g || null, 또: function (새) { 작업열기(폰키, 키, 이름, 자세히, g, 새); } };
    작업실(키, 방 || (새방[폰키] = 새방[폰키] || 새방이름()), { 문: 문 });      // 아직 시작 안 한 새 방은 나갔다 와도 같은 방(쓰던 글·링크 그대로)
  }
  // ══ 📺 채널 줄 ══ (12/27 사장님 「왜 템플릿 고르고 채널 고르는 기능이 없어 · 폰에도」 「쇼츠도 모두 채널 선택·추가·삭제 · 채널별로 운영」 · 한판 앱\채널고르기.py)
  //   채널줄(곳, 폰 갈래 키, {뒤, 바뀜}) = 칩(없이 · 이름들 · ＋추가) + 템플릿 · 고치기 · 삭제 · 고른 채널·템플릿은 한판 서버가 새 작업·굽기에 붙임(폰은 따로 안 보냄)
  //   길 = 작업실과 같은 빠른 길(PC 폰작업실.py 「채널」·「채널일」) · 지난번 받은 것을 먼저 보여 주고 뒤에서 새로 받음
  function 채키(폰키) { return { 연예이슈: "연예", 정치: "정치썰", 게시물: "", 스포츠이슈: "" }[폰키] === undefined ? 폰키 : { 연예이슈: "연예", 정치: "정치썰" }[폰키] || ""; }
  function 채널통(키) {
    var 모 = S.채널 = S.채널 || {};
    if (!모[키]) { 모[키] = { 판: null, 때: 0, 알린: 0, 일: null, 못: "", 돎: 0, 산: 0 }; try { 모[키].판 = JSON.parse(localStorage.getItem("hw_hp_ch") || "{}")[키] || null; } catch (e) {} }
    return 모[키];
  }
  function 고른채널(폰키) { var k = 채키(폰키), 판 = k && 채널통(k).판; return (판 && (판.채널 || []).filter(function (x) { return x.키 === 판.고른; })[0]) || null; }
  function 채널꼴(폰키) { var k = 채키(폰키), 판 = k && 채널통(k).판, x = 고른채널(폰키); return x ? x.템플릿 || "" : (판 && 판.기본템플릿) || ""; }
  function 채널나라(폰키) { var x = 고른채널(폰키); return (x && x.나라) || ""; }
  function 채널그림(키) { var st = 채널통(키); (st.듣 = (st.듣 || []).filter(function (o) { return o.곳.isConnected; })).forEach(function (o) { o.그림(); }); }
  function 채널신호(일, 키, 글, n) {
    if (일 === "추천일" || 일 === "연구실일") 하는급();
    var 몸 = JSON.stringify({ t: Math.floor(Date.now() / 1000), n: n, c: "작업실", a: { 일: 일, 갈래: 키, 이름: "", 글: 글 || "", 판: 판번호 } });
    if (!S.통로 || !S.열쇠) return Promise.resolve(false);
    return 서명(몸).then(function (서) { return H.다리(S.통로, "hp " + 서 + " " + 몸); }).then(function (됨) { return !!됨; }, function () { return false; });
  }
  function 번호열둘() { var n = ""; for (var i = 0; i < 12; i++) n += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)]; return n; }
  function 채널돌기(키) {                              // 화면에 보이거나 답을 기다리는 동안만 다리를 읽음
    var st = 채널통(키); if (st.돎) return;
    (function 차례() {
      st.돎 = 0; var 보임 = (st.듣 || []).some(function (o) { return o.곳.isConnected; });
      if (!보임 && !st.일) return;
      if (st.일 && Date.now() - st.일.때 > 150000) { var 옛일 = st.일; st.일 = null; if (옛일.전) st.판 = 옛일.전; st.못 = "컴퓨터에서 답이 없어요 — 한판이 꺼져 있을 수 있어요"; 알림띠("채널을 못 바꿨어요 — " + st.못); 채널그림(키); }
      if (!document.hidden && S.상태통로) {
        if (Date.now() - st.알린 > (st.산 ? 600000 : 60000) && !st.일) { st.알린 = Date.now(); 채널신호("채널", 키, "", 번호열둘()).then(function (됨) { if (!됨) st.알린 = 0; }); }
        작업칸(키, "*채널").then(function (c) { return 제한(H.다리.주소 + "?act=" + encodeURIComponent("읽기") + "&t=" + c, null, 15); }).then(function (r) { return r.json(); }).then(function (j) {
          var v = j && j.m ? JSON.parse(j.m) : null; if (!v || v.때 <= st.때) return;
          var 답 = st.일 && (v.답 || []).filter(function (a) { return a.n === st.일.n; })[0];
          if (st.일 && !답) return;                    // 바꾸는 중에 온 옛 값으로 되돌아가 보이지 않게
          var 끝일 = st.일; st.때 = v.때; if (v.때 > st.알린 - 120000) st.산 = Date.now();
          if (v.채널판) { st.판 = v.채널판; st.못 = ""; try { var 다 = JSON.parse(localStorage.getItem("hw_hp_ch") || "{}"); 다[키] = v.채널판; localStorage.setItem("hw_hp_ch", JSON.stringify(다)); } catch (e) {} }
          else if (끝일 && 끝일.전 && !답.됨) st.판 = 끝일.전;
          if (!v.채널판) st.못 = v.오류 || "";
          if (답) { st.일 = null; if (!답.됨 && 끝일.폼) S.채폼 = 끝일.폼; else if (답.됨 && 끝일.폼 && S.채폼 === 끝일.폼) S.채폼 = null; 알림띠(답.됨 ? (답.글 || "바꿨어요") : "✗ " + (답.글 || "안 됐어요")); }
          채널그림(키);
        }).catch(function () {}).then(function () { if (!st.돎 && (st.일 || !st.산)) st.돎 = setTimeout(차례, 3000); });      // 새 값을 받았으면 그만 읽음(다시 열거나 바꿀 때 또 읽음)
      } else st.돎 = setTimeout(차례, 3000);
    })();
  }
  function 채널일(폰키, 몸, 미리, 폼) {                 // 누르는 즉시 화면을 먼저 바꾸고(미리) 뒤에서 보냄 · 안 되면 되돌림
    var 키 = 채키(폰키), st = 채널통(키); if (st.일) { 알림띠("앞의 것을 바꾸는 중이에요 — 잠깐만요"); return false; }
    if (!S.통로 || !S.열쇠) { 알림띠("아직 한판 통로가 없어요 — 10분 안에 실려요"); return false; }
    var n = 번호열둘(); st.일 = { n: n, 때: Date.now(), 전: st.판 ? JSON.parse(JSON.stringify(st.판)) : null, 폼: 폼 || null, 보냄: false }; st.못 = "";
    if (미리 && st.판) 미리(st.판);
    채널신호("채널일", 키, JSON.stringify(몸), n).then(function (됨) {
      if (!st.일 || st.일.n !== n) return;
      if (됨) st.일.보냄 = true; else { if (st.일.전) st.판 = st.일.전; st.일 = null; if (폼) S.채폼 = 폼; 알림띠("채널을 못 바꿨어요(인터넷) — 다시 눌러 주세요"); }
      채널그림(키);
    });
    채널그림(키); clearTimeout(st.돎); st.돎 = 0; 채널돌기(키); return true;
  }
  function 채널틀이름(폰키, 템) { var 판 = 채널통(채키(폰키)).판, t = 판 && (판.템플릿 || []).filter(function (x) { return x.키 === 템; })[0]; return t ? t.이름 : 내틀인가(템) ? "지운 템플릿" : 템 || ""; }
  // ══ 🎨 내 템플릿 만들기·고치기·지우기 ══ (12/27 사장님 「템플릿 추가하는 기능도 한판 프로그램 폰에 다 넣었어?」 「완벽하게 기능 다 넣고」 · 한판 앱\내템플릿.py)
  //   바탕 템플릿 하나 + 바꾼 것(연예이슈 = 색·글씨체 / 쇼츠 = 글자색·크기·자막·띠·글꼴…) → 이름 붙여 저장 → 템플릿 고르는 모든 자리의 맨 앞에 「내 것」 으로 나옴
  //   길 = 작업실과 같은 빠른 길(PC 폰작업실.py 「템플릿」 읽기 · 「템플릿일」 미리·저장·삭제·되돌리기) · 미리보기는 손이 멈춘 뒤 마지막 값만 하나씩 보냄
  function 내틀인가(v) { return /^내_/.test(v || ""); }
  function 틀통(키) {
    var 모 = S.내틀 = S.내틀 || {};
    if (!모[키]) { 모[키] = { 판: null, 때: 0, 알린: 0, 산: 0, 일: null, 못: "", 돎: 0 }; try { 모[키].판 = JSON.parse(localStorage.getItem("hw_hp_mytl_" + 키) || "null"); } catch (e) {} }
    return 모[키];
  }
  function 틀목록(폰키, 나라) {                         // 바탕으로 고를 수 있는 템플릿(채널 답 먼저 · 없으면 제작 시트가 받은 것)
    var 판 = 채널통(채키(폰키)).판, L = 판 && (판.템플릿 || []).length ? 판.템플릿 : ((S.틀판 || {})[판키(폰키, 나라)] || {}).템플릿 || [];
    return L.filter(function (t) { return !나라 || !t.나라 || t.나라 === 나라이름[나라]; });
  }
  function 틀돌기(키) {                                // 만들기 화면이 떠 있거나 답을 기다리는 동안만 다리를 읽음
    var st = 틀통(키); if (st.돎) return;
    (function 차례() {
      st.돎 = 0; if (S.시트이름 !== "틀만들기" && !st.일) return;
      function 끝(답) { var 일 = st.일; st.일 = null; if (일) 일.끝(답); }
      function 다음() { if (!st.돎 && (st.일 || !st.산)) st.돎 = setTimeout(차례, st.일 ? 2000 : 3000); }
      if (st.일 && Date.now() - st.일.때 > 150000) 끝({ 됨: false, 글: "컴퓨터에서 답이 없어요 — 한판이 꺼져 있을 수 있어요" });
      if (document.hidden || !S.상태통로) return 다음();
      if (!st.일 && !st.산 && Date.now() - st.알린 > 60000) { st.알린 = Date.now(); 채널신호("템플릿", 키, "", 번호열둘()).then(function (됨) { if (!됨) st.알린 = 0; }); }
      작업칸(키, "*템플릿").then(function (c) { return 제한(H.다리.주소 + "?act=" + encodeURIComponent("읽기") + "&t=" + c, null, 15); }).then(function (r) { return r.json(); }).then(function (j) {
        var v = j && j.m ? JSON.parse(j.m) : null; if (!v || v.때 <= st.때) return; st.때 = v.때;
        if (v.템플릿판) { var 처 = !st.판; st.판 = v.템플릿판; st.못 = ""; if (v.때 > st.알린 - 120000) st.산 = Date.now(); try { localStorage.setItem("hw_hp_mytl_" + 키, JSON.stringify(st.판)); } catch (e) {} if (st.받음) st.받음(처); }
        else if (v.오류) { st.못 = v.오류; if (st.받음) st.받음(true); }
        var 답 = st.일 && (v.답 || []).filter(function (a) { return a.n === st.일.n; })[0]; if (답) 끝(답);
      }).catch(function () {}).then(다음);
    })();
  }
  function 틀보냄(키, 몸, 끝) {                         // 미리보기가 가 있는 동안의 저장·지우기는 그대로 보냄(앞 그림 답은 버림)
    var st = 틀통(키); if (st.일 && st.일.이 !== "미리") { 알림띠("앞의 것을 하는 중이에요 — 잠깐만요"); return false; }
    if (!S.통로 || !S.열쇠) { 알림띠("아직 한판 통로가 없어요 — 10분 안에 실려요"); return false; }
    if (st.일) st.일.끝({ 됨: false, 버림: true });
    var 일 = st.일 = { n: 번호열둘(), 때: Date.now(), 이: 몸.일, 끝: 끝 };
    채널신호("템플릿일", 키, JSON.stringify(몸), 일.n).then(function (됨) { if (!됨 && st.일 === 일) { st.일 = null; 끝({ 됨: false, 글: "못 보냈어요(인터넷) — 다시 눌러 주세요" }); } });
    clearTimeout(st.돎); st.돎 = 0; 틀돌기(키); return true;
  }
  function 틀곳곳(폰키, 함) { var 모 = S.틀판 || {}; Object.keys(모).forEach(function (k) { if ((k === 폰키 || k.indexOf(폰키 + "|") === 0) && 모[k] && 모[k].템플릿) 함(모[k], k.split("|")[1] || ""); }); }
  function 틀넣기(폰키, t, 그림) {                      // 저장된 것을 고르는 자리마다 바로 보이게(목록·그림)
    var 키 = 채키(폰키), st = 채널통(키);
    function 끼움(L, 새) { var i = L.map(function (x) { return x.키; }).indexOf(t.키); if (i >= 0) { if (!새.그림 && L[i].그림 && !그림) 새.그림 = ""; L[i] = 새; } else L.unshift(새); }
    if (st.판) { 끼움(st.판.템플릿 = st.판.템플릿 || [], { 키: t.키, 이름: t.이름, 한줄: "내가 만든 템플릿", 나라: t.나라 || "", 내것: true }); st.판.지운틀 = (st.판.지운틀 || []).filter(function (x) { return x.키 !== t.키; }); st.산 = 0; st.알린 = Date.now(); }
    틀곳곳(폰키, function (판, 나) { if (!나 || !t.나라 || t.나라 === 나라이름[나]) 끼움(판.템플릿, { 키: t.키, 이름: t.이름, 한줄: "내가 만든 템플릿", 나라: t.나라 || "", 내것: true, 그림: 그림 || "" }); });
    (S.내그림 = S.내그림 || {})[t.키] = 그림 || "";      // 나머지 그림을 아직 못 받았어도 막 만든 것은 보이게
    var 그 = (S.채그림 || {})[키]; if (그 && 그 !== "기다림") { if (그림) 그[t.키] = 그림; else delete 그[t.키]; 채그림저장(키, 그, true); }
    Object.keys(S.틀미리 || {}).forEach(function (k) { if (k.indexOf("|" + t.키 + "|") > 0) delete S.틀미리[k]; });
  }
  function 틀지움(폰키, 키나, 끝) {
    var 키 = 채키(폰키), st = 채널통(키), 옛 = 틀목록(폰키).filter(function (x) { return x.키 === 키나; })[0] || { 키: 키나, 이름: "" };
    return 틀보냄(키, { 일: "삭제", 키: 키나 }, function (답) {
      알림띠(답.됨 ? 답.글 || "목록에서 뺐어요" : "✗ " + (답.글 || "안 됐어요")); if (!답.됨) return 끝(false);
      function 뺌(L) { return (L || []).filter(function (x) { return x.키 !== 키나; }); }
      if (st.판) { st.판.템플릿 = 뺌(st.판.템플릿); st.판.지운틀 = 뺌(st.판.지운틀).concat([{ 키: 키나, 이름: 옛.이름 }]); st.산 = 0; st.알린 = Date.now(); }
      틀곳곳(폰키, function (판) { 판.템플릿 = 뺌(판.템플릿); }); Object.keys(S.틀고름 || {}).forEach(function (k) { if (S.틀고름[k].템플릿 === 키나) delete S.틀고름[k]; });
      끝(true);
    });
  }
  function 내틀단추(폰키, 고른, 나라, 꾸밈, 다시) {      // 템플릿 고르는 자리 아래 줄 = 만들기 · (내 것이면) 고치기·지우기 · 다시(새 키) = 하고 나서 그 자리로
    var d = el("div", "ch-b"), 내 = 내틀인가(고른), L = 틀목록(폰키, 나라), 그 = (S.채그림 || {})[채키(폰키)], 그림 = (L.filter(function (t) { return t.키 === 고른; })[0] || {}).그림 || (그 && 그 !== "기다림" && 그[고른]) || ""; d.style.cssText = "flex-wrap:wrap;margin:4px 0 10px"; if (/^(한판|빠른|정치롱폼|해외인터뷰|스포츠롱폼)$/.test(채키(폰키))) return el("div");      // 정치이슈·해외인터뷰 = 한판 「내 템플릿」 이 아직 이 갈래를 안 받음(고르기만 됨)
    var 바 = 채키(폰키) === "연예" && 내 ? "" : 고른, 만 = el("button", "", 바 ? "＋ 이 꼴로 새 템플릿 만들기" : "＋ 템플릿 만들기"); 만.type = "button";      // 연예이슈는 원래 템플릿만 바탕이 됨
    만.onclick = function () { 틀만들기(폰키, { 바탕: 바, 꾸밈: 꾸밈 || {}, 그림: 바 ? 그림 : "", 나라: 나라 }, 다시); }; d.appendChild(만);
    if (내) {
      var 고 = el("button", "", "✏ 고치기"); 고.type = "button"; 고.onclick = function () { 틀만들기(폰키, { 키: 고른, 꾸밈: 꾸밈 || {}, 그림: 그림, 나라: 나라 }, 다시); }; d.appendChild(고);
      var 삭 = el("button", "x", "🗑 지우기"); 삭.type = "button"; 삭.onclick = function () { 두번(삭, function () { var 시 = S.시트; if (틀지움(폰키, 고른, function (됨) { if (됨 && S.시트 === 시) 다시(""); else 삭.disabled = false; })) { 삭.disabled = true; 삭.textContent = "지우는 중이에요"; } }, "한 번 더 = 지우기"); }; d.appendChild(삭);
    }
    return d;
  }
  var 띠이름 = { 위아래검: "위아래 검정", 위아래흰: "위아래 흰색", 위검: "위만 검정", 위흰: "위만 흰색", 빨: "빨간 띠", 노: "노란 띠", 꽉: "띠 없이 화면 가득", 인스타: "넓은 흰 띠", 크림띠: "크림 띠", 남색띠: "남색 띠", 와인띠: "와인 띠", 숲띠: "숲색 띠", 하늘띠: "하늘색 띠", 분홍띠: "분홍 띠" };
  function 틀만들기(폰키, 씨, 뒤) {                     // 씨 = {키(고칠 때), 바탕, 꾸밈, 그림, 나라} · 뒤(새 키 또는 없음) = 돌아갈 자리
    var 키 = 채키(폰키), 가로 = 키 === "연예", st = 틀통(키), 제목없음 = 폰키 === "숏드라마", 목록 = 틀목록(폰키, 씨.나라), 때 = 0, 큰 = false, 펼 = false, 뜬 = null, 곳 = null;
    var f = { 키: 씨.키 || "", 이름: "", 바탕: 씨.바탕 || "", 색: {}, 글씨: {}, 꾸밈: JSON.parse(JSON.stringify(씨.꾸밈 || {})), 원: {}, 그림: /^data:image\//.test(씨.그림 || "") ? 씨.그림 : "", 본: null, 못: "", 저장중: false, 채움: false };
    var 초들 = S.틀초 = S.틀초 || {}, 초키 = 폰키 + "|" + (f.키 || "새|" + f.바탕) + "|" + (씨.나라 || ""), 쓰던 = 초들[초키]; if (쓰던 && !쓰던.저장중) { f = 쓰던; f.그리는 = false; f.본 = null; }      // 고르던 것은 뒤로 갔다 와도 그대로(저장하면 지움)
    function 초적기() { 초들[초키] = f; }
    Object.keys(f.꾸밈).forEach(function (k) { if (!f.꾸밈[k]) delete f.꾸밈[k]; }); st.알린 = st.산 = 0; st.못 = "";
    if (!f.키 && !f.바탕) f.바탕 = 가로 ? "신문" : (목록.filter(function (t) { return !t.내것; })[0] || {}).키 || "";
    function 채우기() {                                 // 고칠 때 = 저장된 값을 불러옴
      if (f.채움 || !st.판) return; if (!f.키) { f.채움 = true; return; }
      var x = (st.판.들 || []).filter(function (y) { return y.키 === f.키; })[0]; if (!x) return;
      f.채움 = true; f.이름 = x.이름; f.바탕 = x.바탕 || ""; f.색 = JSON.parse(JSON.stringify(x.색 || {})); f.글씨 = JSON.parse(JSON.stringify(x.글씨 || {})); f.원 = x.꾸밈 || {};
    }
    function 바탕값(k) { var m = f.키 ? f.원 : (st.판.꾸밈들 || {})[f.바탕] || ((st.판.들 || []).filter(function (x) { return x.키 === f.바탕; })[0] || {}).꾸밈 || {}; return m[k] || ""; }
    function 몸짓(일) {
      var 몸 = { 일: 일, 바탕: 가로 ? f.바탕 : f.키 || f.바탕 };
      if (가로) { 몸.색 = f.색; 몸.글씨 = f.글씨; if (일 === "미리") 몸.채널 = (고른채널(폰키) || {}).이름 || ""; } else 몸.꾸밈 = f.꾸밈;
      return 몸;
    }
    function 값글() { return JSON.stringify(몸짓("미리")); }
    function 살() { return S.시트 === 뜬 && S.시트이름 === "틀만들기"; }
    function 그림칸() {
      if (!곳) return; 곳.className = "tm-pv" + (가로 ? "" : " s") + (큰 ? " b" : "") + (f.그리는 ? " d" : ""); 곳.innerHTML = ""; var p = el("div", "p"); 곳.appendChild(p);
      if (f.그림) { var im = el("img"); im.src = f.그림; im.alt = "미리 보기"; p.appendChild(im); if (!가로) p.onclick = function () { 큰 = !큰; 그림칸(); }; }
      if (f.그리는) p.appendChild(el("u", "", f.그림 ? "바뀐 모습을 그리는 중" : "미리보기를 그리는 중"));
      else if (f.못) { var 다 = el("u", "", "✗ " + f.못 + " · 다시"); 다.style.whiteSpace = "normal"; 다.onclick = function (e) { e.stopPropagation(); f.본 = null; f.못 = ""; 미리(0); }; p.appendChild(다); }
    }
    function 미리(늦) {
      clearTimeout(때); 때 = setTimeout(function () {
        var 값 = 값글(); if (!살() || f.저장중 || !f.채움 || 값 === f.본 || st.일) return;      // 가 있는 것이 있으면 그 답이 온 뒤 마지막 값으로 다시
        if (!틀보냄(키, 몸짓("미리"), function (답) {
          if (답.버림) return; f.그리는 = false; f.본 = 값; f.못 = 답.됨 ? "" : 답.글 || "못 그렸어요"; if (답.됨 && 답.그림) f.그림 = 답.그림;
          if (살()) { 그림칸(); if (값글() !== 값) 미리(0); }
        })) return;
        f.그리는 = true; f.못 = ""; 그림칸();
      }, 늦 === undefined ? 700 : 늦);
    }
    function 바꿈() { 초적기(); 시트다시(); 미리(); }
    function 고칸(sh, 이름, k, 값들, 말) {              // 접어 둔 칸 = 고르는 상자 하나씩
      if (!(값들 || []).length) return; sh.appendChild(el("div", "hp-lbl", 이름)); var 지금 = 바탕값(k);
      sh.appendChild(고름([["", "그대로" + (지금 && !/^om2_/.test(지금) ? " (" + ((말 || {})[지금] || 지금) + ")" : "")]].concat(값들.map(function (v) { return [v, (말 || {})[v] || v]; })), f.꾸밈[k] || "", function (v) { if (v) f.꾸밈[k] = v; else delete f.꾸밈[k]; 바꿈(); }));
    }
    시트(f.키 ? "🎨 템플릿 고치기" : "🎨 템플릿 만들기", function (sh) {
      채우기(); 곳 = null; if (!목록.length) 목록 = 틀목록(폰키, 씨.나라);
      var 못 = st.못 || (st.산 && st.판 && !f.채움 ? "이 템플릿을 컴퓨터에서 못 찾았어요" : "");
      if (!st.판 || !f.채움) { sh.appendChild(못 ? el("div", "hp-s", "✗ " + 못) :기다림줄("템플릿 값을 가져오는 중 (처음엔 10초~1분)", true)); return; }
      곳 = el("div", ""); sh.appendChild(곳); 그림칸(); var w = el("div", "tm-w"); sh.appendChild(w); sh = w;
      sh.appendChild(el("div", "hp-lbl", "템플릿 이름")); var 이 = 입력(가로 ? "예: 파란 티켓" : "예: 우리 채널 노랑", f.이름, function (v) { f.이름 = v; 초적기(); }); 이.maxLength = 30; sh.appendChild(이);
      if (가로) {
        sh.appendChild(el("div", "hp-lbl", "바탕 (자리와 배치)"));
        sh.appendChild(고름(Object.keys(st.판.바탕색 || {}).map(function (n) { return [n, n]; }), f.바탕, function (v) { f.바탕 = v; f.색 = {}; 바꿈(); }));
        sh.appendChild(el("div", "hp-lbl", "색 (네모를 누르면 바꿀 수 있어요)"));
        ((st.판.바탕색 || {})[f.바탕] || []).forEach(function (c) {
          var r = el("div", "tm-c"), i = el("input"); i.type = "color"; i.value = f.색[c[0]] || c[0]; i.setAttribute("aria-label", c[1]);
          i.onchange = function () { if (i.value.toLowerCase() === c[0].toLowerCase()) delete f.색[c[0]]; else f.색[c[0]] = i.value; i.blur(); 바꿈(); };
          r.appendChild(i); r.appendChild(el("span", "", c[1])); if (f.색[c[0]]) { var 되 = el("button", "", "원래대로"); 되.type = "button"; 되.onclick = function () { delete f.색[c[0]]; 바꿈(); }; r.appendChild(되); } sh.appendChild(r);
        });
        Object.keys(st.판.글씨자리 || {}).forEach(function (k) {
          sh.appendChild(el("div", "hp-lbl", "글씨체 · " + st.판.글씨자리[k]));
          sh.appendChild(고름([["", "바탕 그대로"]].concat(st.판.글씨체 || []), f.글씨[k] || "", function (v) { if (v) f.글씨[k] = v; else delete f.글씨[k]; 바꿈(); }));
        });
      } else {
        var 칸 = st.판.칸 || {}, 외 = 씨.나라 && 씨.나라 !== "ko";
        if (!f.키) { sh.appendChild(el("div", "hp-lbl", "바탕 (자리와 배치)")); sh.appendChild(고름(목록.map(function (t) { return [t.키, (t.내것 ? "내 것 · " : "") + t.이름]; }), f.바탕, function (v) { f.바탕 = v; f.꾸밈 = {}; 바꿈(); })); }
        if (외) sh.appendChild(el("div", "hp-s", "다른 나라 말 편에는 색과 테두리만 들어가고, 글꼴은 그 나라 것을 써요."));
        if (!제목없음) {
          sh.appendChild(el("div", "hp-lbl", "제목 글자색 (첫 줄 · 둘째 줄)")); var 색줄 = el("div", "tl-c"), 지금색 = f.꾸밈.색 || 바탕값("색"), z = el("button", "z" + (!f.꾸밈.색 ? " on" : ""), "그대로"); z.type = "button"; z.onclick = function () { delete f.꾸밈.색; 바꿈(); }; 색줄.appendChild(z);
          Object.keys(st.판.색값 || {}).forEach(function (n) { var v = st.판.색값[n], b = el("button", 지금색 === n ? "on" : ""); b.type = "button"; b.title = n; b.setAttribute("aria-label", n); b.style.background = "linear-gradient(90deg,#" + v[0] + " 50%,#" + v[1] + " 50%)"; b.onclick = function () { f.꾸밈.색 = n; 바꿈(); }; 색줄.appendChild(b); }); sh.appendChild(색줄);
        }
        [["크기", 제목없음 ? "글자 크기" : "제목 글자 크기"], ["자막꼴", "자막 모양"]].forEach(function (x) {
          if (!(칸[x[0]] || []).length) return; sh.appendChild(el("div", "hp-lbl", x[1])); var 지금 = f.꾸밈[x[0]] || 바탕값(x[0]);
          sh.appendChild(칩줄(칸[x[0]].map(function (v) { return [v, v]; }), 지금, function (v) { if (v === 바탕값(x[0])) delete f.꾸밈[x[0]]; else f.꾸밈[x[0]] = v; 바꿈(); }));
        });
        sh.appendChild(단추((펼 ? "▾" : "▸") + " 더 고르기 (띠 · 글꼴 · 움직임)", "sm ghost", function () { 펼 = !펼; 시트다시(); }));
        if (펼) { if (!제목없음) { 고칸(sh, "띠", "틀", 칸.틀, 띠이름); 고칸(sh, "제목 모양", "제목꼴", 칸.제목꼴); 고칸(sh, "제목 글꼴", "글꼴", 칸.글꼴); } 고칸(sh, "자막 글꼴", "자막글꼴", 칸.글꼴); 고칸(sh, "자막 움직임", "자막효과", 칸.자막효과); if (!제목없음) 고칸(sh, "딱지", "딱지", 칸.딱지); }
      }
      var 처 = 단추("바꾼 것 모두 처음으로", "sm ghost", function () { f.색 = {}; f.글씨 = {}; f.꾸밈 = {}; 바꿈(); }); if (Object.keys(f.색).length || Object.keys(f.글씨).length || Object.keys(f.꾸밈).length) sh.appendChild(처);
      var 저 = 단추(f.저장중 ? "저장하는 중이에요 (10초~1분)" : f.키 ? "고쳐서 저장" : "이 템플릿 저장", "go", function () {
        var 이름 = f.이름.replace(/\s+/g, " ").trim().slice(0, 30), 전체 = 틀목록(폰키); if (!이름) { 이.focus(); return 알림띠("템플릿 이름을 적어 주세요"); }
        if (전체.some(function (t) { return t.이름 === 이름 && t.키 !== f.키; })) return 알림띠("같은 이름의 템플릿이 이미 있어요");
        var 몸 = 몸짓("저장"), 그림 = 값글() === f.본 && !f.못 ? f.그림 : "", 나라 = ((전체.filter(function (t) { return t.키 === (f.키 || f.바탕); })[0]) || {}).나라 || ""; 몸.이름 = 이름; if (f.키) 몸.키 = f.키;
        if (!틀보냄(키, 몸, function (답) {
          f.저장중 = false; 알림띠(답.됨 ? 답.글 || "저장했어요" : "✗ " + (답.글 || "저장 못 했어요"));
          if (답.됨) { delete 초들[초키]; 틀넣기(폰키, { 키: 답.키 || f.키, 이름: 이름, 나라: 나라 }, 그림); if (살()) { 닫기(); 뒤(답.키 || f.키); } } else if (살()) { 시트다시(); 미리(); }
        })) return;
        f.저장중 = true; f.그리는 = false; clearTimeout(때); 시트다시();
      }); 저.disabled = f.저장중; 끝단추(sh, 저);
    }, { 끝닫기: false, 이름: "틀만들기" });
    뜬 = S.시트; S.시트뒤 = function () { 뒤(); };
    st.받음 = function (처음) { if (살() && (처음 || !f.채움) && !치는중()) { 시트다시(); 미리(0); } };
    if (st.판 && f.채움) 미리(0); 틀돌기(키);
  }
  function 채널줄(곳, 폰키, 옵) {
    var 키 = 채키(폰키); if (!키) return; 옵 = 옵 || {}; var st = 채널통(키), 지문 = "", 앞 = null, 칸 = el("div", "ch-row"); 곳.appendChild(칸);
    function 그림() {
      var 판 = st.판, x = 고른채널(폰키), 새 = JSON.stringify([판, !!st.일, st.못]); if (새 === 지문) return; 지문 = 새;
      var 옛칩 = 칸.querySelector(".hp-chips"), 자리 = 옛칩 ? 옛칩.scrollLeft : 0; 칸.innerHTML = "";
      if (!판) { if (st.못) { 칸.appendChild(el("div", "hp-s", "📺 채널 — ✗ " + st.못)); 칸.appendChild(단추("다시", "sm ghost", function () { st.알린 = 0; st.못 = ""; 그림(); 채널돌기(키); })); } else 칸.appendChild(기다림줄("📺 채널을 가져오는 중", true)); return; }
      var ch = el("div", "hp-chips");
      [["", "채널 없이"]].concat((판.채널 || []).map(function (c) { return [c.키, (c.나라 ? ((판.나라들 || {})[c.나라] || "") + " · " : "") + c.이름]; })).forEach(function (o) {
        var b = el("button", "hp-chip" + ((판.고른 || "") === o[0] ? " on" : ""), (o[0] ? "📺 " : "") + o[1]); b.type = "button";
        b.onclick = function () { if ((st.판.고른 || "") !== o[0]) 채널일(폰키, { 일: "고르기", 키: o[0] }, function (p) { p.고른 = o[0]; }); }; ch.appendChild(b);
      });
      var 더 = el("button", "hp-chip add", "＋ 채널 추가"); 더.type = "button"; 더.onclick = function () { 채널시트(폰키, "", 옵.뒤); }; ch.appendChild(더);
      칸.appendChild(ch); ch.scrollLeft = 자리; var 켠 = ch.querySelector(".on"); if (!옛칩 && 켠 && 켠.offsetLeft > 200) ch.scrollLeft = 켠.offsetLeft - 40;
      var 줄2 = el("div", "ch-b"), 꼴 = 채널꼴(폰키);
      if ((판.템플릿 || []).length) { var t = el("button", "t", "🎨 템플릿 · " + (꼴 ? 채널틀이름(폰키, 꼴) : "기본")); t.type = "button"; t.onclick = function () { 채널틀시트(폰키, 꼴, x && x.나라, function (v) { 채널일(폰키, { 일: "템플릿", 템플릿: v }, function (p) { var y = 고른채널(폰키); if (y) y.템플릿 = v; else p.기본템플릿 = v; }); 틀잊기(폰키); }, 옵.뒤); }; 줄2.appendChild(t); }
      if (x) {
        var 고 = el("button", "", "✏ 고치기"); 고.type = "button"; 고.onclick = function () { 채널시트(폰키, x.키, 옵.뒤); }; 줄2.appendChild(고);
        var 삭 = el("button", "x", "🗑 삭제"); 삭.type = "button"; 삭.onclick = function () { 두번(삭, function () { 채널일(폰키, { 일: "삭제", 키: x.키 }, function (p) { p.채널 = p.채널.filter(function (y) { return y.키 !== x.키; }); p.고른 = ""; }); }); }; 줄2.appendChild(삭);
      }
      if (줄2.children.length) 칸.appendChild(줄2);
      if (판.목소리 && 판.목소리.됨) { var 목줄 = el("div", "ch-b"), 목 = el("button", "t", "🎙 목소리 · " + (판.목소리.이름 || "알아서")); 목.type = "button"; 목.onclick = function () { 목소리시트(키, 옵.뒤 || null); }; if (!x && 줄2.children.length) 줄2.appendChild(목); else { 목줄.style.marginTop = "7px"; 목줄.appendChild(목); 칸.appendChild(목줄); } }
      if (st.일) 칸.appendChild(el("div", "hp-s", "⏳ 한판에 저장하는 중이에요"));
      else if (st.못) 칸.appendChild(el("div", "hp-s", "✗ " + st.못));
      var 지금 = JSON.stringify([판.고른, x && x.나라, 꼴]); if (앞 !== null && 앞 !== 지금 && 옵.바뀜) setTimeout(옵.바뀜, 0); 앞 = 지금;
    }
    (st.듣 = st.듣 || []).push({ 곳: 칸, 그림: 그림 }); 그림(); setTimeout(function () { 채널돌기(키); }, 0);
  }
  // ══ 🎙 목소리 ══ (12/28 v113 · 사장님 「폰작업실에도 오늘 프로그램에 추가한 거 다 연결시켜 줘」(한판 방 전함) · 한판 앱\\목소리고르기.py)
  //   길 = 작업실과 같은 빠른 길 · 목록 = 칸 「*목소리」 · 고르기·듣기 답 = 칸(목소리답, 번호) · 소리 = 칸(목소리소리, 번호:조각) · 줄 = [번호, 이름, 표, 무리, 결, 설명, 들] · 들 2 = 처음 들을 때 일레븐 크레딧이 조금 들어 두 번 눌러야 들음
  var 목갈래 = [["모두", "전체 듣기"], ["해짜", "해외 쇼츠"], ["역사", "역사쇼츠"], ["유물", "유물 쇼츠"], ["감동", "나라 감동"], ["인물이슈", "한국 인물이슈"], ["정치썰", "정치 쇼츠"], ["쇼핑", "쇼핑 쇼츠"], ["한판", "한판 롱폼"], ["빠른", "바로굽기"], ["연예", "연예이슈"], ["정치롱폼", "정치이슈"], ["해외인터뷰", "해외인터뷰"], ["스포츠롱폼", "스포츠이슈"]];
  //   ★12/29 v117 읽는 길 셋★ = 지금 길의 목록은 칸 「*목소리」, 다른 길의 목록은 「*목소리@길」 · f.로 = 들여다보는 다른 길(비면 지금 길) · 길 단추 = 같은 목소리가 있으면 바로 바뀌고, 없으면(고르게) 아직 안 바뀐 채 그 길 목록이 열림
  var 목길들 = [["브루", "브루", "브루로 읽어요"], ["일레븐", "일레븐랩스", "일레븐랩스로 읽어요"], ["지인", "그래픽카드 대여", "그래픽카드를 잠깐 빌려 지인 목소리로 읽어요 · 읽을 때마다 돈이 조금 들어요"]], 목쇼츠 = ["해짜", "역사", "유물", "감동", "인물이슈", "정치썰", "쇼핑"];
  function 목길말(k, i) { return (목길들.filter(function (o) { return o[0] === k; })[0] || [k, k, ""])[i || 1]; }
  function 목통(키) {
    var 모 = S.목통 = S.목통 || {};
    if (!모[키]) { 모[키] = { 판: null, 때: 0, 알린: 0, 산: 0, 못: "" }; try { 모[키].판 = JSON.parse(localStorage.getItem("hw_hp_vo_" + 키) || "null"); } catch (e) {} }
    return 모[키];
  }
  function 칸읽기(갈, 이) { return 작업칸(갈, 이).then(function (c) { return 제한(H.다리.주소 + "?act=" + encodeURIComponent("읽기") + "&t=" + c, null, 15); }).then(function (r) { return r.json(); }).then(function (j) { return j && j.m ? JSON.parse(j.m) : null; }).catch(function () { return null; }); }
  function 목일(키, 몸) {                               // → {됨, 글, 소} · 소 = 이은 소리
    var n = 번호열둘(), 때 = Date.now(), 끝초 = 몸.일 === "듣기" ? 130000 : 110000;
    return 채널신호("목소리일", 키, JSON.stringify(몸), n).then(function (됨) {
      if (!됨) return { 됨: false, 글: "못 보냈어요(인터넷) — 다시 눌러 주세요" };
      return new Promise(function (풀) {
        (function 차례() {
          칸읽기("목소리답", n).then(function (v) {
            if (!v) return Date.now() - 때 > 끝초 ? 풀({ 됨: false, 글: "컴퓨터에서 답이 없어요 — 한판이 꺼져 있을 수 있어요" }) : setTimeout(차례, 1500);
            if (!v.조각) return 풀({ 됨: v.됨, 글: v.글, 소: "", 고르게: v.고르게, 카드: v.카드 });
            var 수들 = []; for (var i = 0; i < (v.조각 || 0); i++) 수들.push(i);
            Promise.all(수들.map(function (i) { return 칸읽기("목소리소리", n + ":" + i).then(function (x) { return x || 칸읽기("목소리소리", n + ":" + i); }); })).then(function (모) { 풀(모.some(function (x) { return !x; }) ? { 됨: false, 글: "소리를 다 못 받았어요 — 다시 눌러 주세요" } : { 됨: v.됨, 글: v.글, 소: 모.map(function (x) { return x.소; }).join("") }); });
          });
        })();
      });
    });
  }
  function 목소리시트(키, 뒤) {
    var f = S.목폼 = S.목폼 || { 키: 키 }, 소 = S.목소 = S.목소 || new Audio(), 담 = S.목담 = S.목담 || {}, 뜬 = null, 돎 = null, 곳 = null, 지문 = "", 도는 = "", 받는 = "", 고르는 = "", 고정 = !!뒤, 번 = 0, 연 = Date.now(), 카중 = "";
    if (고정 || f.키 !== 키) { S.목폼 = f = { 키: 키 }; } f.찾 = f.찾 || ""; f.길 = f.길 || ""; f.결 = f.결 || ""; f.로 = f.로 || "";
    function 통() { return 목통(f.키 + (f.로 ? "@" + f.로 : "")); }
    function 열쇠(v) { return ((통().판 || {}).길키 === "지인" ? "지인:" : "") + (v[0] || v[1]); }      // 만보·제인은 브루에도 지인에도 있어 소리를 따로 둠
    function 살() { return S.시트 === 뜬 && !!뜬; }
    function 키이름() { return (목갈래.filter(function (o) { return o[0] === f.키; })[0] || ["", f.키])[1]; }
    function 멈춤() { try { 소.pause(); } catch (e) {} 도는 = ""; }
    function 틀기(열) { 도는 = 열; 소.onended = function () { if (도는 === 열) { 도는 = ""; 그림(); } }; 소.src = 담[열]; var p = 소.play(); if (p && p.catch) p.catch(function () { if (도는 === 열) { 도는 = ""; 그림(); 알림띠("소리를 받아 두었어요 — ▶ 를 한 번 더 눌러 주세요"); } }); 그림(); }
    function 듣기(v, b) {
      var 열 = 열쇠(v), 지인 = 열.indexOf("지인:") === 0; if (도는 === 열) { 멈춤(); return 그림(); } if (담[열]) { 멈춤(); return 틀기(열); } if (받는) return 알림띠("앞의 소리를 받는 중이에요 — 잠깐만요");
      function 가() {
        멈춤(); 받는 = 열; try { 소.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA="; var q = 소.play(); if (q && q.catch) q.catch(function () {}); } catch (e) {} 그림();      // 누른 그 순간 한 번 틀어 두어야 나중에 온 소리가 막히지 않음(아이폰)
        목일(f.키, { 일: "듣기", id: v[0], 이름: v[1], 돈: v[6] === 2 ? 1 : 0, 길: 지인 ? "지인" : undefined }).then(function (r) { 받는 = ""; if (r.됨 && r.소) { if (Object.keys(담).length > 40) Object.keys(담).slice(0, 10).forEach(function (k) { delete 담[k]; }); 담[열] = r.소; v[6] = 1; if (살()) return 틀기(열); } else 알림띠("✗ " + (r.글 || "소리를 못 받았어요")); 그림(); });
      }
      if (v[6] === 2) 두번(b, 가, "한 번 더 = 크레딧 조금"); else 가();
    }
    function 바꾸기(몸, 이름) {
      if (고르는) return; var 키0 = f.키, st = 목통(키0), 본판 = 통().판; 고르는 = 몸.일 === "길" ? "길:" + 몸.길 : 몸.id || 몸.이름 || "*"; 그림();
      목일(키0, 몸).then(function (r) {
        고르는 = ""; 알림띠(r.됨 ? r.글 || "바꿨어요" : r.고르게 ? r.글 || "이 길에서 쓸 목소리를 골라 주세요" : "✗ " + (r.글 || "안 됐어요"));
        if (r.고르게 && f.키 === 키0) { 목통(키0 + "@" + 몸.길).알린 = 0; 목통(키0 + "@" + 몸.길).산 = 0; f.로 = 몸.길; f.결 = ""; if (살()) { 시트다시(); 차례(); } return; }      // 아직 안 바뀜 = 그 길의 목록에서 고르시게
        if (r.됨 && 몸.일 === "길") { st.판 = null; st.못 = ""; st.산 = 0; st.알린 = Date.now(); if (f.키 === 키0) { f.로 = ""; f.결 = ""; if (살()) { 시트다시(); 차례(); } } return; }
        if (r.됨) { if (이름) { if (본판 && 본판 !== st.판) { st.판 = JSON.parse(JSON.stringify(본판)); st.못 = ""; } if (f.키 === 키0) f.로 = ""; if (st.판) { st.판.고른 = { id: 몸.id || "", 이름: 이름 }; if (몸.길) st.판.지금길 = 몸.길; st.판.처음 = st.판.처음 || 목쇼츠.indexOf(키0) >= 0; } var 채 = 채널통(키0); if (채.판 && 채.판.목소리) 채.판.목소리.이름 = 이름; } else if (채널통(키0).판) 채널통(키0).알린 = 채널통(키0).산 = 0; st.산 = 0; st.알린 = Date.now(); 차례(); }
        그림();
      });
    }
    function 줄하나(v, 판) {
      var 열 = 열쇠(v), 켬 = f.키 !== "모두" && (!판.지금길 || 판.지금길 === 판.길키) && (판.길 !== "일레븐랩스" || !판.고른.id ? !!판.고른.이름 && v[1] === 판.고른.이름 : v[0] === 판.고른.id), r = el("div", "vo-r" + (켬 ? " on" : "")), 돈 = v[6] === 2 && !담[열];
      var p = el("button", "vo-p" + (돈 ? " w" : ""), 받는 === 열 ? "⏳" : 도는 === 열 ? "■" : 돈 ? "▶ 만들어 듣기" : "▶"); p.type = "button"; p.setAttribute("aria-label", v[1] + " 듣기"); p.disabled = !v[6]; p.onclick = function () { 듣기(v, p); }; r.appendChild(p);
      var t = el("div", "vo-t"); t.appendChild(el("b", "", v[1])); (판.표들[v[2]] || []).forEach(function (x) { t.appendChild(el("em", x.charAt(0) === "일" ? "i" : "", x)); }); var 설 = [판.결들[v[4]], v[5]].filter(Boolean).join(" · "); if (!v[6]) 설 += (설 ? " · " : "") + "예시 소리 없음"; if (설) t.appendChild(el("span", "", 설)); r.appendChild(t);
      if (f.키 !== "모두") { var g = el("button", "vo-g", 켬 ? "✓ 쓰는 중" : 고르는 === (v[0] || v[1]) ? "바꾸는 중" : "고르기"); g.type = "button"; g.disabled = 켬 || !!고르는; g.onclick = function () { 바꾸기({ 일: "고르기", id: v[0], 이름: v[1], 길: 판.길키 || undefined }, v[1]); }; r.appendChild(g); }
      return r;
    }
    function 길칸(c, 판) {                                // 읽는 길 = 지금 쓰는 길에만 ✓ 와 금색
      if (!판.지금길) return; var w = el("div", "vo-w"), d = el("div", "hp-chips"); c.appendChild(el("div", "hp-lbl", "읽는 길"));
      목길들.forEach(function (o) { var 켬 = o[0] === 판.지금길, b = el("button", "hp-chip" + (켬 ? " on" : ""), 고르는 === "길:" + o[0] ? "바꾸는 중…" : (켬 ? "✓ " : "") + o[1]); b.type = "button"; b.setAttribute("aria-pressed", 켬); b.disabled = !!고르는; b.onclick = function () { if (!켬) return 바꾸기({ 일: "길", 길: o[0] }, ""); if (f.로) { f.로 = ""; f.결 = ""; 시트다시(); 차례(); } }; d.appendChild(b); });
      w.appendChild(d); c.appendChild(w);
    }
    function 카드일(몸) {
      if (카중) return; 카중 = 몸.일; 그림();
      목일("모두", 몸).then(function (r) { 카중 = ""; if (r.카드) S.지인칸 = { 값: r.카드, 때: Date.now() }; if (!r.됨 || r.글) 알림띠((r.됨 ? "" : "✗ ") + (r.글 || "안 됐어요")); 그림(); });
    }
    function 지인칸() {                                   // 🎮 지인 목소리 = 그래픽카드를 빌려 읽음 · 돈이 나갈 수 있게 하는 설정과 반납은 두 번 눌러야 됨
      var c = el("div", "hp-card"), 카 = S.지인칸 && Date.now() - S.지인칸.때 < 300000 ? S.지인칸.값 : null; c.appendChild(el("div", "hp-lbl", "🎮 지인 목소리 (그래픽카드 대여)"));
      if (!카) { c.appendChild(el("div", "hp-s", "읽을 때만 그래픽카드를 빌렸다가 돌려줘요")); var 봄 = 단추(카중 ? "보는 중…" : "지금 상태 보기", "sm ghost", function () { 카드일({ 일: "카드" }); }); 봄.disabled = !!카중; 봄.style.marginTop = "10px"; c.appendChild(봄); return c; }
      c.appendChild(el("div", "hp-t", 카.모름 ? "빌린 것이 있는지 확인을 못 했어요" : 카.몇 ? "지금 " + 카.몇 + "대 빌리는 중 · 한 시간에 " + 카.시간당 + "달러" : "지금 빌린 것 없음")); c.appendChild(el("div", "hp-s", "지금까지 모두 " + 카.달러 + "달러 썼어요"));
      c.appendChild(el("div", "hp-lbl", "언제 쓸까요")); var w = el("div", "vo-w"), d = el("div", "hp-chips");
      [["브루안될때", "브루가 안 될 때만"], ["늘", "늘 지인 목소리"], ["끔", "안 쓰기"]].forEach(function (o) { var 켬 = o[0] === 카.모드, b = el("button", "hp-chip" + (켬 ? " on" : ""), (켬 ? "✓ " : "") + o[1]); b.type = "button"; b.setAttribute("aria-pressed", 켬); b.disabled = !!카중; b.onclick = function () { if (켬) return; function 가() { 카드일({ 일: "카드모드", 모드: o[0] }); } if (o[0] === "끔") 가(); else 두번(b, 가, "한 번 더 = 돈이 들 수 있어요"); }; d.appendChild(b); });
      w.appendChild(d); c.appendChild(w);
      if (카.몇 || 카.모름) { var 반 = 단추(카중 === "카드반납" ? "돌려주는 중…" : "지금 반납하기", "sm ghost", function () { 두번(반, function () { 카드일({ 일: "카드반납" }); }, "한 번 더 = 읽는 중이면 끊겨요"); }); 반.disabled = !!카중; 반.style.marginTop = "8px"; c.appendChild(반); }
      return c;
    }
    function 그림() {
      if (!살() || !곳 || !곳.isConnected) return; var st = 통(), 판 = st.판, 새 = JSON.stringify([f, 카중, S.지인칸, 판 && [판.고른, 판.처음, 판.지금길, 판.길키, 판.줄.length], !!판, st.못, 도는, 받는, 고르는]); if (새 === 지문) return; 지문 = 새;
      곳.innerHTML = ""; if (!판) { if (st.못) { 곳.appendChild(el("div", "hp-s", "✗ " + st.못)); 곳.appendChild(단추("다시", "sm ghost", function () { st.못 = ""; st.알린 = 0; 그림(); 차례(); })); } else 곳.appendChild(기다림줄("목소리를 가져오는 중 (처음엔 30초~1분)", true)); return; }
      if (f.키 !== "모두") {
        var c = el("div", "hp-card"); c.appendChild(el("div", "hp-lbl", 키이름() + " 목소리")); c.appendChild(el("div", "hp-t", 판.고른.이름 || "알아서 고르기")); if (판.덧말) c.appendChild(el("div", "hp-s", 판.덧말)); c.appendChild(el("div", "hp-s", 판.지금길 ? 목길말(판.지금길, 2) : 판.길 + "로 읽어요")); 길칸(c, 판);
        if (판.지금길 && 판.길키 !== 판.지금길) { c.appendChild(el("div", "vo-n", "아직 안 바뀌었어요. 아래에서 목소리를 고르면 " + 목길말(판.길키) + "로 바뀌어요.")); }
        if (판.처음) { var 처 = 단추(고르는 === "*" ? "바꾸는 중…" : "↺ 처음 목소리로", "sm ghost", function () { 두번(처, function () { 바꾸기({ 일: "처음으로" }, ""); }, "한 번 더 = 처음 목소리로"); }); 처.disabled = !!고르는; 처.style.marginTop = "10px"; c.appendChild(처); } 곳.appendChild(c);
      } else 곳.appendChild(el("div", "hp-s", "여기서는 듣기만 해요. 목소리나 읽는 길을 바꾸려면 위에서 갈래를 먼저 골라 주세요.")), 곳.appendChild(지인칸());
      var 보 = 판.줄.filter(function (v) { return (!f.길 || (판.표들[v[2]] || []).some(function (x) { return x.indexOf(f.길) === 0; })) && (!f.결 || 판.결들[v[4]] === f.결) && (!f.찾 || (v[1] + v[5] + 판.결들[v[4]]).toLowerCase().indexOf(f.찾.toLowerCase()) >= 0); }), 무 = -1;
      곳.appendChild(el("div", "hp-s", 보.length + "개" + (보.some(function (v) { return v[6] === 2; }) ? " · 「만들어 듣기」 는 처음 한 번만 일레븐랩스 크레딧이 조금 들어요" : "")));
      보.forEach(function (v) { if (v[3] !== 무) { 무 = v[3]; 곳.appendChild(el("div", "vo-m", 판.무리들[무] || "그 밖")); } 곳.appendChild(줄하나(v, 판)); });
      if (!보.length) 곳.appendChild(el("div", "hp-empty", "맞는 목소리가 없어요"));
    }
    function 차례() {
      clearTimeout(돎); var 내 = ++번; if (!살()) return; var 키0 = f.키, 로0 = f.로, st = 통();
      if (document.hidden || !S.상태통로 || !S.통로) return void (돎 = setTimeout(차례, 3000));
      if (Date.now() - st.알린 > (st.산 ? 600000 : 60000)) { st.알린 = Date.now(); 채널신호("목소리", 키0, 로0, 번호열둘()).then(function (됨) { if (!됨) st.알린 = 0; }); }
      칸읽기(키0, "*목소리" + (로0 ? "@" + 로0 : "")).then(function (v) {
        if (v && v.때 > st.때 && !고르는 && (!로0 || v.때 > 연 - 120000)) { var 처음판 = !st.판; st.때 = v.때; if (v.때 > Date.now() - 21600000) st.산 = Date.now(); if (v.목소리판) { st.판 = v.목소리판; st.못 = ""; if (!로0) try { localStorage.setItem("hw_hp_vo_" + 키0, JSON.stringify(v.목소리판)); } catch (e) {} if (처음판 && 살() && 내 === 번) 시트다시(); } else st.못 = v.오류 || ""; }
        그림(); if (살() && 내 === 번) 돎 = setTimeout(차례, st.산 && Date.now() - st.알린 > 30000 ? 20000 : 3000);
      });
    }
    시트("🎙 목소리", function (sh) {
      var 판 = 통().판, 갈 = null;
      if (!고정) { 갈 = 칩줄(목갈래, f.키, function (v) { 멈춤(); f.키 = v; f.결 = ""; f.길 = ""; f.로 = ""; 시트다시(); 차례(); }); sh.appendChild(갈); setTimeout(function () { var 켠 = 갈.querySelector(".on"); if (켠 && 켠.offsetLeft > 200) 갈.scrollLeft = 켠.offsetLeft - 60; }, 0); }
      var 거 = el("div", "vo-f"); sh.appendChild(거); 거.appendChild(입력("이름이나 느낌으로 찾기", f.찾, function (v) { f.찾 = v.trim(); 그림(); }));
      if (판) { if (판.표들.some(function (L) { return L.some(function (x) { return x.indexOf("브루") === 0; }); }) && 판.표들.some(function (L) { return L.some(function (x) { return x.indexOf("일레") === 0; }); })) 거.appendChild(칩줄([["", "브루 + 일레븐랩스"], ["브루", "브루만"], ["일레", "일레븐랩스만"]], f.길, function (v) { f.길 = v; 시트다시(); })); 거.appendChild(칩줄([["", "모든 느낌"]].concat(판.결들.filter(Boolean).map(function (v) { return [v, v]; })), f.결, function (v) { f.결 = v; 시트다시(); })); }
      곳 = el("div"); sh.appendChild(곳); 지문 = ""; setTimeout(그림, 0);
    }, { 이름: "목소리", 다시: function () { 목소리시트(키, 뒤); } });
    뜬 = S.시트; S.시트뒤 = 뒤 || null; S.시트끝 = function () { clearTimeout(돎); 멈춤(); }; 그림(); 차례();
  }
  function 틀잊기(폰키) {                               // 채널 줄에서 템플릿을 정하면 = 제작 시트에서 손댄 옛 템플릿은 잊음(두 가지가 같이 가지 않게)
    var 모 = S.틀고름 || {}; Object.keys(모).forEach(function (k) { if (k === 폰키 || k.indexOf(폰키 + "|") === 0) delete 모[k]; });
  }
  function 채널돌아(뒤) { return function () { 닫기(); if (뒤) 뒤(); }; }
  function 채널시트(폰키, 키, 뒤) {                     // 채널 추가·고치기 · 지운 채널 되돌리기
    var st = 채널통(채키(폰키)), 판 = st.판 || {}, 옛 = (판.채널 || []).filter(function (x) { return x.키 === 키; })[0] || {}, f = S.채폼;
    if (!f || f.폰키 !== 폰키 || f.키 !== 키) f = S.채폼 = { 폰키: 폰키, 키: 키, 이름: 옛.이름 || "", 템플릿: 옛.템플릿 || "", 성우: 옛.성우 || "", 소개: 옛.소개 || "", 메모: 옛.메모 || "", 나라: 옛.나라 || "" };
    시트(키 ? "✏ 채널 고치기" : "📺 새 채널", function (sh) {
      sh.appendChild(el("div", "hp-lbl", "채널 이름")); sh.appendChild(입력("예: 스타기록실", f.이름, function (v) { f.이름 = v; }));
      if (Object.keys(판.나라들 || {}).length) {
        sh.appendChild(el("div", "hp-lbl", "나라 (정해 두면 만들 때 다시 안 물어요)"));
        var 나 = 칩줄([["", "안 정함"]].concat(Object.keys(판.나라들).map(function (k) { return [k, 판.나라들[k]]; })), f.나라, function (v) { if (f.나라 !== v) { f.나라 = v; f.템플릿 = ""; } 시트다시(); }); 나.style.flexWrap = "wrap"; 나.style.overflow = "visible"; sh.appendChild(나);
      }
      if ((판.템플릿 || []).length) {
        sh.appendChild(el("div", "hp-lbl", "템플릿"));
        sh.appendChild(단추("🎨 " + (f.템플릿 ? 채널틀이름(폰키, f.템플릿) : "기본") + " — 그림 보고 고르기", "sm", function () { 채널틀시트(폰키, f.템플릿, f.나라, function (v) { f.템플릿 = v; }, function () { 채널시트(폰키, 키, 뒤); }); }));
      }
      sh.appendChild(el("div", "hp-lbl", "성우 (안 적으면 알아서)")); sh.appendChild(입력("예: 제인 (속도 +1)", f.성우, function (v) { f.성우 = v; }));
      sh.appendChild(el("div", "hp-lbl", "채널 소개")); sh.appendChild(입력("예: 스타의 지난날을 기록하는 채널", f.소개, function (v) { f.소개 = v; }));
      sh.appendChild(el("div", "hp-lbl", "늘 지킬 것")); sh.appendChild(입력("예: 비판하는 말 쓰지 않기", f.메모, function (v) { f.메모 = v; }, "area"));
      if (!키 && (판.지운 || []).length) {
        sh.appendChild(el("div", "hp-sec", "지운 채널"));
        판.지운.forEach(function (z) { sh.appendChild(단추("↩ " + z.이름 + " 되돌리기 (" + (z.때 || "") + " 지움)", "sm ghost", function () { if (채널일(폰키, { 일: "되돌리기", 번호: z.번호 }, function (p) { p.지운 = p.지운.filter(function (y) { return y.번호 !== z.번호; }); })) 채널돌아(뒤)(); })); });
      }
      끝단추(sh, 단추(키 ? "저장" : "추가하고 고르기", "go", function () {
        var 이 = f.이름.trim(); if (!이) return 알림띠("채널 이름을 적어 주세요");
        if ((판.채널 || []).some(function (x) { return x.이름 === 이 && x.키 !== 키; })) return 알림띠("같은 이름의 채널이 이미 있어요");
        var 몸 = { 일: 키 ? "고침" : "추가", 이름: 이.slice(0, 60), 템플릿: f.템플릿, 성우: f.성우.trim().slice(0, 60), 소개: f.소개.trim().slice(0, 80), 메모: f.메모.trim().slice(0, 300), 나라: f.나라 }; if (키) 몸.키 = 키;
        if (채널일(폰키, 몸, function (p) {
          var y = 키 ? p.채널.filter(function (x) { return x.키 === 키; })[0] : { 키: "새" + Date.now() }; if (!y) return;
          ["이름", "템플릿", "성우", "소개", "메모", "나라"].forEach(function (k) { y[k] = 몸[k]; }); if (!키) { p.채널.push(y); p.고른 = y.키; }
        }, f)) { S.채폼 = null; 틀잊기(폰키); 채널돌아(뒤)(); }
      }));
    }, { 끝닫기: false, 이름: "채널" });
    S.시트뒤 = 뒤 || null;
  }
  function 내것끼움(견본, 틀들) { return 견본.slice(0, 1).concat((틀들 || []).filter(function (t) { return t.내것; }).map(function (t) { return [t.키, t.이름, "내가 만든 템플릿"]; }), 견본.slice(1)); }      // 진짜 그림이 오기 전 견본 줄에도 내 것을 넣음(이름 카드)
  function 채널틀시트(폰키, 지금, 나라, 고름뒤, 뒤) {     // 템플릿을 그림으로 고르기 · 연예이슈(가로) 그림 = 한판 채널 답에서 · 쇼츠(세로) = 「쇼츠틀」 그림(제작 시트와 같은 것)
    var 키 = 채키(폰키), st = 채널통(키), 판 = st.판 || {}, 고 = { 템플릿: 지금 || "", 색: "", 크기: "" }, 가로 = 판.폼 === "가로", 나라됨 = 나라갈래냐(폰키), 나 = 나라됨 ? 나라 || "ko" : "";
    var 골들 = S.틀골 = S.틀골 || {}, 골키 = 폰키 + "|" + (지금 || "") + "|" + (나라 || ""); if (골들[골키]) { 고 = 골들[골키].고; 나 = 골들[골키].나; }      // 고르던 것은 뒤로 갔다 와도 그대로(「이 템플릿으로」 를 누르면 지움)
    function 골적기() { 골들[골키] = { 고: 고, 나: 나 }; }
    var 그림들 = S.채그림 = S.채그림 || {}, 묵음 = false; if (가로 && !그림들[키]) { var 담 = 채그림꺼냄(키); if (담) { 그림들[키] = 담.그림; 묵음 = Date.now() - 담.때 > 432e5; } }
    if (가로 && (!그림들[키] || 묵음) && S.통로) {
      if (!묵음) 그림들[키] = "기다림";                       // 묵은 그림은 그대로 보여 주면서 뒤에서 새로 받음
      보기("/api/채널?갈래=" + 키 + "&폰=1", "템플릿 그림", true).then(function (j) { var o = {}; ((j && j.템플릿) || []).forEach(function (t) { if (/^data:image\//.test(t.그림 || "")) o[t.키] = t.그림; }); if (Object.keys(o).length) { 그림들[키] = o; 채그림저장(키, o); } else if (!묵음) 그림들[키] = null; if (S.시트이름 === "채널틀") 시트다시(); }, function () { if (!묵음) 그림들[키] = null; });
    }
    시트("🎨 템플릿 고르기", function (sh) {
      if (!가로) 틀판받기(폰키, 나);
      if (나라됨 && !나라) { var 칩 = 칩줄(Object.keys(판.나라들 || {}).map(function (k) { return [k, 판.나라들[k]]; }), 나, function (v) { 나 = v; 고.템플릿 = ""; 골적기(); 시트다시(); }); 칩.style.flexWrap = "wrap"; 칩.style.overflow = "visible"; sh.appendChild(칩); }
      var 틀들 = (판.템플릿 || []).filter(function (t) { return !나 || !t.나라 || t.나라 === 나라이름[나]; }), 쇼 = !가로 && S.틀판 && S.틀판[판키(폰키, 나)], 쇼그 = {}, 기다 = 가로 ? 그림들[키] === "기다림" : 쇼 === "기다림";
      if (쇼 && 쇼.템플릿) 쇼.템플릿.forEach(function (t) { 쇼그[t.키] = t.그림; });
      var 받 = 가로 ? (기다 ? {} : 그림들[키] || {}) : 쇼그, 견본 = !가로 && !Object.keys(쇼그).length ? (견본목록(폰키, 나) || []).filter(function (t, i) { return !i || 틀들.some(function (y) { return y.키 === t[0]; }); }) : [];
      if (견본.length > 1) 견본 = 내것끼움(견본, 틀들);
      var 밑 = el("div"); function 밑그림() { 밑.innerHTML = ""; 밑.appendChild(내틀단추(폰키, 고.템플릿, 나, {}, function (새) { 채널틀시트(폰키, 새 === undefined ? 고.템플릿 : 새, 나라, 고름뒤, 뒤); })); }
      var 곳 = el("div", "ch-grid" + (가로 ? " ch-wide" : "")); sh.appendChild(곳);
      HW틀.고르기(곳, 고, function () { 골적기(); 밑그림(); }, { 색없음: true, 크기칸: false, 목록: 견본.length > 1 ? 견본 : null, 색들: window.HW_OM2틀 && window.HW_OM2틀.색, 받는중: 기다 ? "진짜 그림을 한판에서 받는 중이에요 (처음 한 번 1~2분) · 지금 골라도 돼요" : "",
        판: { 첫: { 이름: "기본", 그림: 쇼 && 쇼.첫 && 쇼.첫.그림 }, 템플릿: 틀들.map(function (t) { return { 키: t.키, 이름: t.이름, 한줄: t.한줄, 내것: t.내것, 그림: (S.내그림 || {})[t.키] || 받[t.키] || "" }; }) } });
      밑그림(); sh.insertBefore(밑, 곳);                  // 만들기·고치기 줄은 카드 위(연예이슈는 카드가 27장이라 아래면 안 보임)
      if ((판.지운틀 || []).length) {
        sh.appendChild(el("div", "hp-sec", "지운 템플릿 (이걸로 만든 편은 그대로예요)"));
        판.지운틀.forEach(function (z) { var b = 단추("↩ " + z.이름 + " 되돌리기", "sm ghost", function () { if (틀보냄(키, { 일: "되돌리기", 키: z.키 }, function (답) { 알림띠(답.됨 ? 답.글 || "되돌렸어요" : "✗ " + (답.글 || "안 됐어요")); if (답.됨) 틀넣기(폰키, { 키: z.키, 이름: z.이름 }, 받[z.키] || ""); if (S.시트이름 === "채널틀") 시트다시(); })) { b.disabled = true; b.textContent = "되돌리는 중이에요"; } }); sh.appendChild(b); });
      }
      끝단추(sh, 단추("이 템플릿으로", "go", function () { delete 골들[골키]; 고름뒤(고.템플릿); 채널돌아(뒤)(); }));
    }, { 끝닫기: false, 이름: "채널틀" });
    S.시트뒤 = 뒤 || null;
  }
  // ══ 🔥 연예이슈·정치 롱폼 소재 추천 ══ (정치 = 12/27 밤 v110 · 한판 앱\정치추천.py · 12/27 한판 방 부탁 · 한판 앱\연예추천.py · 화면\연예.js 추천그리기)
  //   길 = 작업실과 같은 빠른 길(「추천」 읽기 · 「추천일」 찾기·안 할래) · 찾기 = 클로드 한 번 + 유튜브 검색 한도 → 두 번 눌러야 시작 · 「이 소재로 만들기」 = 새 작업방 글 칸에 채우기만(시작은 사장님)
  var 추천갈래 = { 연예: { 칸: "hw_hp_rec", 일: "스타기록실 연예이슈 롱폼", 말: "본인 말" }, 정치롱폼: { 칸: "hw_hp_rec_정치롱폼", 일: "정치이슈 롱폼", 말: "실제로 한 말", 답: "정부·여당 쪽 답" },
    해외인터뷰: { 칸: "hw_hp_rec_해외인터뷰", 일: "해외인터뷰 롱폼", 말: "실제로 한 말", 답: "다르게 보는 쪽", 꼴들: ["휴대폰 재생", "태블릿 판결문", "사건 관계도", "숫자 지우고 고치기", "번호 딱지 쌓기", "묻는 사람 노랑 자막"], 켠꼴: ["숫자 지우고 고치기", "번호 딱지 쌓기", "묻는 사람 노랑 자막"], 예: "예: 잡스가 실패를 말한 인터뷰로" },
    // 12/30 v119 = 한판 화면\스포츠이슈.js · 화면\역사추천.js 와 같은 글 · 레 = 「레퍼런스」 줄 이름표(카드 · 만들기 글) · 고를 = 찾기에 같이 가는 고르기 칸(칸 이름 · 값들 · 처음 값)
    스포츠롱폼: { 칸: "hw_hp_rec_스포츠롱폼", 일: "스포츠이슈 롱폼", 말: "선수가 한 말", 답: "", 분: 10, 날: 1, 예: "예: 최민정 선수로, 마지막 바퀴에 뒤집은 경기", 빈: "누르면 스포츠 기사와 국제연맹 공식 중계, 뜬 채널에서 다섯 가지를 골라 와요", 레: ["레퍼런스", "레퍼런스(소재만 참고 · 대본과 화면은 가져오지 않음)"], 고를: { 칸: "종목", 이름: "종목", 값들: [["쇼트트랙", "쇼트트랙만"], ["", "여러 종목"]], 처음: "쇼트트랙" },
      꼴들: ["선수 따라가기", "순위 뒤집기", "위에서 본 추월", "간발의 차이", "남은 바퀴 세기", "다시 만난 상대"], 켠꼴: ["순위 뒤집기", "위에서 본 추월", "간발의 차이"] },
    // 역사 = 바로굽기 종류 「역사」(왜랩)에서만 엶 · 고르면 글 칸이 채워지고 「시작」 만 누르면 됨(사장님 「선택하고 바로 시작누름 되자나」)
    역사: { 칸: "hw_hp_rec_역사", 제목: "역사 소재 추천", 말: "기록에 남은 말", 답: "", 분: 10, 날: 1, 날줄없음: true, 예: "예: 조선 궁궐에서 사라진 사람 이야기", 빈: "누르면 요즘 뜬 역사 영상과 우리 성적을 보고 다섯 가지를 골라 와요", 레: ["뜬 영상", "참고한 뜬 영상(소재 결만 참고 · 레퍼런스 길로 만들지 않음 · 대본과 화면은 가져오지 않음)"], 고를: { 칸: "시대", 이름: "시대", 값들: [["", "골고루"], ["삼국", "삼국"], ["통일신라·발해", "통일신라·발해"], ["고려", "고려"], ["조선", "조선"], ["대한제국·근현대", "대한제국·근현대"], ["이웃 나라", "이웃 나라"]], 처음: "" },
      첫줄: "이걸로 바로굽기 한 편을 끝까지 만들어 줘.", 끝줄: "종류: 역사. 왜랩 채널 편이다. 스킬 `왜랩` 과 `대본공통요령` 대로, 일반 빠른한판 길과 섞지 않는다. 목소리 제이슨.\n그림: 실영상과 실제 사진을 넉넉히 쓰고, 그 위나 빈 자리에 대본을 따라 그려지는 선그림(`앱\\선그림.py`)을 넣는다.\n엔진1·엔진2 는 쓰지 않는다. 다 만들면 완성본·썸네일 두 장·제목과 설명문을 한 폴더에 둔다. 올리기는 하지 않는다." } };      // 한판 갈래 키 → 폰 기억 칸 · 만들어 달라는 말 · 「본인말」 이름표(PC 한판 연예.js·정치롱폼.js 와 같은 글)
  //   ★12/29 v117 나라 고르기★(사장님 「추천받기 넣어줘야해」 · 한판 방 전함) = 나라 단추는 고르기만 · 찾기는 「○○ 추천받기」 를 두 번 눌러야 시작 · 칸·폰 기억은 나라마다 따로(「*추천@일본」) · 나라 이름은 한판이 준 「나라들」
  function 소재글(x, 판, 갈래, 꼴) {                             // 한판 화면\\연예.js·정치롱폼.js 소재글() 과 같은 꼴 · 폰 한 통에 안 들어가면 근거 기사부터 줄이고, 「머리」(다른 나라 편에 한국 채널 이름·목소리가 붙지 않게 하는 두 줄)는 끝까지 남김
    var 추 = 추천갈래[갈래], 올릴날 = 추.날줄없음 ? "" : 판.올릴날, 경 = x.경기 || {}, 중 = x.중계 || {}, 레 = x.레퍼런스 || {};
    function 짓(몇, 뺄) {
      function 넣(이) { return 뺄.indexOf(이) < 0; }
      return [판.머리, x.인연 && "그 나라와의 인연: " + x.인연, "소재: " + (갈래 === "스포츠롱폼" && x.종목 ? x.종목 + " · " : "") + x.인물 + " — " + x.한줄, 경.대회 && "경기: " + [경.날짜, 경.대회, 경.종목].filter(Boolean).join(" ") + " · " + (경.결과 || ""), 갈래 === "역사" && 몇 && x.오늘 && "오늘 우리와 닮은 점: " + [].concat(x.오늘).join(" "), 갈래 === "역사" && x.시대 && "시대와 갈래: " + x.시대 + " · " + (x.갈래 || ""), 넣("누구") && x.누구 && "누구: " + x.누구, x.뜻 && "한국어 뜻: " + x.뜻, 올릴날 && "올릴 날: " + 올릴날, 넣("왜") && "왜 지금: " + (x.왜지금 || ""), "우리 잡는 법: " + (x.뒤집힘 || ""), "제목 ①: " + ((x.제목 || [])[0] || ""), "제목 ②: " + ((x.제목 || [])[1] || ""),
        "썸네일 문구: " + (x.썸네일 || []).join(" / "), "첫 문장: " + (x.첫문장 || ""), "큰 물음: " + (x.큰물음 || ""), 넣("장") && "장: " + (x.장 || []).join(" → "), 넣("화면") && "화면 찾는 말: " + (x.화면찾는말 || []).join(" · "), x.원본 && x.원본.주소 && "원본 인터뷰: " + x.원본.채널 + " 「" + x.원본.제목 + "」 " + x.원본.올린날 + " " + x.원본.주소, 중.주소 && "공식 중계(경기 화면부터 확인하고 대본 쓰기): " + 중.채널 + " 「" + 중.제목 + "」 " + (중.시각 || "") + " · 한국에서 " + (중.한국에서 || "모름") + " · " + 중.주소, 추.레 && 넣("레") && 레.주소 && 추.레[1] + ": " + 레.채널 + " 「" + 레.제목 + "」 " + 레.주소, 넣("말") && x.본인말 && 추천갈래[갈래].말 + ": " + x.본인말, 넣("답") && x.상대답 && 추천갈래[갈래].답 + ": " + x.상대답,
        몇 && (갈래 === "역사" ? "근거: " : "근거 기사: ") + (x.근거 || []).slice(0, 몇).map(function (g) { return g.매체 + " " + g.날짜 + " " + g.주소; }).join(" / "), "조심: " + (x.조심 || "")].filter(Boolean).join("\n");
    }
    var 첫 = (추.첫줄 || 판.맡길말 || "이 소재로 " + 추천갈래[갈래].일 + " 한 편을 만들어 줘.") + "\n", 끝 = (추.끝줄 ? "\n" + 추.끝줄 : "") + (갈래 === "역사" && x.꼴 === "사극" ? "\n꼴: 역사 속 인물(사극에 나온 실존 인물) · 만들기 전에 바로굽기\\지침\\01_역사대본\\왜랩전용\\왜랩_역사속인물_1230.md 를 끝까지 읽고 그대로 합니다. 드라마 화면과 배우 얼굴은 쓰지 않습니다." : "") + ((꼴 || []).length ? "\n이 편에 꼭 쓸 꼴: " + 꼴.join(" · ") : ""), 줄임 = x.번호 ? "\n[줄임] 근거 기사와 빠진 줄은 컴퓨터 소재 추천 " + x.번호 + " 번에 다 있음" : "", 글 = "", 단계 = [[99, []], [2, []], [1, []], [1, ["누구"]], [1, ["누구", "레"]], [1, ["누구", "레", "화면"]], [1, ["누구", "레", "화면", "장"]], [0, ["누구", "레", "화면", "장"]], [0, ["누구", "레", "화면", "장", "왜"]], [0, ["누구", "레", "화면", "장", "왜", "답"]], [0, ["누구", "레", "화면", "장", "왜", "답", "말"]]];
    for (var i = 0; i < 단계.length; i++) { 글 = 첫 + 짓(단계[i][0], 단계[i][1]) + (i ? 줄임 : "") + 끝; if (JSON.stringify(글).length <= 1600) return 글; }
    글 = 첫 + 짓(0, 단계[단계.length - 1][1]); while (글.length > 200 && JSON.stringify(글 + 줄임 + 끝).length > 1600) 글 = 글.slice(0, -20); return 글 + 줄임 + 끝;      // 「소재: 인물 — 한 줄」 과 번호는 꼭 남김 = 한판이 그 둘로 원본 소재를 찾아 붙임(12/29)
  }
  function 추천시트(갈래, 뒤, 고름) {
    var 다st = S.추천 = S.추천 || {}, 나라 = (S.추천나라 = S.추천나라 || {})[갈래] || "", st = null, 연 = Date.now(), 돎 = 0, 번 = 0, 지문 = "", 곳 = null, 근곳 = null, 근지 = "", 추 = 추천갈래[갈래], 꼴들 = 추.꼴들, 분 = 추.분 || 7;      // 나라 = "" 이면 한국
    function 기억칸() { return 추천갈래[갈래].칸 + (나라 ? "_" + 나라 : ""); }
    function 열기(나) {
      var 날 = st && st.날, 꼴 = st && st.꼴, 키 = 갈래 + (나 ? "@" + 나 : ""); 나라 = S.추천나라[갈래] = 나; st = 다st[키] = 다st[키] || { 판: null, 때: 0, 알린: 0, 산: 0, 일: null, 못: "", 날: "", 펼: {} };
      if (!st.판) { try { var 옛 = JSON.parse(localStorage.getItem(기억칸()) || "null"); if (옛 && 옛.판) { st.판 = 옛.판; st.때 = 옛.때; } } catch (e) {} }
      if (st.일 && Date.now() - st.일.때 > 100000) st.일 = null;      // 다른 나라를 보는 사이에 끝났을 것 = 되돌리지 않고 새로 읽음
      st.알린 = st.산 = 0; if (날) st.날 = 날; if (!st.날 || st.날 < 날글(0)) st.날 = 날글(추.날 || 2); if (추.고를 && st.고른 == null) st.고른 = 추.고를.처음; if (꼴들 && !st.꼴) st.꼴 = 꼴 || 추천갈래[갈래].켠꼴.slice();      // 해외인터뷰 = 켠 꼴이 「이 소재로 만들기」 글 끝에 붙음
    }
    function 나라들() { var L = st.판 && st.판.나라들; if (L && L.length) return L; try { return JSON.parse(localStorage.getItem("hw_hp_rec_nara_" + 갈래) || "[]"); } catch (e) { return []; } }
    function 나라말() { var x = 나라들().filter(function (o) { return o[0] === (나라 || "한국"); })[0]; return x ? x[1] + (x[3] === "한류" ? " 한류" : "") : ""; }
    function 나라바꿈(키) { if (키 === (나라 || "한국")) return; 열기(키 === "한국" ? "" : 키); 지문 = ""; 그림(); 차례(); }      // 고르기만 = 찾기는 안 시킴(이미 찾아 둔 것만 읽음)
    function 나라칸() {
      var L = 나라들(), 지 = L.filter(function (o) { return o[0] === (나라 || "한국"); })[0] || L[0], 묶 = []; if (!지) return null; L.forEach(function (o) { if (묶.indexOf(o[3]) < 0) 묶.push(o[3]); });
      var c = el("div", "vo-w"); c.appendChild(el("div", "hp-lbl", "어느 나라"));
      if (묶.length > 1) c.appendChild(칩줄(묶.map(function (m) { return [m, (m === 지[3] ? "✓ " : "") + (m === "한류" ? "🌊 한류" : m)]; }), 지[3], function (m) { var 새 = L.filter(function (o) { return o[3] === m && o[1] === 지[1]; })[0] || L.filter(function (o) { return o[3] === m; })[0]; if (새) 나라바꿈(새[0]); }));
      c.appendChild(칩줄(L.filter(function (o) { return o[3] === 지[3]; }).map(function (o) { return [o[0], (o === 지 ? "✓ " : "") + o[2] + " " + o[1]]; }), 지[0], 나라바꿈)); return c;
    }
    function 날글(더) { var d = new Date(Date.now() + 더 * 86400000), 둘 = function (n) { return ("0" + n).slice(-2); }; return d.getFullYear() + "-" + 둘(d.getMonth() + 1) + "-" + 둘(d.getDate()); }
    열기(나라);
    function 시키기(몸, 미리) {
      if (st.일) return 알림띠("앞의 것을 보내는 중이에요 — 잠깐만요");
      if (!S.통로 || !S.열쇠) return 알림띠("아직 한판 통로가 없어요 — 10분 안에 실려요");
      var 친 = document.activeElement; if (친 && 친.blur && 곳 && 곳.contains(친)) 친.blur();      // 글 칸에 손가락이 남아 있으면 새로 그리기를 미루므로 먼저 놓음
      var 제 = st, 일 = st.일 = { n: 번호열둘(), 때: Date.now(), 이: 몸.일, 전: st.판 ? JSON.parse(JSON.stringify(st.판)) : null }; if (미리 && st.판) 미리(st.판); if (나라) 몸.나라 = 나라;
      채널신호("추천일", 갈래, JSON.stringify(몸), 일.n).then(function (됨) { if (!됨 && 제.일 === 일) { 제.일 = null; 제.판 = 일.전; 알림띠("못 보냈어요(인터넷) — 다시 눌러 주세요"); 그림(); } });
      그림(); 차례(); 하는모두();
    }
    function 켠꼴() { return (꼴들 || []).filter(function (k) { return st.꼴.indexOf(k) >= 0; }); }
    function 꼴카드() {
      var c = el("div", "hp-card"), d = el("div", "hp-chips"); d.style.cssText = "flex-wrap:wrap;overflow:visible"; c.appendChild(el("div", "hp-lbl", "🎨 꼭 쓸 꼴")); c.appendChild(el("div", "hp-s", "켠 것은 「이 소재로 만들기」 글 끝에 같이 들어가요"));
      꼴들.forEach(function (k) { var b = el("button", "hp-chip" + (st.꼴.indexOf(k) >= 0 ? " on" : ""), k); b.type = "button"; b.setAttribute("aria-pressed", st.꼴.indexOf(k) >= 0); b.onclick = function () { var i = st.꼴.indexOf(k); if (i < 0) st.꼴.push(k); else st.꼴.splice(i, 1); b.classList.toggle("on", i < 0); b.setAttribute("aria-pressed", i < 0); }; d.appendChild(b); });
      c.appendChild(d); return c;
    }
    function 영상줄(그, 이름, 글, 주소) { var p = el("div", "rc-p"); p.appendChild(el("b", "", 이름 + " ")); p.appendChild(document.createTextNode(글)); if (/^https:\/\/((www|m)\.)?(youtube\.com|youtu\.be)\//.test(주소 || "")) { var a = el("a", "", " 영상 열기"); a.href = 주소; a.target = "_blank"; a.rel = "noreferrer noopener"; p.appendChild(a); } 그.appendChild(p); }
    function 원본줄(곳, 원) { if (!원 || !원.제목) return; var p = el("div", "rc-p"); p.appendChild(el("b", "", "원본 인터뷰 ")); p.appendChild(document.createTextNode([원.채널, 원.제목, 원.올린날].filter(Boolean).join(" · "))); if (/^https:\/\//.test(원.주소 || "")) { var a = el("a", "", " 영상 열기"); a.href = 원.주소; a.target = "_blank"; a.rel = "noreferrer noopener"; p.appendChild(a); } 곳.appendChild(p); }
    function 카드하나(x, i) {
      var c = el("div", "hp-card rc"), 머 = el("div", "rc-h"), 검 = x.검색, 유 = x.유튜브; 머.appendChild(el("b", "", (i + 1) + ". " + x.인물)); if (!i) 머.appendChild(el("i", "", "가장 권함")); c.appendChild(머);
      var 경 = x.경기 || {}, 중 = x.중계, 레 = x.레퍼런스 || {}, 숫 = [갈래 === "스포츠롱폼" && x.종목, 갈래 === "역사" && x.시대, 갈래 === "역사" && x.갈래, x.신호, 검 && 검.배 && "네이버 검색 평소의 " + 검.배 + "배", 유 && (유.편 ? "유튜브 이레 동안 " + 유.편 + "편 · 최고 " + 수(유.최고) + "회" : "유튜브에 아직 거의 없음")].filter(Boolean).join(" · "); if (숫) c.appendChild(el("div", "hp-s", 숫));
      function 줄글(그, 이름, 글) { if (!글) return; var p = el("div", "rc-p"); if (이름) p.appendChild(el("b", "", 이름 + " ")); p.appendChild(document.createTextNode(글)); 그.appendChild(p); return p; }
      줄글(c, "", x.한줄); 줄글(c, "🤝 인연", x.인연); 줄글(c, "누구", x.누구); 줄글(c, "왜 지금", x.왜지금); if (갈래 === "역사" && x.오늘) 줄글(c, "오늘 우리와", [].concat(x.오늘).join(" ")); if (추.레 && 레.제목) 영상줄(c, 추.레[0], 레.채널 + " 「" + 레.제목 + "」 " + 수(레.조회수) + "회", 레.주소); if (경.대회) 줄글(c, "경기", [경.날짜, 경.대회, 경.종목].filter(Boolean).join(" ") + " · " + (경.결과 || "")); if (중 && 중.채널) 영상줄(c, "공식 중계", "한국에서 " + (중.한국에서 || "모름") + (중.시각 ? " · " + 중.시각 : ""), 중.주소); 줄글(c, "이미 다룬 채널", x.이미나옴); 줄글(c, "제목 ①", (x.제목 || [])[0]); 줄글(c, "제목 ②", (x.제목 || [])[1]); 줄글(c, "썸네일", (x.썸네일 || []).join(" / "));
      if (x.뜻) { var 뜻 = el("div", "vo-n"); 뜻.appendChild(el("b", "", "🇰🇷 한국어 뜻")); String(x.뜻).split(/ \/ (?=제목|썸네일|첫 문장)/).forEach(function (g) { 뜻.appendChild(el("div", "", g)); }); c.appendChild(뜻); }
      var de = el("details"); de.open = !!st.펼[x.번호]; de.ontoggle = function () { st.펼[x.번호] = de.open; }; de.appendChild(el("summary", "", "잡는 법 · 뼈대 · 근거 기사"));
      줄글(de, "우리는 이렇게", x.뒤집힘); 줄글(de, "첫 문장", x.첫문장); 줄글(de, "큰 물음", x.큰물음); 줄글(de, "장", (x.장 || []).join(" → ")); 줄글(de, 추천갈래[갈래].말, x.본인말); 줄글(de, 추천갈래[갈래].답, x.상대답); 원본줄(de, x.원본); 줄글(de, "올릴 날", x.올릴날); 줄글(de, "조심", x.조심);
      (x.근거 || []).forEach(function (g) { var p = 줄글(de, "·", [g.매체, g.날짜, g.내용].filter(Boolean).join(" · ")); if (p && /^https:\/\//.test(g.주소 || "")) { var a = el("a", "", " 기사 열기"); a.href = g.주소; a.target = "_blank"; a.rel = "noreferrer noopener"; p.appendChild(a); } });
      c.appendChild(de);
      var 뺌 = 단추("안 할래", "sm ghost", function () { 두번(뺌, function () { 시키기({ 일: "추천뺌", 번호: x.번호 }, function (p) { p.소재 = p.소재.filter(function (y) { return y.번호 !== x.번호; }); }); }); });
      var 줄2 = 줄(뺌, 단추("🎬 이 소재로 만들기", "sm go", function () { var 글 = 소재글(x, st.판, 갈래, 켠꼴()), 나말 = 나라 ? 나라말() : ""; 닫기(); 고름(글, 나말); })); 줄2.style.marginTop = "12px"; c.appendChild(줄2); return c;
    }
    function 그림() {
      if (!곳 || !곳.isConnected) return; var 치 = document.activeElement; if (치 && 치.type === "text" && 곳.contains(치)) return;      // 요청 글을 치는 동안엔 새로 그리지 않음
      var 판 = st.판, 말 = 나라말(), 앞 = 말 ? 말 + " " : "", 새 = JSON.stringify([나라, 판, st.일 && st.일.n, st.못, st.날, st.고른]); if (새 === 지문) return; 지문 = 새; 곳.innerHTML = "";
      var c = el("div", "hp-card"), 도 = (판 && 판.도는중) || (st.일 && st.일.이 === "추천찾기");
      var 나칸 = 나라칸(); if (나칸) c.appendChild(나칸); c.appendChild(el("div", "hp-s", 판 && 판.때 ? 판.때 + " 에 찾음" + (판.올릴날 ? " · 올릴 날 " + 판.올릴날 : "") : 추.빈 || "오늘 기사 · 네이버 검색량 · 유튜브 빈자리를 재서 다섯 개를 골라 드려요"));
      if (추.고를) { c.appendChild(el("div", "hp-lbl", 추.고를.이름)); var 고칸 = 칩줄(추.고를.값들, st.고른, function (v) { st.고른 = v; 그림(); }); c.appendChild(고칸); [].forEach.call(고칸.querySelectorAll(".on"), function (b) { setTimeout(function () { if (b.offsetLeft > 200) 고칸.scrollLeft = b.offsetLeft - 60; }, 0); }); }
      c.appendChild(el("div", "hp-lbl", "올릴 날")); var 날 = 입력("", st.날, function (v) { if (v) st.날 = v; }); 날.type = "date"; 날.min = 날글(0); 날.value = st.날; c.appendChild(날);
      c.appendChild(el("div", "hp-lbl", "레퍼런스 유튜브 주소 (비워도 돼요)")); var 레칸 = 입력("https://www.youtube.com/watch?v=…", st.레 || "", function (v) { st.레 = v; }); 레칸.type = "text"; 레칸.inputMode = "url"; 레칸.maxLength = 300; c.appendChild(레칸);      // 12/30 v119 = PC 추천 화면 다섯과 같은 두 칸(한판 화면\추천칸.js)
      c.appendChild(el("div", "hp-lbl", "한 줄 요청 (비워도 돼요)")); var 요칸 = 입력(추.예 || "예: 이번 주에 크게 뜬 것으로", st.요 || "", function (v) { st.요 = v; }); 요칸.type = "text"; 요칸.maxLength = 300; c.appendChild(요칸);
      if (판 && (판.요청 || 판.레퍼런스주소)) c.appendChild(el("div", "hp-s", [판.요청 && "지난번 요청: " + 판.요청, 판.레퍼런스주소 && "레퍼런스: " + 판.레퍼런스주소].filter(Boolean).join(" · ")));
      var 찾 = 단추(도 ? 앞 + "찾는 중이에요…" : 판 && (판.소재 || []).length ? "🔄 " + 앞 + "새로 추천받기 (" + 분 + "분쯤)" : "🔍 " + 앞 + "추천받기 (" + 분 + "분쯤)", 판 && (판.소재 || []).length ? "sm" : "go", function () { 두번(찾, function () { var 레 = (st.레 || "").trim(), 요 = (st.요 || "").trim(), 몸 = { 일: "추천찾기", 올릴날: st.날 }; if (레 && !/^https?:\/\/((www|m)\.)?(youtube\.com|youtu\.be)\/\S+$/.test(레)) return 알림띠("레퍼런스 칸에는 유튜브 영상 주소를 넣어 주세요"); if (추.고를) 몸[추.고를.칸] = st.고른; if (레) 몸.레퍼런스 = 레; if (요) 몸.요청 = 요; 시키기(몸); }); }); 찾.disabled = !!도 || !!st.일; 찾.style.marginTop = "10px"; c.appendChild(찾);
      if (도) c.appendChild(el("div", "hp-s", "⏳ " + ((판 && 판.지금) || "시작하는 중") + " · 화면을 닫아도 컴퓨터가 계속 찾아요")); else if (판 && 판.오류) c.appendChild(el("div", "hp-s", "✗ " + 판.오류));
      if (st.못) c.appendChild(el("div", "hp-s", "✗ " + st.못)); 곳.appendChild(c); 근곳 = el("div"); 근지 = ""; 곳.appendChild(근곳); S.추천근(); if (꼴들) 곳.appendChild(꼴카드());
      if (!판) { if (!st.못) 곳.appendChild(기다림줄("추천을 가져오는 중 (처음엔 30초~1분)", true)); return; }
      (판.소재 || []).forEach(function (x, i) { 곳.appendChild(카드하나(x, i)); });
      if (!(판.소재 || []).length && !도) 곳.appendChild(el("div", "hp-empty", "아직 추천이 없어요. 위에서 「" + 앞 + "추천받기」 를 눌러야 찾기 시작해요."));
    }
    function 차례() {
      clearTimeout(돎); var 내 = ++번, 제 = st, 나0 = 나라, 칸0 = 기억칸(); if (!곳 || !곳.isConnected) return;
      function 다음() { if (내 === 번) 돎 = setTimeout(차례, st.일 || !st.산 ? 3000 : st.판 && st.판.도는중 ? 8000 : 30000); }
      if (st.일 && Date.now() - st.일.때 > 150000) { st.판 = st.일.전; st.일 = null; 알림띠("컴퓨터에서 답이 없어요 — 한판이 꺼져 있을 수 있어요"); }
      if (document.hidden || !S.상태통로 || !S.통로) return 다음();
      if (!st.일 && Date.now() - st.알린 > (st.판 && st.판.도는중 ? 90000 : st.산 ? 600000 : 60000)) { st.알린 = Date.now(); 채널신호("추천", 갈래, 나0, 번호열둘()).then(function (됨) { if (!됨) 제.알린 = 0; }); }
      작업칸(갈래, "*추천" + (나0 ? "@" + 나0 : "")).then(function (c) { return 제한(H.다리.주소 + "?act=" + encodeURIComponent("읽기") + "&t=" + c, null, 15); }).then(function (r) { return r.json(); }).then(function (j) {
        var v = j && j.m ? JSON.parse(j.m) : null; if (!v || v.때 <= 제.때) return;
        var 일 = 제.일, 답 = 일 && (v.답 || []).filter(function (a) { return a.n === 일.n; })[0]; if (일 && !답) return;      // 보낸 것의 답이 올 때까지 옛 값으로 되돌아가 보이지 않게
        제.때 = v.때; if (v.때 > 연 - 120000) 제.산 = Date.now();
        if (v.추천) { 제.판 = v.추천; 제.못 = ""; try { localStorage.setItem(칸0, JSON.stringify({ 판: v.추천, 때: v.때 })); } catch (e) {} if ((v.추천.나라들 || []).length) try { localStorage.setItem("hw_hp_rec_nara_" + 갈래, JSON.stringify(v.추천.나라들)); } catch (e) {} } else { 제.못 = v.오류 || ""; if (답 && !답.됨) 제.판 = 일.전; }
        if (답) { 제.일 = null; 알림띠(답.됨 ? 답.글 || "목록에서 뺐어요" : "✗ " + (답.글 || "안 됐어요")); }
      }).catch(function () {}).then(function () { 그림(); 다음(); });
    }
    시트("🔥 " + (추.제목 || "소재 추천"), function (sh) { 곳 = el("div"); sh.appendChild(곳); 지문 = ""; setTimeout(그림, 0); }, { 이름: "추천" });
    // 12/30 v122 사장님 「이게 찾고있는건지 머하는건지 모르겠어」 = 추천 창 맨 밑엔 찾는 중이든 아니든 늘 한 줄
    S.추천근 = function () {
      if (!근곳 || !근곳.isConnected) return; var 내 = 하는줄들().filter(function (x) { return x.키 === "추천:" + 갈래 + (나라 ? "@" + 나라 : "") && !x.끝; })[0], g = 내 ? 내.근 : 나라 ? null : S.하는 && S.하는.지난 && S.하는.지난[갈래], 새 = JSON.stringify([g, !!내]); if (새 === 근지) return;
      근지 = 새; 근곳.innerHTML = ""; if (!g) return; var c = el("div", "hp-card"), de = el("details"); de.open = 내 ? st.근닫 !== true : !!st.근펼; de.ontoggle = function () { if (내) st.근닫 = !de.open; else st.근펼 = de.open; };
      de.appendChild(el("summary", "", 내 ? "🔍 지금 무엇을 보고 찾나" : "🔍 지난번엔 무엇을 보고 골랐나")); de.appendChild(근거그림(g, !!내)); c.appendChild(de); 근곳.appendChild(c);
    };
    S.추천띠 = function (L) {
      var 키 = "추천:" + 갈래 + (나라 ? "@" + 나라 : ""), 내 = L.filter(function (x) { return x.키 === 키; })[0], 남 = L.filter(function (x) { return x !== 내; }), 판 = st.판, 일 = st.일 && st.일.이 === "추천찾기" ? st.일 : null, 이 = 추.일이름 || (나라말() ? 나라말() + " " : "") + "소재"; if (내 && !내.끝) return [내].concat(남);
      if (일) return [{ 키: 키, 제: 이 + " 찾는 중", 글: "컴퓨터에 시키는 중이에요", 꼴: "일", 처음: 일.때, 걸음: [], 폰: 1 }].concat(남);
      if (판 && 판.도는중 && !내) return [{ 키: 키, 제: 이 + " 찾는 중", 글: 판.지금 || "시작하는 중", 꼴: "일", 처음: st.때, 어림: 1, 걸음: [], 폰: 1 }].concat(남);
      if (내) return [내].concat(남);
      return [{ 키: 키, 제: "지금은 찾고 있지 않아요", 글: 판 && (판.소재 || []).length ? "여기 보이는 것은 " + 판.때 + " 에 찾아 둔 것이에요. 「새로 추천받기」 를 두 번 누르면 새로 찾아요" : "「추천받기」 를 두 번 누르면 찾기 시작해요", 꼴: "쉼", 처음: 0, 폰: 1 }].concat(남);
    };
    S.시트뒤 = 뒤 || null; 차례(); 하는모두();
  }
  // ══ 🧭 신규카테고리연구실 ══ (12/30 v123 사장님 「그 메뉴에 신규카테고리연구실도 넣어줘」(한판 총괄 전함) · 본보기 = 한판 화면\\카테고리연구실.js)
  //   읽기 = 빠른 길 「목록」(갈래 연구실롱폼·연구실숏폼) · 하기 = 「연구실일」 · 찾기는 유튜브 하루 한도 약 1,700 → 두 번 눌러야 · 못 잰 숫자는 「못 잼」 그대로
  var 연나라 = { KR: "한국", JP: "일본", US: "미국", GB: "영국", DE: "독일", IN: "인도", BR: "브라질", MX: "멕시코" }, 연단계 = [["1", "한국 · 일본"], ["2", "미국 · 영국 · 독일"], ["3", "인도 · 브라질 · 멕시코"]], 연칸 = [["관심", "관심사", 15], ["수요", "본 사람", 20], ["작은채널힘", "작은 채널 힘", 20], ["번짐", "새 채널로 번짐", 20], ["빈자리", "한국 빈자리", 25]];
  function 잰(v, 뒤) { return v == null || v === "" ? "못 잼" : (typeof v === "number" && v >= 1e4 ? 수(v) : v) + (뒤 || ""); }
  function 연구실시트(뒤) {
    var 통 = S.연구 = S.연구 || { 길: "", 단: "1", 부: "", 펼: {}, 롱폼: {}, 숏폼: {} }, 곳 = null, 돎 = 0, 번 = 0, 지문 = "", 연 = Date.now(), 돌던 = false;
    if (!통.길) { try { 통.길 = localStorage.getItem("hw_hp_lab") === "숏폼" ? "숏폼" : "롱폼"; } catch (e) { 통.길 = "롱폼"; } }
    ["롱폼", "숏폼"].forEach(function (k) { var t = 통[k]; t.산 = t.알린 = 0; if (!t.판) try { var o = JSON.parse(localStorage.getItem("hw_hp_lab_" + k) || "null"); if (o && o.판) { t.판 = o.판; t.때 = o.때; } } catch (e) {} });
    function 지금() { return 통[통.길]; }
    function 도나() { var t = 지금(); return !!(하는줄들().filter(function (x) { return x.키 === "찾기:연구실" && !x.끝; })[0] || (t.판 && t.판.도는중 && t.산) || (t.일 && t.일.이 === "찾기")); }
    function 시키기(몸, 미리) {
      var t = 지금(), 길 = 통.길; if (t.일) return 알림띠("앞의 것을 보내는 중이에요 — 잠깐만요"); if (!S.통로 || !S.열쇠) return 알림띠("아직 한판 통로가 없어요 — 10분 안에 실려요");
      var 친 = document.activeElement; if (친 && 친.blur && 곳 && 곳.contains(친)) 친.blur();
      var 일 = t.일 = { n: 번호열둘(), 때: Date.now(), 이: 몸.일, 전: t.판 ? JSON.parse(JSON.stringify(t.판)) : null }; if (미리 && t.판) 미리(t.판);
      채널신호("연구실일", "연구실" + 길, JSON.stringify(몸), 일.n).then(function (됨) { if (!됨 && t.일 === 일) { t.일 = null; t.판 = 일.전; 알림띠("못 보냈어요(인터넷) — 다시 눌러 주세요"); 그림(); } }); 그림(); 차례(); 하는모두();
    }
    function 모든(p, 함) { ["카테고리", "지켜봄", "쌓인것"].forEach(function (k) { p[k] = 함(p[k] || []); }); }
    function 줄글(그, 이, 글) { if (!글) return null; var p = el("div", "rc-p"); if (이) p.appendChild(el("b", "", 이 + " ")); p.appendChild(document.createTextNode(글)); 그.appendChild(p); return p; }
    function 영상(그, v) { var p = 줄글(그, "·", v.제목 + " · " + v.채널 + " · 조회 " + 잰(v.조회, "회") + " · 구독 " + 잰(v.구독) + (v.나라 ? " · " + (연나라[v.나라] || v.나라) : "")); if (/^[\w-]{11}$/.test(v.id || "")) { var a = el("a", "", " 영상 열기"); a.href = "https://www.youtube.com/watch?v=" + v.id; a.target = "_blank"; a.rel = "noreferrer noopener"; p.appendChild(a); } }
    function 한국글(x) { var k = x.한국; if (!k || x.점수 == null) return "하는 채널 수 못 잼"; return "하는 채널 " + 잰(k.채널, "곳") + (k.비슷한것까지 > k.채널 ? "(비슷한 것까지 " + k.비슷한것까지 + "곳)" : "") + " · 10만 회 넘긴 채널 " + 잰(k.터진채널, "곳") + ((x.잰것 || []).length > 1 ? " · " + x.잰것[0].때 + " " + 잰(x.잰것[0].한국채널, "곳") + " → " + x.잰것[1].때 + " " + 잰(x.잰것[1].한국채널, "곳") : ""); }
    function 재글(x) { var w = x.잰값 || {}; return "작은 채널 " + 잰(w.채널수, "곳") + "이 " + 잰(w.편수, "편") + "으로 " + 잰(w.합조회, "회") + " · 보통 구독의 " + 잰(w.가운데배, "배") + " · 반년 안에 생긴 채널 " + 잰(w.새채널, "곳"); }
    function 전글(x) { return ["새 카테고리(" + 통.길 + "): " + x.이름, "틀: " + x.틀, x.재미 && "왜 보나: " + x.재미, "점수: " + 잰(x.점수, "점"), "숫자: " + 재글(x), "한국: " + 한국글(x), x.우리는 && "우리는: " + x.우리는, x.화면재료 && "화면 재료: " + x.화면재료, x.저작권 && "저작권: " + x.저작권, (x.첫세편 || []).length && "첫 세 편: " + x.첫세편.join(" / "), x.위험 && "위험: " + x.위험, (x.근거 || []).length && "근거 영상: " + x.근거.map(function (v) { return v.채널 + " 「" + v.제목 + "」 https://www.youtube.com/watch?v=" + v.id; }).join(" / ")].filter(Boolean).join("\n"); }
    function 하나(x, i) {
      var c = el("div", "hp-card rc"), 머 = el("div", "rc-h"), 단 = x.단계 || {}; 머.appendChild(el("b", "", (i + 1) + ". " + x.이름)); 머.appendChild(el("i", "", x.점수 == null ? "점수 못 잼" : x.점수 + "점")); c.appendChild(머);
      c.appendChild(el("div", "hp-s", [단.말 && (단.급 || "") + " " + 단.말, x.만들기 && "만들기 " + x.만들기, ((x.잰값 || {}).나라 || []).map(function (n) { return 연나라[n] || n; }).join("·") + "에서 발견"].filter(Boolean).join(" · "))); 줄글(c, "", x.틀);
      var 표 = el("div", "lab-b"); 연칸.forEach(function (k) { var v = (x.점수칸 || {})[k[0]], r = el("div"), 막 = el("u"), 속 = el("i"); r.appendChild(el("span", "", k[1])); 속.style.width = (v == null ? 0 : Math.min(100, Math.round(100 * v / k[2]))) + "%"; 막.appendChild(속); r.appendChild(막); r.appendChild(el("em", "", v == null ? "못 잼" : v + "/" + k[2])); 표.appendChild(r); }); c.appendChild(표);
      줄글(c, "재 보니", 재글(x)); 줄글(c, "한국은", 한국글(x)); 줄글(c, "왜 보나", x.재미); 줄글(c, "우리는", x.우리는);
      var de = el("details"); de.open = !!통.펼[x.번호]; de.ontoggle = function () { 통.펼[x.번호] = de.open; }; de.appendChild(el("summary", "", "근거 영상 · 첫 세 편 · 위험")); 줄글(de, "왜 지금", x.왜지금);
      (x.첫세편 || []).forEach(function (t, n) { 줄글(de, "첫 세 편 " + "①②③".charAt(n), t); }); 줄글(de, "위험", x.위험); 줄글(de, "화면 재료", x.화면재료); 줄글(de, "저작권", x.저작권); 줄글(de, "만들기", x.만들기까닭);
      if ((x.근거 || []).length) { de.appendChild(el("div", "hp-lbl", "작은 채널이 터뜨린 영상")); x.근거.forEach(function (v) { 영상(de, v); }); } if (x.한국 && (x.한국.영상 || []).length) { de.appendChild(el("div", "hp-lbl", "한국에서 이미 하는 영상")); x.한국.영상.forEach(function (v) { 영상(de, v); }); } c.appendChild(de);
      var 뺌 = 단추("안 할래", "sm ghost", function () { 두번(뺌, function () { 시키기({ 일: "뺌", 번호: x.번호 }, function (p) { 모든(p, function (L) { return L.filter(function (y) { return y.번호 !== x.번호; }); }); }); }, "한 번 더 = 뺌"); });
      var 봄 = 단추(x.지켜봄 ? "👀 보는 중" : "👀 지켜보기", "sm" + (x.지켜봄 ? "" : " ghost"), function () { 시키기({ 일: "지켜보기", 번호: x.번호 }, function (p) { 모든(p, function (L) { return L.map(function (y) { if (y.번호 === x.번호) y.지켜봄 = !y.지켜봄; return y; }); }); }); });
      var 줄2 = 줄(뺌, 봄, 단추("📋 복사", "sm ghost", function () { var 글 = 전글(x); try { navigator.clipboard.writeText(글).then(function () { 알림띠("글을 복사했어요"); }, function () { 알림띠("복사가 안 됐어요 — 한 번 더 눌러 주세요"); }); } catch (e) { 알림띠("복사가 안 됐어요"); } })); 줄2.style.marginTop = "12px"; c.appendChild(줄2); return c;
    }
    function 묶음(제, 밑, L) { if (!(L || []).length) return; 곳.appendChild(el("div", "hp-sec", 제)); if (밑) { var 밑글 = el("div", "hp-s", 밑); 밑글.style.marginBottom = "10px"; 곳.appendChild(밑글); } L.forEach(function (x, i) { 곳.appendChild(하나(x, i)); }); }
    function 그림() {
      if (!곳 || !곳.isConnected) return; var 치 = document.activeElement; if (치 && 치.type === "text" && 곳.contains(치)) return;
      var t = 지금(), 판 = t.판, 도 = 도나(), 새 = JSON.stringify([통.길, 판, t.못, 도, 통.단, t.일 && t.일.n]); if (새 === 지문) return; 지문 = 새; 곳.innerHTML = "";
      곳.appendChild(나눔([["롱폼", "🎬 롱폼"], ["숏폼", "⚡ 숏폼"]], 통.길, function (v) { 통.길 = v; try { localStorage.setItem("hw_hp_lab", v); } catch (e) {} 그림(); 차례(); 하는모두(); }));
      var c = el("div", "hp-card"), 매 = (판 && 판.매일) || {}; c.appendChild(el("div", "hp-s", 판 ? 판.때 ? 판.때 + " 에 찾음 · " + (판.나라 || "") + " · 작은 채널이 터뜨린 영상 " + 잰(판.본영상, "편") + "을 " + 잰(판.틀수, "가지") + " 틀로 묶어 봄" : 통.길 + "은 아직 찾은 것이 없어요" : 통.길 === "롱폼" ? "5분 넘는 영상에서 찾아요" : "90초 안쪽 영상에서 뾰족한 주제를 찾아요"));
      c.appendChild(el("div", "hp-s", "매일 오후 5시 10분에 롱폼과 숏폼을 저절로 찾아요" + (매.다음 ? " · 다음 나라 " + 매.다음 : "") + (매.때 ? " · 지난 매일 찾기 " + 매.때 : "")));
      c.appendChild(el("div", "hp-lbl", "어느 나라")); c.appendChild(칩줄(연단계.map(function (o) { return [o[0], (o[0] === 통.단 ? "✓ " : "") + o[1]]; }), 통.단, function (v) { 통.단 = v; 그림(); }));
      c.appendChild(el("div", "hp-lbl", "한 줄 부탁 (비워도 돼요)")); var 칸 = 입력("예: 얼굴 안 나오고 50대가 볼 만한 것", 통.부, function (v) { 통.부 = v; }); 칸.type = "text"; 칸.maxLength = 300; c.appendChild(칸);
      var 찾 = 단추(도 ? "찾는 중이에요…" : (판 && (판.카테고리 || []).length ? "🔄 " + 통.길 + " 새로 찾기" : "🔎 " + 통.길 + " 찾기") + " (20분쯤)", 판 && (판.카테고리 || []).length ? "sm" : "go", function () { 두번(찾, function () { 시키기({ 일: "찾기", 단계: 통.단, 부탁: 통.부.trim() }); }, "한 번 더 누르면 찾기 시작"); }); 찾.disabled = 도 || !!t.일 || !!(판 && 판.여기서됨 === false); 찾.style.marginTop = "12px"; c.appendChild(찾);
      c.appendChild(el("div", "hp-s", 도 ? "⏳ 화면을 닫아도 컴퓨터가 계속 찾아요" : 판 && 판.여기서됨 === false ? "찾기는 사장님 컴퓨터에서만 돌아요" : "한 번 찾을 때 유튜브 하루 한도를 1,700쯤 써요")); if (판 && 판.탈 && !도) c.appendChild(el("div", "hp-s", "✗ " + 판.탈)); if (t.못) c.appendChild(el("div", "hp-s", "✗ " + t.못)); 곳.appendChild(c);
      if (!판) { if (!t.못) 곳.appendChild(기다림줄("연구실을 가져오는 중 (처음엔 30초~1분)", true)); return; }
      var 관 = 판.관심사 || []; if (관.length) { var de = el("details"), gc = el("div", "hp-card"); de.open = !!통.펼.관; de.ontoggle = function () { 통.펼.관 = de.open; }; de.appendChild(el("summary", "", "요즘 사람들이 많이 보는 관심사 " + 관.length + "가지")); var 전나 = ""; 관.forEach(function (x) { if (x.나라 !== 전나) { 전나 = x.나라; de.appendChild(el("div", "hp-lbl", 연나라[x.나라] || x.나라)); } 줄글(de, "·", x.이름 + " · " + 잰(x.편수, "편") + " · " + 잰(x.합조회, "회")); }); gc.appendChild(de); 곳.appendChild(gc); }
      묶음("먼저 들어갈 만한 새 카테고리", "점수는 잰 숫자로 매겨요. 한국 빈자리는 유튜브 검색 위쪽 50편에서 센 것이라 실제로는 더 있을 수 있어요.", 판.카테고리);
      묶음("🏆 한 달 안에 찾은 것 가운데 아직 빈 자리", "", 판.쌓인것); 묶음("👀 지켜보는 카테고리", "새로 찾을 때마다 한국 채널 수를 다시 재요.", 판.지켜봄);
      if ((판.뺀까닭 || []).length || (판.앞것 || []).length) { var d2 = el("details"), c2 = el("div", "hp-card"); d2.open = !!통.펼.뺀; d2.ontoggle = function () { 통.펼.뺀 = d2.open; }; d2.appendChild(el("summary", "", "뺀 것과 앞에 찾은 것")); (판.뺀까닭 || []).forEach(function (x) { 줄글(d2, x.이름, x.까닭 || " "); }); (판.앞것 || []).forEach(function (x) { 줄글(d2, x.찾은날 || "", x.이름 + " · " + 잰(x.점수, "점") + (x.말 ? " · " + x.말 : "")); }); c2.appendChild(d2); 곳.appendChild(c2); }
      if (판.줄임) 곳.appendChild(el("div", "hp-s", "글과 근거 영상은 폰에 맞게 줄였어요. 전부는 컴퓨터 한판에 있어요."));
      if (!(판.카테고리 || []).length && !(판.쌓인것 || []).length && !도) 곳.appendChild(el("div", "hp-empty", "아직 찾은 것이 없어요. 위에서 「" + 통.길 + " 찾기」 를 두 번 누르거나, 오후 5시 10분에 저절로 찾을 때까지 기다리시면 돼요."));
    }
    function 차례() {
      clearTimeout(돎); var 내 = ++번, t = 지금(), 길 = 통.길, 도 = 도나(); if (!곳 || !곳.isConnected) return;
      function 다음() { if (내 === 번) 돎 = setTimeout(차례, t.일 || !t.산 ? 3000 : 도 ? 8000 : 30000); }
      if (t.일 && Date.now() - t.일.때 > 150000) { t.판 = t.일.전; t.일 = null; 알림띠("컴퓨터에서 답이 없어요 — 한판이 꺼져 있을 수 있어요"); }
      if (document.hidden || !S.상태통로 || !S.통로) return 다음();
      if (돌던 && !도) t.알린 = 0; 돌던 = 도;                 // 다 찾았으면 곧바로 새로 받음
      if (!t.일 && Date.now() - t.알린 > (도 ? 60000 : t.산 ? 600000 : 60000)) { t.알린 = Date.now(); 목록신호("연구실" + 길).then(function (됨) { if (!됨) t.알린 = 0; }); }
      목록읽기("연구실" + 길).then(function (v) {
        if (!v || v.때 <= (t.때 || 0)) { if (v && v.때 > 연 - 660000) t.산 = t.산 || Date.now(); return; }
        var 일 = t.일, 답 = 일 && (v.답 || []).filter(function (a) { return a.n === 일.n; })[0]; if (일 && !답) return;
        t.때 = v.때; if (v.때 > 연 - 660000) t.산 = Date.now(); if (v.판) { t.판 = v.판; t.못 = ""; try { localStorage.setItem("hw_hp_lab_" + 길, JSON.stringify({ 판: v.판, 때: v.때 })); } catch (e) {} } else { t.못 = v.오류 || ""; if (답 && !답.됨) t.판 = 일.전; }
        if (답) { t.일 = null; 알림띠(답.됨 ? 답.글 || "적어 뒀어요" : "✗ " + (답.글 || "안 됐어요")); }
      }).catch(function () {}).then(function () { 그림(); 다음(); });
    }
    시트("🧭 신규카테고리연구실", function (sh) { 곳 = el("div"); sh.appendChild(곳); 지문 = ""; setTimeout(function () { 그림(); 차례(); }, 0); }, { 이름: "추천" }); S.추천근 = null;
    S.추천띠 = function (L) {
      var t = 지금(), 판 = t.판, 내 = L.filter(function (x) { return x.키 === "찾기:연구실"; })[0], 남 = L.filter(function (x) { return x !== 내; }), 일 = t.일 && t.일.이 === "찾기" ? t.일 : null; if (내 && (!내.끝 || !일)) return [내].concat(남);
      if (일 || (t.산 && 판 && 판.도는중)) return [{ 키: "찾기:연구실", 제: "🧭 새 카테고리 찾는 중", 글: 일 ? "컴퓨터에 시키는 중이에요" : 판.지금 || "시작하는 중", 꼴: "일", 처음: 일 ? 일.때 : t.때, 어림: 일 ? 0 : 1, 걸음: [], 폰: 1 }].concat(남);
      return [{ 키: "찾기:연구실", 제: "지금은 찾고 있지 않아요", 글: 판 && 판.때 ? "여기 보이는 것은 " + 판.때 + " 에 찾아 둔 것이에요" : "오후 5시 10분에 저절로 찾아요", 꼴: "쉼", 처음: 0, 폰: 1 }].concat(남);
    };
    S.시트뒤 = 뒤 || null; 하는모두();
  }
  // 「자세히 고르기」 에서 고른 것 → 첫 말에 실을 줄(손댄 것만) · 「감동」 처럼 폰 갈래 여럿이 한판 갈래 하나면 어느 갈래인지도
  function 고른줄(문, 키) {
    var 줄들 = [], g = 문.g, 폰키 = 문.폰키, 같이 = Object.keys(작업실키).filter(function (k) { return 작업실키[k] === 키; });
    if (g && 같이.length > 1 && !(키 === "정치" || 키 === "인물")) 줄들.push("갈래: " + 문.이름);
    var 나 = g && 나라갈래냐(폰키) ? (S.한번에글 || {})[폰키] || "" : ""; if (채널나라(폰키)) 나 = 채널나라(폰키); else if (나 && (S.고른나라 || {})[폰키]) 줄들.push("나라: " + (나라이름[나] || 말이름[나] || 나));
    if (g || 폰키 === "숏드라마") { var 고 = 틀고름(판키(폰키, 나)); if (고.만짐 && 고.템플릿) { var 덧 = [고.색 && "글자색 " + 고.색, 고.크기 && "크기 " + 고.크기].filter(Boolean).join(" · "); 줄들.push("템플릿: " + 고른틀이름(폰키, 나, 고.템플릿) + (덧 ? " (" + 덧 + ")" : "")); } }
    return 줄들;
  }
  function 작업실(갈래, 이름, 옵) {
    옵 = 옵 || {};
    var 모 = S.작업 = S.작업 || {}, 키 = 갈래 + "|" + 이름, 틀 = 작업실갈래[갈래] || 작업실갈래.나머지;
    function 조심(b, 함) { if (틀.두번) 두번(b, 함); else 함(); }
    var st = 모[키] = 모[키] || { 글: "", 링: "", 보낸: [], 값: null, 본때: 0, 산때: 0, 알린때: 0, 손펼: false };
    if (S.채울링 && 옵.문) { st.링 = S.채울링; S.채울링 = ""; }
    var 방 = 방꼴.test(이름), 문 = 옵.문 || null, 스스로 = !!(문 && 문.g && 문.g.폰 && 문.g.폰.작업실 && /비우면/.test(문.g.폰.칸 || "")), 기억된 = !!문 && 방기억(문.폰키) === 이름;
    var 연때 = Date.now(), 돎 = null, 닫힘 = false, 칸 = {}, 지문 = {};
    st.산때 = 0; st.알린때 = 0;
    function 편() { return (st.값 && st.값.편) || 옵.편 || { 이름: 이름, 흐름: 방 ? (방단계[갈래] || 방단계.나머지).map(function (g) { return [g, false]; }) : null, 지금: 0 }; }
    function 새것() {                                   // 아직 시작 안 한 방 = 링크 칸과 「시작」 이 보임(첫 말을 보내는 즉시 거짓 → 두 번 못 누름) · 시작했던 방은 PC 답을 본 뒤에만 참
      if (틀.홀) return false;
      var g = 감(); if (!방 || g.있음 || (g.대화 || []).length || st.보낸.some(function (m) { return m.일 === "말" && m.상 !== "거절"; })) return false;
      return 기억된 ? !!st.값 && !st.값.오류 && (이어짐() || st.보낸.length > 0) : !!st.값 || !!문;      // 기억된 방 = 다리에 남은 옛 답(시작 전 것)만 보고 「시작」 을 다시 열지 않음
    }
    function 감() { return (st.값 && st.값.감독) || (옵.편 && 옵.편.감독) || {}; }
    function 이어짐() { return Date.now() - st.산때 < 90000; }
    function 기다릴말() { return st.보낸.some(function (m) { return m.상 === "보냄" || m.상 === "닿는중"; }); }
    function 보내기(일, 글, 옛, 원) {                    // 옛 = 못 보낸 것을 다시(같은 번호라 두 번 시켜지지 않음) · 원 = 첫 말이면 칸에 쓰던 것(안 되면 도로 채움)
      var m = 옛 || { n: "", 일: 일, 글: 글, 원: 원 || null };
      if (!옛) for (var i = 0; i < 12; i++) m.n += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)];
      m.상 = "보냄"; m.때 = Date.now();
      if (일 === "보기") st.알린때 = Date.now(); else if (!옛 && 일 !== "영상") { st.보낸.push(m); st.맨밑 = true; }
      if (!S.통로 || !S.열쇠) { m.상 = "못"; if (일 === "보기") st.알린때 = 0; 그림(); return m; }
      var 몸 = JSON.stringify({ t: Math.floor(Date.now() / 1000), n: m.n, c: "작업실", a: { 일: 일, 갈래: 갈래, 이름: 이름, 글: 글 || "", 판: 판번호, 채널갈래: 문 && 일 === "말" ? 채키(문.폰키) : undefined } });
      if (몸.length > 1950) { m.상 = "거절"; m.까 = "글이 너무 길어요(1,700자쯤까지) — 나눠서 보내 주세요"; st.글 = 글; 전체다시(); return; }
      그림();
      서명(몸).then(function (서) { return H.다리(S.통로, "hp " + 서 + " " + 몸); }).then(function (됨) { m.상 = 됨 ? "닿는중" : "못"; if (!됨 && 일 === "보기") st.알린때 = 0; }, function () { m.상 = "못"; if (일 === "보기") st.알린때 = 0; })
        .then(function () { 그림(); if (일 !== "보기") 다음(1500); });
      return m;
    }
    // ▶ 완성본 = 한판이 폰용으로 줄여 올린 영상(R2 · 처음 한 번 30초쯤) · 주소는 감싼 채로 와서 여기서만 풂(화면 글·기억에 안 남김)
    function 완성표(x) { return x.완성때 || x.완성MB ? (x.완성때 || "") + "|" + (x.완성MB || "") : ""; }
    function 영상보기(완) { if (st.영 && st.영.완 === 완 && st.영.상 !== "못") return; st.영 = { 완: 완, 때: Date.now(), 상: "기다림", 까: "", 주소: "", MB: 0 }; st.영.m = 보내기("영상", ""); 그림(); }
    function 영상못(까) { if (st.영) { st.영.상 = "못"; st.영.까 = 까; st.영.주소 = ""; } }
    var 옮길 = "", 지움글 = "";
    function 되돌림(m) { if (m.원 && !st.글.trim() && !(st.링 || "").trim()) { st.글 = m.원.글; st.링 = m.원.링; if (칸.글) 칸.글.value = st.글; 지문.링크 = null; } }      // 시작이 안 됐으면 쓰던 링크·글을 칸에 도로
    function 시작하기() {                               // 첫 말 = 「링크: 주소」 / 할 말 / 갈래·나라·템플릿 줄 · 방 이름을 폰에 기억
      if (!새것()) return;
      var 링 = (st.링 || "").trim(), 말 = st.글.trim(), 종 = 종류줄(갈래, st); if (!링 && !말) { if (!스스로) return 알림띠("링크를 붙이거나 할 말을 적어 주세요"); 말 = "소재는 스스로 골라서 끝까지 만들어 줘."; }
      if (종.length && /^종류: 빠른한판/.test(종[0]) && !링 && !/https?:\/\//.test(말) && 말.indexOf("소재부터") < 0) return 알림띠("따라 만들 영상 링크를 넣어 주세요. 없으면 「소재부터 추천받기」 를 눌러 주세요");
      if (링 && !링크인가(링)) return 알림띠("링크가 아니에요 — http 로 시작하는 주소를 붙여 주세요");
      var 글 = 종.concat([링 && "링크: " + 링, 말]).concat(문 ? 고른줄(문, 갈래) : []).filter(Boolean).join("\n");
      var 채 = 문 && 채키(문.폰키) && 채널통(채키(문.폰키)).일; if (채 && !채.보냄) return 알림띠("고른 채널을 보내는 중이에요 — 2~3초 뒤에 다시 눌러 주세요");      // 채널이 먼저 닿아야 그 채널로 시작함
      if (글.length > 1600) return 알림띠("글이 너무 길어요(1,600자쯤까지) — 줄여서 보내 주세요");
      var 원 = { 글: st.글, 링: st.링 }; st.글 = ""; st.링 = ""; 칸.글.value = ""; 칸.글.rows = 1;
      if (문) { 방기억(문.폰키, 이름); 기억된 = true; if (S.새방) delete S.새방[문.폰키]; }
      보내기("말", 글, null, 원); 하는급();
    }
    function 받음(j) {
      if (!j || j.때 === st.본때) return;
      if (st.본때 || Date.now() - j.때 < 90000) st.산때 = Date.now();      // 처음 읽은 것이 옛것이면 「이어짐」 이 아님
      st.본때 = j.때; st.값 = j;
      (j.답 || []).forEach(function (a) {
        st.보낸.forEach(function (m) { if (m.n === a.n) { if (a.됨) { m.상 = "됨"; if (m.일 === "삭제") 지움글 = a.글 || "지웠어요"; } else if (m.상 !== "거절") { m.상 = "거절"; m.까 = a.글 || "안 됐어요"; 되돌림(m); if (a.같은방 && a.같은방 !== 이름) 옮길 = a.같은방; } } });
      });
      if (옮길) {                                       // 화면을 닫고 다시 열어 같은 링크를 또 보낸 것 → 먼저 시작한 방으로(새로 안 만듦)
        var 갈방 = 옮길; 옮길 = ""; delete 모[키]; if (문) { 방기억(문.폰키, 갈방); if (S.새방) delete S.새방[문.폰키]; }
        알림띠("이미 시작한 작업이 있어서 그 작업실을 열었어요"); setTimeout(function () { if (닫힘) return; 닫기(); 장버림(); 작업실(갈래, 갈방, { 문: 문, 뒤: 옵.뒤 }); }, 0); return;
      }
      if (지움글) {                                     // 지운 편의 화면은 닫고 편 목록으로(거기 「지운 편」 에서 되돌림)
        var 알 = 지움글; 지움글 = ""; delete 모[키]; 편지움(갈래, 이름); if (문 && S.새방) delete S.새방[문.폰키]; 알림띠(알);
        setTimeout(function () { if (닫힘) return; 닫기(); 장버림(); if (옵.뒤) 옵.뒤(); else 편목록시트(갈래, 문 ? function () { 문.또(true); } : null); }, 0); return;
      }
      var 영 = st.영, 온 = j.영상;
      if (영 && 온 && 영.상 === "기다림" && 영.m && 온.n === 영.m.n) {
        if (온.오류) 영상못(온.오류);
        else if (온.c) { 영.상 = "푸는중"; H.풀글(온.c).then(function (u) { if (!/^https:\/\//.test(u || "")) throw 0; 영.주소 = u; 영.MB = 온.MB || 0; 영.상 = "됨"; }).catch(function () { 영상못("영상 주소를 못 풀었어요 — 다시 눌러 주세요"); }).then(그림); }
      }
      var x0 = j.편 || {}, g0 = j.감독 || {};
      if (기억된 && x0.편이름 && (x0.흐름 || []).length && x0.흐름.every(function (p) { return p[1]; }) && !g0.도는중 && !줄선(g0) && g0.상태 !== "손기다림" && g0.상태 !== "막힘") { 방기억(문.폰키, ""); 기억된 = false; }      // 다 끝난 방 = 다음에 갈래를 누르면 새 작업
      st.보낸 = st.보낸.filter(function (m) { return m.상 !== "됨"; });
    }
    function 다음(초) { clearTimeout(돎); if (!닫힘) 돎 = setTimeout(차례, 초); }
    function 차례() {
      if (닫힘 || !S.판 || !S.판.isConnected) return;
      if (document.hidden) return 다음(3000);
      if (Date.now() - st.알린때 > 100000) 보내기("보기");              // 보는 중이라고 100초마다 알림(PC 는 4분 소식이 없으면 멈춤)
      st.보낸.forEach(function (m) { if (m.상 === "닿는중" && Date.now() - m.때 > 6 * 60000) { m.상 = "거절"; m.까 = "6분째 답이 없어요 — 컴퓨터가 꺼져 있을 수 있어요. 아래 대화에 이미 들어갔는지 먼저 봐 주세요"; 되돌림(m); } });
      if (st.영 && st.영.상 === "기다림") { if (st.영.m && st.영.m.상 === "못") 영상못("못 보냈어요(인터넷) — 다시 눌러 주세요"); else if (Date.now() - st.영.때 > 240000) 영상못("4분째 답이 없어요 — 컴퓨터가 꺼져 있을 수 있어요"); }
      (st.칸 ? Promise.resolve(st.칸) : S.상태통로 ? 작업칸(갈래, 이름).then(function (c) { return (st.칸 = c); }) : Promise.reject(new Error("통로 없음")))
        .then(function (c) { return 제한(H.다리.주소 + "?act=" + encodeURIComponent("읽기") + "&t=" + c, null, 15); }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.m) 받음(JSON.parse(j.m)); })
        .catch(function () {}).then(function () { 그림(); 다음(틀.홀 && (감().도는중 || 기다릴말()) ? 1500 : 감().도는중 || 편().도는중 || 기다릴말() || (st.영 && st.영.상 === "기다림") || !이어짐() || /대기|굽는/.test((편().대기실 || {}).상태 || "") ? 3000 : 12000); });
    }
    function 바뀜(이, 값) { var g = JSON.stringify(값); if (지문[이] === g) return false; 지문[이] = g; return true; }      // 안 바뀐 칸은 그대로 둠(누르던 단추·읽던 자리가 안 흔들리게)
    function 그림() {
      if (닫힘 || S.시트이름 !== "작업실" || !칸.흐름 || !칸.흐름.isConnected) return;
      var x = 편(), g = 감(), f = 흐름값(x, 옵.길), 이 = 이어짐(), 오류 = st.값 && st.값.오류, 새 = 새것(), 첫말 = 방 && !g.있음 && st.보낸.filter(function (m) { return m.일 === "말" && (m.상 === "보냄" || m.상 === "닿는중"); })[0];
      if (방 && 바뀜("제목", x.제목)) { var 머 = S.시트.querySelector(".hp-shd .hp-h"); if (머) 머.textContent = (틀.그림 || "🎬") + " " + (x.제목 && x.제목 !== "새 작업" ? String(x.제목).replace(/_/g, " ") : "새 작업" + (문 ? " · " + 문.이름 : "")); }
      if (방) S.시트.firstChild.classList.toggle("nw", 새);
      if (문 && 바뀜("위", [새, S.하는중 && S.하는중[갈래 + "|" + 이름]])) {
        칸.위.innerHTML = ""; var 몇 = (S.하는중 && S.하는중[갈래 + "|" + 이름]) || 0;
        function 위단(글, 할) { var b = el("button", "", 글); b.type = "button"; b.onclick = 할; 칸.위.appendChild(b); return b; }
        var 만 = 위단("🗂 만든 편", function () { 편목록시트(갈래, function () { 작업실(갈래, 이름, 옵); }); }); if (몇) 만.appendChild(el("i", "", "하는 중 " + 몇));
        var 추 = 새 && !!추천갈래[갈래] && !!롱폼길[문.폰키];
        if (추) 위단("🔥 소재 추천", function () { 추천시트(갈래, function () { 작업실(갈래, 이름, 옵); }, function (글, 나말) { var 쓰던 = st.글.trim(); st.글 = 글 + (쓰던 && 쓰던.indexOf("이 소재로 ") !== 0 ? "\n" + 쓰던 : ""); 작업실(갈래, 이름, 옵); 알림띠("소재를 채워 두었어요. " + (나말 ? "아래 채널이 " + 나말.replace(" 한류", "") + " 채널인지도 봐 주세요." : "읽어 보고 「시작」 을 누르세요.")); }); });
        if (새) { if (문.자세히) 위단(추 ? "⚙ 자세히" : "⚙ 자세히 고르기", function () { S.다음돌 = function () { 작업실(갈래, 이름, 옵); }; 문.자세히(); }); }
        else 위단("＋ 새 작업", function () { 문.또(true); });
        if (새 && 종류목록(갈래).length) 위단("🔎 소재부터 추천받기", function () { if (st.종류 === "역사") return 역사열기(); if (st.글.indexOf(소재먼저) < 0) st.글 = 소재먼저글(st.종류) + (st.글.trim() ? "\n" + st.글.trim() : ""); 칸.글.value = st.글; 칸.글.rows = 3; 잠금(); 알림띠("글 칸에 채워 두었어요. 「시작」 을 누르세요."); });
      }
      if (방 && 문 && 채키(문.폰키) && 바뀜("채널", [새, 새 && [st.종류, st.나라, st.성우, 역사글()]])) {
        칸.채널.innerHTML = ""; 칸.채널.style.display = 새 ? "" : "none";
        if (새 && 종류목록(갈래).length) { 종류칸(칸.채널, 갈래, st, 종류바뀜); if (st.종류 === "역사") { var 역 = 역사글(), 역단 = 단추(역 ? "🔁 다른 역사 소재 고르기" : "🔥 역사 소재 추천에서 고르기", 역 ? "sm" : "go", 역사열기); 역단.style.margin = "4px 0 10px"; 칸.채널.appendChild(역단); if (역) 칸.채널.appendChild(el("div", "hp-s", "✓ 소재를 골랐어요. 아래 「시작」 만 누르면 돼요.")); } }
        if (새) 채널줄(칸.채널, 문.폰키, { 뒤: function () { 작업실(갈래, 이름, 옵); }, 바뀜: 그림 });
      }
      if (방 && 바뀜("링크", [새, 새 && 문 ? 고른줄(문, 갈래) : 0])) {
        칸.링크.innerHTML = ""; 칸.링크.style.display = 새 ? "" : "none";
        if (새) {
          var 고른 = 문 ? 고른줄(문, 갈래).filter(function (v) { return !/^갈래: /.test(v); }) : []; if (고른.length) 칸.링크.appendChild(el("div", "hp-s", "🎨 " + 고른.join(" · ")));
          var 링줄 = el("div", "ws-l"), 링칸 = 입력("🔗 링크 (" + (스스로 ? "비우면 스스로 골라요" : "없으면 비워 두기") + ")", st.링, function (v) { st.링 = v; 잠금(); }); 링칸.inputMode = "url";
          var 붙 = el("button", "", "붙여넣기"); 붙.type = "button"; 붙.onclick = function () { if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(function (t) { if (t) { st.링 = t.trim(); 링칸.value = st.링; 잠금(); } }, function () { 알림띠("붙여넣기가 막혀 있어요 — 칸을 길게 눌러 붙여 주세요"); }); else 알림띠("칸을 길게 눌러 붙여 주세요"); };
          링줄.appendChild(링칸); 링줄.appendChild(붙); 칸.링크.appendChild(링줄);
        }
      }
      if (바뀜("흐름", [f, 흐름한줄(x, f), 새])) {
        칸.흐름.innerHTML = ""; var 한줄 = Math.ceil(f.줄.length / 2), 점 = el("div", "ws-dots"); 점.style.gridTemplateColumns = "repeat(" + 한줄 + ",1fr)";
        f.줄.forEach(function (p, i) { var d = el("div", "ws-d" + (i === f.지금 ? " n" : p[1] ? " d" : "") + (i % 한줄 ? "" : " first")); d.appendChild(el("i")); d.appendChild(document.createTextNode(p[0])); 점.appendChild(d); });
        칸.흐름.appendChild(점); 칸.흐름.appendChild(el("div", "ws-m", 새 ? "시작하면 이 차례로 가요" : 흐름한줄(x, f)));
      }
      var 초 = Math.round((Date.now() - 연때) / 1000), 상태 = 첫말 ? "시작하는 중" : g.도는중 ? 감독말.도는중 : g.상태 ? (감독말[g.상태] || g.상태) : 새 ? "시작 전" : 틀.홀 ? "말씀을 기다려요" : "아직 맡기지 않음";
      var 밑 = 첫말 ? "보냈어요 · 시작하는 중 · " + Math.round((Date.now() - 첫말.때) / 1000) + "초째 (다시 누르지 않아도 돼요)" : 오류 ? "✗ " + 오류 : 새 ? (스스로 ? "그냥 「시작」 을 누르면 소재를 스스로 골라요 · 링크나 주제를 넣어도 돼요" : "링크를 붙이거나 할 말을 적고 「시작」 을 누르세요") : !이 ? "작업실에 잇는 중 · " + 초 + "초째" + (초 > 120 ? " — 컴퓨터나 한판이 꺼져 있을 수 있어요" : " (처음엔 30초~1분)") : g.오류 ? "✗ " + g.오류 : 지금말(g) || String(x.오류 || "").replace(/\*\*/g, "");
      var 멈출 = !!g.도는중 || 줄선(g), 지울 = !틀.홀 && !새 && !첫말 && !멈출 && !!st.값 && !오류;      // 🗑 12/27 「잘못 만든 거 삭제 단추」 = 늘 보이는 자리(일하는 중이면 그 자리에 「멈춤」)
      if (바뀜("상태", [상태, g.분, 밑, 멈출, 이, 지울, 기다릴말()])) {
        칸.상태.innerHTML = ""; var d0 = el("div"); d0.appendChild(el("b", "", "🤖 한판 클로드 · " + 상태 + (g.분 != null && 이 ? " · " + 몇분전(g.분) : ""))); if (밑) d0.appendChild(el("span", "", 밑)); 칸.상태.appendChild(d0);
        if (멈출) { var 멈 = el("button", "", "멈춤"); 멈.type = "button"; 멈.onclick = function () { 두번(멈, function () { 멈.disabled = true; 보내기("멈춤", ""); }); }; 칸.상태.appendChild(멈); }
        else if (지울) { var 휴 = el("button", "", "🗑 지우기"); 휴.type = "button"; 휴.disabled = 기다릴말(); 휴.onclick = function () { 두번(휴, function () { 휴.disabled = true; 보내기("삭제", ""); }, "한 번 더 = 지우기"); }; 칸.상태.appendChild(휴); }
      }
      var 완 = 새 || 틀.홀 ? "" : 완성표(x), 영 = st.영 && st.영.완 === 완 ? st.영 : null;
      if (바뀜("영상", [완, 영 && [영.상, 영.까], 영 && 영.상 === "기다림" ? Math.round((Date.now() - 영.때) / 1000) : 0])) {
        칸.영상.innerHTML = ""; 칸.영상.style.display = 완 ? "" : "none";
        if (완 && 영 && 영.상 === "됨") {
          var vd = el("video"); vd.controls = true; vd.playsInline = true; vd.setAttribute("playsinline", ""); vd.preload = "metadata"; vd.onerror = function () { 영상못("영상을 못 열었어요 — 다시 눌러 주세요"); 그림(); }; vd.src = 영.주소; 칸.영상.appendChild(vd);
          칸.영상.appendChild(el("div", "hp-s", "폰에서 보기용으로 줄인 영상이에요" + (영.MB ? " · 약 " + Math.round(영.MB) + "MB" : "") + " · 원본은 컴퓨터에 있어요"));
        } else if (완) {
          var 기 = !!영 && (영.상 === "기다림" || 영.상 === "푸는중"), 보 = 단추(기 ? "⏳ 영상 준비하는 중 · " + Math.round((Date.now() - 영.때) / 1000) + "초째" : "▶ 완성본 보기", 기 ? "sm" : "sm go", function () { 영상보기(완); }); 보.disabled = 기 || !!오류; 칸.영상.appendChild(보);
          if (기) 칸.영상.appendChild(el("div", "hp-s", "처음 볼 때만 30초~1분쯤 걸려요")); else if (영 && 영.까) 칸.영상.appendChild(el("div", "hp-s", "✗ " + 영.까));
        }
      }
      var 대 = (g.대화 || []).slice(), 물 = !g.도는중 && g.물음 ? g.물음 : null, 막 = 기다릴말() || !!오류;
      if (바뀜("대화", [대, 물, 막, g.앞잘림, st.보낸.map(function (m) { return [m.n, m.상, m.까]; }), !st.값, 새])) {
        var 곳 = 칸.대화, 밑붙 = st.맨밑 || 곳.scrollTop + 곳.clientHeight >= 곳.scrollHeight - 40; 곳.innerHTML = "";
        if (물) for (var k = 대.length - 1; k >= 0; k--) if (대[k].누구 === "물음" && 대[k].글 === 물.글) { 대.splice(k, 1); break; }      // 지금 답할 물음은 맨 밑 노란 칸에 한 번만
        if (g.앞잘림) 곳.appendChild(el("div", "hp-s", "앞의 말은 컴퓨터 작업실에서 볼 수 있어요"));
        대.forEach(function (m) {
          var 꼴 = m.누구 === "사장님" ? " me" : m.누구 === "알림" ? " al" : m.누구 === "물음" ? " q" : m.누구 === "막힘" ? " bk" : "";      // 막힘 = 두 번 실패해 총감독(한판 방)이 받아 고치는 것
          var b = el("div", "ws-b" + 꼴, (꼴 === " al" ? "✓ " : 꼴 === " q" ? "🙋 " : 꼴 === " bk" ? "🧱 막힘 · " : "") + String(m.글 || "").replace(/\*\*/g, "").replace(/^#{1,4}\s+/gm, "").replace(/`/g, "")); if (m.때) b.appendChild(el("em", "", m.때)); 곳.appendChild(b);
        });
        if (물) {
          var q = el("div", "ws-b q", "🙋 " + 물.글), 답칸 = el("div", "ws-a");
          (물.보기 || []).forEach(function (v) { var b = el("button", "", v); b.type = "button"; b.disabled = 막; b.onclick = function () { 조심(b, function () { b.disabled = true; 보내기("말", v); }); }; 답칸.appendChild(b); });
          if (!(물.보기 || []).length) q.appendChild(el("em", "", "아래 칸에 답을 적어 주세요")); q.appendChild(답칸); 곳.appendChild(q);
        }
        st.보낸.forEach(function (m) {
          var 못 = m.상 === "못" || m.상 === "거절", b = el("div", "ws-b me " + (못 ? "x" : "w"), m.일 === "멈춤" ? "⏹ 멈춤" : m.일 === "삭제" ? "🗑 이 편 지우기" : m.일 === "새로" ? "🧹 새 대화로 시작" : m.글);
          b.appendChild(el("em", "", m.상 === "못" ? "못 보냈어요(인터넷)" : m.상 === "거절" ? "✗ " + m.까 : m.상 === "닿는중" ? "보냈어요 · 받는 것을 기다리는 중" : "보내는 중…"));
          if (못) {
            var 줄2 = el("div", "ws-a");
            if (m.상 === "못") { var 다 = el("button", "", "다시 보내기"); 다.type = "button"; 다.onclick = function () { 보내기(m.일, m.글, m); }; 줄2.appendChild(다); }
            var 지 = el("button", "", "지우기"); 지.type = "button"; 지.onclick = function () { st.보낸 = st.보낸.filter(function (y) { return y !== m; }); if (m.상 === "못") 되돌림(m); 그림(); }; 줄2.appendChild(지); b.appendChild(줄2);
          }
          곳.appendChild(b);
        });
        if (!곳.children.length) 곳.appendChild(el("div", "hp-empty", 새 ? "아래에 링크를 붙이고 「시작」 을 누르면 한판 클로드가 바로 일을 시작해요. 위에서 어디까지 됐는지 보이고, 여기서 계속 말할 수 있어요." : !st.값 ? "대화를 가져오는 중이에요" : 틀.빈 ? 틀.빈 : "아직 주고받은 말이 없어요. 아래 「맡기기」 를 누르거나 말을 적어 주세요."));
        if (밑붙) { 곳.scrollTop = 곳.scrollHeight; if (st.값) st.맨밑 = false; }
      }
      // ⏳ 지금 하는 일(12/28 v115 · 사장님 「얘가 답이 없어」 → 「뭐 하고 있는지 보이게」 · 한판 방 전함) = 대화 맨 아래 점선 말풍선 · 글만 바꿔 읽던 자리가 안 흔들림 · 연결이 끊겨 옛 값일 때는 안 보임
      var 중 = 칸.대화.querySelector(".ws-go");
      if (g.도는중 && 이) {
        var 붙음 = 칸.대화.scrollTop + 칸.대화.clientHeight >= 칸.대화.scrollHeight - 40, 중글 = "⏳ 말씀 받고 일하는 중이에요" + (g.지금 ? " · " + String(g.지금).replace(/\*\*/g, "").slice(0, 160) : "");
        if (!중) { 중 = el("div", "ws-go"); 중.appendChild(el("span")); 중.appendChild(el("em", "", "큰일은 오래 걸려요. 끝나면 여기에 답이 와요. 창을 닫아도 계속해요.")); 칸.대화.appendChild(중); }
        var 하는 = 하는줄들().filter(function (x) { return x.키 === "편:" + 갈래 + ":" + 이름 && !x.끝; })[0], 걸 = 하는 ? (하는.걸음 || []).slice(-4, -1).map(function (w) { return "✓ " + 시분(w[0]) + " " + w[1].slice(0, 80); }) : []; if (하는 && 흐른(하는)) 중글 = 중글.replace("일하는 중이에요", "일하는 중이에요 · " + 흐른(하는) + (하는.어림 ? "" : "째"));      // 12/30 v122
        if (중.firstChild.textContent !== 중글) 중.firstChild.textContent = 중글;
        if (중._걸 !== 걸.join()) { 중._걸 = 걸.join(); [].forEach.call(중.querySelectorAll("p"), function (p) { p.remove(); }); 걸.forEach(function (w) { 중.insertBefore(el("p", "", w), 중.querySelector("em")); }); }
        if (붙음) 칸.대화.scrollTop = 칸.대화.scrollHeight;
      } else if (중) 중.remove();
      var 못맡 = !!g.도는중 || 막;
      칸.맡김.style.display = 새 || 첫말 ? "none" : "";
      if (바뀜("맡김", [못맡, st.손펼, !!옵.손])) {
        칸.맡김.innerHTML = ""; var ch = el("div", "hp-chips");
        틀.맡.forEach(function (o) { var b = el("button", "hp-chip", o[0]); b.type = "button"; b.disabled = 못맡; b.onclick = function () { 두번(b, function () { b.disabled = true; 보내기(o[2] || "말", o[1]); }); }; ch.appendChild(b); });
        if (옵.손) { var h = el("button", "hp-chip" + (st.손펼 ? " on" : ""), "🛠 직접 누르기"); h.type = "button"; h.onclick = function () { st.손펼 = !st.손펼; 그림(); 칸.대화.scrollTop = 칸.대화.scrollHeight; }; ch.appendChild(h); }
        칸.맡김.appendChild(ch);
      }
      if (옵.손 && 바뀜("손", [st.손펼, st.손펼 && [x, 옵.손지문 ? 옵.손지문(x) : 0]])) { 칸.손.innerHTML = ""; 칸.손.style.display = st.손펼 ? "" : "none"; if (st.손펼) 옵.손(칸.손, x, 그림); }
      잠금();
      칸.글.placeholder = 첫말 ? "시작하는 중이에요" : g.도는중 ? "일하는 중 · 끝나면 보내기" : 새 ? "할 말이나 주제" : 틀.예;
    }
    function 잠금() {
      var 새 = 새것(), g = 감(); if (칸.보냄._한번) return;                // 「한 번 더」 를 기다리는 동안은 글자를 안 바꿈(크레딧 갈래)
      var 첫 = 방 && !g.있음 && 기다릴말();
      칸.보냄.textContent = 새 ? "🚀 시작" : 첫 ? "시작 중" : "보내기";
      칸.보냄.disabled = !!g.도는중 || 기다릴말() || !!(st.값 && st.값.오류) || !(st.글.trim() || (새 && ((st.링 || "").trim() || 스스로)));
    }
    // 📜 12/30 v119 바로굽기 종류 「역사」 = 추천에서 하나 고르면 글 칸이 채워지고 「시작」 만 누르면 됨 · 종류를 바꾸면 역사 글은 치웠다가 다시 역사로 오면 되돌림
    function 역사글() { return st.글.indexOf(추천갈래.역사.첫줄 + "\n소재: ") === 0; }
    function 역사열기() { 추천시트("역사", function () { 작업실(갈래, 이름, 옵); }, function (글) { var 쓰던 = 역사글() || st.글.indexOf(소재먼저) === 0 ? "" : st.글.trim(); st.글 = 글 + (쓰던 ? "\n" + 쓰던 : ""); st.종류 = "역사"; 작업실(갈래, 이름, 옵); 알림띠("골랐어요. 「시작」 을 누르면 만들기 시작해요."); }); }
    function 종류바뀜() {
      if (st.종류 !== "역사" && 역사글()) { st.역글 = st.글; 글바꿈(""); 알림띠("골라 둔 역사 소재는 치워 두었어요. 「역사」 로 돌아오면 다시 채워져요."); }
      else if (st.종류 === "역사" && st.역글 && !st.글.trim()) { 글바꿈(st.역글); st.역글 = ""; }
      지문.채널 = null; 그림();
    }
    function 글바꿈(v) { st.글 = v; 칸.글.value = v; 칸.글.rows = v.length > 200 ? 9 : 1; 칸.글.style.maxHeight = v.length > 200 ? "230px" : ""; }
    function 하는중세기() {                             // 「만든 편」 단추 옆 숫자 = PC 가 10분마다 실어 두는 목록에서(신호는 안 보냄) · 지금 연 방은 뺌
      목록읽기(갈래).then(function (v) {
        if (!v || !v.목록 || 닫힘) return; var 열쇠 = 갈래 + "|" + 이름;
        (S.하는중 = S.하는중 || {})[열쇠] = v.목록.filter(function (x) { var g = x.감독 || {}; return x.이름 !== 이름 && (g.도는중 || 줄선(g) || g.상태 === "손기다림" || g.상태 === "막힘" || x.굽는중); }).length; 그림();
      }).catch(function () {});
    }
    function 전체다시() { if (S.시트이름 === "작업실") 시트다시(); }
    시트((틀.그림 || "🎬") + " " + (방 && !(옵.편 && 옵.편.제목) ? "새 작업" + (문 ? " · " + 문.이름 : "") : 편이름({ 이름: (옵.편 && 옵.편.제목) || 이름 })), function (sh) {
      sh.classList.add("ws"); 지문 = {}; st.맨밑 = true;
      if (문) { 칸.위 = el("div", "ws-top"); sh.appendChild(칸.위); }
      [["흐름", "ws-flow"], ["상태", "ws-st"], ["영상", "ws-vid"], ["대화", "ws-log"], ["손", "ws-hand"], ["맡김", "ws-tools"], ["채널", "ws-ch"], ["링크", "ws-link"]].forEach(function (o) { 칸[o[0]] = el("div", o[1]); sh.appendChild(칸[o[0]]); });
      if (틀.홀) 칸.흐름.style.display = "none"; 칸.영상.style.display = 칸.손.style.display = 칸.채널.style.display = 칸.링크.style.display = "none";
      var 줄1 = el("div", "ws-in"); 칸.글 = 입력(틀.예, st.글, function (v) { st.글 = v; 잠금(); }, "area"); 칸.글.rows = 1;
      if (새것() && st.글.length > 200) { 칸.글.rows = 9; 칸.글.style.maxHeight = "230px"; }      // 추천 소재를 채워 온 때 = 읽어 보게 넓게
      칸.보냄 = 단추("보내기", "go", function () { if (칸.보냄.disabled) return; if (새것()) { (스스로 && !st.글.trim() && !(st.링 || "").trim() ? 두번 : 조심)(칸.보냄, function () { 칸.보냄._한번 = 0; 시작하기(); }, "한 번 더"); return; } if (!st.글.trim()) return; 조심(칸.보냄, function () { var v = st.글.trim(); 칸.보냄._한번 = 0; if (!v) return; st.글 = ""; 칸.글.value = ""; 보내기("말", v); }); });
      줄1.appendChild(칸.글); 줄1.appendChild(칸.보냄); sh.appendChild(줄1);
      setTimeout(그림, 0);
    }, { 끝닫기: false, 이름: "작업실", 표: "작업실|" + 키, 다시: function () { 작업실(갈래, 이름, 옵); } });
    var vv = window.visualViewport, 판0 = S.시트;
    function 글판() {                                     // 글판(키보드)이 올라오면 그만큼 시트를 올리고 위쪽을 접음
      if (!vv || !판0.isConnected) return;
      var 밑 = Math.max(0, Math.round(S.판.querySelector(".hp").getBoundingClientRect().bottom - (vv.offsetTop + vv.height)));
      판0.style.bottom = 밑 + "px"; 판0.firstChild.classList.toggle("kb", 밑 > 120); if (밑 > 120 && 칸.대화) 칸.대화.scrollTop = 칸.대화.scrollHeight;
    }
    if (vv) { vv.addEventListener("resize", 글판); vv.addEventListener("scroll", 글판); }
    S.시트뒤 = 옵.뒤 || null;
    S.시트끝 = function () { 닫힘 = true; clearTimeout(돎); if (vv) { vv.removeEventListener("resize", 글판); vv.removeEventListener("scroll", 글판); } };
    차례(); if (문) { 하는중세기(); var 세 = setInterval(function () { if (닫힘) clearInterval(세); else if (!document.hidden) 하는중세기(); }, 60000); }
  }
  function 연예숫자(x) { return [x.말이름, x.채널, x.컷 && "컷 " + x.컷, x.초 && Math.floor(x.초 / 60) + "분 " + (x.초 % 60) + "초", x.표 && "컷 표 " + x.표 + "장", x.대기실 && x.대기실.상태 && "대기실 " + x.대기실.상태].filter(Boolean).join(" · "); }

  function 연예시트(연편, 뒤) {                          // 연편 = 「만든 편」 목록에서 누른 편이면 시트 없이 그 작업실로(뒤 = 돌아갈 목록)
    var st = S.연예 = S.연예 || { 꾸러미: "", 말: "ko", 이름: "", 보냄: {}, 묻기: "" }, 그린덤 = "";
    function 그림() { if (S.시트이름 === "연예" && !치는중()) 시트다시(); else if (st.손다시) st.손다시(); }
    function 덤() { return ((S.작목 || {}).연예 || {}).덤 || null; }      // 12/27 아침 = 편 목록·꾸러미를 편칸(빠른 길)이 받음 · 전엔 「연예판」 보기가 1~5분 걸려 누를 편이 없었음(사장님 「눌러봤는데 작업실로 이동을 안 한다」)
    function 다시받기() { var 목 = (S.작목 || {}).연예; if (목) 목.알린 = 0; }
    function 일(몸, 이름표, 키) {                      // 답이 올 때까지 같은 편 단추를 감춤(두 번 눌러 두 번 들어가지 않게)
      st.보냄[키] = 이름표; st.묻기 = ""; 그림();
      하기("/api/연예", 몸, 이름표, function (답) {
        delete st.보냄[키];
        if (답 && 답.됨 && 몸.일 === "새편") st.이름 = "";
        그림(); if (답 && 답.됨) setTimeout(다시받기, 몸.일 === "새편" ? 0 : 20000);
      }).then(function (n) { if (!n) { delete st.보냄[키]; 그림(); } });
    }
    var 숫자줄 = 연예숫자, 기본길 = ["꾸러미", "대본", "목소리", "꼴 짜기", "시간표", "컷 표", "굽기", "완성"];
    function 작업실열기(x, 길) {
      if (방꼴.test(x.이름)) return 작업실("연예", x.이름, { 편: x, 뒤: 뒤 || 연예시트 });      // 새 작업방 = 시간표·컷 표 단추가 안 통함(편 이름으로만)
      작업실("연예", x.이름, { 편: x, 길: 길, 뒤: 뒤 || 연예시트, 손: function (곳, x2, 다시) { st.손다시 = 다시; 손일(곳, x2, 길); }, 손지문: function (x2) { return [st.보냄[x2.이름] || "", st.묻기]; } });
    }
    function 손일(c, x, 길) {                            // 작업실 「🛠 직접 누르기」 = 시간표 · 컷 표 · 굽기(전엔 편 카드에 바로 있던 단추)
      var n = +x.자리 || 0, 대 = (x.대기실 && x.대기실.상태) || "", 줄섬 = /대기|굽는/.test(대);
      c.appendChild(el("div", "hp-s", 숫자줄(x)));
      if (x.완성때) c.appendChild(el("div", "hp-s", "✅ 완성 " + x.완성때 + (x.완성MB ? " · " + x.완성MB + "MB" : "") + (x.썸네일 ? " · 썸네일 " + x.썸네일 + "장" : "") + " · 위의 「완성본 보기」 로 봐요"));
      function 밑(e) { e.style.marginTop = "12px"; c.appendChild(e); return e; }
      function 시트다시() { if (st.손다시) st.손다시(); }   // 이 칸만 다시 그림(쓰던 글이 안 날아가게)
      if (x.오류) 밑(el("div", "hp-s", "✗ " + x.오류));
      if (x.도는중) { 밑(el("div", "hp-s", "⏳ " + x.도는중 + " 중" + (x.끝줄 ? " · " + x.끝줄 : ""))); return c; }
      if (st.보냄[x.이름]) { 밑(el("div", "hp-s", "📨 " + st.보냄[x.이름] + " — 보냈어요. 한판의 답을 기다리는 중이에요")); return c; }
      if (n < 4) { 밑(el("div", "hp-s", "💬 " + (길[n] || "") + " — 한판 클로드에게 맡기는 단계예요. 아래 「처음부터 끝까지」 를 누르거나 말로 시켜 주세요")); return c; }
      if (줄섬) { 밑(el("div", "hp-s", "🔥 굽기 대기실에 들어가 있어요 — 「굽는 중」 탭에서 차례를 볼 수 있어요")); return c; }
      if (st.묻기 === x.이름) {
        밑(el("div", "hp-t", "컷 표는 보셨나요?"));
        c.appendChild(el("div", "hp-s", "컷 표 그림은 컴퓨터의 편 폴더에 있어요. 보신 뒤에 넣어 주세요." + (n >= 7 ? " 지금 있는 완성본은 새로 구운 것으로 바뀌어요." : "")));
        밑(줄(단추("아직이요", "sm ghost", function () { st.묻기 = ""; 시트다시(); }), 단추("봤어요 · 대기실에 넣기", "sm go", function () { 일({ 일: "굽기", 이름: x.이름 }, 편이름(x) + " 굽기", x.이름); })));
        return c;
      }
      밑(줄(단추(n === 4 ? "🧮 시간표 짜기" : "🧮 시간표 다시", n === 4 ? "sm go" : "sm", function () { 일({ 일: "짜기", 이름: x.이름 }, 편이름(x) + " 시간표", x.이름); }),
        n >= 5 ? 단추(x.표 ? "🧾 컷 표 다시" : "🧾 컷 표 만들기", n === 5 ? "sm go" : "sm", function () { 일({ 일: "표", 이름: x.이름 }, 편이름(x) + " 컷 표", x.이름); }) : null));
      if (n >= 6) 밑(단추(n >= 7 ? "🔥 다시 굽기 (대기실)" : "🔥 굽기 (대기실)", n === 6 ? "sm go" : "sm", function () { st.묻기 = x.이름; 시트다시(); }));
      return c;
    }
    if (연편 && 연편.이름) return 작업실열기(연편, (덤() || {}).단계들 || 기본길);
    시트("🌟 연예이슈 롱폼", function (sh) {
      sh.appendChild(el("div", "hp-s", "편을 누르면 작업실이 열려요. 어디까지 됐는지 보고, 한판 클로드에게 맡기거나 말할 수 있어요."));
      편칸(sh, "연예", 연예시트, true, { 숫자: 숫자줄, 열기: function (x) { 작업실열기(x, (덤() || {}).단계들 || 기본길); },
        받은뒤: function () { if (JSON.stringify(덤()) !== 그린덤 && S.시트이름 === "연예" && !치는중()) 시트다시(); } });      // 꾸러미가 바뀐 때만 「새 편」 칸을 다시 그림
      var 판 = 덤(); 그린덤 = JSON.stringify(판);
      if (!판) { sh.appendChild(단추("닫기", "ghost", 닫기)); return; }
      var 꾸 = (판.꾸러미 || []).filter(function (k) { return k.굽기됨; }).concat((판.꾸러미 || []).filter(function (k) { return !k.굽기됨; }));      // 재료까지 있는 것을 앞에(처음 골라지는 것)
      sh.appendChild(el("div", "hp-sec", "새 편"));
      if (!꾸.length) { sh.appendChild(el("div", "hp-empty", "꾸러미가 아직 없어요")); sh.appendChild(단추("닫기", "ghost", 닫기)); return; }
      if (!꾸.some(function (k) { return k.자리 === st.꾸러미; })) st.꾸러미 = 꾸[0].자리;
      var c1 = el("div", "hp-card");
      c1.appendChild(el("div", "hp-lbl", "꾸러미"));
      c1.appendChild(고름(꾸.map(function (k) { return [k.자리, (k.굽기됨 ? "" : "(재료 없음) ") + (k.제목 || k.이름)]; }), st.꾸러미, function (v) { st.꾸러미 = v; }));
      c1.appendChild(el("div", "hp-lbl", "말"));
      var 말 = 판.말 || { ko: "한국어", ja: "일본어", en: "영어" };
      c1.appendChild(나눔(Object.keys(말).map(function (k) { return [k, 말[k]]; }), st.말, function (v) { st.말 = v; 시트다시(); }));
      c1.appendChild(el("div", "hp-lbl", "편 이름"));
      c1.appendChild(입력("예: 리센느 (비우면 꾸러미 이름으로)", st.이름, function (v) { st.이름 = v; }));
      sh.appendChild(c1);
      끝단추(sh, st.보냄["새편"] ? el("div", "hp-s", "📨 새 편 — 보냈어요. 한판의 답을 기다리는 중이에요") : 단추("🌟 새 편 만들기", "go", function () {
        일({ 일: "새편", 꾸러미: st.꾸러미, 말: st.말, 이름: st.이름.trim().slice(0, 40) }, "연예이슈 새 편", "새편");
      }));
    }, { 끝닫기: false, 이름: "연예" });
  }

  // 🎬 한판 롱폼 — 한 장: ① 소재(링크·한 줄 요청) ② 고르기(길이·목소리·모양·채널 스타일) ③ 제작/예약
  var 롱길이 = [["0", "알아서"], ["6", "6분"], ["8", "8분"], ["9", "9분"], ["10", "10분"], ["12", "12분"], ["15", "15분"], ["20", "20분"], ["25", "25분"], ["30", "30분"]];
  function 롱폼시트() {
    var m = S.만; m.목길 = m.목길 || ""; m.모양 = m.모양 || "롱폼"; m.스타일 = m.스타일 || ""; var st = S.롱폼판 = S.롱폼판 || { 스: null };
    시트("🎬 한판 롱폼", function (sh) {
      sh.appendChild(el("div", "hp-s", "잘 된 영상 링크 하나, 또는 주제 한 줄이면 분석·대본·목소리·굽기까지 이어서 해요."));
      if (!S.시트돌) { 편칸(sh, "한판", 롱폼시트); sh.appendChild(el("div", "hp-sec", "새로 만들기")); }      // 작업실에서 연 「자세히 고르기」 면 만든 편은 작업실 위쪽 단추에
      sh.appendChild(걸음(1, "소재"));
      var c1 = el("div", "hp-card");
      if (!m.스타일) c1.appendChild(링크칸(m));
      c1.appendChild(입력(m.스타일 ? "주제 한 줄 (채널 스타일을 고르면 꼭 적어 주세요)" : "한 줄 요청 (없으면 비워 두세요 · 예: 일본 시청자용 · 도입 더 세게)", m.요청, function (v) { m.요청 = v; }, "area"));
      sh.appendChild(c1);
      sh.appendChild(걸음(2, "고르기", "그대로 두면 한판 설정대로"));
      var c2 = el("div", "hp-card");
      c2.appendChild(el("div", "hp-lbl", "모양")); c2.appendChild(나눔([["롱폼", "롱폼"], ["쇼츠", "쇼츠"]], m.모양, function (v) { m.모양 = v; 시트다시(); }));
      if (m.모양 === "롱폼") { c2.appendChild(el("div", "hp-lbl", "길이")); c2.appendChild(칩줄(롱길이, String(m.길이), function (v) { m.길이 = v; 시트다시(); })); }
      c2.appendChild(el("div", "hp-lbl", "목소리")); c2.appendChild(나눔([["", "설정대로"], ["TTS", "브루 자동"], ["일레븐", "일레븐랩스"]], m.목길, function (v) { m.목길 = v; 시트다시(); }));
      c2.appendChild(el("div", "hp-lbl", "채널 스타일 (없어도 됨)"));
      if (st.스 === "기다림") c2.appendChild(기다림줄("채널 스타일을 가져오는 중", true));
      else if (st.스) {
        var 끝난 = st.스.filter(function (x) { return x && x.이름 && (!x.상태 || x.상태 === "끝"); });
        c2.appendChild(칩줄([["", "안 씀"]].concat(끝난.map(function (x) { return [x.이름, x.이름]; })), m.스타일, function (v) { m.스타일 = v; 시트다시(); }));
        if (!끝난.length) c2.appendChild(el("div", "hp-s", "다 만들어진 채널 스타일이 아직 없어요 (관리 탭에서 지을 수 있어요)."));
      } else c2.appendChild(단추("🎨 채널 스타일 목록 가져오기 (1~2분)", "sm ghost", function () {
        st.스 = "기다림"; 시트다시();
        보기("/api/스타일들", "채널 스타일").then(function (j) { st.스 = Array.isArray(j) ? j : ((j && (j.목록 || j.스타일)) || []); 시트다시(); }, function (e) { st.스 = null; 알림띠(e.message); 시트다시(); });
      }));
      sh.appendChild(c2);
      sh.appendChild(걸음(3, "제작"));
      function 몸() {
        var o = { 링크: m.스타일 ? "" : m.링.trim(), 요청: m.요청.trim(), 모양: m.모양, 길이분: m.모양 === "롱폼" ? +m.길이 : 0 };
        if (m.스타일 && !o.요청) { 알림띠("채널 스타일을 고르면 주제 한 줄을 꼭 적어 주세요"); return null; }
        if (!m.스타일 && !링크인가(o.링크) && !o.요청) { 알림띠("링크나 한 줄 요청 중 하나는 넣어 주세요"); return null; }
        return o;
      }
      끝단추(sh, 단추("📅 예약에 넣기", "ghost", function () {
        var o = 몸(); if (!o) return;
        if (m.스타일 || m.목길) 알림띠("예약에는 링크·요청·길이만 들어가요(목소리·채널 스타일은 한판 설정대로)");
        명령("예약넣기", o, "예약 넣기"); m.링 = ""; m.요청 = ""; 보냄끝();
      }), 단추("🎬 제작 시작", "go", function () {
        var o = 몸(); if (!o) return;
        if (m.스타일 || m.목길) { if (m.목길) o.목소리길 = m.목길; if (m.스타일) o.스타일 = m.스타일; 하기("/api/새", o, "롱폼 제작"); }   // 목소리·스타일 칸은 이름 명령 「롱폼」 이 안 받아 쓰기 길로
        else 명령("롱폼", o, "롱폼 제작");
        m.링 = ""; m.요청 = ""; 보냄끝();
      }));
    }, { 끝닫기: false });
  }
  function 알림띠(글) { S.띠.unshift({ n: "x" + Date.now(), c: "", 이름: "알림", 상: "안됨", 글: 글, 때: Date.now() }); 띠그리기(); var x = S.띠[0]; setTimeout(function () { S.띠 = S.띠.filter(function (y) { return y !== x; }); 띠그리기(); }, 5000); }

  // 12/24 ⚡ 한 번에 굽기 = 소재 찾기 → 대본 → 목소리 → 편집까지 굽기 대기실 일감 하나(하기 /api/한번에 {갈래, 글} · 한판 방 전달)
  //   한번에켬 = 한판 서버·폰조종이 새로 켜져 이 길을 알아들을 때 true(그 전엔 단추를 아예 안 보임) · 짓는중 = 흐리게 · 꼭 = 글이 비면 안 보냄
  var 한번에켬 = true;
  var 한번에표 = {
    국뽕: { 말: "오늘 기사에서 소재를 스스로 찾아요." },
    정치썰: { 칸: "주제 (비워 두면 스스로 찾음)", 말: "최근 공공 브리핑에서 소재를 스스로 찾아요." },
    인물이슈: { 칸: "인물 이름 (비우면 뉴스에서 스스로 골라요)", 말: "사진·대본·편집까지 이어서 해요." },      // 12/26 한판 = 비워도 됨(PC 와 같게)
    동화: { 칸: "이야기 이름 (예: 해와 달이 된 오누이)", 꼭: "이야기 이름을 적어 주세요", 말: "이야기 이름 하나면 대본·그림·편집까지 이어서 해요." },
    유물: { 말: "채굴해 둔 옛 레전드 후보에서 스스로 골라요." },                      // 12/26 = 한판은 유물·감동도 됨(한번에갈래 키 「유물」·「감동」) · 「짓는중」 으로 막혀 있던 것을 풂
    감동: { 고름: ["ko", "ja", "vi", "th", "hi", "bn", "tr"], 말: "어느 나라 말로 구울지 고르면 채굴해 둔 감동 영상에서 스스로 골라요." }   // 고름 = PC 한판이 묻는 말 일곱(글 칸에 그 말 코드가 감 · 기본 ko)
  };
  // 12/26 제작길(g) = 이 갈래를 폰에서 「고르고 → 제작」 한 장으로 만들 수 있나 · 한판이 갈래마다 실어 주는 「폰」 칸이 먼저(새 갈래가 생겨도 폰 코드를 안 고침)
  //   폰 = {한번에, 칸, 꼭, 고름, 말, 틀, 예정} · 해외 쇼츠 = 링크 하나 · 「폰」 칸이 아직 없는 옛 목록이면 위 손 표(한번에표)
  function 제작길(g) {
    var 폰 = g.폰 && typeof g.폰 === "object" ? g.폰 : null;
    if (g.보기 === "해외") return { 링크: true, 말: "해외에서 터진 유튜브 쇼츠 링크 하나면 한국어·일본어 쇼츠로 만들어 채널 폰 카드로 보내요.", 틀: !폰 || 폰.틀 !== false };
    if (폰 && 폰.한번에) return 폰;
    if (폰 && Object.keys(폰).length) return null;            // 한판이 「한 번에」 를 안 연 갈래(쇼핑 = 편을 만들어 골라 굽기 · 영드 = 짓는 중)
    return (한번에켬 && 한번에표[g.키]) || null;
  }
  // 갈래별 템플릿 그림(한판 보기 /api/쇼츠틀?폰=1&갈래=<키> · 첫 + 전용 다섯 + 공통 열 · 그 갈래 장면으로 찍은 진짜 그림) — 폰에만 잠깐 담아 둠(공개 파일 ✗)
  // 12/26 06:2x 통일 템플릿(한판 방·노트북 방 전달) = 나라를 고르는 세 갈래는 「&나라=<말>」 로 그 나라 것만(안 붙이면 아홉 나라가 다 와서 390KB) · 나라가 안 맞는 꼴을 보내면 원래 꼴로 굽힘 → 고른 것도 나라마다 따로 기억
  var 나라갈래 = ["감동", "각국인물", "감동인물", "급등"], 나라이름 = { ko: "한국", ja: "일본", vi: "베트남", th: "태국", hi: "인도", bn: "방글라데시", tr: "튀르키예", eg: "이집트", sa: "사우디아라비아" }, 나라준비 = ["이집트", "사우디아라비아"];
  // 12/26 06:4x 한판 방 = 이집트(eg)·사우디(sa)·급등·스케치 코미디를 엶 · 「시험 굽기가 아직 안 끝났고 급등은 진짜 굽기를 안 해 봄」 → 한 줄로 알려 줌(한판이 끝났다고 하면 여기서 뺌)
  var 시험전 = { eg: 1, sa: 1, 급등: 1 };              // 12/27 스케치코미디 뺌 = 한판 방 「12/26 14:07 시험 편 통과」
  function 나라갈래냐(키) { return 나라갈래.indexOf(키) >= 0; }
  function 판키(키, 나라) { return 나라 && 나라갈래냐(키) ? 키 + "|" + 나라 : 키; }
  function 틀판받기(키, 나라) {
    var 모 = S.틀판 = S.틀판 || {}, k = 판키(키, 나라);
    if (모[k] || !S.통로) return;
    모[k] = "기다림";
    보기("/api/쇼츠틀?폰=1&갈래=" + 키 + (k !== 키 ? "&나라=" + 나라 : ""), "템플릿 그림", true).then(function (j) { 모[k] = j && j.템플릿 ? j : null; if (S.시트 && !치는중()) 시트다시(); }, function () { 모[k] = null; if (S.시트 && !치는중()) 시트다시(); });
  }
  // 진짜 그림이 오기 전에 보여 줄 견본 = OM2틀.js 의 색 값(한판이 받는 키와 같음) · 맨 앞 = 원래 꼴("") · 그 갈래 표가 없으면 null(= 공통 열 가지)
  var 통일갈래 = { 유물: "유물", 인물이슈: "인물이슈", 정치썰: "정치", 국뽕: "국뽕", 동화: "동화", 스케치코미디: "스케치" };
  // 12/27 밤 연예이슈 템플릿 그림 = 폰에 담아 두되 반나절 지나면 뒤에서 새로 받음(옛 칸 hw_hp_chimg_ 은 글씨체가 바뀌기 전 그림이라 버림) · 손질 = 내 템플릿 하나만 바꿔 담을 때는 받은 때를 그대로 둠
  function 채그림꺼냄(키) { try { localStorage.removeItem("hw_hp_chimg_" + 키); var v = JSON.parse(localStorage.getItem("hw_hp_chimg2_" + 키) || "null"); return v && v.그림 && v.때 ? v : null; } catch (e) { return null; } }
  function 채그림저장(키, 그림, 손질) { try { var 옛 = 손질 ? 채그림꺼냄(키) : null; localStorage.setItem("hw_hp_chimg2_" + 키, JSON.stringify({ 때: 옛 ? 옛.때 : Date.now(), 그림: 그림 })); } catch (e) {} }
  function 갈래글꼴(키) { var n = (window.HW_OM2틀 || {}).나눔; return (n && 키 !== "일본정치" && 키 !== "영드짜" && (n[통일갈래[키] || 키] || n.감동)) || null; }      // 12/27 밤 = 공통 열 가지 견본 제목은 고른 갈래의 글씨체 · 해짜와 모르는 갈래 = 감동과 같은 페이퍼로지(노트북 방이 정함) · 외국어 갈래 둘은 그대로
  function 견본목록(키, 나라) {
    var t = window.HW_OM2틀; if (!t) return null;
    var 목 = 나라갈래냐(키) ? (t.나라 || {})[나라이름[나라]] : (t.갈래 || {})[통일갈래[키]];
    if (!목 || !목.length) return null;
    if (나라갈래냐(키) || 키 === "인물이슈" || 키 === "동화" || 키 === "스케치코미디") { var 첫 = 목[0].slice(); 첫[0] = ""; 첫[1] = "OM2 템플릿"; return [첫].concat(목.slice(1)); }   // 이 갈래들은 표의 「기본」 = 한판 원래 꼴
    return [["", 키 === "국뽕" ? "지금 국뽕 꼴" : "OM2 템플릿", "지금까지 굽던 꼴 그대로"]].concat(목);
  }
  function 고른틀이름(키, 나라, 템플릿) {
    var 판 = S.틀판 && S.틀판[판키(키, 나라)], 이 = HW틀.이름(템플릿, 판 && 판.템플릿 ? 판 : null);
    return 이 || (내틀인가(템플릿) ? 채널틀이름(키, 템플릿) : ((견본목록(키, 나라) || []).filter(function (t) { return t[0] === 템플릿; })[0] || ["", 템플릿])[1]);
  }

  // 12/26 🎨 템플릿 고르고 바로 굽기(한판 방 전달 · 틀고르기.js) — 1번 = 「OM2 템플릿」(기본 · 쇼핑은 「쇼핑 확정 템플릿」) → 한판 열 가지 · 글자색·크기
  //   보내는 것 = 하기 /api/한번에 몸에 고른틀:{템플릿:"<키>", 꾸밈:{색, 크기}} · 1번 = {템플릿:"", 꾸밈:{}} · 그 일감에만 붙음(여러 편을 줄 세워도 안 섞임)
  var 틀없는갈래 = {};                               // 12/26 한판 = 국뽕도 템플릿을 고름(1번 「지금 국뽕 꼴」 + 전용 넷 + 공통 열) → 막아 둔 것을 풂 · 못 고르는 갈래는 한판 「폰.틀 false」 로 옴
  function 고른틀값(고) {
    var 틀 = { 템플릿: 고.템플릿 || "", 꾸밈: {} };
    if (틀.템플릿 && 고.색) 틀.꾸밈.색 = 고.색;
    if (틀.템플릿 && 고.크기) 틀.꾸밈.크기 = 고.크기;
    return 틀;
  }
  // 템플릿 고르기 한 묶음(제작 시트·편 굽기 시트가 같이 씀) — 가로 카드 줄 + 글자색 + 크기 + 「크게 한 장 미리 보기」
  //   고 = S.틀고름[키] {템플릿, 색, 크기, 만짐} · 만짐 = 이 화면에서 손댄 적 있음(안 댔으면 갈래에 저장해 둔 꼴 그대로 굽기)
  function 틀고름(키) { var 모음 = S.틀고름 = S.틀고름 || {}; return (모음[키] = 모음[키] || { 템플릿: "", 색: "", 크기: "" }); }
  function 틀칸(sh, 키, 색없음, 나라, 돌아) {        // 돌아 = 12/27 「템플릿 만들기·고치기」 를 하고 돌아올 시트 다시 열기             // 색없음 = 제목이 없는 갈래(AI 숏드라마 · 자막만 바뀜) → 글자색 칸 숨기고 크기만 · 나라 = 나라를 고르는 세 갈래만(말 두 글자)
    var 키나 = 판키(키, 나라), 고 = 틀고름(키나), 판 = S.틀판 && S.틀판[키나], 견본 = 판 && 판.템플릿 ? null : 견본목록(키, 나라), st = S.틀미리 = S.틀미리 || {}, 곳 = el("div"), 밑 = el("div"), 내들 = 틀목록(키, 나라).filter(function (t) { return t.내것; });
    if (견본) 견본 = 내것끼움(견본, 내들);
    if (판 && 판.템플릿) 내들.forEach(function (t) { if (!판.템플릿.some(function (y) { return y.키 === t.키; })) 판.템플릿.unshift({ 키: t.키, 이름: t.이름, 한줄: t.한줄, 나라: t.나라, 내것: true, 그림: "" }); });      // 컴퓨터에서 막 만든 것도 그림이 오기 전에 이름으로
    function 밑그리기() {
      밑.innerHTML = "";
      if (돌아) 밑.appendChild(내틀단추(키, 고.템플릿, 나라, { 색: 고.색, 크기: 고.크기 }, function (새) { if (새 !== undefined) { var ㄱ = 틀고름(키나); ㄱ.템플릿 = 새; ㄱ.색 = ㄱ.크기 = ""; ㄱ.만짐 = 1; } 돌아(); }));
      if (!고.템플릿) return;
      var 열쇠 = 키나 + "|" + 고.템플릿 + "|" + 고.색 + "|" + 고.크기, 본 = st[열쇠];
      if (본 && /^data:image\//.test(본)) { var im = el("img", "hp-pv"); im.src = 본; im.alt = "미리 보기"; 밑.appendChild(im); return; }
      밑.appendChild(단추(본 === "기다림" ? "⏳ 그리는 중이에요 (10초~1분)" : "🖼 이 꼴로 크게 한 장 미리 보기", "sm ghost", function () {      // 12/27 v104 = 「보기」 명령(1~2분) 대신 템플릿 만들기와 같은 빠른 길
        if (st[열쇠] === "기다림") return; var 꾸 = {}; if (고.색) 꾸.색 = 고.색; if (고.크기) 꾸.크기 = 고.크기;
        if (틀보냄(채키(키), { 일: "미리", 바탕: 고.템플릿, 꾸밈: 꾸 }, function (답) { st[열쇠] = (답.됨 && 답.그림) || ""; if (!st[열쇠] && !답.버림) 알림띠("미리 보기 못 가져옴 — " + (답.글 || "")); 밑그리기(); })) { st[열쇠] = "기다림"; 밑그리기(); }
      }));
    }
    HW틀.고르기(곳, 고, function () { 고.만짐 = 1; 밑그리기(); }, {
      덧: [["", 키 === "쇼핑" ? "쇼핑 확정 템플릿" : 색없음 ? "알아서" : "OM2 템플릿", 색없음 ? "앞 작품과 다르게 알아서" : "지금까지 굽던 꼴 그대로"]], 크기칸: true, 색없음: !!색없음, 색만: false, 전용: 내들.map(function (t) { return [t.키, t.이름, "내가 만든 템플릿"]; }), 판: 판 && 판.템플릿 ? 판 : null, 목록: 견본, 글꼴: 갈래글꼴(키), 색들: window.HW_OM2틀 && window.HW_OM2틀.색,
      받는중: 판 === "기다림" ? (견본 ? "지금은 색 견본이에요 · 진짜 그림을 한판에서 받는 중 (1~2분) · 지금 골라도 돼요" : "이 갈래 전용 템플릿과 진짜 그림을 한판에서 받는 중이에요 (1~2분) · 지금 골라도 돼요") : ""
    });
    sh.appendChild(곳); 밑그리기(); sh.appendChild(밑);
  }
  function 틀되나(g, 길) { return !!window.HW틀 && !틀없는갈래[g.키] && !(길 && 길.틀 === false) && !(g.폰 && g.폰.틀 === false); }

  // 🎬 쇼츠 제작 — 한 장에서 끝(12/26 사장님 「갈래를 고르고 · 템플릿을 고르고(글씨 크기·색) · 제작 누르면 끝나게」)
  //   ① 소재(갈래마다 다름 · 없으면 한판이 스스로) ② 템플릿 ③ 제작 한 번 → 굽기 대기실 · 소재를 직접 고르고 싶으면 맨 아래 「직접 고르기」
  function 제작시트(g) {
    var 길 = 제작길(g), 키 = g.키, m = S.만, 글들 = S.한번에글 = S.한번에글 || {}, 틀됨 = 틀되나(g, 길), 나라됨 = 나라갈래냐(키) && !!길.고름;
    if (길.고름 && 길.고름.indexOf(글들[키]) < 0) 글들[키] = 길.고름[0];
    function 지금나라() { var 채나 = 나라됨 && 채널나라(키); return 채나 && 길.고름.indexOf(채나) >= 0 ? 채나 : 나라됨 ? 글들[키] : ""; }      // 고른 채널에 나라가 있으면 그 나라(다시 안 물음)
    function 채널맞춤() { var 고 = 틀고름(판키(키, 지금나라())); if (!고.만짐) { 고.템플릿 = 채널꼴(키); 고.색 = 고.크기 = ""; } }
    if (틀됨) 틀판받기(키, 지금나라());
    // 12/26 06:4x 해외 쇼츠 = 링크 넣기 ↔ 「지금 급등한 것에서 스스로 고르기」(한판 방 · /api/한번에 {갈래:"급등해짜", 글:"ko"|"ja"}) · 링크가 채워진 채 열리면(스캐너·채굴에서 옴) 링크 쪽
    var 급 = S.해외급등 = S.해외급등 || { 켬: false, 말: "ko" }; if (길.링크 && 링크인가(m.링)) 급.켬 = false;
    function 스스로() { return !!길.링크 && 급.켬; }
    var 돌0 = S.다음돌 || null;                          // 채널 고치기 화면에 갔다 와도 「‹ 작업실로」 가 남게
    시트((g.아이콘 || "") + " " + 갈래이름(g), function (sh) {
      if (g.한줄) sh.appendChild(el("div", "hp-s", g.한줄));
      if (S.시트돌) sh.appendChild(el("div", "hp-s", (나라됨 ? "여기서 고른 나라와 템플릿은" : 틀됨 ? "여기서 고른 템플릿은" : "") + (나라됨 || 틀됨 ? " 「← 뒤로」 를 눌러 작업실로 돌아가 시작해도 같이 가요. " : "") + "맨 아래 「제작 시작」 은 대화 없이 바로 굽는 예전 길이에요."));
      else if (작업실키[키]) { 편칸(sh, 작업실키[키], function () { 제작시트(g); }); sh.appendChild(el("div", "hp-sec", "새로 만들기")); }      // 12/27 갈래를 누르면 만든 편·작업실이 먼저
      var n = 0; 채널맞춤();
      if (채키(키)) { sh.appendChild(걸음(++n, "채널", "안 골라도 돼요")); var 채곳 = el("div", "hp-card"); sh.appendChild(채곳); 채널줄(채곳, 키, { 뒤: function () { if (돌0) S.다음돌 = 돌0; 제작시트(g); }, 바뀜: function () { if (S.시트이름 === "제작" && !치는중()) { if (틀됨) 틀판받기(키, 지금나라()); 시트다시(); } } }); }
      if (길.링크) { var 길고 = 나눔([["", "🔗 링크 넣기"], ["1", "🔥 스스로 고르기"]], 급.켬 ? "1" : "", function (v) { 급.켬 = !!v; 시트다시(); }); 길고.style.margin = "12px 0 14px"; sh.appendChild(길고); }
      sh.appendChild(나라됨 ?걸음(++n, "나라", "이야기는 한판이 스스로 찾아요") : 걸음(++n, "소재", (길.링크 || 길.꼭) ? "" : "비워 두면 한판이 스스로"));
      var c1 = el("div", "hp-card");
      if (스스로()) c1.appendChild(나눔([["ko", "🇰🇷 한국어"], ["ja", "🇯🇵 일본어"]], 급.말, function (v) { 급.말 = v; 시트다시(); }));
      else if (길.링크) c1.appendChild(링크칸(m, "유튜브 쇼츠 링크 붙여넣기"));
      else if (나라됨 && 채널나라(키) && 지금나라() === 채널나라(키)) c1.appendChild(el("div", "hp-t", (나라이름[지금나라()] || "") + " — 고른 채널의 나라예요"));
      else if (나라됨) {
        var 나칩 = 칩줄(길.고름.map(function (k) { return [k, 나라이름[k] || 말이름[k] || k]; }), 글들[키], function (v) { 글들[키] = v; (S.고른나라 = S.고른나라 || {})[키] = 1; if (틀됨) 틀판받기(키, v); 시트다시(); }); 나칩.style.flexWrap = "wrap"; 나칩.style.overflow = "visible";
        나라준비.forEach(function (이) { if (길.고름.some(function (k) { return 나라이름[k] === 이; })) return; var c = el("button", "hp-chip", 이 + " · 준비 중"); c.type = "button"; c.style.opacity = ".45"; c.onclick = function () { 알림띠(이 + " — 한판이 아직 아랍어로 못 구워요. 이 나라는 OM2 칸에서 만들어 주세요"); }; 나칩.appendChild(c); });
        c1.appendChild(나칩);
      }
      else if (길.고름) c1.appendChild(칩줄(길.고름.map(function (k) { return [k, 말이름[k] || k]; }), 글들[키], function (v) { 글들[키] = v; 시트다시(); }));
      else if (길.칸) c1.appendChild(입력(길.칸, 글들[키] || "", function (v) { 글들[키] = v; }));
      if (스스로()) c1.appendChild(el("div", "hp-s", "해외에서 지금 급등한 쇼츠 하나를 한판이 스스로 골라 고른 말로 만들어요."));
      else if (길.말) c1.appendChild(el("div", "hp-s", 길.말));
      if (스스로() || 시험전[키] || (나라됨 && 시험전[글들[키]])) { var 시글 = el("div", "hp-s", "⚗ 한판이 아직 시험 굽기를 끝내지 않은 길이에요 — 처음엔 한 편만 만들어 보고 확인해 주세요."); 시글.style.color = "#F2BE48"; c1.appendChild(시글); }
      if (스스로() || (!길.링크 && !(g.판 || g.소재 || g.키 === "정치썰"))) { /* 직접 고를 편 목록이 폰에 없는 갈래 = 단추 없음(누르면 막다른 화면이던 것) */ }
      else if (!길.링크) { var 직 = 단추("🔎 소재를 직접 고르고 싶으면 — 편 목록 열기", "sm ghost", function () { 닫기(); 갈래상세(g); }); 직.style.marginTop = "12px"; c1.appendChild(직); }
      else { var 스 = 단추("🔭 링크가 없으면 — 스캐너에서 고르기", "sm ghost", function () { 닫기(); S.탭 = "소재"; 새로(true); }); 스.style.marginTop = "12px"; c1.appendChild(스); }
      sh.appendChild(c1);
      if (길.링크 && !스스로()) {                          // 해외 쇼츠 세 가지(PC 한판 「해외 쇼츠」 와 같은 칸 = 고름 목록) · 손댄 것만 보냄 · 시트를 새로 열어도 고른 채
        var 해 = S.해외고름 = S.해외고름 || { 형: "대본", 반전: false, 한국만: false };
        sh.appendChild(걸음(++n, "만드는 방식")); var c0 = el("div", "hp-card");
        c0.appendChild(나눔([["대본", "📖 내내 더빙"], ["영상", "🎬 짧은 자막"]], 해.형, function (v) { 해.형 = v; 시트다시(); }));
        c0.appendChild(el("div", "hp-lbl", "더 고르기 (안 골라도 돼요)")); var 해칩 = el("div", "hp-chips"); 해칩.style.flexWrap = "wrap"; 해칩.style.overflow = "visible";
        [["반전", "🔄 좌우 반전"], ["한국만", "🇰🇷 한국판만"]].forEach(function (x) { var c = el("button", "hp-chip" + (해[x[0]] ? " on" : ""), x[1]); c.type = "button"; c.onclick = function () { 해[x[0]] = !해[x[0]]; 시트다시(); }; 해칩.appendChild(c); });
        c0.appendChild(해칩); sh.appendChild(c0);
      }
      if (틀됨) { sh.appendChild(걸음(++n, "템플릿", (나라됨 ? (나라이름[지금나라()] || "") + " 템플릿 · " : "") + "글자색 · 크기까지")); 틀칸(sh, 키, false, 지금나라(), function () { if (돌0) S.다음돌 = 돌0; 제작시트(g); }); }
      else if (틀없는갈래[키]) { sh.appendChild(걸음(++n, "템플릿")); sh.appendChild(el("div", "hp-s", "이 갈래는 제목 색과 꼴이 정해져 있어요. 고를 것 없이 바로 제작하면 돼요.")); }
      sh.appendChild(걸음(++n, "제작", "누르면 굽기 대기실로 · 「굽는 중」 에서 뺄 수 있어요"));
      끝단추(sh, 단추("🎬 제작 시작", "go", function () {
        var 채일 = 채키(키) && 채널통(채키(키)).일; if (채일 && !채일.보냄) return 알림띠("고른 채널을 보내는 중이에요 — 2~3초 뒤에 다시 눌러 주세요");
        var 글 = (글들[키] || "").trim(), 고 = 틀고름(판키(키, 지금나라()));
        if (스스로()) {
          var 급몸 = { 갈래: "급등해짜", 글: 급.말 }; if (틀됨 && 고.만짐) 급몸.고른틀 = 고른틀값(고);
          하기("/api/한번에", 급몸, "해외 쇼츠 스스로 고르기");
        } else if (길.링크) {
          if (!링크인가(m.링)) return 알림띠("링크를 먼저 넣어 주세요");
          var 링 = m.링.trim();
          // 12/26 한판 방 = 해외 쇼츠도 그 편에만 꼴이 붙는 길을 엶 → 이름 명령 「해짜」 {링크, 고른틀} 한 번(저장값은 안 바꿈 · 두 편을 이어 시켜도 안 섞임) · 손 안 댔으면 고른틀을 안 보냄(저장해 둔 꼴)
          var 해몸 = { 링크: 링 }, 고목 = [], 해2 = S.해외고름 || {};
          if (해2.반전) 고목.push("반전"); if (해2.한국만) 고목.push("한국만"); if (해2.형 === "영상") 고목.push("형=영상");   // 대본형은 기본이라 안 보냄
          if (고목.length) 해몸.고름 = 고목; if (틀됨 && 고.만짐) 해몸.고른틀 = 고른틀값(고);
          명령("해짜", 해몸, "해외 쇼츠 제작");
          m.링 = "";
        } else {
          if (길.꼭 && !글) return 알림띠(길.꼭);
          if (나라됨) 글 = 지금나라();
          var 몸 = { 갈래: 키, 글: 글 }; if (틀됨 && (고.만짐 || !채널꼴(키))) 몸.고른틀 = 고른틀값(고);      // 12/27 채널에 정해 둔 템플릿이 있고 여기서 손대지 않았으면 안 보냄(한판이 저장해 둔 채널 꼴 그대로 · 보내면 덮임)
          하기(길.길 || "/api/한번에", 몸, 갈래이름(g) + " 제작");
          if (!길.고름) 글들[키] = "";
        }
        보냄끝();
      }));
    }, { 끝닫기: false, 이름: "제작" });
  }

  // 쇼츠 갈래 하나를 누르면: 한 번에 만들 수 있는 갈래 = 제작 시트 · 그 밖 = 그 갈래 판(편 만들기 → 편 목록 → 굽기) · 준비 중 = 안내 + 소재 찾기
  // 12/26 화면에 보이는 갈래 이름 = 한판이 준 「짧은이름」 · 없으면 긴 이름에서 괄호 앞까지(옛 목록이 폰에 남아 있을 때)
  function 갈래이름(g) { return g.짧은이름 || String(g.이름 || g.키 || "").split(" (")[0]; }
  function 갈래시트(g) {                                 // 12/27 갈래를 누르면 바로 작업실 · 작업실이 없는 갈래(게시물)와 준비 중 갈래는 예전 화면 그대로
    var 키 = 작업실키[g.키];
    if (키 && (g.상태 === "굽기" || g.보기 === "숏드라마")) return 작업열기(g.키, 키, 갈래이름(g), g.폰 && g.폰.작업실 && !제작길(g) ? null : function () { 만들기시트(g); }, g);      // 작업실로만 만드는 갈래(역사쇼츠) = 「자세히」 없음
    return 만들기시트(g);
  }
  function 만들기시트(g) {
    if (g.보기 === "숏드라마") return 숏드라마시트(g);
    if (g.상태 === "굽기" && 제작길(g)) return 제작시트(g);
    return 갈래상세(g);
  }
  function 해외갈래() {
    var 갈 = 쇼츠목록();
    return 갈.filter(function (x) { return x.보기 === "해외"; })[0] || 기본갈래[0];
  }
  function 갈래상세(g) {
    if (g.보기 === "해외") return 제작시트(g);
    if (g.판 === "채굴") return 채굴시트(g);
    if (g.판 && 본부길[g.판]) return 본부시트(g.판, (g.아이콘 || "") + " " + 갈래이름(g), g);
    if (g.키 === "정치썰" || g.키 === "정치") return 본부시트("정치", "🏛 정치 쇼츠", g);      // 12/23 사장님 「정치프리셋도 만들고 폰에도 추가」
    시트((g.아이콘 || "") + " " + 갈래이름(g), function (sh) {
      if (g.한줄) sh.appendChild(el("div", "hp-s", g.한줄));
      편칸(sh, 작업실키[g.키], function () { 갈래상세(g); });
      if (g.상태 === "굽기") sh.appendChild(카드("🖥 PC 한판에서 굽는 갈래", "편을 고르는 화면은 PC 한판에 있어요. 폰에서는 소재 찾기까지 돼요.", ""));
      else sh.appendChild(카드("🔧 준비 중", (g.폰 && g.폰.예정) || "PC 한판에서 이 갈래의 굽는 길을 아직 짓고 있어요. 지금은 소재 찾기까지만 돼요.", "hot"));
      if (g.소재) sh.appendChild(단추("🔎 " + g.소재 + " 소재 찾기", "go", function () { 닫기(); 벤치시트(g.소재); }));
    });
  }
  function 해외시트(g) { return 제작시트(g || 해외갈래()); }      // 스캐너·채굴 결과의 「해외 쇼츠로」 도 같은 제작 시트(링크가 채워진 채 → 템플릿 → 제작)
  // 🎭 AI 숏드라마 — 한판 「숏드라마판」 을 가져와 작품 줄을 보여 주고, 새 작품은 소재 한 줄로 시작(콘티까지 스스로 · 영상은 컴퓨터에서 이어서)
  function 숏드라마시트(g) {
    var st = S.숏드 = S.숏드 || { 판: null, 종류: "소재", 길이: "90", 이름: "", 글: "" };
    function 가져오기() { st.판 = "기다림"; 시트다시(); 보기("/api/숏드라마판", "AI 숏드라마 판").then(function (j) { st.판 = j || {}; 시트다시(); }, function (e) { st.판 = null; st.못 = e.message; 시트다시(); }); }
    시트("🎭 AI 숏드라마", function (sh) {
      sh.appendChild(el("div", "hp-s", (g && g.폰 && g.폰.말) || "소재 한 줄이면 기획안 → 이야기 → 대본 → 콘티까지 스스로 해요. 영상은 컴퓨터에서 이어서 만들어요."));
      if (!S.시트돌) { 편칸(sh, "숏드라마", function () { 숏드라마시트(g); }); sh.appendChild(el("div", "hp-sec", "새로 만들기")); }
      var 채곳 = el("div", "hp-card"); 채곳.appendChild(el("div", "hp-lbl", "채널")); sh.appendChild(채곳); 채널줄(채곳, "숏드라마", { 뒤: function () { 숏드라마시트(g); } });
      sh.appendChild(걸음(1, "소재"));
      var c1 = el("div", "hp-card");
      c1.appendChild(나눔([["소재", "소재 한 줄"], ["대본", "다 쓴 대본"]], st.종류, function (v) { st.종류 = v; 시트다시(); }));
      c1.appendChild(입력("작품 이름 (없으면 비워 두세요)", st.이름, function (v) { st.이름 = v; }));
      c1.appendChild(입력(st.종류 === "대본" ? "다 쓴 대본을 붙여넣기 (2,000자 안)" : "소재 한 줄 (예: 상견례 자리에서 예비 시어머니가…)", st.글, function (v) { st.글 = v; }, "area"));
      sh.appendChild(c1);
      sh.appendChild(걸음(2, "길이"));
      sh.appendChild(나눔([["60", "1분"], ["90", "1분 30초"], ["120", "2분"], ["150", "2분 30초"]], st.길이, function (v) { st.길이 = v; 시트다시(); }));
      // 12/26 한판 = 숏드라마 전용 자막 꼴 다섯(풀화면 · 제목 없음 → 글자색 칸 없이 크기만) · 「새로」·「마무리」 몸에 고른틀을 같이 보내면 그 작품에 적혀 마무리까지 이어짐
      var 드틀 = !!window.HW틀, 드고 = 틀고름("숏드라마");
      if (드틀) {
        var 드판 = S.틀판 && S.틀판.숏드라마, 드있 = 드판 === "기다림" || (드판 && 드판.템플릿);
        sh.appendChild(걸음(3, "자막 꼴", "안 고르면 알아서"));
        if (드있) 틀칸(sh, "숏드라마", true, "", function () { 숏드라마시트(g); });
        else sh.appendChild(단추("🎨 자막 꼴 다섯 가지 가져오기 (1~2분)", "sm ghost", function () { 틀판받기("숏드라마"); 시트다시(); }));
      }
      function 드실음(o) { if (드틀 && 드고.만짐) o.고른틀 = 고른틀값(드고); return o; }
      sh.appendChild(걸음(드틀 ? 4 : 3, "제작", "아래 금색 단추"));
      // 한판 「숏드라마판」 = {작품:[{이름,단계,길이,기획안,이야기판,도는중,오류,곡들,내곡,기록}], 소재후보:[{제목,소재,첫말,뒤집는것,끝말}], 소재도는중} · 일 = 새로·선택·승인·수정·이어·마무리·소재후보·올릴글·곡고르기
      function 일(몸, 이름표) { 하기("/api/숏드라마", 몸, 이름표, function () { setTimeout(가져오기, 60000); }); }
      function 글로(v) { return Array.isArray(v) ? v.map(글로).join(" · ") : v && typeof v === "object" ? Object.keys(v).map(function (k) { return 글로(v[k]); }).join(" · ") : String(v == null ? "" : v); }
      var 판 = st.판 && st.판 !== "기다림" ? st.판 : null;
      sh.appendChild(el("div", "hp-sec", "만든 작품 · 소재 후보"));
      if (st.판 === "기다림") sh.appendChild(기다림줄("한판에서 가져오는 중"));
      else if (!판) { if (st.못) sh.appendChild(el("div", "hp-s", st.못)); sh.appendChild(단추("📥 작품 줄 · 소재 후보 가져오기 (1~2분)", "sm ghost", 가져오기)); }
      else {
        (판.작품 || []).slice(0, 20).forEach(function (x) {
          var c = 카드(x.이름, (x.단계 || "시작") + (x.길이 ? " · " + x.길이 + "초" : "") + (x.도는중 ? " · ⏳ 일하는 중" : ""), x.도는중 ? "run" : (x.기획안 || x.이야기판) ? "hot" : "");
          if (x.도는중) { if ((x.기록 || []).length) c.appendChild(el("div", "hp-s", x.기록[x.기록.length - 1])); sh.appendChild(c); return; }
          if (x.오류) c.appendChild(el("div", "hp-s", "✗ " + x.오류));
          if (x.기획안) {
            c.appendChild(el("div", "hp-lbl", "기획안을 골라 주세요"));
            x.기획안.forEach(function (a, i) {
              var p = el("button", "hp-pick"); p.type = "button"; p.appendChild(el("b", "", (i + 1) + "번 · " + (a.제목 || a.결말형 || "")));
              p.appendChild(el("span", "", "인물 " + 글로(a.인물) + " / 갈등 " + 글로(a.갈등) + " / 끝 " + (a.결말형 || "")));
              p.onclick = function () { 두번(p.firstChild, function () { 일({ 일: "선택", 이름: x.이름, 번호: i + 1 }, x.이름 + " 기획안 " + (i + 1) + "번"); }); };
              c.appendChild(p);
            });
          } else if (x.이야기판) {
            ["기", "승", "전", "결"].forEach(function (k) { if (x.이야기판[k]) c.appendChild(el("div", "hp-s", k + " · " + 글로(x.이야기판[k]))); });
            st.고칠 = st.고칠 || {};
            var 고 = 입력("고칠 점 (있을 때만 적어 주세요)", st.고칠[x.이름] || "", function (v) { st.고칠[x.이름] = v; }); 고.style.marginTop = "10px"; c.appendChild(고);
            c.appendChild(줄(단추("👍 좋아, 대본 써 줘", "sm go", function () { 일({ 일: "승인", 이름: x.이름 }, x.이름 + " 이야기 승인"); }),
              단추("✏ 고칠 점 보내기", "sm", function () { var g2 = (st.고칠[x.이름] || "").trim(); if (!g2) return 알림띠("고칠 점을 적어 주세요"); 일({ 일: "수정", 이름: x.이름, 글: g2.slice(0, 1000) }, x.이름 + " 고칠 점"); st.고칠[x.이름] = ""; })));
          } else if (x.단계 === "생성 승인") {
            c.appendChild(el("div", "hp-s", "대본·콘티·컷 준비 끝. 영상 만들기는 힉스필드 크레딧이 들어 컴퓨터의 클로드 대화에서 사장님 승인 뒤에 해요."));
            var 복 = 단추("📋 클로드에게 할 말 복사", "sm ghost", function () { 복사("AI숏드라마 「" + x.이름 + "」 이어서 만들어 줘. 크레딧이 얼마나 드는지 먼저 알려 줘."); }); 복.style.marginTop = "10px"; c.appendChild(복);
          } else if (/합본|화면 확대/.test(x.단계 || "")) { var 마 = 단추("🎬 마무리 (확대·자막·음악)", "sm go", function () { 일(드실음({ 일: "마무리", 이름: x.이름 }), x.이름 + " 마무리"); }); 마.style.marginTop = "10px"; c.appendChild(마); }
          else if (x.단계 !== "완료") { var 이 = 단추("▶ 이어서", "sm go", function () { 일({ 일: "이어", 이름: x.이름 }, x.이름 + " 이어서"); }); 이.style.marginTop = "10px"; c.appendChild(이); }
          if (/합본|화면 확대|완료/.test(x.단계 || "")) {
            var r = 줄(단추("📝 올릴 글 짓기", "sm", function () { 일({ 일: "올릴글", 이름: x.이름 }, x.이름 + " 올릴 글"); })); r.style.marginTop = "10px"; c.appendChild(r);
            if ((x.곡들 || []).length) { c.appendChild(el("div", "hp-lbl", "배경 곡")); c.appendChild(칩줄([["", "우리 곡"]].concat(x.곡들.map(function (q, i) { return [q, "새 곡 " + (i + 1)]; })), x.내곡 || "", function (v) { 일({ 일: "곡고르기", 이름: x.이름, 곡: v }, x.이름 + " 곡 고르기"); })); }
            if (x.올릴글 && (x.올릴글.짝 || []).length) x.올릴글.짝.forEach(function (짝, i) { var 제 = 짝.제목 || 글로(짝); var b2 = 단추("📋 제목 " + (i + 1) + " 복사 — " + String(제).slice(0, 24), "sm ghost", function () { 복사(String(제)); }); b2.style.marginTop = "8px"; c.appendChild(b2); });
          }
          sh.appendChild(c);
        });
        if (!(판.작품 || []).length) sh.appendChild(el("div", "hp-empty", "아직 만든 작품이 없어요"));
        var 후 = 판.소재후보 || [];
        if (후.length) { sh.appendChild(el("div", "hp-sec", "소재 후보 ")); sh.lastChild.appendChild(el("i", "", (판.소재후보때 || "") + " · 누르면 위 칸에 채워져요")); }
        후.slice(0, 12).forEach(function (c0) {
          var p = el("button", "hp-pick"); p.type = "button"; p.appendChild(el("b", "", (c0.갈래 ? "[" + c0.갈래 + "] " : "") + (c0.제목 || ""))); p.appendChild(el("span", "", c0.소재 || ""));
          p.onclick = function () { st.종류 = "소재"; st.이름 = c0.제목 || ""; st.글 = (c0.소재 || "") + String.fromCharCode(10) + "(첫 말 후보: " + (c0.첫말 || "") + " · 뒤집는 것: " + (c0.뒤집는것 || "") + " · 끝 말 후보: " + (c0.끝말 || "") + ")"; 시트다시(); S.시트.querySelector(".hp-sheet").scrollTop = 0; };
          sh.appendChild(p);
        });
        sh.appendChild(줄(단추(판.소재도는중 ? "⏳ 후보 뽑는 중…" : "💡 소재 후보 새로 뽑기", "sm", function () { if (!판.소재도는중) 일({ 일: "소재후보" }, "소재 후보 뽑기"); }), 단추("↻ 다시 가져오기", "sm ghost", 가져오기)));
      }
      끝단추(sh, 단추("🎬 제작 시작", "go", function () {
        var 글 = st.글.trim(); if (!글) return 알림띠(st.종류 === "대본" ? "대본을 붙여넣어 주세요" : "소재를 한 줄 적어 주세요");
        if (글.length > 1700) return 알림띠("폰에서는 1,700자까지예요 — 긴 대본은 컴퓨터 한판에서 넣어 주세요");
        하기("/api/숏드라마", 드실음({ 일: "새로", 종류: st.종류, 글: 글, 길이: +st.길이, 제목: st.이름.trim().slice(0, 40) }), "AI 숏드라마 제작", function (답) { if (답 && 답.됨) { st.글 = ""; st.이름 = ""; setTimeout(가져오기, 60000); } });
        알림띠("보냈어요 — 기획안 셋이 나오면 이 화면에서 골라요 (몇 분)");
      }));
    }, { 끝닫기: false });
    if (!st.판 && S.통로) 가져오기();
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
    var 틀키 = (g && g.키 && 틀되나(g) && 본부길[키][1]) ? g.키 : "";      // 템플릿을 고를 수 있는 갈래(쇼핑·인물이슈·감동·정치썰·영드짜) · 게시물은 영상이 아님
    function 틀나() { return 나라갈래냐(틀키) ? (st.틀나라 || "ko") : ""; }      // 나라 감동 편 = 템플릿도 나라마다 다름(편의 나라와 같은 나라에서 골라야 그 꼴로 굽힘)
    function 넣기(sh, p, 몸, 빔) {
      // 12/26 편 줄의 굽기에도 위에서 고른 템플릿을 실음(고른틀 · 한판 서버가 모든 쓰기 길에서 받아 그 일감에만 붙임) · 손대지 않았으면 안 실음 = 갈래에 저장해 둔 꼴
      function 틀실음(o) { var 고 = 틀키 && 틀고름(판키(틀키, 틀나())); if (고 && 고.만짐) o.고른틀 = 고른틀값(고); return o; }
      var r = 줄(단추("🔥 굽기 넣기", "sm go", function () { var b = this; 두번(b, function () { if (빔) 알림띠("⚠ 사진 권리·인물확인 칸이 비어 있어 판정 보류가 될 수 있어요"); 몸.마른 = false; 하기(본부길[키][1], 틀실음(몸), "굽기 대기실에 넣기"); }); }),
        단추("🧪 마른 굽기", "sm", function () { var m2 = {}; for (var k in 몸) m2[k] = 몸[k]; m2.마른 = true; 하기(본부길[키][1], 틀실음(m2), "마른 굽기 넣기"); }));
      r.style.marginTop = "10px"; return r;
    }
    시트(이름, function (sh) {
      if (!S.시트돌 && 작업실키[(g && g.키) || 키]) { 편칸(sh, 작업실키[(g && g.키) || 키], function () { 본부시트(키, 이름, g); }); sh.appendChild(el("div", "hp-sec", "소재 찾기 · 굽기")); }
      if (채키((g && g.키) || 키)) { var 채곳 = el("div", "hp-card"); 채곳.appendChild(el("div", "hp-lbl", "채널")); sh.appendChild(채곳); 채널줄(채곳, (g && g.키) || 키, { 뒤: function () { 본부시트(키, 이름, g); } }); }
      if (틀키) {                                 // 🎨 이 갈래 편을 구울 때 쓸 템플릿(접어 둠 · 펼쳐서 고르면 아래 「굽기 넣기」 에 실림)
        var 고0 = 틀고름(판키(틀키, 틀나())), 틀이름 = 고0.만짐 ? (고0.템플릿 ? (틀나() ? 나라이름[틀나()] + " " : "") + 고른틀이름(틀키, 틀나(), 고0.템플릿) + (고0.색 ? " · " + 고0.색 : "") + (고0.크기 ? " · " + 고0.크기 : "") : "기본 템플릿") : "저장해 둔 꼴 그대로";
        sh.appendChild(단추((st.틀펼 ? "▾ " : "▸ ") + "🎨 템플릿 — " + 틀이름, "sm ghost", function () { st.틀펼 = !st.틀펼; if (st.틀펼) 틀판받기(틀키, 틀나()); 시트다시(); }));
        if (st.틀펼) {
          var 틀곳 = el("div", "hp-card");
          if (틀나()) {
            틀곳.appendChild(el("div", "hp-s", "굽는 편과 같은 나라를 골라 주세요 · 나라가 다르면 원래 꼴로 구워져요"));
            var 틀칩 = 칩줄(Object.keys(나라이름).map(function (k) { return [k, 나라이름[k]]; }), 틀나(), function (v) { st.틀나라 = v; 틀판받기(틀키, v); 시트다시(); }); 틀칩.style.flexWrap = "wrap"; 틀칩.style.overflow = "visible"; 틀곳.appendChild(틀칩);
          }
          틀칸(틀곳, 틀키, false, 틀나(), function () { 본부시트(키, 이름, g); }); sh.appendChild(틀곳);
        }
      }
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
    // ①-2 이야기 결 · 골든타임 칩(12/26 PC 스캐너와 같게) — 골든 = 한판 숏츠스캐너.골든 과 같은 셈(올린 지 24~96시간 · 조회 100만↑ 또는 시간당 1만↑)
    function 골든인가(x) { var 시 = 숫자(x.시간), 조 = 숫자(x.조회); return 시 >= 24 && 시 <= 96 && (조 >= 1e6 || 조 / 시 >= 1e4); }
    var 나라것 = 모두.filter(function (x) { return !s.나라 || 곳(x) === s.나라; }), 결셈 = {}, 골수 = 0;
    나라것.forEach(function (x) { if (x.결) 결셈[x.결] = (결셈[x.결] || 0) + 1; if (골든인가(x)) 골수++; });
    var 결들 = Object.keys(결셈).sort(function (a, c) { return 결셈[c] - 결셈[a]; });
    if (s.결 && !결셈[s.결]) s.결 = ""; if (s.골든 && !골수) s.골든 = false;
    if (결들.length > 1 || 골수) {
      var kc = el("div", "hp-chips");
      if (골수) { var 골 = el("button", "hp-chip" + (s.골든 ? " on" : ""), "⏰ 골든타임 " + 골수); 골.type = "button"; 골.onclick = function () { s.골든 = !s.골든; s.몇 = 50; 새로(true); }; kc.appendChild(골); }
      if (결들.length > 1) [""].concat(결들).forEach(function (k) { var c = el("button", "hp-chip" + (k === (s.결 || "") ? " on" : ""), k ? k + " " + 결셈[k] : "이야기 전부"); c.type = "button"; c.onclick = function () { s.결 = k; s.몇 = 50; 새로(true); }; kc.appendChild(c); });
      b.appendChild(kc);
    }
    b.appendChild(입력("🔍 제목·뜻·채널로 찾기", s.찾 || "", function (v) { s.찾 = v; s.몇 = 50; 목록(); }));   // 치는 대로 목록만 다시 그림(자판이 안 닫힘)
    // ② 차례 고르기 ③ 만든 것 숨기기
    b.appendChild(나눔([["배수", "🔥 급등 배수"], ["조회", "👁 조회"], ["최신", "🕐 최신"]], s.차례, function (v) { s.차례 = v; s.몇 = 50; S.스크롤["소재"] = 0; 새로(true); }));
    var 만든수 = 모두.filter(function (x) { return x.만듦; }).length;
    if (만든수) { var 숨 = 단추(s.숨김 ? "👁 만든 것도 보기 (" + 만든수 + "개 숨김)" : "🙈 이미 만든 것 숨기기 (" + 만든수 + "개)", "sm", function () { s.숨김 = !s.숨김; 새로(true); }); 숨.style.margin = "8px 0"; b.appendChild(숨); }
    var 곳간 = el("div"); b.appendChild(곳간);
    function 목록() { 곳간.innerHTML = ""; 목록그리기(곳간); }
    function 목록그리기(b) {
    var 낱 = String(s.찾 || "").trim().toLowerCase();
    var 목 = 나라것.filter(function (x) { return !(s.숨김 && x.만듦) && (!s.결 || x.결 === s.결) && (!s.골든 || 골든인가(x)) && (!낱 || [x.제목, x.원제, x.뜻, x.채널].join(" ").toLowerCase().indexOf(낱) >= 0); });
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
    if (목.length > s.몇) b.appendChild(단추("더 보기 (" + (목.length - s.몇) + "개 남음)", "", function () { s.몇 += 50; 목록(); }));
    }
    목록();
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
      if (꼴 === "쇼츠") sh.appendChild(단추("🌏 이걸로 해외 쇼츠 만들기", "go", function () { S.만.링 = 주소; 닫기(); 해외시트(); }));   // 링크가 채워진 제작 시트(방식 · 템플릿 · 제작)
      else sh.appendChild(단추("🎬 이걸로 롱폼 만들기", "go", 가("롱폼", { 링크: 주소, 요청: "", 길이분: 10, 모양: "롱폼" }, "롱폼 시작")));
      sh.appendChild(줄(
        단추("⚡ 바로굽기로", "sm", function () { 닫기(); 바로열기(주소); }),   // 12/26 = 만들기 탭으로만 가고 바로굽기 시트가 안 열리던 것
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
    // 12/26 사장님 「오래 멈춘 편 5편은 어떻게 폰에서 삭제?」 → 여기서 바로 휴지통으로(한 편씩 · 모두 한 번에 · 두 번 눌러야 감 · 한판 휴지통이라 「관리 → 휴지통」 에서 되살릴 수 있음)
    var 치움 = S.휴지보냄 = S.휴지보냄 || {};          // 방금 휴지통으로 보낸 편은 한판 답이 오기 전에도 목록에서 가림
    var 작업 = 모든작업.filter(function (p) { return !묵음(p) && !치움[p.id]; }).slice(0, 8), 옛작업 = 모든작업.filter(function (p) { return 묵음(p) && !치움[p.id]; });
    if (작업.length) { b.appendChild(el("div", "hp-sec", "만드는 중인 편")); 작업.forEach(function (p) { b.appendChild(편카드(p)); }); }
    if (옛작업.length) {
      b.appendChild(el("div", "hp-sec", "오래 멈춘 편 ")); b.lastChild.appendChild(el("i", "", 옛작업.length + "개 · 사흘 넘게 그대로"));
      if (S.옛편보기) 옛작업.slice(0, 20).forEach(function (p) {
        b.appendChild(편카드(p));
        var 휴 = 단추("🗑 이 편 휴지통으로", "sm ghost", function () { 두번(this, function () { 치움[p.id] = 1; 하기("/api/휴지", { id: p.id }, "휴지통으로"); 새로(true); }); });
        휴.style.cssText = "margin:-4px 0 12px auto;display:block"; b.appendChild(휴);
      });
      var 옛줄 = 줄(단추(S.옛편보기 ? "접기" : "오래 멈춘 편 " + 옛작업.length + "개 보기", "sm", function () { S.옛편보기 = !S.옛편보기; 새로(true); }),
        단추("🗑 " + 옛작업.length + "개 모두 휴지통으로", "sm red", function () {
          두번(this, function () {
            var 묶 = 옛작업.slice(0, 20);
            묶.forEach(function (p, i) { 치움[p.id] = 1; setTimeout(function () { 하기("/api/휴지", { id: p.id }, "휴지통으로 " + (i + 1) + "/" + 묶.length); }, i * 1500); });
            알림띠(묶.length + "편을 휴지통으로 보내요 — 되살리기는 「관리 → 휴지통」"); 새로(true);
          });
        }));
      b.appendChild(옛줄);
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
  function 두번(b, 함, 글) { if (b._한번) { 함(); return; } b._한번 = 1; var 옛 = b.textContent; b.textContent = 글 || "한 번 더 누르면 실행"; setTimeout(function () { b._한번 = 0; b.textContent = 옛; }, 3500); }

  // ══ ④ 다 된 것 (편 목록 · 편 화면) ══
  function 편이름(p) { return String(p.이름 || p.id || "").replace(/_/g, " "); }
  function 편카드(p) {
    var c = el("button", "hp-card" + (p.기다림 ? " hot" : "")); c.type = "button"; c.style.cssText = "display:block;width:100%;text-align:left;color:inherit;font:inherit;cursor:pointer";
    if (p.기다림) c.appendChild(el("div", "hp-lbl", "✋ 사장님 차례 — " + (typeof p.기다림 === "string" ? p.기다림 : (p.기다림.종류 || "확인 기다림"))));
    c.appendChild(el("div", "hp-t", 편이름(p))); c.appendChild(el("div", "hp-s", (p.모양 || "") + " · " + String(p.때 || "").slice(5) + (p.다됨 ? " · ✅ 완성" : " · 만드는 중")));
    c.onclick = function () { 편시트(p); }; return c;
  }
  // ── ⏳ 맨 밑 「지금 하는 일」 띠 (12/30 v122 · 사장님 「소재찾기나 대기가 긴 작업들은 어떤 작업을 하고 있는지 밑에 표시가 되게 해줘」) ──
  //   값 = 다리 칸 「하는일|*목록」(PC 폰작업실.py 하는일들 · 폰이 보는 동안 4초마다) · 띠를 누르면 지난 걸음 · 도는 일이 없으면 띠도 없음
  function 하는줄들() { var L = (S.하는 && S.하는.줄) || [], 끔 = S.하는끔 || {}; return L.filter(function (x) { return !(x.끝 && 끔[x.키 + x.끝]); }); }
  function 하는급() { S.하는급 = Date.now(); setTimeout(하는받기, 1500); }      // 폰에서 막 시킨 때 = 곧바로 봄
  function 흐른(x) {
    var 초 = Math.max(0, Math.round(((x.끝 || Date.now()) - x.처음) / 1000)), 글 = 초 < 60 ? 초 + "초" : 초 < 3600 ? Math.floor(초 / 60) + "분 " + 초 % 60 + "초" : Math.floor(초 / 3600) + "시간 " + Math.floor(초 % 3600 / 60) + "분";
    return x.어림 ? (초 < 60 ? "" : (초 < 3600 ? Math.floor(초 / 60) + "분" : 글) + " 넘게") : 글;
  }
  function 시분(t) { var d = new Date(t); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
  function 하는칸() { var d = el("div", "hp-job"); d._지문 = ""; 하는그림(d); return d; }
  function 하는그림(d) {
    var 추창 = S.시트이름 === "추천" && S.추천띠 && S.시트 && S.시트.contains(d), L = 추창 ? S.추천띠(하는줄들()) : 하는줄들(), 첫 = L[0], 늦 = S.하는 && Date.now() - S.하는.때 > 180000 && !(첫 && 첫.폰); if (!첫 || (늦 && Date.now() - S.하는.때 > 900000)) { d.style.display = "none"; d._지문 = ""; return; }
    var 새 = JSON.stringify([L, !!S.하는펼, 늦]), 시 = d.querySelector(".jb-m time"); if (새 === d._지문) { if (시 && 첫.꼴 !== "물음" && 첫.꼴 !== "쉼") 시.textContent = 흐른(첫); [].forEach.call(d.querySelectorAll(".jb-t"), function (t) { t.textContent = t._글(); }); return; }
    var 전 = d.querySelector(".jb-l"), 자리 = 전 ? 전.scrollTop : 0; d._지문 = 새; d.style.display = ""; d.innerHTML = ""; d.className = "hp-job" + (첫.끝 || 첫.꼴 === "쉼" ? " e" : 첫.꼴 === "일" ? "" : " w");
    var m = el("button", "jb-m"), 가 = el("div"), 끝칸 = el("em"), 단 = /\((\d)\/(\d)/.exec(첫.글 || ""); m.type = "button"; m.setAttribute("aria-expanded", !!S.하는펼); m.appendChild(el("i"));
    가.appendChild(el("b", "", (첫.끝 ? (첫.오류 ? "✗ " : "✅ ") + 첫.제.replace(/ 찾는 중$/, " 찾기") : 첫.꼴 === "쉼" ? "⏸ " + 첫.제 : 첫.꼴 === "물음" ? "🙋 " + 첫.제 : 첫.꼴 === "줄" ? "🧾 " + 첫.제 : 첫.제))); 가.appendChild(el("span", "", (늦 ? "마지막 소식 " + 시분(S.하는.때) + " · " : "") + (첫.꼴 === "물음" ? "답을 기다리고 있어요" : (첫.근 && !첫.끝 && (첫.근.최근 || []).length ? "기사 " + 첫.근.연 + "건 열어 봄 · " + 첫.근.최근[첫.근.최근.length - 1] : 첫.글) || (첫.꼴 === "줄" ? "대기실에서 차례를 기다려요" : "일하는 중이에요"))));
    if (단 && !첫.끝 && +단[2] < 9) { var 막 = el("div", "jb-s"); for (var i = 1; i <= +단[2]; i++) 막.appendChild(el("i", i < +단[1] ? "d" : i === +단[1] ? "n" : "")); 가.appendChild(막); }
    m.appendChild(가); 시 = el("time", "", 첫.꼴 === "물음" || 첫.꼴 === "쉼" ? "" : 흐른(첫)); 끝칸.appendChild(시); if (첫.꼴 !== "쉼" || L.length > 1) 끝칸.appendChild(el("u", "", (L.length > 1 ? "+" + (L.length - 1) + " " : "") + (S.하는펼 ? "접기 ▾" : "자세히 ▴"))); m.appendChild(끝칸);
    m.onclick = function () { if (첫.꼴 === "쉼" && L.length < 2) return; S.하는펼 = !S.하는펼; 하는모두(); }; d.appendChild(m); if (!S.하는펼) return;
    var 목 = el("div", "jb-l");
    L.forEach(function (x) {
      if (x.꼴 === "쉼") return; var c = el("div", "jb-j"), 걸 = x.걸음 || []; var 머 = el("b", "", x.제), 흐 = el("span", "jb-t"); 흐._글 = function () { var t = x.꼴 === "물음" ? "" : 흐른(x); return t ? " · " + t + (x.끝 ? " 걸림" : x.어림 ? "" : "째") : ""; }; 흐.textContent = 흐._글(); 머.appendChild(흐); c.appendChild(머);
      걸.forEach(function (w, i) { var 지금 = !x.끝 && i === 걸.length - 1, p = el("p", 지금 ? "n" : ""); p.appendChild(el("time", "", 시분(w[0]))); p.appendChild(el("span", "", (지금 ? "● " : "✓ ") + w[1])); c.appendChild(p); });
      if (x.근 && !x.끝) c.appendChild(근거그림(x.근, true));
      if (x.끝) { var pe = el("p", "n"); pe.appendChild(el("time", "", 시분(x.끝))); pe.appendChild(el("span", "", (x.오류 ? "✗ " : "") + x.글)); c.appendChild(pe); }
      if (x.갈 && x.이) { var b = el("button", "", x.꼴 === "물음" ? "답하러 가기 ›" : "작업실 열기 ›"); b.type = "button"; b.onclick = function () { S.하는펼 = false; 작업실(x.갈, x.이, { 편: { 이름: x.이, 제목: x.제, 흐름: [] } }); }; c.appendChild(b); }
      if (x.끝) { var k = el("button", "", "지우기"); k.type = "button"; k.style.marginLeft = x.갈 ? "18px" : "0"; k.onclick = function () { (S.하는끔 = S.하는끔 || {})[x.키 + x.끝] = 1; 하는모두(); }; c.appendChild(k); }
      목.appendChild(c);
    });
    d.appendChild(목); 목.scrollTop = 자리;
  }
  // 🔍 무엇을 · 어떤 근거로 찾는지(12/30 v122 사장님 「어떤근거로 멀찾고있는지등 진행사항도 보이게」) = PC 찾기근거() 가 한판 재료·기록에서 읽은 것만
  function 근거그림(g, 도) {
    var d = el("div", "gn"); function 머(t) { d.appendChild(el("u", "", t)); } function 글(t, 반) { var p = el("div", 반 || "", t); d.appendChild(p); return p; }
    if ((g.최근 || []).length) { 머((도 ? "📖 지금 여는 것" : "📖 마지막에 연 것") + " · 기사 " + (g.연 || 0) + "건 · 검색 " + (g.검 || 0) + "번"); g.최근.slice().reverse().forEach(function (t, i) { 글(t, 도 && !i ? "l" : ""); }); }
    if ((g.모은 || []).length) { 머("🗂 " + (도 ? "모아 놓고 고르는 것" : "모아서 골랐던 것")); g.모은.forEach(function (m) { var p = 글(""); p.appendChild(document.createTextNode(m[0] + " ")); p.appendChild(el("b", "", m[1] + "개")); if (m[2]) p.appendChild(el("small", "", "예: " + m[2])); }); if (g.뺌) 글("이미 만든 " + g.뺌 + "편은 빼고 찾아요"); }
    else if (도 && !g.안모) { 머("🗂 모으는 중"); 글("다 모이면 무엇을 몇 개 모았는지 여기에 나와요"); }
    if (g.잣대) { 머("⚖ 고르는 잣대"); 글(g.잣대); } if (g.요청 || g.올릴날) { 머("🙋 부탁하신 것"); 글([g.요청, g.올릴날 && "올릴 날 " + g.올릴날].filter(Boolean).join(" · ")); }
    return d;
  }
  function 하는모두() { if (S.추천근) S.추천근(); if (S.판) [].forEach.call(S.판.querySelectorAll(".hp-job"), 하는그림); }
  function 하는받기() {                                 // 보이는 동안만 · 도는 일이 있으면 5초, 없으면 25초마다
    clearTimeout(S.하는돎); var 급 = Date.now() - (S.하는급 || 0) < 60000, 돈 = 하는줄들().some(function (x) { return !x.끝; });
    function 다음() { S.하는돎 = setTimeout(하는받기, 급 || 돈 ? 5000 : 25000); }
    if (document.hidden || !보이나() || !S.통로 || !S.상태통로) { S.하는돎 = setTimeout(하는받기, 4000); return; }
    if (Date.now() - (S.하는알 || 0) > (급 && (S.하는알 || 0) < S.하는급 && Date.now() - (S.하는알 || 0) > 20000 ? 0 : 돈 || 급 ? 170000 : 600000)) { S.하는알 = Date.now(); 목록신호("하는일").then(function (됨) { if (!됨) S.하는알 = Date.now() - 550000; }); }
    목록읽기("하는일").then(function (v) { if (v && v.판 && v.때 !== (S.하는 && S.하는.때)) { S.하는 = { 때: v.때, 줄: v.판.줄 || [], 지난: v.판.지난 || {} }; } }, function () {}).then(function () { 하는모두(); 다음(); });
  }
  // ── 🎞 최근 완성본 (12/30 v121 · 사장님 「최근완성본 썸네일 나오는거 멋있다 … 기존작업실도 이런식으로」(한판 총괄 전함) · 본보기 C:\HW한판\폰작업실2) ──
  //   목록 = 다리 칸 「완성본|*목록」(빠른판) · 카드 그림 = 칸 「완성그림|갈래/이름/초」(PC 가 10분마다 미리 실음 · 없으면 「완성그림」 신호) → 폰에 기억 · 틀기 = 작업실과 같은 「영상」 신호
  function 완받기() {
    if (!S.완판) { try { S.완판 = JSON.parse(localStorage.getItem("hw_hp_done") || "null"); } catch (e) {} }
    if (!S.통로 || !S.상태통로 || S.완중 || Date.now() - (S.완물음 || 0) < (S.완받음 ? 120000 : 30000)) return;
    S.완중 = true; S.완물음 = Date.now();
    빠른판("완성본", function (j) { if (!j || !Array.isArray(j.편)) return; S.완판 = j; S.완받음 = true; S.완못 = ""; try { localStorage.setItem("hw_hp_done", JSON.stringify(j)); } catch (e) {} 새로(); })
      .catch(function (e) { S.완못 = e.message; }).then(function () { S.완중 = false; 새로(); });
  }
  function 완키(x) { return x.갈래 + "/" + x.이름 + "/" + (x.초 || 0); }
  function 완통(모드, 함) {                              // 폰 저장소(그림은 글 저장소엔 너무 큼)
    return new Promise(function (됨, 못) {
      setTimeout(function () { 못(new Error("늦음")); }, 2500);      // 아이폰에서 저장소가 가끔 답을 안 함 → 그냥 다리에서 받음
      var o = indexedDB.open("hw_hp_done", 1); o.onupgradeneeded = function () { o.result.createObjectStore("그림"); }; o.onerror = function () { 못(o.error); };
      o.onsuccess = function () { try { var q = 함(o.result.transaction("그림", 모드).objectStore("그림")); q.onsuccess = function () { 됨(q.result); o.result.close(); }; q.onerror = function () { 못(q.error); o.result.close(); }; } catch (e) { 못(e); } };
    });
  }
  function 완신호(일, x, n) {
    var 몸 = JSON.stringify({ t: Math.floor(Date.now() / 1000), n: n, c: "작업실", a: { 일: 일, 갈래: x.갈래, 이름: x.이름, 글: "", 판: 판번호 } });
    if (!S.통로 || !S.열쇠) return Promise.resolve(false);
    return 서명(몸).then(function (서) { return H.다리(S.통로, "hp " + 서 + " " + 몸); }).then(function (됨) { return !!됨; }, function () { return false; });
  }
  var 완값 = {}, 완줄 = [], 완도 = 0;
  function 완쉼(n) { return new Promise(function (r) { setTimeout(r, n); }); }
  function 완그림(x) {                                  // → {그림, 길이, 세로} 또는 null · 셋씩만 한꺼번에
    var k = 완키(x); if (완값[k]) return 완값[k];
    function 맞(v) { return v && /^data:image\//.test(v.그림 || "") ? { 그림: v.그림, 길이: String(v.길이 || ""), 세로: !!v.세로 } : null; }
    function 받() {
      var 끝 = Date.now() + 45000, 알림 = false;
      return (function 돎() {
        return 칸읽기("완성그림", k).then(function (v) {
          if (v) return 맞(v); if (Date.now() > 끝) return null;
          var 앞 = 알림 ? Promise.resolve(true) : 완신호("완성그림", x, 번호열둘()); 알림 = true;
          return 앞.then(function (됨) { return 됨 ? 완쉼(3000).then(돎) : null; });
        });
      })();
    }
    return 완값[k] = 완통("readonly", function (s) { return s.get(k); }).catch(function () { return null; }).then(function (앞) {
      if (맞(앞)) return 맞(앞); if (!S.상태통로) return null;
      return new Promise(function (r) { 완줄.push(r); 완넘(); }).then(받).catch(function () { return null; }).then(function (v) {
        완도--; 완넘();
        if (v) 완통("readonly", function (s) { return s.count(); }).then(function (n) { return n > 90 ? 완통("readwrite", function (s) { return s.clear(); }) : 0; }).then(function () { return 완통("readwrite", function (s) { return s.put(v, k); }); }).catch(function () {});
        return v;
      });
    }).then(function (v) { if (!v) delete 완값[k]; return v; });
  }
  function 완넘() { while (완도 < 3 && 완줄.length) { 완도++; 완줄.shift()(); } }
  var 완눈 = window.IntersectionObserver ? new IntersectionObserver(function (L) { L.forEach(function (e) { if (e.isIntersecting && e.target._봄) e.target._봄(); }); }, { rootMargin: "300px", scrollMargin: "300px" }) : null;
  function 완그림칸(x, 뒤) {                             // 화면에 보일 때만 그림을 받음 · 못 받으면 다시 보일 때 또
    var d = el("div", "fv-t"), 중 = false; d.appendChild(el("span", "", "🎬"));
    d._봄 = function () {
      if (중) return; 중 = true;
      완그림(x).then(function (v) { if (!v) { setTimeout(function () { 중 = false; if (완눈) { 완눈.unobserve(d); 완눈.observe(d); } }, 5000); return; } if (완눈) 완눈.unobserve(d); if (v.세로) d.classList.add("v"); var im = el("img"); im.alt = ""; im.src = v.그림; d.innerHTML = ""; d.appendChild(im); if (뒤) 뒤(v, d); });
    };
    if (완눈) 완눈.observe(d); else d._봄(); return d;
  }
  function 제목복사(b, 글) {
    function 됨() { b.textContent = "✓ 복사했어요"; setTimeout(function () { b.textContent = "제목 복사"; }, 1600); }
    function 옛() { var t = el("textarea"); t.value = 글; t.style.cssText = "position:fixed;top:0;opacity:0"; document.body.appendChild(t); t.select(); var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} t.remove(); if (ok) 됨(); else 알림띠(글); }
    try { navigator.clipboard.writeText(글).then(됨, 옛); } catch (e) { 옛(); }
  }
  function 완카드(x) {                                  // 한 번 만든 카드는 다시 씀(20초마다 새로 그려도 그림이 깜빡이지 않게)
    var 모 = S.완카 = S.완카 || {}, k = 완키(x) + "|" + x.제목 + "|" + x.채널; if (모[k]) return 모[k];
    var c = 모[k] = el("article", "fv"), 곳 = el("div"), 단 = el("button", "fv-b"), 덮 = el("div", "fv-p"), 말 = el("em", "", ""), 도 = false;
    단.type = "button"; 단.setAttribute("aria-label", "영상 틀기"); 덮.appendChild(el("i", "", "▶")); 덮.appendChild(말);
    단.appendChild(완그림칸(x, function (v, d) { if (v.길이) d.appendChild(el("div", "fv-l", v.길이)); })); 단.appendChild(덮); 곳.appendChild(단); c.appendChild(곳);
    function 못(글) { 도 = false; c.classList.remove("fv-on"); 말.textContent = "다시 눌러 주세요"; if (글 && 단.isConnected) 알림띠(글); }
    단.onclick = function () {
      if (도) return; 도 = true; c.classList.add("fv-on"); 말.textContent = "영상을 여는 중";
      var n = 번호열둘(), 때 = Date.now(), 답 = 0;
      완신호("영상", x, n).then(function (됨) {
        if (!됨) return 못("못 보냈어요 — 인터넷을 보고 다시 눌러 주세요");
        (function 돎() {
          if (!단.isConnected) return 못("");
          if (Date.now() - (답 || 때) > (답 ? 60000 : 120000) || Date.now() - 때 > 600000) return 못("컴퓨터에서 답이 없어요 — 한판이 꺼져 있을 수 있어요");
          칸읽기(x.갈래, x.이름).then(function (v) {
            var 영 = v && v.영상 && v.영상.n === n ? v.영상 : null; if (!도) return;
            if (영 && 영.끝) {
              if (!영.c) return 못(영.오류 || "아직 못 틀어요");
              return H.풀글(영.c).then(function (u) {
                if (!/^https:\/\//.test(u || "")) throw 0; if (!단.isConnected) return 못("");
                var vd = el("video"); vd.controls = true; vd.autoplay = true; vd.playsInline = true; vd.setAttribute("playsinline", ""); vd.preload = "auto";
                vd.onerror = function () { 곳.innerHTML = ""; 곳.appendChild(단); 못("영상을 못 열었어요 — 다시 눌러 주세요"); }; vd.src = u;
                [].forEach.call(S.판.querySelectorAll(".fv video"), function (o) { o.pause(); }); 도 = false; c.classList.remove("fv-on"); 말.textContent = ""; 곳.innerHTML = ""; 곳.appendChild(vd);
              }).catch(function () { 못("영상 주소를 못 풀었어요 — 다시 눌러 주세요"); });
            }
            if (영) { 답 = Date.now(); 말.textContent = "폰에 맞게 줄이는 중 · " + Math.round((Date.now() - 때) / 1000) + "초"; } else if (Date.now() - 때 > 8000) 말.textContent = "컴퓨터를 부르는 중 · " + Math.round((Date.now() - 때) / 1000) + "초";
            setTimeout(돎, 2500);
          });
        })();
      });
    };
    var g = el("div", "fv-g"), 딱 = el("div", "fv-n"); g.appendChild(el("b", "", x.제목)); 딱.appendChild(el("span", "g", x.채널)); if (x.날) 딱.appendChild(el("span", "", x.날));
    var 방 = el("button", "", "작업실 ›"); 방.type = "button"; 방.onclick = function () { 작업실(x.갈래, x.이름, { 편: { 이름: x.이름, 제목: x.제목, 흐름: [] } }); }; 딱.appendChild(방); g.appendChild(딱);
    var 복 = 단추(x.임시 ? "제목 글이 아직 없어요" : "제목 복사", "sm", function () { 제목복사(복, x.제목); }); 복.disabled = !!x.임시; g.appendChild(복); c.appendChild(g); return c;
  }
  function 완성칸(b) {
    완받기(); var L = S.완판 && S.완판.편, f = S.다된;
    if (!L) { b.appendChild(S.완중 || !S.완못 ? el("div", "hp-empty", "⏳ 완성본을 가져오는 중이에요") : el("div", "hp-empty", S.완못)); return; }
    var 수들 = {}; L.forEach(function (x) { 수들[x.채널] = (수들[x.채널] || 0) + 1; }); if (f.채 && !수들[f.채]) f.채 = "";
    var 줄 = [["", "모두 " + L.length]].concat(Object.keys(수들).sort(function (a, c) { return 수들[c] - 수들[a]; }).map(function (k) { return [k, k + " " + 수들[k]]; })).map(function (o) { return [o[0], (o[0] === (f.채 || "") ? "✓ " : "") + o[1]]; });
    if (줄.length > 2) { var 칩 = 칩줄(줄, f.채 || "", function (v) { f.채 = v; f.칩 = 칩.scrollLeft; 새로(true); }); b.appendChild(칩); 칩.scrollLeft = f.칩 || 0; 칩.onscroll = function () { f.칩 = 칩.scrollLeft; }; }
    if (!L.length) b.appendChild(el("div", "hp-empty", "아직 완성본이 없어요"));
    L.forEach(function (x) { if (!f.채 || x.채널 === f.채) b.appendChild(완카드(x)); });
  }
  function 최근완성(b) {                                 // 첫 화면 = 새것 셋 · 누르면 완성본 화면의 그 카드로
    완받기(); var L = ((S.완판 && S.완판.편) || []).slice(0, 3); if (!L.length) return;
    function 가기(x) { var f = S.다된 = S.다된 || { 찾: "", 거름: "" }; f.판 = ""; f.채 = ""; f.칩 = 0; S.스크롤["다 된 것"] = 0; S.탭 = "다 된 것"; try { sessionStorage.setItem("hw_hp_tab", S.탭); } catch (e) {} 새로(true); if (x) 완카드(x).scrollIntoView({ block: "center" }); }
    var h = el("div", "hp-sec", "최근 완성본"), 더 = el("button", "more", "모두 보기 ›"); 더.type = "button"; 더.onclick = function () { 가기(null); }; h.appendChild(더); b.appendChild(h);
    var 판 = el("div", "fv3"), 모 = S.완작 = S.완작 || {};
    L.forEach(function (x) {
      var k = 완키(x) + "|" + x.제목, 단 = 모[k];
      if (!단) { 단 = 모[k] = el("button"); 단.type = "button"; 단.appendChild(완그림칸(x)); 단.appendChild(el("b", "", x.제목)); 단.onclick = function () { 가기(x); }; }
      판.appendChild(단);
    }); b.appendChild(판);
  }
  function 다된탭(b) {
    var 편 = (S.상태 && S.상태.편들) || [], f0 = S.다된 = S.다된 || { 찾: "", 거름: "" }, 손 = 편.filter(function (p) { return p.기다림; }).length;
    b.appendChild(el("div", "hp-h", f0.판 === "편" ? "편 관리" : "최근 완성본"));
    b.appendChild(나눔([["", "🎞 완성본"], ["편", "🛠 편 관리" + (손 ? " · ✋ " + 손 : "")]], f0.판 || "", function (v) { f0.판 = v; S.스크롤["다 된 것"] = 0; S.판.querySelector(".hp-body").scrollTop = 0; 새로(true); }));
    if (f0.판 !== "편") return 완성칸(b);
    b.appendChild(el("div", "hp-p", "한판 롱폼 편을 누르면 진행 단계·제목 고르기·카드 짓기·다시 하기가 나와요."));
    // 12/26 PC 한판 「내 영상」 처럼 찾기 + 거름(전체 · 완성 · 만드는 중 · 걸림·손) — 찾기는 글자를 치는 대로 목록만 다시 그림(칸은 그대로 두어 자판이 안 닫힘)
    var f = S.다된 = S.다된 || { 찾: "", 거름: "" };
    var 찾 = 입력("🔍 편 이름으로 찾기", f.찾, function (v) { f.찾 = v; 목록(); }); b.appendChild(찾);
    var 기 = 편.filter(function (p) { return p.기다림; }), 끝 = 편.filter(function (p) { return p.다됨 && !p.기다림; }), 중 = 편.filter(function (p) { return !p.다됨 && !p.기다림; });
    b.appendChild(칩줄([["", "전체 " + 편.length], ["끝", "완성 " + 끝.length], ["중", "만드는 중 " + 중.length], ["기", "걸림·손 " + 기.length]], f.거름, function (v) { f.거름 = v; 새로(true); }));
    var 곳 = el("div"); b.appendChild(곳);
    function 목록() {
      곳.innerHTML = "";
      var 낱 = f.찾.trim().toLowerCase(), 맞 = function (p) { return !낱 || String(편이름(p) || "").toLowerCase().indexOf(낱) >= 0; };
      var 기2 = 기.filter(맞), 끝2 = 끝.filter(맞), 중2 = 중.filter(맞);
      if ((!f.거름 || f.거름 === "기") && 기2.length) { 곳.appendChild(el("div", "hp-sec", "✋ 사장님이 골라 주셔야 하는 편")); 기2.forEach(function (p) { 곳.appendChild(편카드(p)); }); }
      if (!f.거름 || f.거름 === "끝") {
        곳.appendChild(el("div", "hp-sec", "완성된 편 ")); 곳.lastChild.appendChild(el("i", "", 끝2.length + "편"));
        if (!끝2.length) 곳.appendChild(el("div", "hp-empty", 낱 ? "찾는 편이 없어요" : "아직 없어요"));
        끝2.forEach(function (p) { 곳.appendChild(편카드(p)); });
      }
      if ((!f.거름 || f.거름 === "중") && 중2.length) { 곳.appendChild(el("div", "hp-sec", "만드는 중")); 중2.forEach(function (p) { 곳.appendChild(편카드(p)); }); }
      if (f.거름 === "기" && !기2.length) 곳.appendChild(el("div", "hp-empty", "기다리는 편이 없어요"));
      if (f.거름 === "중" && !중2.length) 곳.appendChild(el("div", "hp-empty", "만드는 중인 편이 없어요"));
    }
    목록();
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
        } else if (w && w.종류 === "대본통과못함") {      // 12/26 PC 한판과 같은 두 길(한 판 더 · 가장 높은 판으로)
          sh.appendChild(el("div", "hp-sec", "✋ 대본이 통과선을 못 넘었어요")); if (w.글) sh.appendChild(el("div", "hp-s", w.글));
          sh.appendChild(줄(단추("▶ 가장 높은 판으로 진행", "sm go", function () { 하기("/api/이판으로", { id: p.id }, "가장 높은 판으로"); 닫기(); }), 단추("✍ 한 판 더 고쳐 쓰기", "sm", function () { 하기("/api/다시", { id: p.id, 단계: "대본", 판수: 1 }, "대본 한 판 더"); 닫기(); })));
        } else if (w && (w.종류 === "목소리고르기" || w.종류 === "일레븐고르기" || w.종류 === "TTS받기")) {
          sh.appendChild(el("div", "hp-sec", "✋ 읽을 목소리를 기다려요")); if (w.글) sh.appendChild(el("div", "hp-s", w.글));
          sh.appendChild(단추("🎙 브루 자동으로 읽기 (한판이 알아서)", "go", function () { 하기("/api/고르기", { id: p.id, 목소리길: "TTS", 이어: true }, "브루 자동으로"); 닫기(); }));
          sh.appendChild(el("div", "hp-s", "다른 목소리를 고르거나 목소리 파일을 직접 넣는 것은 컴퓨터 한판에서 해요."));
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
    [["스타일", "🎨 채널 스타일", "/api/스타일들"], ["취향", "💛 취향 기록", "/api/취향"], ["휴지", "🗑 휴지통", "/api/목록?휴지=1"]].forEach(function (o) {
      var p = el("button", "hp-pick"); p.type = "button"; p.appendChild(el("b", "", o[1])); p.onclick = function () { 목록시트(o[0], o[1], o[2]); }; b.appendChild(p);
    });
    var 목단 = el("button", "hp-pick"); 목단.type = "button"; 목단.appendChild(el("b", "", "🎙 목소리 듣고 고르기")); 목단.onclick = function () { 목소리시트("모두"); }; b.appendChild(목단);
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
        if (키 === "취향" && x.때) c.appendChild(단추("🗑 이 기록 지우기", "sm ghost", function () { 두번(this, function () { 하기("/api/취향지우기", { 때: x.때, 편: x.편 }, "취향 한 줄 지우기"); st.j = 목.filter(function (y) { return y !== x; }); 시트다시(); }); }));
        if (키 === "스타일" && x.이름) {
          if (st.고칠 === x.이름) {
            c.appendChild(입력("컨셉 한 줄 (편 지침 맨 앞에 들어가요)", st.고칠글, function (v) { st.고칠글 = v; }, "area"));
            c.appendChild(줄(단추("💾 저장", "sm", function () { if ((st.고칠글 || "").trim().length > 1500) return 알림띠("컨셉이 1,500자를 넘어요 — 줄이거나 PC 한판에서 고쳐 주세요(잘라서 저장하지 않아요)"); 하기("/api/스타일컨셉", { 이름: x.이름, 컨셉: (st.고칠글 || "").trim() }, "컨셉 저장"); x.컨셉 = (st.고칠글 || "").trim(); st.고칠 = ""; 시트다시(); }), 단추("그만", "sm ghost", function () { st.고칠 = ""; 시트다시(); })));
          } else { if (x.컨셉) c.appendChild(el("div", "hp-s", "컨셉 · " + (x.컨셉.length > 140 ? x.컨셉.slice(0, 140) + "…" : x.컨셉))); c.appendChild(단추("✏ 컨셉 고치기", "sm ghost", function () { st.고칠 = x.이름; st.고칠글 = x.컨셉 || ""; 시트다시(); })); }
        }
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
    틀(); 새로(true); 전체(true); 하는받기(); if (!S.하는틱) S.하는틱 = setInterval(function () { if (!document.hidden && 보이나()) 하는모두(); }, 1000);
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
    if (시트뒤로()) return true;
    if (S.탭 !== "만들기") { S.탭 = "만들기"; try { sessionStorage.setItem("hw_hp_tab", "만들기"); } catch (e) {} 새로(true); return true; }
    return false;
  }
  function 보이나() { return !!(S.판 && S.판.isConnected && S.판.getClientRects().length); }
  window.HW한판폰 = { 갈래글꼴: 갈래글꼴, 열기: 열기, 멋: 멋, 뒤로: 뒤로, 창뒤로: function () { return 보이나() && 시트뒤로(); }, 첫탭: function () { return S.탭 === "만들기"; } };
})();
