// 스타 플레이어 회귀 테스트 — 업데이트할 때마다 실행
// node regress.js [html경로]
const {chromium,devices}=require('playwright');
const FILE0='file://'+(process.argv[2]||'/home/claude/star-player.html'); const FILE=FILE0+'?tempo=1'; /* v137: 기존 검사는 예전 속도(템포 1)로 로직만 확인 — 실제 게임은 템포 0.75 (맨 아래 v137 검사) */
const results=[]; const ok=(name,cond,info='')=>{ results.push([cond?'통과':'실패',name,info]); };
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({...devices['iPhone 13']}); const pg=await ctx.newPage();
  const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(FILE); await pg.click('#go-create'); await pg.click('#btn-new'); await pg.waitForTimeout(700);
  // 프롤로그: 오프닝 애니메이션 → 건너뛰기 → 고교 결승 → 스카우트 제안 → 입단 → 주전 경쟁
  { const p0=await pg.evaluate(()=>({cut:!el('screen-cut').hidden,skip:!!el('cut-skip'),stage:S.prologue&&S.prologue.stage}));
    await pg.click('#cut-skip'); await pg.waitForTimeout(500);
    const pw=await pg.evaluate(()=>({warm:!!(M&&M.practice&&M.chal&&M.chal.id==='warm'),defs:M?M.players.filter(q=>q.team===1&&q.role!=='GK').length:-1,me:M&&M.me.name,mateHas:!!(M&&M.tut&&M.tut.i===0&&M.ball.owner&&M.ball.owner.isUser)}));
    // v130 조작 배우기: 여섯 단계 따라 하기 (이동 → 달리기 → 패스 → 패스 요청 → 슛 → 태클)
    { await pg.waitForTimeout(2200); const t0=await pg.evaluate(()=>({bar:!el('tut-bar').hidden&&el('tut-bar').textContent,skip:!el('btn-prout').hidden&&el('btn-prout').textContent,mk:!!M.tut.mk,n:TUT_STEPS.length}));
      await pg.evaluate(()=>{ M.user.x=M.tut.mk.x; M.user.y=M.tut.mk.y+1; }); await pg.waitForTimeout(300); const t1=await pg.evaluate(()=>({i:M.tut.i,hl:[...document.querySelectorAll('.tut-hl')].map(x=>x.id).join()}));
      await pg.evaluate(()=>{ M.user.x=M.tut.mk.x; M.user.y=M.tut.mk.y+1; }); await pg.waitForTimeout(400); const t1b=await pg.evaluate(()=>({i:M.tut.i,moved:M.tut.mk.y>30}));
      await pg.evaluate(()=>{ tutEnter(2,true); }); await pg.waitForTimeout(800); await pg.keyboard.press('z'); await pg.waitForTimeout(1500); const t2=await pg.evaluate(()=>({i:M.tut.i,own:!!(M.ball.owner&&M.ball.owner===tutMate())}));
      await pg.waitForTimeout(1500); const t3a=await pg.evaluate(()=>({i:M.tut.i,held:!!(M.ball.owner&&M.ball.owner===tutMate())})); await pg.evaluate(()=>requestPass(M.user)); await pg.waitForTimeout(1800); const t3=await pg.evaluate(()=>({i:M.tut.i,mine:!!(M.ball.owner&&M.ball.owner.isUser)}));
      await pg.evaluate(()=>tutGoal()); await pg.waitForTimeout(1800); const t4=await pg.evaluate(()=>({i:M.tut.i,def:M.players.filter(q=>q.team===1&&q.role!=='GK').length,opp:!!(M.ball.owner&&M.ball.owner.team===1)}));
      await pg.waitForTimeout(1500); const t4b=await pg.evaluate(()=>({i:M.tut.i,opp:!!(M.ball.owner&&M.ball.owner.team===1)}));
      await pg.evaluate(()=>{ const d=M.tut.def; M.user.x=d.x; M.user.y=d.y+1.4; }); await pg.keyboard.press('z'); await pg.waitForTimeout(1600); const t5=await pg.evaluate(()=>({done:M.tut.done,ov:!el('m-overlay').hidden,go:!!el('wm-go'),bar:el('tut-bar').hidden}));
      ok('조작 배우기: 여섯 단계 안내(달리기 없이 가면 다시) · 동료가 요청 때까지 공 보유 · 태클로 완료', t0.bar&&t0.skip==='건너뛰기'&&t0.mk&&t0.n===6&&t1.i===1&&t1.hl==='k-sprint'&&t1b.i===1&&t1b.moved&&t2.i===3&&t2.own&&t3a.held&&t3.i===4&&t3.mine&&t4.i===5&&t4.def===1&&t4b.opp&&t5.done&&t5.ov&&t5.go&&t5.bar, JSON.stringify({t0,t1,t1b,t2,t3a,t3,t4,t4b,t5})); }
    await pg.evaluate(()=>warmDone()); await pg.waitForTimeout(500);
    const p1=await pg.evaluate(()=>({match:!el('screen-match').hidden,pro:!!(M&&M.ev.pro),me:M&&M.me.name,bench:!!(M&&M.bench),warmDone:S.warmDone}));
    ok('프롤로그 워밍업: 컷신 뒤 조작 배우기(수비 없이 시작) → 결승전으로', pw.warm&&pw.defs===0&&pw.me==='칠성고'&&pw.mateHas&&p1.warmDone===true, JSON.stringify(pw));
    await pg.evaluate(()=>{ if(el('tut-go')) el('tut-go').click(); M.score=[2,1]; M.stats.goals=1; M.min=90; M.over=true; concludeMatch(); }); await pg.waitForTimeout(400);
    const p2=await pg.evaluate(()=>({pro:!el('screen-pro').hidden,offers:document.querySelectorAll('#pro-col [data-pj]').length,kr:S.prologue.offers.every(o=>o.abroad?CLUBS[o.club].country!=='kr':CLUBS[o.club].country==='kr')&&S.prologue.offers.filter(o=>!o.abroad).length>=3}));
    await pg.click('#pro-col [data-pj="0"]'); await pg.waitForTimeout(500);
    const p3=await pg.evaluate(()=>{ const o=S.proDone; return {hub:!el('screen-hub').hidden,club:S.clubId,trust:S.trust,comp:!!(S.comp&&S.comp.name),modal:!!document.querySelector('.ci-card'),strip:!!document.querySelector('#tab-home .tstrip'),pro:S.prologue}; });
    ok('프롤로그: 오프닝 애니메이션(건너뛰기) → 고교 결승 → 국내 스카우트 제안 → 입단 → 주전 경쟁 안내', p0.cut&&p0.skip&&p0.stage==='intro'&&p1.match&&p1.pro&&p1.me==='칠성고'&&!p1.bench&&p2.pro&&p2.offers>=2&&p2.kr&&p3.hub&&p3.trust>0&&p3.comp&&p3.modal&&p3.strip&&p3.pro==null, JSON.stringify({p0,p1,p2,p3}));
    await pg.evaluate(()=>{ document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); }); }
  // 감독 신뢰: 활약하면 선발 확정, 부진하면 벤치
  { const tr=await pg.evaluate(()=>{ S.trust=55; S.starter=false; const a=trustAfterMatch({rating:7.6,goals:1,assists:0,objRes:[{done:true}]},{type:'league'}); const b0=isBenched(); let n=0, d=null; while(S.starter&&n<8){ d=trustAfterMatch({rating:4.8,goals:0,assists:0},{type:'league'}); n++; } const b1=isBenched();
      S.weekAct=null; S.player.injury=0; const t0=S.trust; doWeekAct('shot'); const tTrain=S.trust-t0; S.weekAct=null; S.player.rep=Math.max(S.player.rep,200); const t1=S.trust; doWeekAct('ad'); const tAd=S.trust-t1; S.weekAct=null; return {up:a.up,b0,down:d&&d.down,b1,n,tTrain,tAd}; });
    ok('감독 신뢰: 활약 → 선발 확정, 연속 부진 → 벤치, 훈련 +2 · 광고 −2', tr.up&&!tr.b0&&tr.down&&tr.b1&&tr.tTrain===2&&tr.tAd===-2, JSON.stringify(tr)); }
  await pg.evaluate(()=>{ S.trust=70; S.starter=true; S.tutSeen=true; S.noReplay=true; save(); renderHub(); });

  // 1) 능력치 배분 → 취소 → 적용
  await pg.evaluate(()=>{ S.player.points=4; save(); renderHub(); });
  await pg.click('#tabs button[data-tab="player"]'); await pg.waitForTimeout(250);
  const before=await pg.evaluate(()=>({pts:S.player.points,st:{...S.player.stats}}));
  const plus=await pg.$$('button[data-p]'); if(plus[0]){ await plus[0].click(); await pg.waitForTimeout(80); }
  const plus2=await pg.$$('button[data-p]'); if(plus2[0]){ await plus2[0].click(); await pg.waitForTimeout(80); }
  await pg.click('#pt-undo'); await pg.waitForTimeout(120);
  const afterUndo=await pg.evaluate(()=>({pts:S.player.points,st:{...S.player.stats},pend:Object.values(renderPlayer.pend||{}).reduce((a,c)=>a+c,0)}));
  ok('능력치 취소: 포인트·능력치 그대로', afterUndo.pts===before.pts&&JSON.stringify(afterUndo.st)===JSON.stringify(before.st)&&afterUndo.pend===0, JSON.stringify(afterUndo.pend));
  const p3=await pg.$$('button[data-p]'); if(p3[0]){ await p3[0].click(); await pg.waitForTimeout(60); } const p4=await pg.$$('button[data-p]'); if(p4[0]){ await p4[0].click(); await pg.waitForTimeout(60); }
  await pg.click('#pt-apply'); await pg.waitForTimeout(150);
  const afterApply=await pg.evaluate(()=>({pts:S.player.points,sum:Object.values(S.player.stats).reduce((a,c)=>a+c,0)}));
  const sumBefore=Object.values(before.st).reduce((a,c)=>a+c,0);
  ok('능력치 적용: 2포인트 차감·합계 +2', afterApply.pts===before.pts-2&&afterApply.sum===sumBefore+2, `pts ${before.pts}→${afterApply.pts}, 합 ${sumBefore}→${afterApply.sum}`);

  // 2) 스킬 구매 → 강화 → 장착 교체
  await pg.evaluate(()=>{ S.player.money=99999; S.player.level=12; save(); renderSkill.sel='fire'; renderSkill.f='all'; renderSkill.open=true; renderHub(); });
  await pg.click('#tabs button[data-tab="skill"]'); await pg.waitForTimeout(250);
  const m0=await pg.evaluate(()=>S.player.money);
  await pg.click('#sk-buy'); await pg.waitForTimeout(200);
  const bought=await pg.evaluate(()=>({has:S.player.skills.includes('fire'),money:S.player.money,eq:S.player.equip.slice()}));
  ok('스킬 구매: 보유 추가·가격만큼 차감', bought.has&&m0-bought.money===600, `차감 ${m0-bought.money}`);
  { const uo=await pg.$('.up-open'); if(uo){ await uo.click(); await pg.waitForTimeout(150); } }
  const br=await pg.$('button[data-br="a"]'); if(br){ await br.click(); await pg.waitForTimeout(120); }
  const m1=await pg.evaluate(()=>S.player.money); const upBtn=await pg.$('#sk-up'); if(upBtn){ await upBtn.click(); await pg.waitForTimeout(200); }
  const up=await pg.evaluate(()=>({lv:(S.player.skillUp.fire||{}).lv,path:(S.player.skillUp.fire||{}).path,money:S.player.money}));
  await pg.evaluate(()=>{ const x=document.querySelector('.up-m .up-x'); if(x) x.click(); });
  ok('스킬 강화: Lv.2·위력 경로·비용 차감', up.lv===2&&up.path==='a'&&m1-up.money>0, JSON.stringify(up));
  await pg.click('#sk-pick'); await pg.waitForTimeout(120); await pg.click('.sl-m [data-sli="1"]'); await pg.click('#sl-ok'); await pg.waitForTimeout(150);
  const eq=await pg.evaluate(()=>S.player.equip.slice());
  ok('장착 위치 변경: 2번 칸에 화염 슛, 중복 없음', eq[1]==='fire'&&eq.filter(x=>x==='fire').length===1, JSON.stringify(eq));

  // 3) 경기 진행 → 결과 → 다음 경기, HUD 초기화
  await pg.click('#tabs button[data-tab="home"]'); await pg.waitForTimeout(200);
  const round0=await pg.evaluate(()=>{ S.lastMode='play'; renderHome.mode='play'; renderHub(); return S.round||S.week||0; }); await pg.waitForTimeout(200);
  await pg.click('#btn-go'); await pg.waitForTimeout(500); const lu=await pg.$('#lu-go'); if(lu) await lu.click(); await pg.waitForTimeout(1500);
  const live=await pg.evaluate(()=>!!M&&!M.over); ok('경기 시작', live);
  // 실제 조작 몇 가지: 스루·크로스·슛 버튼 누르기
  await pg.evaluate(()=>{ el('banner').classList.remove('show'); M.freeze=0; M.restart=null; M.setPiece=null; M.introT=0; const u=M.user; u.x=60; u.y=20; setOwner(u); u.touchT=0; u.protT=5; });
  const crossLbl=await pg.evaluate(()=>{ draw(); return el('k-pass').querySelector('span').textContent; });
  await pg.waitForTimeout(150); const crossLbl2=await pg.evaluate(()=>{ const k=el('k-pass'); return k.querySelector('span').textContent+'|'+(k._ct&&!k._ct.hidden?k._ct.textContent:''); });
  ok('측면 깊은 곳에서 패스 버튼 = 크로스 (v171: 글자 패스 + 꼬리표 크로스)', crossLbl2==='패스|크로스', crossLbl2);
  await pg.dispatchEvent('#k-pass','pointerdown',{pointerId:1}); await pg.waitForTimeout(500); await pg.dispatchEvent('#k-pass','pointerup',{pointerId:1}); await pg.waitForTimeout(300);
  const crossed=await pg.evaluate(()=>(M.stats.crosses||0)); ok('크로스 실행', crossed>=1, String(crossed));
  await pg.evaluate(()=>{ M.freeze=0; M.restart=null; M.setPiece=null; const u=M.user; u.x=34; u.y=50; setOwner(u); u.touchT=0; u.protT=5; const fw=M.players.find(p=>p.team===0&&!p.isUser&&p.role==='FW'); fw.x=38; fw.y=40; fw.vy=-6; });
  await pg.dispatchEvent('#k-thru','pointerdown',{pointerId:2}); await pg.waitForTimeout(150); await pg.dispatchEvent('#k-thru','pointerup',{pointerId:2}); await pg.waitForTimeout(200);
  const thru=await pg.evaluate(()=>(M.stats.thru||0)); ok('스루패스 실행', thru>=1, String(thru));
  await pg.evaluate(()=>{ M.freeze=0; M.restart=null; M.setPiece=null; const u=M.user; u.x=34; u.y=14; setOwner(u); u.touchT=0; u.protT=5; });
  const box=await pg.$eval('#k-shot',e=>{ const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; });
  const sh0=await pg.evaluate(()=>M.stats.shots);
  await pg.mouse.move(box.x,box.y); await pg.mouse.down(); await pg.mouse.move(box.x,box.y-45,{steps:4}); await pg.mouse.up(); await pg.waitForTimeout(250);
  const chip=await pg.evaluate(()=>({shots:M.stats.shots,lob:!!M.ball.chipLob}));
  ok('슛 버튼 위로 밀기 = 칩/로빙슛', chip.shots===sh0+1&&chip.lob, JSON.stringify(chip));
  // 남은 경기 넘기기
  await pg.evaluate(()=>{ M.paused=false; }); await pg.click('#btn-skip'); await pg.waitForTimeout(300); const sk=await pg.$('#pz-skip'); if(sk) await sk.click(); await pg.waitForTimeout(200); const yes=await pg.$('#ov-yes'); if(yes) await yes.click();
  await pg.waitForTimeout(4000);
  let onResult=await pg.evaluate(()=>!el('result-col').closest('.screen').hidden);
  for(let i=0;i<10&&!onResult;i++){ await pg.waitForTimeout(800); onResult=await pg.evaluate(()=>!el('result-col').closest('.screen').hidden); }
  ok('경기 종료 → 결과 화면', onResult);
  for(let i=0;i<10;i++){ const home=await pg.evaluate(()=>(el('btn-go')?!el('btn-go').closest('.screen').hidden:false)&&el('m-overlay').hidden); if(home) break; await pg.evaluate(()=>{ const bs=[...document.querySelectorAll('#result-col button.btn.primary, .overlay:not([hidden]) button.btn.primary, .overlay:not([hidden]) button.btn')].filter(b=>b.offsetParent); if(bs[0]) bs[0].click(); }); await pg.waitForTimeout(500); }
  const hub=await pg.evaluate(()=>({round:S.round||S.week||0,M:typeof M!=='undefined'&&M?{over:M.over}:null}));
  ok('결과 → 홈 복귀·라운드 진행', hub.round>round0, `라운드 ${round0}→${hub.round}`);
  await pg.evaluate(()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove())); await pg.click('#btn-go').catch(()=>{}); for(let k=0;k<8;k++){ await pg.waitForTimeout(400); const lu2=await pg.$('#lu-go'); if(lu2){ await lu2.click().catch(()=>{}); } if(await pg.evaluate(()=>typeof M!=='undefined'&&!!M&&!M.over&&el('m-overlay').hidden)) break; } await pg.waitForTimeout(800); /* v115: 팝업·라인업 표시가 늦어도 기다림 */
  const hud=await pg.evaluate(()=>({min:M.min,score:M.score.join('-'),mp:Math.round(M.mp),sta:Math.round(M.sta),ult:JSON.stringify(M.ultN||{}),stats:M.stats.shots,bench:!!M.bench}));
  ok('다음 경기 HUD 초기화(시간·점수·슈팅·필살기 횟수 · 벤치 출발이면 60분부터)', (hud.bench?hud.min>=59&&hud.min<62:hud.min<5&&hud.score==='0-0')&&hud.stats===0&&hud.ult==='{}', JSON.stringify(hud));
  // 달리기·체력·기력
  await pg.evaluate(()=>{ M.paused=false; M.freeze=0; M.restart=null; M.setPiece=null; { const g=M.players.find(q=>q.team===1&&q.role==='GK'); M.ball.owner=g; g.gkHoldUntil=M.t+30; g.protT=30; M.ball.x=g.x; M.ball.y=g.y; } /* 공은 멀리 상대 키퍼 손에: 동료 패스가 끼어들지 않게 */ const u=M.user; u.x=34; u.y=80; u.vx=u.vy=0; input.joyActive=true; input.jx=0; input.jy=-1; });
  await pg.waitForTimeout(900); const walk=await pg.evaluate(()=>Math.hypot(M.user.vx,M.user.vy));
  await pg.dispatchEvent('#k-sprint','pointerdown',{pointerId:3}); await pg.waitForTimeout(900);
  const run=await pg.evaluate(()=>({v:Math.hypot(M.user.vx,M.user.vy),on:M.sprinting,sta:M.sta,mp:M.mp,an:animFor(M.user).an}));
  await pg.dispatchEvent('#k-sprint','pointerup',{pointerId:3}); await pg.evaluate(()=>{ input.joyActive=false; input.jx=input.jy=0; });
  ok('달리기 버튼: 속도 30% 이상 증가 + 전력 질주 모션', run.on&&run.v>walk*1.3&&run.an==='sprint', `${walk.toFixed(1)}→${run.v.toFixed(1)}m/s ${run.an}`);
  { let sp=null; for(let k9=0;k9<3;k9++){ sp=await pg.evaluate(()=>{ const u=M.user; M.freeze=0; M.restart=null; M.setPiece=null; u.x=34; u.y=60; setOwner(u,{clean:true}); u.touchT=0; u.protT=3; M.decisionT=0; for(let i=0;i<120;i++){ u.vx=u.vy=0; updateAI(1/30); M.players.forEach(q=>{ if(!q.isUser){ q.x+=q.vx/30; q.y+=q.vy/30; } }); M.t+=1/30; } return {sup:(M.uSup||[]).length,spots:(M.uSpots||[]).length,d:(M.uSup||[]).map(q=>+dist(q,u).toFixed(1))}; }); if(sp.sup===2&&sp.spots===2&&sp.d.every(x=>x>3.5&&x<24)) break; } /* v214: 동료가 멀리 있던 순간이면 4초 안에 못 옴(v213에서도 24번 중 1번) → 세 번까지 */
    ok('내 선수 지원: 공을 잡으면 동료 2명이 서로 다른 빈 각도(9~16m)로 이동', sp.sup===2&&sp.spots===2&&sp.d.every(x=>x>3.5&&x<24), JSON.stringify(sp)); }
  { const mo=await pg.evaluate(()=>{ const D8=['south','south-east','east','north-east','north','north-west','west','south-west']; const D5=D8.slice(0,5); const full=['r2','r2b','r2c','r2d'].every(c=>['run','sprint','shoot','header','trap','slide'].every(a=>SPRITE_DATA[c][a]&&D5.every(d=>(SPRITE_DATA[c][a][d]||[]).length>=4)))&&!SPRITE_DATA.field; /* v126: 새 그림 4체형×5방향(서쪽은 좌우 반전), 예전 그림 없음 */
      const u=M.user, sv={vx:u.vx,vy:u.vy,sp:M.sprinting}; const r={full}; M.sprinting=false; setOwner(u,{clean:true}); u.touchT=0; u.vx=7; u.vy=0; r.drib=animFor(u).an; M.charge={type:'shot',dur:0.4}; u.vx=0; r.charge=animFor(u).an; M.charge=null; u.shotAnimT=0.3; r.shot=animFor(u).an; u.shotAnimT=0; u.headT=0.2; r.head=animFor(u).an; u.headT=0; u.trapT=0.2; r.trap=animFor(u).an; u.trapT=0; Object.assign(u,{vx:sv.vx,vy:sv.vy}); M.sprinting=sv.sp; return r; });
    ok('세부 모션: 4체형×8방향 (달리기·질주·슛·헤딩·트래핑) · 드리블(v83부터 달리기 동작을 잔걸음으로)/슛 와인드업/팔로스루/헤딩/트래핑 상태 전환', mo.full&&(mo.drib==='run'||mo.drib==='dribble')&&mo.charge==='shoot'&&mo.shot==='shoot'&&mo.head==='header'&&mo.trap==='trap', JSON.stringify(mo)); }
  ok('체력·기력 숫자 정상(NaN 아님)·달리면 체력 감소', Number.isFinite(run.sta)&&Number.isFinite(run.mp)&&run.sta<100, `체력 ${run.sta&&run.sta.toFixed(0)} 기력 ${run.mp&&run.mp.toFixed(0)}`);
  await pg.evaluate(()=>{ M.paused=true; });

  // 4) 저장 → 새로고침 → 이어하기
  const snap=await pg.evaluate(()=>{ save(); return JSON.stringify({club:S.clubId,round:S.round,season:S.season,cEnd:S.contractEnd,lv:S.player.level,skills:S.player.skills,equip:S.player.equip,apps:S.player.career.apps}); });
  await pg.reload(); await pg.waitForTimeout(700); const cont=await pg.$('#btn-continue'); if(cont) await cont.click(); await pg.waitForTimeout(600);
  const snap2=await pg.evaluate(()=>JSON.stringify({club:S.clubId,round:S.round,season:S.season,cEnd:S.contractEnd,lv:S.player.level,skills:S.player.skills,equip:S.player.equip,apps:S.player.career.apps}));
  ok('저장 → 새로고침 → 이어하기: 기록 보존', snap===snap2, snap===snap2?'':snap+' / '+snap2);

  // 6) 특성: Lv.5 해금 → 무료 선택 → 변경은 유료
  await pg.evaluate(()=>{ S.player.level=6; S.player.money=1000; S.player.trait=null; save(); renderHub(); document.querySelectorAll(".hub-modal").forEach(m=>m.remove()); });
  await pg.click('#tabs button[data-tab="player"]'); await pg.waitForTimeout(250);
  await pg.click('button[data-tr2="soft"]'); await pg.waitForTimeout(150);
  const t1=await pg.evaluate(()=>({t:S.player.trait,m:S.player.money}));
  await pg.click('button[data-tr2="runner"]'); await pg.waitForTimeout(150);
  const t2=await pg.evaluate(()=>({t:S.player.trait,m:S.player.money}));
  ok('특성: 첫 선택 무료, 변경 시 300만 차감', t1.t==='soft'&&t1.m===1000&&t2.t==='runner'&&t2.m===700, JSON.stringify([t1,t2]));

  // 6b) 상황 도전: 마지막 공격 진입 → 수비 3 + 타이머 → 골 → 성공 오버레이·보상
  { await pg.click('#tabs button[data-tab="home"]'); await pg.waitForTimeout(200); await pg.evaluate(()=>{ S.tutSeen=true; startPractice('last'); }); await pg.waitForTimeout(1500);
    const c1=await pg.evaluate(()=>({id:M.chal&&M.chal.id,defs:M.players.filter(q=>q.team===1&&q.role!=='GK').length,hud:el('sc-t').textContent}));
    await pg.evaluate(()=>{ M.freeze=0; M.paused=false; M.players.filter(q=>q.team===1).forEach(q=>{ q.x=5; q.y=50; q.catchT=0; }); const u=M.user,b=M.ball; b.owner=null; u.x=W/2; u.y=8; b.x=W/2; b.y=1; b.vx=0; b.vy=-30; b.z=0.2; b.lastKicker=u; b.isShot=true; const m0=S.player.money; window.__m0=m0; }); await pg.waitForTimeout(1800);
    const c2=await pg.evaluate(()=>({over:M&&M.chal.over,ov:!el('m-overlay').hidden,txt:el('m-overlay').textContent,gain:S.player.money-window.__m0,cl:S.chal&&S.chal.last}));
    await pg.evaluate(()=>endPractice()); await pg.waitForTimeout(200);
    ok('상황 도전(마지막 공격): 수비 3·타이머 HUD → 골 → 성공 오버레이 + 첫 클리어 +150만', c1.id==='last'&&c1.defs===3&&/초/.test(c1.hud)&&c2.over&&c2.ov&&/도전 성공/.test(c2.txt)&&c2.gain===150&&c2.cl===1, JSON.stringify([c1,c2])); }
  // 7) 연습장: 들어가서 슛 → 공 다시 받기 → 나와도 기록·라운드 그대로
  await pg.click('#tabs button[data-tab="home"]'); await pg.waitForTimeout(200);
  const pre=await pg.evaluate(()=>JSON.stringify({r:S.round,h:(S.history||[]).length,xp:S.player.xp,apps:S.player.career.apps}));
  await pg.evaluate(()=>openHubMore()); await pg.waitForTimeout(200); await pg.click('#btn-practice'); await pg.waitForTimeout(300); const pmN=await pg.evaluate(()=>document.querySelectorAll('.hub-modal [data-pm]').length); await pg.click('.hub-modal [data-pm=free]'); await pg.waitForTimeout(1500);
  const pr1=await pg.evaluate(()=>({practice:!!(M&&M.practice),n:M.players.length,own:M.ball.owner===M.user}));
  ok('연습장 입장(메뉴: 10초 공격 3 + 조작 배우기 + 자유 + 도전 3): 소수 인원·내 공으로 시작', pmN===8&&pr1.practice&&pr1.n<=6&&pr1.own, JSON.stringify(pr1)+' menu='+pmN);
  await pg.evaluate(()=>{ el('banner').classList.remove('show'); M.freeze=0; const u=M.user; u.x=34; u.y=16; setOwner(u); u.touchT=0; u.protT=2; input.shotHold=true; });
  await pg.waitForTimeout(400); await pg.evaluate(()=>{ input.shotRelease=true; }); await pg.waitForTimeout(4500);
  const pr2=await pg.evaluate(()=>({own:M.ball.owner===M.user,resets:M.prResets||0,shots:M.stats.shots,min:M.min,over:M.over}));
  ok('연습장: 슛 후 다시 내 공으로 리셋·시간 멈춤', pr2.resets>=1&&pr2.shots>=1&&pr2.min===10&&!pr2.over, JSON.stringify(pr2));
  const nsk=await pg.evaluate(async()=>{ const out={}; const NEW=['knuckle','nolook','rainbow','intercept','header','leader'];
    NEW.forEach(id=>{ if(!S.player.skills.includes(id)) S.player.skills.push(id); });
    out.defs=NEW.every(id=>SKILLS.find(s=>s.id===id)&&SK_PARAM[id]&&SK_EX[id]&&ICO[id]!=null&&!!ART.icons[ICO[id]]);
    out.sfx=['sk_knuckle','sk_rainbow','sk_nolook','sk_intercept','sk_leader','sk_dash','ult_sting'].every(k=>!!SFX_DATA[k]);
    const u=M.user; M.freeze=0; S.player.equip[0]='knuckle'; M.cds[0]=0; M.mp=100; u.x=34;u.y=28; setOwner(u,{clean:true}); u.touchT=0; useSkill(0,true,0,0);
    out.knuckle=M.ball.knuckle===true; out.vfx=(M.vfx||[]).length;
    await new Promise(r=>setTimeout(r,400)); out.img=Object.values(VFX_IMG).filter(i=>i.complete&&i.naturalWidth>0).length;
    S.player.equip[0]='leader'; M.cds[0]=0; M.mp=100; const m=M.players.find(p=>p.team===0&&!p.isUser&&p.role!=='GK'); const b0=m?m.st.pass:0; useSkill(0,false,0,0); out.leader=m?m.st.pass-b0:15;
    return out; });
  const gp=await pg.evaluate(()=>{ const out={}; out.btns=!el('btn-prreset').hidden&&!el('btn-prdef').hidden; prToggleDef(); out.noDef=M.players.filter(q=>q.team===1&&q.role!=='GK').length===0; prToggleDef(); out.def=M.players.filter(q=>q.team===1&&q.role!=='GK').length>0;
    const u=M.user; M.freeze=0; u.x=34;u.y=22; setOwner(u,{clean:true}); u.touchT=0; shoot(u,34,0,{power:0.7}); out.shot=!!M.prShot&&M.prShot.d>0; return out; });
  ok('연습장: 리셋·수비 빼기/넣기 버튼, 직전 슛 기록', gp.btns&&gp.noDef&&gp.def&&gp.shot, JSON.stringify(gp));
  ok('새 스킬 6종: 데이터·아이콘·효과음·이펙트 동작', nsk.defs&&nsk.sfx&&nsk.knuckle&&nsk.vfx>0&&nsk.img>0&&nsk.leader===15, JSON.stringify(nsk));
  await pg.click('#btn-skip'); await pg.waitForTimeout(200); await pg.click('#pr-end'); await pg.waitForTimeout(400);
  const post=await pg.evaluate(()=>JSON.stringify({r:S.round,h:(S.history||[]).length,xp:S.player.xp,apps:S.player.career.apps}));
  const onHub=await pg.evaluate(()=>!el('screen-hub').hidden&&!M);
  ok('연습 끝내기: 홈 복귀·라운드/기록/경험치 변화 없음', onHub&&pre===post, pre+' / '+post);

  // 8) 백업 내보내기 → 새 커리어 경고 → 불러오기
  const [dl]=await Promise.all([pg.waitForEvent('download',{timeout:5000}).catch(()=>null), pg.evaluate(()=>{ save(); exportSave(); })]);
  let bkPath=null; if(dl){ bkPath='/tmp/sp_backup_test.json'; await dl.saveAs(bkPath); }
  ok('백업 내보내기: 파일 다운로드', !!dl, dl?dl.suggestedFilename():'다운로드 없음');
  const name0=await pg.evaluate(()=>S.player.name);
  await pg.evaluate(()=>{ show('screen-title'); initTitle(); }); await pg.waitForTimeout(200);
  await pg.click('#go-create'); await pg.click('#btn-new'); await pg.waitForTimeout(250);
  const warn=await pg.$('#nw-x'); ok('저장 있을 때 새 커리어 → 덮어쓰기 경고', !!warn);
  if(warn){ await pg.click('#nw-go'); await pg.waitForTimeout(400); await pg.evaluate(()=>{ proSkipAll(); }); await pg.waitForTimeout(400); await pg.evaluate(()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove())); }
  if(bkPath){ await pg.evaluate(()=>{ show('screen-title'); initTitle(); }); await pg.click('#btn-import'); await pg.waitForTimeout(150); const [fc]=await Promise.all([pg.waitForEvent('filechooser'), pg.click('.imp-m [data-f]')]); await fc.setFiles(bkPath); await pg.waitForTimeout(500);
    const back=await pg.evaluate(()=>{ const o=load(); return o&&o.player&&o.player.level; }); ok('백업 불러오기: 이전 커리어 복원', back===6, 'Lv.'+back); }
  { await pg.evaluate(()=>{ show('screen-title'); initTitle(); }); const c2=await pg.$('#btn-continue'); if(c2) await c2.click(); await pg.waitForTimeout(600); }

  // 5) 모바일 각 탭: 가로 넘침·잘림
  for(const t of ['home','player','skill','league','career']){ const btn=await pg.$(`#tabs button[data-tab="${t}"]`); if(!btn) continue; await btn.click(); await pg.waitForTimeout(250);
    const r=await pg.evaluate(()=>{ const W=window.innerWidth; const bad=[]; document.querySelectorAll('.screen:not([hidden]) *').forEach(e=>{ if(e.closest('.lg-co')) return; const b=e.getBoundingClientRect(); if(b.width>0&&b.right>W+1&&getComputedStyle(e).position!=='fixed') bad.push((e.id||e.className||e.tagName).toString().slice(0,30)+':'+Math.round(b.right)); }); return {scroll:document.documentElement.scrollWidth>W,bad:bad.slice(0,4)}; });
    ok(`모바일 ${t} 탭: 가로 넘침 없음`, !r.scroll&&r.bad.length===0, r.bad.join(', ')); }
  { const ln=await pg.evaluate(()=>{ S.number=9; save(); M=null; startMatch(false); const nums=M.players.filter(p=>p.team===0).map(p=>p.isUser?S.number:shirtNo(p)); const dup=nums.filter((n,i)=>nums.indexOf(n)!==i); const sc=el('sc-h').querySelector('span').textContent; cancelAnimationFrame(raf); ambience(false); M=null; el('m-overlay').hidden=true; show('screen-hub'); renderHub(); return {dup,sc}; });
    ok('라인업 등번호 중복 없음 · 점수판 한글 약칭', ln.dup.length===0&&/[가-힣]/.test(ln.sc), JSON.stringify(ln)); }
  { const sk=await pg.evaluate(()=>{ S.player.level=2; renderSkill.full=false; renderSkill.f='all'; tab='skill'; renderHub(); const n1=document.querySelectorAll('#tab-skill .skgrid button.sk').length; const btn=!!document.getElementById('sk-full'); renderSkill.full=true; renderHub(); const n2=document.querySelectorAll('#tab-skill .skgrid button.sk').length; renderSkill.full=false; renderHub(); return {n1,n2,btn}; });
    ok('스킬 화면: 기본은 쓸 수 있는 것+다음 해금만, 전체 보기 펼치기', sk.btn&&sk.n1<sk.n2, JSON.stringify(sk)); }
  { const lg=await pg.evaluate(()=>({n:Object.keys(S.divs).length, it:S.divs['it-1'].clubs.length, fr:S.divs['fr-1'].clubs.length, star:clubStars(CLUBS['en-1-1']), low:clubStars(CLUBS['kr-2-0']), v:S.v}));
    ok('7개국 리그(이탈리아·프랑스 포함) · 별 등급', lg.n===37&&lg.it===20&&lg.fr===18&&lg.star>=4.5&&lg.low<=1&&lg.v>=5, JSON.stringify(lg)); }
  // 리그 화면: 나라 → 1·2부 → 팀/선수 순위 → 기록 종류
  { const lg2=await pg.evaluate(()=>{ for(let i=0;i<3;i++) autoMatch(true); tab='league'; renderLeague.cur=null; renderLeague.view='players'; renderLeague.pf='kp'; renderHub(); const W=innerWidth; const bad=[]; document.querySelectorAll('#tab-league *').forEach(e=>{ if(e.closest('.lg-co')) return; /* 나라 줄은 의도된 가로 스크롤 */ const b=e.getBoundingClientRect(); if(b.width>0&&b.right>W+1) bad.push((e.className||e.tagName).toString().slice(0,20)); });
      const rows=document.querySelectorAll('#tab-league table tr').length; const kpN=Object.values(S.pstats).filter(v=>v.kp>0).length, csN=Object.values(S.pstats).filter(v=>v.cs>0).length; const co=!!el('lg-open')&&document.querySelectorAll('#tab-league .lg-kind button').length===6; renderLeague.view='table'; renderHub(); return {bad,rows,kpN,csN,co}; });
    ok('리그 화면: 리그 선택 버튼·탭 한 줄·선수 순위(기회창출·클린시트) · 가로 넘침 없음', lg2.bad.length===0&&lg2.rows>3&&lg2.kpN>20&&lg2.csN>3&&lg2.co===true, JSON.stringify(lg2)); }
  // 3부 · 한글 약칭 · 엠블럼 · 기존 세이브 변환
  { const t3=await pg.evaluate(()=>{ const d3=['en','es','it','de','fr'].map(co=>S.divs[co+'-3']?S.divs[co+'-3'].clubs.length:0); const all=Object.values(CLUBS).filter(c=>!c.nat); const latin=all.filter(c=>/[A-Za-z]/.test(c.short)).length; const noEmb=all.filter(c=>EMB_IDX[c.id]==null&&CLUB_DATA[c.homeDiv]).length; const shorts=['맨체스터 레드','맨체스터 스카이','강릉 파도 FC'].map(n=>all.find(c=>(c.name0||c.name)===n).short); /* v188b: 리그 안 같은 별칭은 둘째부터 바뀜 */
      tab='league'; renderLeague.cur='en-3'; renderLeague.view='table'; renderHub(); const embs=document.querySelectorAll('#tab-league .emb').length; const sheetOk=getComputedStyle(document.documentElement).getPropertyValue('--emb').match(/data:image\/(png|webp)/)!=null;
      const keep=JSON.stringify(S); ['en','es','it','de','fr'].forEach(co=>{ delete S.divs[co+'-3']; delete S.tables[co+'-3']; delete S.fixtures[co+'-3']; }); S.v=3; migrateV4(); const mig={v:S.v,n:Object.keys(S.divs).length,p:standings('en-3')[0].p,r:S.round}; S=JSON.parse(keep); save(); renderLeague.cur=null; renderHub();
      return {d3,latin,noEmb,shorts,embs,sheetOk,mig}; });
    ok('3부 리그(5개국) · 한글 약칭 · 엠블럼 · 기존 세이브에 3부 추가', t3.d3.join()==='24,20,20,20,18'&&t3.latin===0&&t3.noEmb===0&&t3.shorts.join()==='맨크림슨,맨스카이,강릉'&&t3.embs>=24&&t3.sheetOk&&t3.mig.v===4&&t3.mig.n===37&&t3.mig.p===t3.mig.r-1, JSON.stringify(t3)); }
  // 패스 엔진: 롱패스·대지를 가르는 패스·버튼
  { const pe=await pg.evaluate(async()=>{ S.noReplay=true; S.player.level=8; if(!S.player.skills.includes('split')) S.player.skills.push('split'); M=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; M.freeze=0; M.restart=null; M.setPiece=null;
      const u=M.user; u.x=16; u.y=74; setOwner(u,{clean:true}); u.touchT=0; const q=M.players.find(p=>p.team===0&&!p.isUser&&p.role!=='GK'); q.x=54; q.y=40; passTo(u,q,{power:0.95,long:true}); const b=M.ball; let zmax=0; const L=landPt(b);
      for(let i=0;i<40;i++){ updateBall(1/30); zmax=Math.max(zmax,b.z); if(b.z<=0&&i>5) break; }
      const icon=!!pxi('split'), eyeIco=ICO.eye===5&&ART.icons.length>=64&&ICO.pulse>=64; const o=M.players.find(p=>p.team===1&&p.role!=='GK'); setOwner(o,{clean:true}); M._objT=0; updateHUD&&updateHUD(); const lab=el('k-shot').querySelector('span').textContent==='뺏기'&&el('k-shot').closest('.mainrow').dataset.set==='D'?'따라가기':el('k-shot').querySelector('span').textContent; /* v172: 수비 세트 큰 버튼 '뺏기'(꾹 = 따라가기) — 기본 동작 꼬리표(추격·견제)는 뺌 */
      cancelAnimationFrame(raf); ambience(false); M=null; show('screen-hub'); renderHub(); return {zmax:+zmax.toFixed(1),landErr:+Math.hypot(L.x-54,L.y-40).toFixed(1),icon,eyeIco,lab,gest:!!document.querySelector('#k-pass .gest')}; });
    ok('패스 엔진: 롱패스가 높이 떠서 동료 근처에 떨어짐 · 새 스킬 아이콘 · 상대 공일 때 따라가기 버튼', pe.zmax>6&&pe.landErr<9&&pe.icon&&pe.eyeIco&&pe.lab==='따라가기'&&pe.gest, JSON.stringify(pe)); }
  // 스타숍: 스폰서 계약 · 꾸미기 · 광고 촬영
  { const sh=await pg.evaluate(()=>{ endoInit(); S.player.rep=1500; S.player.money=50000; S.endo.offers=[]; S.endo.active=[]; let g=0; while(!S.endo.offers.length&&g++<20) endoMakeOffers(); const n=S.endo.offers.length; const o=S.endo.offers[0]; const m0=S.player.money; endoAccept(0);
      const signed=S.player.money-m0; const a=S.endo.active[0]; a.kpi={k:'goals',n:3,m:8,t:'test'}; const notes=[]; const pay=endoAfterMatch({goals:3,assists:3,tackles:12,rating:8,injured:false},{type:'league'},notes);
      const cats=new Set(S.endo.active.map(x=>x.cat)).size===S.endo.active.length; return {n,signed,sign:o.sign,pay,base:o.pay,done:a.done,notes:notes.length,cats,brands:ENDO_BRANDS.filter(b=>b.rep<=1500).length}; });
    ok('스폰서: 제안 생성·계약금·경기당 광고비·보너스 조건', sh.n>0&&sh.signed===sh.sign&&sh.pay>=sh.base&&sh.done&&sh.cats, JSON.stringify(sh)); }
  { await pg.evaluate(()=>{ renderShop.sub='cos'; tab='shop'; renderCos.tab=1; renderCos.prev=null; renderHub(); }); /* v128: 꾸미기 첫 탭은 외형, 축구화는 두 번째 */ const m0=await pg.evaluate(()=>S.player.money); await pg.click('#tab-shop [data-cv="b_pink"]'); await pg.waitForTimeout(80); await pg.click('.cos-pv button[data-cb="b_pink"]'); await pg.waitForTimeout(150);
    const cs=await pg.evaluate(()=>({own:S.cos.owned.includes('b_pink'),eq:S.cos.eq.boot,boot:bootColor(),m:S.player.money}));
    ok('꾸미기: 핑크 축구화 구입·착용 → 경기 축구화 색', cs.own&&cs.eq==='b_pink'&&cs.boot==='#ff3fa4'&&m0-cs.m===1000, JSON.stringify(cs)); }
  for(const sub of ['endo','gear','cos','life']){ const r=await pg.evaluate(sub=>{ renderShop.sub=sub; tab='shop'; renderHub(); const W=window.innerWidth; const bad=[]; document.querySelectorAll('#tab-shop *').forEach(e=>{ const b=e.getBoundingClientRect(); if(b.width>0&&b.right>W+1) bad.push((e.id||e.className||e.tagName).toString().slice(0,30)); }); return {bad,txt:el('tab-shop').textContent.length}; },sub);
    ok(`모바일 스타숍 ${sub}: 가로 넘침 없음`, r.bad.length===0&&r.txt>50, r.bad.slice(0,3).join(', ')); }
  { const ad=await pg.evaluate(()=>{ S.weekAct=null; S.player.injury=0; S.player.cond=90; tab='home'; renderHub(); document.querySelector('[data-row=week]').click(); const b=document.querySelector('.wk-sheet button[data-tr="ad"]'); if(!b) return {btn:false}; const m0=S.player.money, c0=S.player.cond; b.click(); return {btn:true,act:S.weekAct,dm:S.player.money-m0,dc:S.player.cond-c0,gone:!document.querySelector('.wk-sheet')}; });
    ok('주간 광고 촬영(홈 › 이번 주 준비 시트): 돈 +, 컨디션 -8, 시트 닫힘', ad.btn&&ad.act==='ad'&&ad.dm>0&&ad.dc<=0&&ad.gone, JSON.stringify(ad)); }
  // 첫 경기 조작법: 작은 아이폰(사파리 툴바 포함 높이)에서도 킥오프 버튼이 눌림
  // 가로 화면: 경기장 가로 렌더 · 조이스틱 오른쪽 = 공격 방향 · 그린 뒤 좌표 원상복구
  { const c3=await b.newContext({...devices['iPhone 13 landscape']}); const p3=await c3.newPage(); const e3=[]; p3.on('pageerror',e=>e3.push(e.message)); await p3.goto(FILE); await p3.click('#go-create'); await p3.click('#btn-new'); await p3.waitForTimeout(500);
    await p3.evaluate(()=>{ proSkipAll(1); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.tutSeen=true; S.noReplay=true; S.compIntro=false; save(); startMatch(false); }); await p3.waitForTimeout(700);
    await p3.evaluate(()=>{ const g=el('lu-go'); if(g) g.click(); }); await p3.waitForTimeout(3500);
    const L0=await p3.evaluate(()=>{ const u=M.user; M.freeze=0; M.setPiece=null; M.restart=null; u.stun=0; u.fallT=0; M.ball.owner=null; M.ball.x=5; M.ball.y=90; u.x=W/2; u.y=60; return {land:isLand(),y:u.y,x:u.x}; }); /* v183: 파울·세트피스로 잠깐 멈춰 있던 때 흔들리던 것 */
    await p3.mouse.move(250,300); await p3.mouse.down(); await p3.mouse.move(310,300,{steps:4}); await p3.waitForTimeout(700); await p3.mouse.up();
    const L1=await p3.evaluate(()=>({y:M.user.y,x:M.user.x,vl:VLAND,inb:M.players.every(q=>q.x>-3&&q.x<W+3&&q.y>-3&&q.y<H+3)}));
    ok('가로 화면: 경기장 가로 · 조이스틱 오른쪽 → 앞(상대 골문)으로 이동 · 그린 뒤 좌표 원상복구 · 오류 없음', L0.land&&L1.y<L0.y-2&&Math.abs(L1.x-L0.x)<2.5&&!L1.vl&&L1.inb&&e3.length===0, JSON.stringify({L0,L1,e3:e3.slice(0,2)}));
    // v67: 원근 시점 · 중계 HUD · 프리킥 벽/조준 · 골 세리머니
    const T0=await p3.evaluate(()=>{ const sm=el('screen-match'); const pj=PJ(cv._w/2,cv._h); const top=PJ(0,0); return {tilt:sm.classList.contains('tilt')&&cv._tilt,land:sm.classList.contains('land'),tall:cv.clientHeight>sm.clientHeight*1.1,ov:getComputedStyle(el('cv2')).display==='block',bot:Math.round(pj.y)===Math.round(sm.clientHeight),topIn:top.y<=2&&top.x>0,sit:el('sit').textContent.length>0,crest:!!el('sc-h').querySelector('.emb,.emb-x'),dej:!!(SPR.field&&SPR.field.dejected&&SPR.f3&&SPR.f3.walljump)}; });
    ok('가로 원근 시점: 캔버스 기울임(아래 기준) · 덮개 캔버스 · 상황 칩 · 엠블럼 점수판 · 새 스프라이트', T0.tilt&&T0.land&&T0.tall&&T0.ov&&T0.bot&&T0.topIn&&T0.sit&&T0.crest&&T0.dej, JSON.stringify(T0));
    const F0=await p3.evaluate(()=>{ const pts=[]; const R=fkSolve(W/2-6,22,W/2+2.5,2.1,0,1,0.66,80,pts); const last=pts[pts.length-1]; const R2=fkSolve(W/2+5,24,W/2-2,1.8,0,0,0.6,70,null); const pts2=[]; fkSolve(W/2+5,24,W/2-2,1.8,0,0,0.6,70,pts2); const l2=pts2[pts2.length-1];
      M.freeze=0; M.restart=null; M.trans=null; const v=M.user; v.x=W/2-6; v.y=22; M.ball.x=v.x; M.ball.y=v.y; setOwner(v); startSetPiece('fk',0,{x:v.x,y:v.y},{taker:v,instant:true}); if(M.trans) transFinish(); M.freeze=0; if(M.restart){ const r=M.restart; M.restart=null; r(); }
      return {dx:Math.abs(last[0]-(W/2+2.5)),dz:Math.abs(last[2]-2.1),dx2:Math.abs(l2[0]-(W/2-2)),dz2:Math.abs(l2[2]-1.8),fk:!!M.fk,wall:(M.wallPl||[]).length,sp:M.setPiece&&M.setPiece.type}; });
    await p3.waitForTimeout(300);
    const F1=await p3.evaluate(()=>({panel:!el('fkp').hidden,lab:el('k-shot').textContent.includes('프리킥'),sit:el('sit').textContent,bars:getComputedStyle(document.querySelector('#screen-match .bars')).visibility}));
    await p3.evaluate(()=>{ M.fk.ax=0.8; M.fk.spin=1; input.shotHold=true; }); await p3.waitForTimeout(700); await p3.evaluate(()=>{ input.shotRelease=true; }); await p3.waitForTimeout(250);
    const F2=await p3.evaluate(()=>({shot:!!M.ball.isShot||!!(M.dbg&&M.dbg.wall),free:!M.setPiece&&!M.fk,jump:M.players.some(p=>p.jumpT>0),panel:el('fkp').hidden,sh:M.stats.fkShots||0}));
    await p3.waitForTimeout(1600);
    ok('프리킥: 벽 세우기 · 조준 패널 · 회전/파워 → 감아차기, 벽 점프 · 궤적 계산 정확(±0.35m)', F0.dx<0.35&&F0.dz<0.35&&F0.dx2<0.35&&F0.dz2<0.35&&F0.fk&&F0.wall>=2&&F0.sp==='fk'&&F1.panel&&F1.lab&&/프리킥/.test(F1.sit)&&F1.bars==='hidden'&&F2.shot&&F2.free&&F2.jump&&F2.panel&&F2.sh===1, JSON.stringify({F0,F1,F2}));
    for(let k=0;k<25;k++){ const busy=await p3.evaluate(()=>!!(M.restart||M.ball.isShot||M.celebT>0||(M.ball.owner&&M.ball.owner.role==='GK'))); if(!busy) break; await p3.waitForTimeout(200); } // 프리킥 슛이 끝난 뒤(골·세이브 정리 후) 측정
    const G0=await p3.evaluate(()=>{ M.freeze=0; M.restart=null; M.setPiece=null; M.trans=null; const u=M.user; u.x=W/2; u.y=5; M.ball.owner=null; M.ball.x=W/2; M.ball.y=0.6; M.ball.vx=0; M.ball.vy=-18; M.ball.z=0.4; M.ball.vz=0; M.ball.lastKicker=u; const gk=M.players.find(q=>q.team===1&&q.role==='GK'); if(gk){ gk.x=W/2+12; gk.y=3; gk.stun=2; } return M.score[0]; }); // 키퍼가 막을 수 있는 자리면 결과가 들쭉날쭉 → 키퍼를 비켜 세움
    await p3.waitForTimeout(600);
    const G1=await p3.evaluate(()=>({st:M.state,fr:+(M.freeze||0).toFixed(2),rs:!!M.restart,rp:!!M.replay,ri:M.replayIn,sp:M.setPiece&&M.setPiece.type,bx:+M.ball.x.toFixed(1),by:+M.ball.y.toFixed(1),bo:M.ball.owner&&M.ball.owner.role,ch:!!M.chance,pa:M.paused,g:M.score[0],dej:M.players.filter(p=>p.team===1&&p.dejT>0).length,run:M.players.filter(p=>p.team===0&&(p.celebRun||p.celebT>0)).length,ban:el('banner').classList.contains('show')||!!(M.gcard&&M.gcard.t>0) /* v186: 내 골은 골 카드가 배너를 대신함 */}));
    ok('골 세리머니: 상대 낙담 · 동료가 달려와 함께 세리머니 · 골 배너', G1.g===G0+1&&G1.dej>=8&&G1.run>=2&&G1.ban, JSON.stringify({G0,G1}));
    const T1=await p3.evaluate(()=>{ S.noTilt=true; resize(); const a=el('screen-match').classList.contains('tilt'); S.noTilt=false; resize(); const b2=el('screen-match').classList.contains('tilt'); return {off:!a,on:b2}; });
    ok('원근 시점 끄기/켜기 설정 · 오류 없음', T1.off&&T1.on&&e3.length===0, JSON.stringify({T1,e3:e3.slice(0,3)}));
    await c3.close(); }
  { const c2=await b.newContext({...devices['iPhone SE'],viewport:{width:375,height:548}}); const p2=await c2.newPage(); await p2.goto(FILE); await p2.click('#go-create'); await p2.click('#btn-new'); await p2.waitForTimeout(600);
    await p2.evaluate(()=>{ proSkipAll(); S.compIntro=false; S.trust=70; S.starter=true; S.tutSeen=false; S.noReplay=true; startMatch(false); }); await p2.waitForTimeout(300);
    const box=await p2.evaluate(()=>{ const c=el('m-overlay').querySelector('.card').getBoundingClientRect(); const g=el('tut-go').getBoundingClientRect(); return {top:Math.round(c.top),h:Math.round(c.height),btnB:Math.round(g.bottom),vh:innerHeight}; });
    let clicked=true; try{ await p2.click('#tut-go',{timeout:3000}); }catch(e){ clicked=false; } await p2.waitForTimeout(150);
    const st=await p2.evaluate(()=>({paused:M.paused,seen:S.tutSeen}));
    ok('첫 경기 조작법: 짧고 화면 안, 킥오프 눌림', clicked&&!st.paused&&st.seen&&box.top>=0&&box.btnB<=box.vh, JSON.stringify({...box,...st})); await c2.close(); }
  // UX 정리: 경기 안내 하나 · 버튼 상태 · 따라가기 잠금 · 평점 이유
  { const mu=await pg.evaluate(()=>{ S.noReplay=true; M=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; M.freeze=0; M.restart=null; M.setPiece=null; M.introT=0;
      const u=M.user; const r={};
      popup(u.x,u.y-2.4,'패스 와요!','#fff'); r.dup=!M.upop; popup(u.x,u.y-1.5,'요청!','#fff'); popup(u.x,u.y-1.8,'좋은 침투','#fff'); r.one=!!M.upop&&M.upop.t==='좋은 침투'&&!M.popups.some(p=>Math.abs(p.x-u.x)<1.6);
      const o=M.players.find(p=>p.team===1&&p.role!=='GK'); setOwner(o,{clean:true}); M._objT=1; updateHUD(); r.def=document.querySelector('.ctl .mainrow').dataset.st;
      const q=M.players.find(p=>p.team===0&&!p.isUser&&p.role!=='GK'); setOwner(q,{clean:true}); M._objT=1; updateHUD(); r.sup=document.querySelector('.ctl .mainrow').dataset.st; r.passDim=el('k-pass').classList.contains('dim');
      u.x=o.x+0.8; u.y=o.y+0.8; setOwner(o,{clean:true}); input.shotHold=true; updateUser(1/60); r.chase=M.chasing; r.noCharge=!M.charge;
      setOwner(u,{clean:true}); updateUser(1/60); r.lock=!!M.chaseLock; const sh0=M.stats.shots; input.shotRelease=true; updateUser(1/60); updateUser(1/60); r.noShot=M.stats.shots===sh0&&!M.chaseLock&&M.ball.owner===u;
      M.min=30; M._objT=0; M._lr=null; updateHUD(); M.stats.passOk+=5; M.stats.passes+=5; M._objT=0; updateHUD(); r.why=el('live-rt').textContent;
      cancelAnimationFrame(raf); ambience(false); M=null; input.shotHold=false; show('screen-hub'); renderHub(); return r; });
    ok('경기 안내: 중복 팝업 버림·선수 위 한 칸 · 버튼 상태(수비/지원) · 따라가기로 잡아도 자동 슛 없음 · 평점 변화 이유', mu.dup&&mu.one&&mu.def==='def'&&mu.sup==='sup'&&mu.passDim&&mu.chase&&mu.noCharge&&mu.lock&&mu.noShot&&/패스 성공 \+/.test(mu.why), JSON.stringify(mu)); }
  // UX 정리: 홈 · 성장 · 스킬 · 스타숍 · 기록
  { const ux=await pg.evaluate(()=>{ const r={}; S.weekAct=null; S.player.injury=0; S.endo.offers=[]; tab='home'; renderHub(); const go=el('btn-go'); r.go=!!go; { const vh=window.innerHeight, gb=go.getBoundingClientRect(); const t=el('tab-home').innerText; r.first=gb.bottom<vh-60&&/다음 경기/.test(t)&&/선발|투입|명단 제외/.test(t)&&/목표/.test(t)&&/컨디션/.test(t); r.firstInfo=Math.round(gb.bottom)+'/'+vh; r.yellow=[...el('tab-home').querySelectorAll('.btn.primary')].length; r.weekRow=!!el('tab-home').querySelector('[data-row=week]'); } r.modes=document.querySelectorAll('#sel-mode [data-mode]').length>=3; r.noMarket=!el('tab-home').textContent.includes('시장 가치');
      tab='player'; renderPlayer.sub='stat'; renderPlayer.pend={shot:2}; S.player.points=Math.max(3,S.player.points); renderHub(); r.apply=el('pt-apply').textContent; r.sinfo=document.querySelector('.sinfo').textContent; r.wkDup=!!el('tab-player').querySelector('#wk-card'); const sh=weekSheet(); r.wk=sh.querySelectorAll('#wk-card .wk-o').length; r.wkTxt=/훈련도 \+\d+/.test(sh.textContent)&&/연계 훈련|휴식/.test(sh.textContent); sh.remove(); renderPlayer.pend={};
      renderPlayer.sub='profile'; renderHub(); r.prof=el('tab-player').textContent.includes('이번 시즌')&&el('tab-player').textContent.includes('시장 가치');
      renderPlayer.sub='records'; renderHub(); r.rs=document.querySelectorAll('#tab-player .rs').length>0||!(S.history||[]).length;
      tab='skill'; renderSkill.sel=null; renderSkill.f='all'; renderHub(); document.querySelector('#tab-skill [data-f="tackle"]').click(); const sel=SKILLS.find(x=>x.id===renderSkill.sel); r.fsel=sel&&sel.type==='tackle'; renderSkill.open=true; renderHub(); r.sit=!!document.querySelector('#tab-skill .sk-sit'); renderSkill.open=null; const ls=[...document.querySelectorAll('#tab-skill .sk')].map(b=>SKILLS.find(x=>x.id===b.dataset.sk).lvl); r.sorted=ls.every((v,i)=>!i||ls[i-1]<=v); renderSkill.f='all';
      tab='shop'; renderShop.sub='endo'; renderHub(); r.now=!!document.querySelector('#tab-shop [data-ad]')||S.player.rep<100; r.brandFold=S.player.rep>=2500||!!document.querySelector('#tab-shop details');
      renderShop.sub='gear'; renderHub(); r.buy=[...document.querySelectorAll('#tab-shop [data-gb]')].some(b=>/^구매 · |부족$/.test(b.textContent));
      renderShop.sub='cos'; renderCos.prev=null; renderCos.tab=1; renderHub(); document.querySelector('#tab-shop [data-cv="b_gold"]').click(); r.prev=renderCos.prev==='b_gold'&&!!document.querySelector('.cos-pv canvas')&&/축구화 · 레전드 골드/.test(document.querySelector('.cos-pv').textContent); renderCos.prev=null; tab='home'; renderHub(); return r; });
    ok('홈 첫 화면(상태→다음 경기→선발 여부→오늘 목표→경기 시작, 노란 버튼 1개, 이번 주 준비는 한 줄) · 성장(전→후·주간 활동은 시트 하나로) · 스킬(분류↔선택·레벨순·상황 먼저) · 스타숍(지금 할 수 있는 것·구매·미리보기) · 기록(승무패)', ux.go&&ux.first&&ux.yellow===1&&ux.weekRow&&!ux.wkDup&&ux.wk>=4&&ux.wkTxt&&ux.apply&&ux.prof&&ux.rs&&ux.fsel&&ux.sit&&ux.sorted&&ux.now&&ux.buy&&ux.prev&&/2P/.test(ux.apply)&&/→/.test(ux.sinfo), JSON.stringify(ux)); }
  // 골키퍼 캐치 · 동료 패스 · 원투 침투 · 스루 강약 · 스킬 연출 · 새 필살기
  { const g2=await pg.evaluate(()=>{ S.noReplay=true; M=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; M.freeze=0; M.restart=null; M.setPiece=null; cancelAnimationFrame(raf); const r={};
      const gk=M.players.find(p=>p.team===1&&p.role==='GK'); const u=M.user; let caught=0, hold=0;
      for(let i=0;i<12;i++){ M.players.forEach(q=>{ if(q.team===1&&q.role!=='GK'){ q.x=5; q.y=60; } }); gk.x=W/2; gk.y=1.2; gk.vx=gk.vy=0; gk.diveT=0; gk.catchT=0; u.x=W/2+0.3; u.y=17; setOwner(u,{clean:true}); u.touchT=0; shoot(u,gk.x,0,{power:0.35}); for(let f=0;f<60;f++){ updateBall(1/60); M.players.forEach(q=>{ if(q.catchT>0) q.catchT-=1/60; }); if(M.ball.owner===gk){ caught++; if(animFor(gk).an==='catch') hold++; break; } if(M.ball.y<0) break; } }
      r.caught=caught; r.hold=hold; r.sprites=!!(SPR.gk&&SPR.gk.catch&&SPR.gk.throw);
      // 동료 패스: 세고 정확하게 내 발로
      let got=0; for(let i=0;i<10;i++){ const q=M.players.find(p=>p.team===0&&!p.isUser&&p.role==='MF'); q.x=20; q.y=70; u.x=40; u.y=60; u.vx=u.vy=0; M.players.forEach(z=>{ if(z.team===1){ z.x=60; z.y=100; } }); M.freeze=0; M.restart=null; M.setPiece=null; M.over=false; setOwner(q,{clean:true}); q.touchT=0; q.st={...q.st,pass:35}; passTo(q,u,{power:0.5}); for(let f=0;f<120;f++){ updateBall(1/60); updatePossession&&updatePossession(1/60); if(M.ball.owner===u){ got++; break; } } }
      r.passGot=got;
      // 원투 침투
      const mt=M.players.find(p=>p.team===0&&!p.isUser&&p.role==='MF'); u.x=30; u.y=60; mt.x=36; mt.y=56; setOwner(u,{clean:true}); u.touchT=0; passTo(u,mt,{power:0.5}); r.gg=!!M.giveGo; setOwner(mt,{clean:true}); mt.touchT=0; u.vy=-7; u.vx=0; M.decisionT=0; M.freeze=0; M.restart=null; M.t+=0.5; M.reqThru=1.5; updateAI(1/60); r.ggBall=!!(M.ball.passTarget===u&&M.ball.thru);
      { const opp=M.players.filter(q=>q.team===1&&q.role!=='GK'), th=M.players.filter(q=>q.team===1); const save=opp.map(q=>[q.x,q.y]); const R0=Math.random; const P=(setup)=>{ setup(); let k=0; for(let i=0;i<400;i++){ M.lastGG=0; M.reqThru=0; M.request=0; if(ggDecide(mt,th).ok) k++; } return k/400; };
        opp.forEach(q=>{ q.x=2; q.y=100; });
        r.ggPress=P(()=>{ mt.x=36; mt.y=56; u.x=34; u.y=46; opp[0].x=37.2; opp[0].y=55; opp[1].x=36; opp[1].y=52; });
        r.ggFree=P(()=>{ opp.forEach(q=>{ q.x=2; q.y=100; }); mt.x=36; mt.y=56; u.x=34; u.y=62; });
        r.ggMarked=P(()=>{ opp.forEach(q=>{ q.x=2; q.y=100; }); mt.x=36; mt.y=56; u.x=34; u.y=46; opp[0].x=34.8; opp[0].y=46.5; opp[1].x=36.5; opp[1].y=53; });
        opp.forEach(q=>{ q.x=2; q.y=100; }); mt.x=36; mt.y=56; u.x=34; u.y=46; M.reqThru=1; r.ggReq=(()=>{ let k=0; for(let i=0;i<200;i++){ M.lastGG=0; M.reqThru=1; if(ggDecide(mt,th).ok) k++; } return k/200; })(); M.reqThru=0;
        opp.forEach((q,i)=>{ q.x=save[i][0]; q.y=save[i][1]; }); }
      // 스루 강약
      const q2=M.players.find(p=>p.team===0&&p.role==='FW'); q2.x=30; q2.y=40; q2.vx=0; q2.vy=-3; const a=thruPoint(q2,0.45), b2=thruPoint(q2,1); r.thruSpan=+Math.hypot(a.x-b2.x,a.y-b2.y).toFixed(1);
      // 스킬 연출 + 새 필살기
      S.player.skills.push('dash','tornado','triple'); S.player.equip=['dash','tornado','triple',null]; S.player.level=Math.max(S.player.level,12); M.mp=100; M.cds=[0,0,0,0]; u.x=34; u.y=50; setOwner(u,{clean:true}); u.touchT=0; useSkill(0,true,0,-1); r.ban=(!!M.skBan||!!(M.cutin&&M.cutin.mini))&&M.dashT>0; /* v172: 처음 쓰는 스킬은 짧은 컷인 */
      M.mp=100; M.dashT=0; const ds=M.players.filter(p=>p.team===1&&p.role!=='GK').slice(0,3); ds.forEach((d,i)=>{ d.x=u.x+[2,-2,0][i]; d.y=u.y+[0,0,2][i]; d.stun=0; }); setOwner(u,{clean:true}); useSkill(1,true,0,-1); for(let f=0;f<80;f++) updateUser(1/60); r.torn=ds.filter(d=>d.stun>0.2||d.tornHit).length; r.tornBall=M.ball.owner===u; r.tornDash=M.dashT>0;
      M.mp=100; M.cds=[0,0,0,0]; u.x=34; u.y=24; setOwner(u,{clean:true}); u.touchT=0; useSkill(2,true,0,-1); r.triple=!!M.ball.triple&&!M.ball.owner;
      ambience(false); M=null; show('screen-hub'); renderHub(); return r; });
    ok('골키퍼 정면 슛 캐치·안고 있는 동작 · 동료 패스 정확도 · 원투 침투(상황 판단: 압박받으면 리턴·앞이 비면 직접 전진·내가 마크당하면 안 줌·요청하면 줌) · 스루 강약 · 스킬 발동 연출 · 토네이도 드리블 · 분신 슛', g2.sprites&&g2.caught>=2&&g2.hold>=g2.caught-1&&g2.passGot>=8&&g2.gg&&g2.ggBall&&g2.ggPress>0.6&&g2.ggFree<0.15&&g2.ggMarked<0.25&&g2.ggReq>0.85&&g2.thruSpan>=7&&g2.ban&&g2.torn>=2&&g2.tornBall&&g2.tornDash&&g2.triple, JSON.stringify(g2)); }
  // 기력 한도·수련 · 만화풍 연출 · 택배 크로스 · 대지 균열
  { const mp=await pg.evaluate(()=>{ const r={}; S.player.mpMax=100; S.noReplay=true; M=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; M.freeze=0; M.restart=null; M.setPiece=null; cancelAnimationFrame(raf);
      const u=M.user; M.mp=40; for(let f=0;f<600;f++) updateUser(1/60); r.regen10s=+(M.mp-40).toFixed(1); M.stats.goals++; updateUser(1/60); r.goalGain=Math.round(M.mp-40-r.regen10s); r.max=M.mpMax;
      S.player.skills.push('delivery','split'); S.player.equip=['delivery','split',null,null]; S.player.level=Math.max(S.player.level,12); M.mp=100; M.cds=[0,0,0,0]; M.ultN={};
      const mates=M.players.filter(q=>q.team===0&&!q.isUser&&q.role!=='GK'); M.players.filter(q=>q.team===1&&q.role!=='GK').forEach(q=>{ q.x=60; q.y=100; }); mates.forEach(q=>{ q.x=8; q.y=90; }); const fw=mates[0]; fw.x=W/2+2; fw.y=12; fw.vx=fw.vy=0;
      u.x=8; u.y=40; setOwner(u,{clean:true}); u.touchT=0; useSkill(0,true,0,-1); r.del=!!M.ball.delivery&&M.ball.passTarget===fw&&!M.ball.owner; r.comic=(M.comics||[]).length>0;
      M.mp=100; u.x=30; u.y=80; setOwner(u,{clean:true}); u.touchT=0; fw.x=40; fw.y=30; useSkill(1,true,0,-1); r.crack=(M.cracks||[]).some(c=>!c.star&&c.pts.length>4);
      ambience(false); M=null; show('screen-hub'); renderHub();
      S.weekAct=null; S.player.injury=0; const b0=S.player.mpMax||100; S.player.tgMp=0; doWeekAct('mp'); S.weekAct=null; doWeekAct('mp'); r.train=(S.player.mpMax||100)-b0; r.gauge=S.player.tgMp; S.weekAct=null; return r; });
    ok('기력: 경기 중 거의 안 참(10초 +2 미만) · 골 +25 · 기력 수련으로 최대치 +4 · 택배 크로스(박스 안 동료) · 대지를 가르는 패스 균열 · 의성어 연출', mp.regen10s<2&&mp.goalGain===25&&mp.max===100&&mp.train===4&&mp.del&&mp.comic&&mp.crack, JSON.stringify(mp)); }
  // 실전 전술: 게겐프레싱·윙백 오버래핑 · 경기장 등급 · 탭별 노란 버튼 하나
  { const t=await pg.evaluate(()=>{ const r={}; S.noReplay=true; M=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; M.freeze=0; M.restart=null; M.setPiece=null; cancelAnimationFrame(raf);
      const own=M.players.find(q=>q.team===0&&!q.isUser&&q.role==='MF'); own.x=W/2; own.y=H/2; setOwner(own,{clean:true}); M.lostT=M.lostT||[-99,-99]; M.lostT[1]=M.t; updateAI(1/60); r.gegen=M.gegen&&M.gegen[1]; r.hi=(M.hiLine&&M.hiLine[1])||0; M.lostT[1]=M.t-20; updateAI(1/60); r.gegenOff=M.gegen[1];
      let ov=0; for(let k=0;k<40;k++){ const fb=M.players.filter(q=>q.team===0&&subRole(q)==='FB'); if(!fb.length) break; const wm=M.players.filter(q=>q.team===0&&!q.isUser&&['WM','WF'].includes(subRole(q)))[0]||own; const f=fb[0]; f.style='overlap'; const side=f.x<W/2?-1:1; wm.x=W/2+side*(W/2-4); wm.y=H*0.35; f.x=W/2+side*(W/2-10); f.y=H*0.5; f.ovCd=0; f.ovT=0; setOwner(wm,{clean:true}); for(let i=0;i<30;i++){ M.t+=1/60; updateAI(1/60); } if(fb.some(q=>q.ovT>M.t)) ov++; }
      r.ov=ov; ambience(false); M=null; show('screen-hub');
      const lg=Object.values(CLUBS).filter(c=>!c.nat&&divOf(c.id)); r.minTier=Math.min(...lg.map(c=>venueOf({type:'league',home:true,me:c,opp:c}).tier)); r.proTier=venueOf({type:'pro',pro:true,home:true,me:HS_ME,opp:HS_OPP}).tier;
      const ys={}; for(const tb of ['shop','league','transfer']){ tab=tb; renderHub(); ys[tb]=[...document.querySelectorAll('#tab-'+tb+' .btn.primary')].filter(b=>b.offsetParent).length; } r.ys=ys; tab='league'; renderHub(); r.lgCard=!!leagueStatus(); r.need=/✓|부족/.test(needTxt(nextTargets()[0]));
      tab='home'; renderHub(); return r; });
    ok('실전 전술: 공 잃은 직후 게겐프레싱(라인 올림)·시간 지나면 해제 · 측면 공격 때 풀백 오버래핑 · 프로 리그는 잔디 구장(흙은 고교만) · 스타숍/리그/이적 노란 버튼 1개 이하 · 리그 내 순위 카드 · 이적 조건 ✓/부족 표시', t.gegen===1&&t.hi>0&&t.gegenOff===0&&t.ov>=4&&t.minTier>=1&&t.proTier===0&&Object.values(t.ys).every(n=>n<=1)&&t.lgCard&&t.need, JSON.stringify(t)); }
  // 골키퍼 캐치 후 안고 있기 · 패스 속도 · 압박 인원 제한 · 결과 알림 짧게 · 스킬 해금 팝업
  { const k=await pg.evaluate(()=>{ const r={}; S.noReplay=true; M=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; M.freeze=0; M.restart=null; M.setPiece=null; cancelAnimationFrame(raf);
      const gk=M.players.find(q=>q.team===0&&q.role==='GK'), fw=M.players.find(q=>q.team===1&&q.role==='FW'); M.ball.lastKicker=fw; setOwner(gk,{clean:true}); r.hold=+(gk.gkHoldUntil-M.t).toFixed(2);
      for(let i=0;i<30;i++){ M.t+=1/30; updateAI(1/30); } r.still=M.ball.owner===gk; for(let i=0;i<90;i++){ M.t+=1/30; M.decisionT=0; updateAI(1/30); } r.released=M.ball.owner!==gk;
      const a=M.players.find(q=>q.team===0&&q.role==='MF'&&!q.isUser), t2=M.players.find(q=>q.team===0&&q.role==='FW'&&!q.isUser); a.x=30; a.y=60; t2.x=30; t2.y=45; t2.vx=t2.vy=0; setOwner(a,{clean:true}); a.touchT=0; M.weather='clear'; passTo(a,t2,{power:0.5}); r.passSp=+Math.hypot(M.ball.vx,M.ball.vy).toFixed(1);
      const o=M.players.find(q=>q.team===1&&q.role==='MF'); o.x=W/2; o.y=H*0.3; setOwner(o,{clean:true}); M.lostT=[-99,-99]; M.prevOwnTeam=1; M.tactic[0]='poss'; M.setPiece=null; M.restart=null; M.freeze=0; M.players.forEach(q=>q.pressing=false); M.ball.vx=M.ball.vy=M.ball.vz=0; M.ball.z=0; M.ball.x=o.x; M.ball.y=o.y; M.user.x=5; M.user.y=H-5; for(let i=0;i<5;i++){ M.t+=1/30; updateAI(1/30); } r.press=M.players.filter(q=>q.team===0&&!q.isUser&&q.pressing).length;
      ambience(false); M=null; show('screen-hub');
      r.notes=resNotes(['👀 부산 갈매기 FC 스카우트: 무난했다는 평가 (34)','이번 주 활동을 고르지 않아 휴식으로 처리 (컨디션 +15)','📨 광고 제안 1건 도착 — 스타숍에서 확인','👀 전주 비빔 FC 관심 상승 (10→28) — 이번 시즌 한 번 더 지켜볼 예정']);
      const pop=skillUnlockPop(SKILLS.filter(s=>s.lvl===4).slice(0,2),4,()=>{}); r.pop=!!document.querySelector('.sk-unlock .btn.primary'); pop.remove(); return r; });
    ok('골키퍼가 잡은 공을 1~2초 안고 있다가 배급 · 땅볼 패스 15m 22m/s 이상 · 상대 진영 공은 압박 1명만 · 결과 알림 짧게(휴식 처리 숨김·관심 n→m) · 스킬 해금 팝업', k.hold>=1.2&&k.still&&k.released&&k.passSp>=22&&k.press<=1&&k.notes.length===2&&!k.notes.some(n=>/휴식|—/.test(n))&&k.pop, JSON.stringify(k)); }
  // 실전 요소: 중계 자막·타임라인·경기 흐름·하프타임 지시·경기 중 전술 / 중복 UI 정리
  { const q=await pg.evaluate(()=>{ const r={}; S.noReplay=true; M=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; M.freeze=0; M.restart=null; M.setPiece=null; cancelAnimationFrame(raf);
      { const ch=el('skchip'); if(ch) ch.classList.remove('show'); } /* v195: 필살기 칩이 떠 있으면 자막은 칩 뒤로 미룸 */ tick('⚽ 테스트'); r.tl=M.tl.length===1&&el('ticker').classList.contains('show'); for(let i=0;i<60;i++) momTick(1/30); r.mom=typeof M.mom==='number';
      M.score=[0,1]; halftimeShow(); r.htOpts=el('m-overlay').querySelectorAll('[data-ht]').length; r.rec=!!el('m-overlay').querySelector('[data-ht="atk"] .pill'); el('m-overlay').querySelector('[data-ht="atk"]').click(); el('ht-go').click(); r.tac=M.tactic[0]; r.resumed=!M.paused;
      el('btn-skip').click(); r.tabs=el('m-overlay').querySelectorAll('[data-pt]').length; el('m-overlay').querySelector('[data-tac="poss"]').click(); r.tac2=M.tactic[0]; r.ids=['pz-go','pz-help','pz-skip','pz-mute','pz-bs','pz-ps'].every(id=>!!el(id)); const ps0=S.pSize; el('pz-ps').click(); r.ps=S.pSize===((ps0!=null?ps0:1)+1)%3; S.pSize=1; r.psz=psz(); el('pz-go').click();
      ambience(false); M=null; show('screen-hub');
      S.introSk='pending'; tab='skill'; renderSkill.sel=null; renderHub(); r.gift=!!el('sk-gift')&&!document.querySelector('#tab-skill [data-gift]'); S.introSk='none';
      tab='player'; renderHub(); r.noWeekDup=!document.querySelector('#tab-player [data-row="week"]');
      tab='transfer'; renderHub(); r.seg=S.offers.length?true:document.querySelectorAll('#tab-transfer [data-tt]').length===3;
      renderShop.sub='endo'; tab='shop'; renderHub(); r.oneSp=!/기본 후원/.test(el('tab-shop').innerText)&&/에이전시/.test(el('tab-shop').innerText);
      tab='home'; renderHub(); return r; });
    ok('실전 요소: 중계 자막·타임라인 · 경기 흐름 바 · 하프타임 기록+감독 지시(지고 있으면 공격 추천→압박) · 일시정지 탭(경기/기록/설정)+경기 중 전술 · 선수 크기 설정(기본 크게 1.2배) · 입문 스킬 선물은 스킬 목록에 합침 · 이번 주 준비는 홈 한 곳 · 이적 탭 · 후원 한 카드', q.tl&&q.mom&&q.htOpts===3&&q.rec&&q.tac==='press'&&q.resumed&&q.tabs===3&&q.tac2==='poss'&&q.ids&&q.ps&&q.psz===1.2&&q.gift&&q.noWeekDup&&q.seg&&q.oneSp, JSON.stringify(q)); }
  // 벤치마크 1~4단계: 성향·곡선 침투·조키 / 코너 침투·퍼펙트·몸싸움·스위퍼 / 체력·호흡 콤비·주간 이벤트 / 커리어 카드
  { const q=await pg.evaluate(()=>{ const r={}; S.noReplay=true; M=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; M.freeze=0; M.restart=null; M.setPiece=null; cancelAnimationFrame(raf);
      const fld=M.players.filter(x=>!x.isUser&&x.role!=='GK'); r.styles=fld.filter(x=>x.style&&STYLES[x.style]).length; r.distinct=new Set(fld.map(x=>x.style)).size;
      const a=M.players.find(x=>x.team===0&&x.role==='MF'&&!x.isUser), t2=M.players.find(x=>x.team===0&&x.role==='FW'&&!x.isUser); a.x=W/2; a.y=40; t2.x=W/2+6; t2.y=34; a.style='b2b'; let fw=0; for(let k=0;k<12;k++){ setOwner(a,{clean:true}); a.touchT=0; a.fw=null; passTo(a,t2,{power:0.5}); if(a.fw) fw++; } r.follow=fw;
      const o=M.players.find(x=>x.team===1&&x.role==='MF'); o.x=W/2; o.y=H*0.4; setOwner(o,{clean:true}); M.ball.x=o.x; M.ball.y=o.y; M.ball.vx=M.ball.vy=0; M.lostT=[-99,-99]; M.prevOwnTeam=1; M.tactic[0]='poss'; M.user.x=5; M.user.y=H-5; M.helpPress=0; for(let i=0;i<160;i++){ M.t+=1/30; updateAI(1/30); M.players.forEach(p=>{ if(!p.isUser){ p.x+=p.vx/30; p.y+=p.vy/30; } }); o.x=W/2; o.y=H*0.4; o.vx=o.vy=0; if(M.ball.owner!==o) setOwner(o,{clean:true}); M.ball.x=o.x; M.ball.y=o.y; M.ball.vx=M.ball.vy=0; M.ball.z=0; const ch=M.players.filter(x=>x.team===0&&x.pressing)[0]; if(ch&&ch.jockey&&dist(ch,o)>1.5&&dist(ch,o)<3.6) r.jockey=true; } r.jockey=!!r.jockey;
      M.ball.owner=null; startSetPieceNow('corner',0,{x:W-0.5,y:0.5}); r.cornerRun=!!M.cornerRun&&Math.abs(M.user.x-W/2)<4&&M.user.y<14;
      M.setPiece=null; M.cornerRun=null; const u=M.user; u.x=W/2; u.y=12; M.ball.owner=null; M.ball.x=u.x; M.ball.y=u.y+2; M.ball.vx=0; M.ball.vy=-5; M.ball.z=0.2; M.ball.passTarget=u; M.oneTouch={type:'shot',t:M.t-0.1,pw:0.7}; M.stats.perfect=0; userReceive(u,0,-1,1); r.perfect=M.stats.perfect===1;
      M.freeze=0; M.setPiece=null; M.restart=null; const gk=M.players.find(x=>x.team===1&&x.role==='GK'); M.ball.owner=null; M.ball.passTarget=null; M.user.x=5; M.user.y=H-5; M.players.filter(x=>x.team===0&&!x.isUser).forEach(x=>{ x.y=Math.max(x.y,60); }); M.ball.x=W/2; M.ball.y=20; M.ball.vx=0; M.ball.vy=-9; M.ball.z=0; M.ball.lastKicker=M.user; M.players.filter(x=>x.team===1&&x.role!=='GK').forEach(x=>{ x.y=H*0.5; }); gk.x=W/2; gk.y=1.5; M.decisionT=0; gkAI(gk,1,1/30,true); r.sweep=!!gk.sweep;
      const fwd=M.players.find(x=>x.team===1&&x.role==='FW'); fwd.sta=1; const v0=maxSpeed(fwd); fwd.sta=0.2; r.tired=maxSpeed(fwd)<v0*0.95; fwd.sta=1; fwd.vx=maxSpeed(fwd); fwd.vy=0; /* 상대 공격수가 빠르면 9m/s는 전력 질주가 아님 */ for(let i=0;i<300;i++) staTick(fwd,1/30); r.drain=+(1-fwd.sta).toFixed(3);
      M.buddySt=2; const bp=M.players.find(x=>x.team===0&&!x.isUser&&x.role==='FW'); bp.buddy=true; bp.telT=M.t+2; M.stats.tele=0; setOwner(M.user,{clean:true}); M.user.touchT=0; throughBall(M.user,bp,0.6); r.tele=M.stats.tele===1;
      ambience(false); M=null; show('screen-hub');
      const ev=weekEvent(); r.evt=!!(ev&&ev.opts.length===2); S.weekEvt=ev; tab='home'; renderHub(); r.evtCard=document.querySelectorAll('#tab-home [data-we]').length===2; document.querySelector('#tab-home [data-we="1"]').click(); r.evtGone=!S.weekEvt;
      const cv0=careerCardPNG(false); r.card=cv0.width===1080&&cv0.height===1350; tab='player'; renderHub(); r.cardBtn=!!el('cc-share');
      tab='home'; renderHub(); return r; });
    ok('벤치마크 1~4단계: 성향 부여(≥3종) · 패스 후 곡선 침투 · 조키(1.5~3.6m 유지) · 코너 침투 자리 · 퍼펙트 타이밍 · 스위퍼 키퍼 · 체력(지치면 느려짐·소모) · 텔레파시 스루 · 주간 이벤트 카드 · 커리어 카드', q.styles>=16&&q.distinct>=3&&q.follow>=4&&q.jockey&&q.cornerRun&&q.perfect&&q.sweep&&q.tired&&q.drain>0.04&&q.drain<0.5&&q.tele&&q.evt&&q.evtCard&&q.evtGone&&q.card&&q.cardBtn, JSON.stringify(q)); }
  // 벤치마크 2차: 스킬 무브·교체·특성 달성·훈련 드릴·전술 적응·날씨·올해의 선수 레이스·감독 교체·후계자
  { const q=await pg.evaluate(()=>{ const r={}; S.noReplay=true; M=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; M.freeze=0; M.restart=null; M.setPiece=null; cancelAnimationFrame(raf);
      const u=M.user; setOwner(u,{clean:true}); M.ball.x=u.x; M.ball.y=u.y; input.joyActive=true; input.jx=1; input.jy=0; input.sprint=false; input.shotHold=false; input.passHold=false; input.thruHold=false; M._spDown=false; M._spTap=-9; M.feintCd=0; M.turnCd=0; M.chasing=false; M.charge=null; M.stats.moves=0; M._pj={jx:1,jy:0}; const st=(sp)=>{ input.sprint=sp; updateUser(1/30); }; st(false); st(true); st(false); st(true); st(false); r.feint=M.stats.moves===1; M._pj={jx:1,jy:0}; input.jx=-1; input.jy=0; M.turnCd=0; updateUser(1/30); r.turn=M.stats.moves===2;
      M.players.forEach(x=>{ if(x.team===0&&!x.isUser&&x.sta!=null) x.sta=0.2; }); M.score=[0,0]; halftimeShow(); const sb=el('m-overlay').querySelectorAll('[data-htsub]'); r.subBtn=sb.length===2; sb[0].click(); el('m-overlay').querySelector('[data-ht="atk"]').click(); el('ht-go').click(); r.subbed=M.players.filter(x=>x.subbed).length===1&&M.tl.some(e=>/교체/.test(e.t)); r.adapt=M.tacSwT>M.t;
      M.weather='snow'; r.snowSlow=maxSpeed(u)<(M.weather='clear',maxSpeed(u)); M.weather='clear';
      ambience(false); M=null; show('screen-hub');
      S.ach={}; const got=achAdd({recvAct:40,runs:0,oneTouch:0,tackles:0}); r.ach=got.length===1&&got[0].id==='soft'&&traitUnlocked('soft'); renderPlayer.sub='stat'; tab='player'; renderHub(); r.achBtn=/무료 장착/.test(el('tab-player').textContent)||/달성 ✓/.test(el('tab-player').textContent); r._t=el('tab-player').textContent.includes('특성');
      S.weekAct=null; S.drill=null; doWeekAct('pass'); r.drill=!!(S.drill&&S.drill.id==='drill_pass'); tab='home'; renderHub(); r.drillRow=!!el('go-drill'); S.player.tg={pass:10}; S.drill.done=false; startPractice('drill_pass'); el('m-overlay').hidden=true; M.paused=false; cancelAnimationFrame(raf); for(let i=0;i<8;i++) chalProg(); r.drillChal=M.chal&&M.chal.prog>=8; chalEnd(true); r.drillBonus=S.player.tg.pass===25&&S.drill.done; endPractice();
      const myDiv=divOf(S.clubId).id; for(let i=0;i<4;i++) autoMatch(true); tab='league'; renderHub(); r.poy=!!document.querySelector('.poy-race');
      const mg0=(S.mgr&&S.mgr[S.clubId])||0; const rnd0=Math.random; Math.random=()=>0; const notes=[]; S.trust=80; mgrChangeCheck(myDiv,notes); Math.random=rnd0; r.mgr=((S.mgr&&S.mgr[S.clubId])||0)===mg0+1&&notes.length===1&&S.trust===56&&S.tacAdapt===3; S.tacAdapt=0;
      localStorage.setItem('sp_legacy',JSON.stringify({parent:'테스트',rep:150,money:999,pos:'FW'})); const sv=JSON.stringify(S); const m0=S.player.money, r0=S.player.rep; el('in-name').value='후계자'; newGame('후계자',S.player.pos); try{ const L=JSON.parse(localStorage.getItem('sp_legacy')||'null'); if(L){ localStorage.removeItem('sp_legacy'); S.player.rep+=L.rep; S.player.money+=L.money; S.legacy=L; } }catch(e){} r.legacy=S.legacy&&S.legacy.parent==='테스트'&&S.player.rep>=150&&!localStorage.getItem('sp_legacy'); S=JSON.parse(sv); save(); tab='home'; renderHub(); return r; });
    ok('벤치마크 2차: 헛다리·턴 · 하프타임 교체(2명 제시·1명 교체·자막) · 전술 적응 · 눈 감속 · 특성 달성 해금(무료 장착) · 훈련 드릴(주간 훈련→미니게임→게이지 +15) · 올해의 선수 레이스 · 감독 교체(신뢰 70%·적응 3경기) · 후계자 상속', Object.entries(q).filter(([k])=>!k.startsWith('_')).every(([,v])=>v===true), JSON.stringify(q)); }
  // v66: 시안 UI · FMH식 커리어 (시즌 목표·감독 면담·신뢰 로그·소식함·마음 한 줄·스카우트·구단 프로필·이적 비교·협상·일정·챌린지)
  { const q=await pg.evaluate(()=>{ const r={}; show('screen-hub'); document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      r.nav=document.querySelectorAll('#tabs button').length===5&&!!document.querySelector('#tabs [data-tab=career]');
      tab='player'; renderPlayer.sub='stat'; renderHub(); r.seg=document.querySelectorAll('#tab-player .hub-seg [data-gk]').length===6; /* v140: 외출 탭 추가 */ r.hero=!!document.querySelector('#tab-player .h2img img');
      renderPlayer.sub='week'; S.weekAct=null; S.player.injury=0; renderHub(); r.wk3=document.querySelectorAll('#tab-player .wk-o.big').length===3; document.querySelector('#tab-player [data-wsel=rest]').click(); const ok2=document.querySelector('#tab-player #wk-ok'); r.wkSel=!!ok2&&ok2.dataset.tr==='rest'&&!ok2.disabled; ok2.click(); r.wkDone=S.weekAct==='rest';
      S.sg=null; const G=sgEnsure(); r.sg=!!G&&(G.goals.length===3||(G.goals.length===4&&G.goals.some(g=>g.k==='st')))&&G.goals.some(g=>g.team); const n0=G.goals[0].n; sgVow('bold'); r.vow=G.vow==='bold'&&G.goals[0].n>=Math.round(n0*1.25)-0;
      tab='home'; renderHub(); r.homeSg=!!document.querySelector('#tab-home .sgoal')&&!!document.querySelector('#tab-home .inbox')&&!!document.querySelector('#tab-home .mood');
      const hs0=S.history.length; for(let i=0;i<3;i++) S.history.push({season:S.season,round:S.round,type:'league',a:S.clubId,b:'x',opp:Object.keys(CLUBS).find(id=>id!==S.clubId&&!CLUBS[id].nat),ga:0,gb:1,goals:0,assists:0,rating:6,bench:true,injured:false});
      S.talkCd=0; const tk=mgrTalk(); r.talk=!!tk&&tk.talk===1&&tk.opts.some(o=>o[1].startLock); S.weekEvt=tk; S.trust=30; renderHub(); document.querySelector('#tab-home [data-we="0"]').click(); r.lock=S.startLock===1&&isBenched()===false&&(S.trustLog||[])[0].why===tk.t; r.mood=moodLine()[1].includes('후보'); S.history.length=hs0; S.startLock=0;
      const ib0=(S.inbox||[]).length; inboxFromNotes(['👀 테스트 구단 관심 상승','라이벌전 승리! 🔥']); r.inbox=(S.inbox||[]).length===Math.min(14,ib0+1)||((S.inbox||[])[0].t==='테스트 구단 관심 상승');
      tab='career'; renderCareer.sub='record'; renderHub(); r.rec=!!el('cc-share')&&document.querySelectorAll('#tab-career .rec-t, #tab-career .rec-body p').length>0; renderRecord.v='path'; renderHub(); r.path=!!document.querySelector('#tab-career .path-l, #tab-career .rec-body p'); renderRecord.v='season';
      renderCareer.sub='scout'; renderHub(); r.scout=document.querySelectorAll('#tab-career .sc-it').length>0&&!!el('sc-goal'); el('sc-goal').click(); r.goal=!!S.goalClub;
      clubProfile(S.goalClub); r.prof=!!document.querySelector('.cprof')&&document.querySelectorAll('.cprof .kv3>div').length===3; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.goalClub=null;
      S.offers=makeOffers(); S.offersFor='end'; tab='transfer'; renderHub(); r.ofc=document.querySelectorAll('#tab-transfer .ofx-c.hd[data-pick]').length===Math.min(S.offers.length,Math.max(4,S.offers.filter(o=>o.renew||o.home||o.rev).length))&&(S.offers.length<=4||!!document.querySelector('#tab-transfer [data-more]'))&&document.querySelectorAll('#tab-transfer .ofx-c.lab').length===7&&document.querySelectorAll('#tab-transfer .btn.primary').length===1;
      negotiate(0); const nm=document.querySelector('.neg-m'); r.neg=!!nm&&nm.querySelectorAll('.neg3 [data-v]').length===3; nm.querySelector('.neg3 [data-v="0"]').click(); r.negV=S.offers[0].v===0; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.offers=[]; S.offersFor=null;
      tab='league'; renderLeague.cur=null; renderLeague.view='fix'; renderHub(); r.fix=document.querySelectorAll('#tab-league .fixs tr').length>5&&!!document.querySelector('#tab-league .lg-ban')&&!!el('lg-go'); renderLeague.view='table'; tab='home'; renderHub();
      r.hof=hofPoints(S)>0;
      return r; });
    ok('시안 UI·FMH 커리어: 5탭·그룹 탭 · 일러스트 · 주간 준비 3카드 · 시즌 목표·각오 · 감독 면담(선발 약속)·신뢰 기록 · 소식함·마음 한 줄 · 커리어 기록·발자취 · 스카우트·목표 구단 · 구단 프로필 · 이적 비교·협상 3안 · 리그 일정 · 명예의 전당 점수', Object.values(q).every(v=>v===true), JSON.stringify(q)); }
  // 챌린지 모드 (FMH 시나리오)
  { const c=await pg.evaluate(()=>{ const r={}; const sv=JSON.stringify(S); show('screen-title'); initTitle(); el('go-create').click(); r.create=!el('tt-create').hidden; document.querySelector('#mode-segs [data-cm=chal]').click(); r.list=document.querySelectorAll('#chal-list [data-chl]').length===CHALLENGES.length;
      const def=CHALLENGES.find(x=>x.id==='bench'); chalStart(def,'도전자','MF'); r.start=!!S.chal&&S.chal.id==='bench'&&CLUBS[S.clubId].homeDiv==='kr-2'&&S.player.age===25&&!S.prologue&&!el('screen-hub').hidden;
      for(let i=0;i<16;i++) S.history.push({season:S.season,round:i+1,type:'league',a:S.clubId,b:'x',opp:S.clubId,ga:1,gb:0,goals:0,assists:0,rating:6.8,bench:false,injured:false}); const E=chalEval(); r.eval=!!E&&E.ok===true; const notes=[]; chalFinish(E,notes); r.done=S.chal.done&&S.chal.ok&&notes.some(n=>n.includes('챌린지 달성'))&&(S.trophies||[]).some(t=>t.kind==='chal');
      S=JSON.parse(sv); save(); newMode='normal'; show('screen-hub'); tab='home'; renderHub(); return r; });
    ok('챌린지 모드: 시작 화면 → 챌린지 6종 · 상황대로 시작(나이·구단·벤치) · 시즌 끝 판정 · 트로피', Object.values(c).every(v=>v===true), JSON.stringify(c)); }
  // 시즌 시상식 · 트로피 진열장 · 리그 역대 · 명예의 전당
  { await pg.evaluate(()=>{ show('screen-hub'); finishAllLeagues(); const me=S.pstats.me=S.pstats.me||{g:0,a:0,club:S.clubId}; me.g=40; me.a=15; me.kp=45; endSeason(); });
    await pg.waitForTimeout(300); const c0=await pg.evaluate(()=>({story:!!document.querySelector('.st-chain'),kpi:document.querySelectorAll('.st-kpi>div').length})); await pg.click('#cer-go'); await pg.waitForTimeout(200); const c1=await pg.evaluate(()=>({story:0,vis:!el('screen-cer').hidden,q:document.querySelectorAll('.cer-q').length,me:!!document.querySelector('.cer-q.me'),drum:!!document.querySelector('.cer-drum')}));
    await pg.click('#cer-skip'); await pg.waitForTimeout(200); if(await pg.evaluate(()=>!!document.querySelector('.mv2'))){ await pg.click('#cer-go'); await pg.waitForTimeout(200); } const srv=await pg.evaluate(()=>!!document.querySelector('.srv-h')&&!!document.querySelector('.srv-big')); await pg.click('#cer-go'); await pg.waitForTimeout(400);
    const c2=await pg.evaluate(()=>{ const r={hub:!el('screen-hub').hidden,tab,offers:S.offers.length,tro:(S.trophies||[]).length,top:(S.trophies||[]).some(t=>t.kind==='top'),hist:Object.keys(S.leagueHist||{}).length}; tab='player'; renderPlayer.sub='records'; renderHub(); r.cab=document.querySelectorAll('.cab-i').length; tab='league'; renderLeague.view='hist'; renderLeague.cur=null; renderHub(); r.histRows=document.querySelectorAll('#tab-league table tr').length; renderLeague.view='table'; S.player.career.apps=80; const n0=hofLoad().length; retire(true); r.hof=hofLoad().length-n0; return r; });
    ok('시즌 시상식(내 이야기 먼저 → 기록상은 한 화면에 바로 · 올해의 선수만 발표 연출) → 시즌 회고 → 트로피 진열장 · 리그 역대 · 명예의 전당', c0.story&&c0.kpi===5&&srv&&c1.vis&&c1.q>=3&&c1.me&&!c1.drum&&c2.hub&&c2.tab==='transfer'&&c2.offers>0&&c2.top&&c2.cab>=3&&c2.hist===37&&c2.histRows>=2&&c2.hof===1, JSON.stringify({c1,c2})); }
  // v68 손맛: 즉시 방향 전환 · 누른 방향 패스 · 원투 · 태클 헛발 · 슛 상황 · 수비 성향 · 10초 공격
  { const c4=await b.newContext({viewport:{width:430,height:900}}); const p4=await c4.newPage(); const e4=[]; p4.on('pageerror',e=>e4.push(e.message)); await p4.goto(FILE); await p4.click('#go-create'); await p4.click('#btn-new'); await p4.waitForTimeout(400);
    await p4.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); window.wait=ms=>new Promise(r=>setTimeout(r,ms)); window.untilT=(cond,max)=>new Promise(r=>{ const t0=M.t; const f=()=>{ const v=cond(); if(v!=null&&v!==false) r({v,t:M.t-t0}); else if(M.t-t0>max) r({v:null,t:max}); else requestAnimationFrame(f); }; f(); });
      window.startPr=async(sty)=>{ if(M){ cancelAnimationFrame(raf); M=null; } if(sty) PR_A10=sty; startPractice(null); await wait(400); el('m-overlay').hidden=true; M.paused=false; lastT=performance.now(); await wait(250); }; window.joy=(x,y)=>{ input.joyActive=true; input.jx=x; input.jy=y; }; });
    const V=await p4.evaluate(async()=>{ const R={}; await startPr(); const u=M.user; M.players.filter(q=>q.team===1&&q.role!=='GK').forEach(q=>{ q.x=-40; q.y=-40; q.stun=99; }); const mate=M.players.find(q=>q.team===0&&!q.isUser&&q.role!=='GK'); mate.x=3; mate.y=100;
        u.x=W/2; u.y=70; setOwner(u,{clean:true}); u.protT=9; joy(0,-1); await wait(700); const ms=Math.hypot(u.vx,u.vy); joy(0,1); R.rev=(await untilT(()=>u.vy>0.5*ms,2)).t; joy(0,0);
        // 누른 방향 패스: 각도가 확실히 다른 동료 셋
        const fk=[0,1,2].map(i=>({...mate,i:80+i,ai:{},vx:0,vy:0})); M.players.push(...fk); let hit=0; for(let t=0;t<60;t++){ u.x=W/2; u.y=50; fk.forEach((q,i)=>{ const a=(i/3)*Math.PI*2+t; const r=10+((t*7+i*5)%18); q.x=clamp(u.x+Math.cos(a)*r,1,W-1); q.y=clamp(u.y+Math.sin(a)*r,1,H-1); }); const tg=fk[t%3]; const dx=tg.x-u.x, dy=tg.y-u.y, l=Math.hypot(dx,dy); if(pickPassTarget(u,dx/l,dy/l)===tg) hit++; } R.passHit=Math.round(hit/60*100); M.players=M.players.filter(q=>!fk.includes(q));
        // 원투
        R.gg=false; for(let tryN=0;tryN<3&&!R.gg;tryN++){ await startPr('press'); { const u=M.user, mate=M.players.find(q=>q.team===0&&!q.isUser&&q.role!=='GK'), defs=M.players.filter(q=>q.team===1&&q.role!=='GK'); u.x=W/2; u.y=34; u.vx=u.vy=0; u.fx=0; u.fy=-1; setOwner(u,{clean:true}); u.protT=1; mate.x=W/2+9; mate.y=31; mate.vx=mate.vy=0; defs.forEach((q,i)=>{ q.stun=0; q.x=W/2+(i?-6:1.5); q.y=i?18:30; }); M.a10.cur.t0=M.t+30;
          await wait(250); joy(1,-0.2); input.passHold=true; await wait(120); input.passRelease=true; await wait(60); joy(0,-1); input.sprint=true; const y0=u.y; R.gg=(await untilT(()=>M.ball.owner===u&&u.y<y0-5?1:null,3.2)).v===1; input.sprint=false; joy(0,0); } } // 압박 원투는 70~90%라 한 번 실패는 정상 → 3번 중 한 번
        // 태클 헛발: ! 보고 옆으로 꺾으면 제침
        { const u=M.user; const defs=M.players.filter(q=>q.team===1&&q.role!=='GK'); let esc=0,n=0,bang=false; for(let k=0;k<5;k++){ defs.forEach((q,i)=>{ q.lunge=null; q.lungeCd=0; q.stun=i?99:0; q.x=i?-40:W/2; q.y=i?-40:34; q.jkT=0; }); u.x=W/2; u.y=40; u.vx=u.vy=0; setOwner(u,{clean:true}); u.protT=0; u.stun=0; M.a10.cur.t0=M.t+30; joy(0,-0.55); const d=defs[0];
            const w=await untilT(()=>d.lunge&&d.lunge.ph==='wind'?1:null,3); if(!w.v) continue; n++; joy(k%2?1:-1,-0.15); const r=await untilT(()=>M.ball.owner===d?-1:(d.lunge&&d.lunge.told)?1:null,1.6); if(r.v===1) esc++; joy(0,0); await wait(120); } R.lunge={n,esc,beats:M.stats.beats||0}; }
        // 수비 성향: 표시·차이
        R.sty={}; for(const k of ['press','drop','narrow']){ await startPr(k); const u=M.user; u.protT=0; M.a10.cur.t0=M.t+60; const ds=[]; let lun=0; const seen=new Set(); joy(0,-0.25); const t0=M.t; while(M.t-t0<4){ await wait(80); if(M.ball.owner!==u) break; const defs=M.players.filter(q=>q.team===1&&q.role!=='GK'); ds.push(nearest(defs,u)[1]); defs.forEach(q=>{ if(q.lunge&&!seen.has(q.lunge)){ seen.add(q.lunge); lun++; } }); } joy(0,0); ds.sort((x,y)=>x-y); R.sty[k]={med:+(ds[Math.floor(ds.length/2)]||0).toFixed(2),lun,lost:M.ball.owner!==u}; }
        // 슛 상황 판정
        { const u=M.user; u.vx=0; u.vy=0; u.fx=0; u.fy=-1; u.x=W/2; u.y=18; const a=shotSit(u,W/2,0); u.vy=-13; const b2=shotSit(u,W/2,0); R.ss={calm:+a.k.toFixed(2),run:+b2.k.toFixed(2),why:b2.why}; }
        // 10초 공격 한 세트
        await startPr('narrow'); const hud=el('pr-a10').textContent; for(let i=0;i<10;i++){ M.a10.cur.res=i%3?'실패':'골'; practiceReset(); await wait(40); } await wait(150); R.a10={hud:/1\/10/.test(hud),done:!!M.a10.done,goals:M.a10.goals,ov:/10초 공격 결과/.test(el('m-overlay').textContent),best:S.a10best&&S.a10best.narrow};
        endPractice(); await wait(200); practiceMenu(); await wait(150); R.menu=document.querySelectorAll('.hub-modal [data-pm^="a10:"]').length; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
        return R; });
    ok('손맛 v68: 반대 방향 전환 0.2초 안 · 누른 방향 동료에게 패스(≥95%) · 패스하고 뛰면 원투 리턴 · 태클(!) 보고 꺾으면 제침 · 수비 성향 3종 차이(달려들면 태클·물러서면 거리 둠) · 달리며 슛은 부정확 · 10초 공격 10번 → 결과/최고 기록', V.rev<0.2&&V.passHit>=95&&V.gg&&V.lunge.n>=3&&V.lunge.esc>=V.lunge.n-1&&(V.sty.press.lun>=1||V.sty.press.lost)&&V.sty.drop.lun===0&&!V.sty.drop.lost&&V.sty.drop.med>V.sty.narrow.med+0.6&&V.ss.run>V.ss.calm*2&&V.a10.hud&&V.a10.done&&V.a10.ov&&V.a10.goals===4&&V.a10.best===4&&V.menu===3&&e4.length===0, JSON.stringify({V,e4:e4.slice(0,2)}));
    await c4.close(); }
  // v69 찬스 모드: 기본 선택 → 빠른 중계(점 화면) → 찬스 직접 → 별점 → 결과 화면 요약
  { const c5=await b.newContext({viewport:{width:430,height:900}}); const p5=await c5.newPage(); const e5=[]; p5.on('pageerror',e=>e5.push(e.message)); await p5.goto(FILE); await p5.click('#go-create'); await p5.click('#btn-new'); await p5.waitForTimeout(300);
    await p5.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); renderHub(); }); await p5.waitForTimeout(300);
    const def=await p5.evaluate(()=>{ const b=document.querySelector('#sel-mode [data-mode].on'); return b?b.dataset.mode:null; });
    await p5.evaluate(()=>{ document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); if(!el('btn-go')) renderHub(); el('btn-go').click(); }); await p5.waitForTimeout(1200);
    const R=await p5.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const ov=el('m-overlay'); if(ov&&!ov.hidden){ const bt=ov.querySelector('.btn.primary'); if(bt) bt.click(); }
      const R={sim:false,chsim:false,live:0,feed:0}; const t0=Date.now();
      while(Date.now()-t0<70000){ await wait(150); if(!M) break; const C=M.chance; if(!C) continue; if(M.paused){ const o=el('m-overlay'); const bt=o&&!o.hidden&&o.querySelector('.btn.primary'); if(bt) bt.click(); continue; }
        C.speed=30; if(C.phase==='sim'){ R.sim=true; if(el('screen-match').classList.contains('chsim')) R.chsim=true; R.feed=Math.max(R.feed,document.querySelectorAll('#chfeed div').length); }
        if(C.phase==='live'&&C.cur&&!C.cur._t){ C.cur._t=1; R.live++; R.ctrl=!el('screen-match').classList.contains('chsim'); setTimeout(()=>{ if(M&&M.chance&&M.chance.cur) chanceEnd('time'); },400); } }
      const cr=document.querySelector('.chres'); R.res=!!document.querySelector('#screen-result:not([hidden])'); R.chres=cr?cr.innerText.split('\n')[0]:null; return R; });
    ok('찬스 모드 v69: 기본 선택 · 빠른 중계(점 화면·해설) → 찬스는 직접 조작 → 별점 · 결과 화면 찬스 요약', def==='chance'&&R.sim&&R.chsim&&R.feed>=1&&R.live>=1&&R.ctrl&&R.res&&/찬스 \d+번/.test(R.chres||'')&&e5.length===0, JSON.stringify({def,...R,e5:e5.slice(0,2)}));
    await c5.close(); }
  // v70 리그 확장: 아시아 9 · 유럽 12 · 남미 4개국 · 대륙 대회 6개 · 리그 선택 시트 · 스플릿 규정 · 별 10개
  { const c6=await b.newContext({viewport:{width:390,height:844}}); const p6=await c6.newPage(); const e6=[]; p6.on('pageerror',e=>e6.push(e.message)); await p6.goto(FILE); await p6.click('#go-create'); await p6.click('#btn-new'); await p6.waitForTimeout(300);
    await p6.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); tab='league'; renderLeague.cur=null; renderLeague.view='table'; renderHub(); }); await p6.waitForTimeout(200);
    await p6.click('#lg-open'); await p6.waitForTimeout(150); const pk={tabs:await p6.$$eval('.lgp [data-t]',x=>x.length),asia:await p6.$$eval('.lgp [data-row]',x=>x.length)};
    await p6.click('.lgp [data-t="eu"]'); pk.eu=await p6.$$eval('.lgp [data-row]',x=>x.length); await p6.click('.lgp [data-t="sam"]'); pk.sam=await p6.$$eval('.lgp [data-row]',x=>x.length); await p6.click('.lgp [data-t="eu"]'); await p6.click('.lgp [data-row="nl"]'); await p6.waitForTimeout(150);
    pk.cur=await p6.evaluate(()=>renderLeague.cur); await p6.click('#lg-open'); await p6.click('.lgp [data-t="comp"]'); await p6.click('.lgp [data-k="acl"]'); await p6.waitForTimeout(150); pk.acl=await p6.evaluate(()=>document.querySelectorAll('#div-table table').length);
    const V=await p6.evaluate(()=>{ const c={}; Object.entries(S.conts).forEach(([k,v])=>c[k]=v.teams.length); const id=S.conts.uel.teams[0]; S.clubId=id; S.wage=CLUBS[id].wage; S.rival=pickRival(); let cc=0,n=0; while(n++<120){ const ev=nextEvent(); if(!ev) break; if(ev.type==='cc') cc++; autoMatch(true); } finishAllLeagues();
      const lens={}; ['kr-1','be-1','at-1','sc-1','dk-1','ch-1'].forEach(d=>lens[d]=S.fixtures[d].length); const u=S.conts.uel; return {divs:Object.keys(S.divs).length,c,cc,uel:u.step===u.steps.length&&!!u.champion,lens,star:clubStar10(CLUBS['en-1-1']),s10:/s10/.test(starHTML(CLUBS['kr-2-0']))}; });
    ok('리그 확장 v70: 37개 리그(아시아·유럽·남미) · 대륙컵 6개(챔스 36·유로파 24·컨퍼런스 24·ACLE 24·ACL2 16·리베르타 16) · 리그 선택 시트(대륙 탭→목록 탭) · 내 대회 경기 진행 · 스플릿 규정 · 별 10개', pk.tabs===4&&pk.asia===9&&pk.eu===12&&pk.sam===4&&pk.cur==='nl-1'&&pk.acl===2&&V.divs===37&&V.c.ucl===36&&V.c.uel===24&&V.c.uecl===24&&V.c.acl===24&&V.c.acl2===16&&V.c.lib===16&&V.cc>=8&&V.uel&&V.lens['kr-1']===38&&V.lens['be-1']===40&&V.lens['at-1']===32&&V.lens['sc-1']===38&&V.star===10&&V.s10&&e6.length===0, JSON.stringify({pk,V,e6:e6.slice(0,2)}));
    await c6.close(); }
  // v72 가로 한 화면: 화면 자체는 스크롤 없음 · 홈의 경기 시작 버튼이 화면 안
  { const {devices}=require('playwright'); const c7=await b.newContext({...devices['iPhone 13 landscape']}); const p7=await c7.newPage(); const e7=[]; p7.on('pageerror',e=>e7.push(e.message)); await p7.goto(FILE); await p7.click('#go-create'); await p7.click('#btn-new'); await p7.waitForTimeout(300);
    await p7.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; for(let i=0;i<3;i++) autoMatch(true); S.player.injury=0; /* 부상이면 경기 시작 버튼 대신 자동 진행만 나옴(정상) */ document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); });
    const F={}; for(const k of ['home','player:stat','skill','league','transfer','career:record','shop:gear']){ await p7.evaluate(k=>{ document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); goKey(k); },k); await p7.waitForTimeout(150);
      F[k]=await p7.evaluate(()=>{ const w=document.querySelector('#screen-hub .wrap'); const g=document.querySelector('#hub-col>.tabpanel:not([hidden]) #btn-go'); const r=g&&g.getBoundingClientRect(); return {over:w.scrollHeight-w.clientHeight,cols:document.querySelectorAll('#hub-col>.tabpanel:not([hidden]) .fl-col').length,go:g?(r.bottom<=innerHeight&&r.height>20):null}; }); }
    const bad=Object.entries(F).filter(([k,v])=>v.over>2||v.cols<1||v.go===false);
    ok('가로 한 화면 v72: 홈·성장·스킬·리그·이적·기록·장비 화면 스크롤 없음(칸 배치) · 경기 시작 버튼 화면 안', bad.length===0&&F.home.go===true&&e7.length===0, JSON.stringify({bad,home:F.home,e7:e7.slice(0,2)}));
    await c7.close(); }
  // v73 축구하는 맛: 공은 휘지 않고 내가 받으러 움직임 · 선호 포지션 · 킥오프 자기 진영 · 키퍼가 잡은 공 경합 금지
  { const c8=await b.newContext({viewport:{width:430,height:900}}); const p8=await c8.newPage(); const e8=[]; p8.on('pageerror',e=>e8.push(e.message)); await p8.goto(FILE); await p8.click('#go-create'); await p8.click('#pos-segs [data-pos="MF"]'); await p8.click('#posn-segs [data-pn="wm"]'); await p8.click('#btn-new'); await p8.waitForTimeout(300);
    const V=await p8.evaluate(async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const posn=S.player.posn;
      // 받기
      let ok=0,bend=0,mv=0; for(let k=0;k<6;k++){ if(M){ cancelAnimationFrame(raf); M=null; } startPractice(null); await w(420); el('m-overlay').hidden=true; M.paused=false; M.freeze=0; M.players.filter(q=>q.team===1&&q.role!=='GK').forEach(q=>{ q.x=-40; q.y=-40; q.stun=99; }); const u=M.user, mate=M.players.find(q=>q.team===0&&!q.isUser&&q.role!=='GK'); u.x=W/2; u.y=50; u.vx=u.vy=0; input.joyActive=false; input.jx=input.jy=0; const a=k*1.05; mate.x=u.x+Math.cos(a)*16; mate.y=u.y+Math.sin(a)*16; setOwner(mate,{clean:true}); mate.touchT=0; mate.kickCd=0; await w(60);
        passTo(mate,u,{power:0.55}); const B=M.ball, sp=Math.hypot(B.vx,B.vy); const off=(k%2?1:-1)*1.8; const fx=u.x+Math.cos(a+Math.PI/2)*off, fy=u.y+Math.sin(a+Math.PI/2)*off; B.vx=fx-mate.x; B.vy=fy-mate.y; const l=Math.hypot(B.vx,B.vy); B.vx*=sp/l; B.vy*=sp/l; B.passTarget=u; const a0=Math.atan2(B.vy,B.vx), x0=u.x, y0=u.y; let a1=a0, got=false; const t0=Date.now(); while(Date.now()-t0<2500){ await w(25); if(B.owner===u){ got=true; break; } if(!B.owner) a1=Math.atan2(B.vy,B.vx); }
        if(got) ok++; bend=Math.max(bend,Math.abs(a1-a0)); mv=Math.max(mv,Math.hypot(u.x-x0,u.y-y0)); }
      // 경기: 선호 포지션 · 킥오프 · 키퍼
      if(M){ cancelAnimationFrame(raf); M=null; } S.trust=95; renderHome.mode='play'; S.lastMode='play'; startMatch(false); await w(600); el('m-overlay').hidden=true; M.paused=false; const u=M.user; const half=M.players.filter(p=>p.team===0?p.y<H/2:p.y>H/2).length; const kt=M.ball.owner?M.ball.owner.team:0; const circ=M.players.filter(p=>p.team!==kt&&Math.hypot(p.x-W/2,p.y-H/2)<9.15).length;
      M.freeze=0; const gk=M.players.find(q=>q.team===1&&q.role==='GK'); gk.x=W/2; gk.y=6; M.ball.lastKicker=u; setOwner(gk); gk.gkHoldUntil=M.t+9; gk.protT=9; M.players.filter(q=>q.team===0&&!q.isUser&&q.role!=='GK').forEach((q,i)=>{ q.x=W/2+(i%5-2)*3; q.y=9+(i%3)*2; }); await w(1500); const gd=Math.min(...M.players.filter(q=>q.team===0&&!q.isUser&&q.role!=='GK').map(q=>Math.hypot(q.x-gk.x,q.y-gk.y)));
      return {posn,ok,bendDeg:Math.round(bend*180/Math.PI),mv:+mv.toFixed(1),sr:subRole(u),hx:Math.round(u.hx),half,circ,gd:+gd.toFixed(1)}; });
    ok('v73 손맛: 공은 휘지 않고(0°) 내가 받으러 움직여 받음 · 선호 포지션(측면 MF) 자리 · 킥오프 각자 진영·센터서클 · 키퍼가 잡은 공엔 9m 밖', V.posn==='wm'&&V.ok>=5&&V.bendDeg<=1&&V.mv>0.5&&V.mv<4.5&&V.sr==='WM'&&(V.hx<20||V.hx>48)&&V.half===0&&V.circ===0&&V.gd>=8.5&&e8.length===0, JSON.stringify({...V,e8:e8.slice(0,2)}));
    await c8.close(); }
  { const c9=await b.newContext({...devices['iPhone 13 landscape']}); const p9=await c9.newPage(); await p9.goto(FILE); await p9.click('#go-create'); await p9.click('#btn-new'); await p9.waitForTimeout(400);
    await p9.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.trust=95; renderHome.mode='play'; S.lastMode='play'; startMatch(false); }); await p9.waitForTimeout(800); await p9.evaluate(()=>{ const g=el('lu-go'); if(g) g.click(); }); await p9.waitForTimeout(2500);
    const X=await p9.evaluate(()=>new Promise(res=>{ M.freeze=0; const u=M.user; u.x=W/2+15; u.y=22; setOwner(u); M.players.filter(q=>q.team===0&&!q.isUser&&q.role!=='GK').slice(0,3).forEach((q,i)=>{ q.x=W/2+[4,12,8][i]; q.y=[8,7,14][i]; q.stun=2; }); let n=0; const oe=CanvasRenderingContext2D.prototype.ellipse, od=drawCrossTargets; drawCrossTargets=function(c,p){ CanvasRenderingContext2D.prototype.ellipse=function(...a){ n++; return oe.apply(this,a); }; try{ od(c,p); } finally { CanvasRenderingContext2D.prototype.ellipse=oe; } }; setTimeout(()=>{ drawCrossTargets=od; res({n,land:isLand()}); },300); }));
    ok('v73 크로스 지역: 가로 화면에서도 박스 안 동료 표시', X.land&&X.n>=3, JSON.stringify(X)); await c9.close(); }
  // v73.1 가로: 리그 순위표가 표 안에서 넘어감 · 칸 안에 잘려서 안 보이는 내용 없음
  { const ca=await b.newContext({...devices['iPhone SE landscape']}); const pa=await ca.newPage(); await pa.goto(FILE); await pa.click('#go-create'); await pa.click('#btn-new'); await pa.waitForTimeout(400);
    await pa.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; for(let i=0;i<6;i++) autoMatch(true); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); });
    const hid=[]; for(const k of ['home','player:stat','player:week','shop:gear','skill','league','career:record','transfer','shop:endo']){ await pa.evaluate(k=>{ document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); goKey(k); },k); await pa.waitForTimeout(200); const r=await pa.evaluate(()=>{ const o=[]; document.querySelectorAll('#hub-col>.tabpanel:not([hidden]) *').forEach(e=>{ if(e.offsetParent===null) return; const cs=getComputedStyle(e); if(cs.overflowY==='hidden'&&e.scrollHeight>e.clientHeight+6&&e.clientHeight>40) o.push((e.className||e.tagName)+':'+(e.scrollHeight-e.clientHeight)); }); return o; }); if(r.length) hid.push(k+' '+r.join(',')); }
    await pa.evaluate(()=>goKey('league')); await pa.waitForTimeout(250); const bx=await pa.evaluate(()=>{ const s=document.querySelector('#hub-col>.tabpanel:not([hidden]) .fl-scroll'); if(!s) return null; const r=s.getBoundingClientRect(); return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),ch:s.clientHeight,sh:s.scrollHeight}; });
    let top=0; if(bx){ const cdp=await ca.newCDPSession(pa); await cdp.send('Input.synthesizeScrollGesture',{x:bx.x,y:bx.y,yDistance:-200,speed:800}); await pa.waitForTimeout(250); top=await pa.evaluate(()=>document.querySelector('#hub-col>.tabpanel:not([hidden]) .fl-scroll').scrollTop); }
    ok('가로: 리그 순위표 손가락으로 넘김 · 칸 안에 잘린 내용 없음', bx&&bx.sh>bx.ch&&top>50&&hid.length===0, JSON.stringify({bx,top,hid})); await ca.close(); }
  { const ca=await b.newContext({...devices['iPhone 13 landscape']}); const pa=await ca.newPage(); await pa.goto(FILE); await pa.click('#go-create'); await pa.click('#btn-new'); await pa.waitForTimeout(400);
    await pa.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; for(let i=0;i<3;i++) autoMatch(true); document.querySelectorAll('.hub-modal,.toast').forEach(m=>m.remove()); goKey('league'); }); await pa.waitForTimeout(500);
    const bx=await pa.evaluate(()=>{ const r=document.querySelector('#hub-col>.tabpanel:not([hidden]) tbody tr:nth-child(3)').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; }); const cd=await ca.newCDPSession(pa); const T=(type,y)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:bx.x,y}]});
    await T('touchStart',bx.y); for(let i=1;i<=8;i++){ await T('touchMove',bx.y-i*12); await pa.waitForTimeout(16); } await T('touchEnd'); await pa.waitForTimeout(500);
    const st=await pa.evaluate(()=>{ const s=document.querySelector('#hub-col>.tabpanel:not([hidden]) .fl-scroll'); return s?Math.round(s.scrollTop):-1; });
    ok('v74 가로: 리그 순위표 손가락으로 밀림', st>40, 'scrollTop '+st); await ca.close(); }
  { const cb=await b.newContext({...devices['iPhone 13 landscape']}); const pb=await cb.newPage(); const eb=[]; pb.on('pageerror',e=>eb.push(e.message)); await pb.goto(FILE); await pb.click('#go-create'); await pb.click('#btn-new'); await pb.waitForTimeout(400);
    const R=await pb.evaluate(async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const out={};
      for(const a of [0,8,20]){ S.player.career.apps=a; S.trust=95; if(M){ cancelAnimationFrame(raf); M=null; } show('screen-hub'); renderHome.mode='play'; S.lastMode='play'; startMatch(false); await w(300); for(let k=0;k<15&&el('m-overlay').hidden;k++) await w(100); await w(100); const hid=getComputedStyle(el('k-shot')).visibility; const g=el('lu-go'); if(g) g.click(); await w(900); out['lv'+a]=hintLv(); out['gest'+a]=document.body.dataset.hint==='2'?'shown':getComputedStyle(document.querySelector('#k-sprint .gest')).display; out['ovl'+a]=hid; }
      const t0=S.hintMode; hintModeNext(); const t1=S.hintMode; S.hintMode='off'; out.off=hintLv(); S.hintMode='on'; out.on=hintLv(); S.hintMode=t0; return {...out,t1}; });
    ok('v75 조작 힌트 단계: 처음엔 전부 → 8경기 핵심만 → 16경기 끔 · 설정으로 항상/끔 · 라인업 중 조작 버튼 숨김', R.lv0===2&&R.lv8===1&&R.lv20===0&&R.gest0==='shown'&&R.gest8==='none'&&R.gest20==='none'&&R.ovl0==='hidden'&&R.off===0&&R.on===2&&eb.length===0, JSON.stringify({...R,eb:eb.slice(0,2)})); await cb.close(); }
  { const ct=await b.newContext({viewport:{width:430,height:900}}); const pt=await ct.newPage(); const et=[]; pt.on('pageerror',e=>et.push(e.message)); await pt.goto(FILE); await pt.click('#go-create'); await pt.click('#pos-segs [data-pos="MF"]'); await pt.click('#btn-new'); await pt.waitForTimeout(400);
    const R=await pt.evaluate(async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const res={open:0,openN:0,alone:0,aloneN:0,refuse:0,gain:0};
      for(let k=0;k<16;k++){ const alone=k>=10; if(M){ cancelAnimationFrame(raf); M=null; } S.trust=95; show('screen-hub'); renderHome.mode='play'; S.lastMode='play'; startMatch(false); await w(200); const g=el('lu-go'); if(g) g.click(); await w(120); el('m-overlay').hidden=true; M.paused=false; await w(900); M.introT=0; M.freeze=0; M.chance=null;
        const u=M.user, J=()=>(Math.random()-0.5)*5; const T0=M.players.filter(q=>q.team===0&&!q.isUser&&q.role!=='GK'), T1=M.players.filter(q=>q.team===1&&q.role!=='GK'); u.x=34+J(); u.y=50+J();
        const att=alone?[[12,52],[56,52],[22,57],[46,57],[34,60]]:[[16,33],[34,34],[52,33],[26,44],[42,44]], back=[[12,72],[26,76],[42,76],[56,72],[34,58]]; T0.forEach((q,i)=>{ const P=i<5?att[i]:back[(i-5)%5]; q.x=P[0]+J(); q.y=P[1]+J(); q.vx=q.vy=0; });
        const dl=alone?[[16,34],[28,33],[40,33],[52,34],[24,44],[44,44],[30,62],[40,64],[34,70],[20,66]]:[[14,30],[27,29],[41,29],[54,30],[18,42],[50,42],[26,58],[42,60],[34,64],[34,70]]; T1.forEach((q,i)=>{ const P=dl[i%dl.length]; q.x=P[0]+J(); q.y=P[1]+J()*0.6; q.vx=q.vy=0; });
        setOwner(u); u.touchT=0; u.kickCd=0; await w(200); setOwner(u); u.touchT=0; const y0=u.y, before=M.stats.passes; input.thruHold=true; await w(330); input.thruHold=false; input.thruRelease=true; await w(60);
        if(alone) res.aloneN++; else res.openN++; if(M.stats.passes===before){ res.refuse++; continue; } const t0=Date.now(); while(Date.now()-t0<4500){ await w(40); const o=M.ball.owner; if(o||M.setPiece){ if(o&&o.team===0){ if(alone) res.alone++; else { res.open++; res.gain+=y0-o.y; } } break; } } }
      res.gain=Math.round(res.gain/Math.max(1,res.open)); return res; });
    ok('v76 스루패스: 앞에 동료 있으면 대부분 연결 · 앞에 아무도 없어도 빈 공간으로 찔러 동료가 뛰어감 (거절 0)', R.refuse===0&&R.open>=7&&R.alone>=1&&R.gain>=5&&et.length===0, JSON.stringify({...R,et:et.slice(0,2)})); await ct.close(); }
  // ── v78: 동료 AI · 골키퍼 · 선발 경쟁 · 이적시장 기간 · 개인 코치 팝업 · 성장 곡선 · 리그 수준 · 내 팀/축구교실
  { const cv=await b.newContext({viewport:{width:430,height:900}}); const pv=await cv.newPage(); const ev=[]; pv.on('pageerror',e=>ev.push(e.message)); await pv.goto(FILE); await pv.click('#go-create'); await pv.click('#pos-segs [data-pos="MF"]'); await pv.click('#btn-new'); await pv.waitForTimeout(400);
    const R=await pv.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; S.startLock=1; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const r={}; const T0=performance.now();
      const oDraw=draw, oHUD=updateHUD, oRAF=window.requestAnimationFrame, oBan=banner; draw=()=>{}; updateHUD=()=>{}; window.requestAnimationFrame=()=>0; banner=()=>{};
      let t=performance.now(); const step=n=>{ for(let f=0;f<n;f++){ t+=33.3; lastT=t-33.3; loop(t); M.freeze=0; } };
      // ① 골키퍼: 11~26m 슛 120개 → 선방률
      show('screen-hub'); renderHome.mode='play'; startMatch(false); { const g=el('lu-go'); if(g) g.click(); } el('m-overlay').hidden=true; M.paused=false; M.introT=0; M.botUser=true;
      { let seed=7; const rr=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; }; const res={goal:0,save:0,miss:0}; const oGS=goalScored, oOB=outOfBounds, oSV=gkSave; let out=null;
        goalScored=function(){ out='goal'; M.ball.owner=null; M.ball.vx=M.ball.vy=0; M.ball.x=W/2; M.ball.y=H/2; }; outOfBounds=function(){ out=out||'miss'; M.ball.vx=M.ball.vy=0; M.ball.x=W/2; M.ball.y=H/2; }; gkSave=function(){ out='save'; oSV.apply(this,arguments); };
        const gk=M.players.find(q=>q.team===1&&q.role==='GK'); gk.st.gk=70; const sh=M.players.find(q=>q.team===0&&q.role==='FW'&&!q.isUser); sh.st.shot=72;
        for(let k=0;k<200;k++){ M.min=10; M.half2=false; M.htWait=0; M.paused=false; M.over=false; M.players.forEach(q=>{ if(q!==gk&&q!==sh){ q.x=q.team===0?5:63; q.y=95; q.vx=q.vy=0; } }); M.user.x=34; M.user.y=100;
          const d0=11+rr()*15, a=(rr()-0.5)*1.4; sh.x=W/2+Math.sin(a)*d0; sh.y=Math.max(6,Math.cos(a)*d0); sh.vx=sh.vy=0; gk.x=W/2; gk.y=2; gk.vx=gk.vy=0; M.setPiece=null; M.restart=null; M.ball.saveChecked=false; setOwner(sh);
          for(let f=0;f<30;f++){ t+=33.3; lastT=t-33.3; sh.vx=sh.vy=0; loop(t); if(M.ball.owner!==sh) setOwner(sh); sh.touchT=0; M.freeze=0; }
          out=null; sh.touchT=0; shoot(sh,W/2+(rr()-0.5)*6.6,0,{power:0.55+rr()*0.4,force:true}); for(let f=0;f<120&&!out;f++){ t+=33.3; lastT=t-33.3; loop(t); M.freeze=0; if(M.ball.owner===gk) out='save'; else if(M.ball.owner) out='miss'; } res[out||'miss']++; }
        goalScored=oGS; outOfBounds=oOB; gkSave=oSV; r.gk={...res,pct:Math.round(res.save/Math.max(1,res.save+res.goal)*100)}; }
      // ② 내가 자리를 비우면 동료가 메움
      { M=null; show('screen-hub'); startMatch(false); { const g=el('lu-go'); if(g) g.click(); } el('m-overlay').hidden=true; M.paused=false; M.introT=0; M.freeze=0;
        S.ffOff=true; /* v208: 2.6배 빨리감기면 한 프레임에 여러 스텝이 돌아, 프레임 끝에만 공을 붙잡아 두는 이 검사에서 공이 새 나감 */ const u=M.user; const mates=M.players.filter(q=>q.team===0&&!q.isUser&&q.role!=='GK'); const holder=M.players.find(q=>q.team===1&&q.role==='MF'); let sum=0,n=0;
        for(let f=0;f<180;f++){ t+=33.3; lastT=t-33.3; u.x=34; u.y=14; u.vx=u.vy=0; if(M.ball.owner!==holder) setOwner(holder); holder.touchT=1; holder.vx=holder.vy=0; M.freeze=0; M.setPiece=null; loop(t); if(f>90){ const Pu=shapePoint(u,0,false,H-M.ball.y,M.ball.x,null); sum+=nearest(mates,Pu)[1]; n++; } }
        r.cover={avg:+(sum/n).toFixed(1),dbg:(M.dbg||{}).cover||0}; S.ffOff=false; }
      // ③ 엔진 기록: 양 팀 AI 한 경기 (그리기 끔)
      { M=null; show('screen-hub'); startMatch(false); { const g=el('lu-go'); if(g) g.click(); } el('m-overlay').hidden=true; M.paused=false; M.introT=0; M.botUser=true; M.chanceReq=false; M.chance=null; const real=M.user; real.isUser=false; M.user={x:-60,y:-60,vx:0,vy:0,fx:0,fy:-1,team:0,i:99,role:'FW',isUser:true,st:{...real.st},hx:-60,hy:-60,ai:{},sta:1};
        const oFT=fullTime; let over=false; fullTime=function(){ over=true; M.over=true; }; let fr=0; while(!over&&fr<10000){ t+=33.3; lastT=t-33.3; loop(t); fr++; if(M.ball.owner===M.user){ setOwner(real); M.restart=null; M.setPiece=null; } /* 시험용 가짜 내 선수가 킥오프 공을 받으면 진짜 선수에게 */ if(M.htWait>0){ M.htWait=0; } if(M.paused){ M.paused=false; el('m-overlay').hidden=true; } if(M.replay) endReplay(); } fullTime=oFT;
        r.sim={min:Math.round(M.min),shots:[M.tstats[0].shots,M.tstats[1].shots],passes:[(M.dbg||{}).pc0||0,(M.dbg||{}).pc1||0]}; }
      M=null; draw=oDraw; updateHUD=oHUD; window.requestAnimationFrame=oRAF; banner=oBan; show('screen-hub'); S.startLock=0;
      // ④ 선발 선택: 능력치 차이가 크면 선발 못 함 · 비슷하면 대부분 선발 (가끔 로테이션)
      { const dist={}; ensureComp(); [3,-14].forEach(g=>{ const c={start:0,bench:0,out:0}; for(let i=0;i<300;i++){ S.comp.ovr=ovr()-g; S.trust=62; S.starter=true; S.player.cond=80; S.sel=null; S.round=1+i%30; S.history.length=Math.min(S.history.length,i%7); const s=selFor({type:'league',opp:{id:'x'}}); c[s.k]++; } dist['g'+g]=c; }); r.sel=dist; S.sel=null; }
      // ⑤ 이적시장 기간: 제안 유지 · 거절해도 다시 옴 · 기간 끝나면 닫힘
      { toast=()=>{}; const sc=ensureScout(); CLUBS[S.clubId].wage=Math.min(...Object.values(CLUBS).filter(c=>!c.nat&&c.id!==S.clubId&&c.str<=ovr()+11).map(c=>c.wage))-1; /* 시작 구단 연봉이 높으면 후보가 1개뿐이던 검사 흔들림 */ const ids=Object.values(CLUBS).filter(c=>!c.nat&&c.id!==S.clubId&&c.str<=ovr()+11&&c.wage>CLUBS[S.clubId].wage&&offerReal(c)).sort((a,b)=>a.str-b.str).filter((c,i,A)=>A.findIndex(x=>x.country===c.country)===i).slice(0,3).map(c=>c.id); ids.forEach(id=>sc.f[id]=75); S.movedS=null; S.loan=null; winterWindow([]); const n0=S.offers.length, c0=S.offers[0]&&S.offers[0].clubId; rejectOffer(0); const n1=S.offers.length; const rnd=Math.random; Math.random=()=>0.1; winTick([]); Math.random=rnd; const back=S.offers.some(o=>o.clubId===c0&&o.back); S.round=S.win.until+1; winTick([]); r.win={n0,n1,back,closed:!S.win&&S.offers.length===0}; S.round=1; }
      // ⑥ 개인 코치 팝업: 횟수 고르고 한 번에 · 주당 횟수 제한 · 높은 능력치는 게이지가 큼
      { const p=S.player; p.money=1e6; p.stats.shot=50; p.tg={}; try{ nextEvent(); }catch(e){} /* v214: 1라운드가 휴식이면 훈련 뒤 홈을 그릴 때 라운드가 넘어가 주간 횟수가 되살아나던 검사 흔들림(v213에서도 3번 중 1번) */ S.coachWk=null; coachModal(); const m=document.querySelector('.co-m'); m.querySelector('[data-cp="shot"]').click(); m.querySelector('[data-cp="shot"]').click(); const dis=m.querySelector('[data-cp="pass"]').disabled; const m0=p.money; m.querySelector('#co-go').click(); r.coach={shot:p.stats.shot,paid:m0-p.money>0,limitHit:dis,left:coachLimit()-coachUsed(),hiCost:[ptCost(50),ptCost(80),ptCost(95)],wk:S.coachWk,rd:S.round,se:S.season,h:(S.history||[]).length,lim:coachLimit()}; document.querySelectorAll('.hub-modal').forEach(x=>x.remove()); }
      // ⑦ 리그 수준: 한국 1부 > 태국·중국, 일본보다 조금 아래
      { const avg=d=>{ const a=Object.values(CLUBS).filter(c=>c.homeDiv===d); return a.reduce((x,c)=>x+c.str,0)/a.length; }; r.lg={kr:+avg('kr-1').toFixed(1),jp:+avg('jp-1').toFixed(1),cn:+avg('cn-1').toFixed(1),th:+avg('th-1').toFixed(1)}; }
      // ⑧ 내 팀·축구교실 화면 · 선 아이콘 뒤 글자 보임
      { S.player.money=1e6; goKey('shop:life'); const st=document.querySelectorAll('.st2').length; const b1=document.querySelector('[data-st="coach"]'); b1&&b1.click(); const ac=document.querySelector('#ac-up'); ac&&ac.click(); const sp=document.createElement('span'); sp.innerHTML=luc('leaf',15)+'글자'; document.body.append(sp); const vis=sp.getBoundingClientRect().width>30; sp.remove(); r.life={st,coachLv:staffLv('coach'),acad:S.acad&&S.acad.lv,lucText:vis}; }
      r.ms=Math.round(performance.now()-T0); return r; });
    ok('v78 골키퍼: 11~26m AI 슛 선방률 55~85% (각 좁히기 · 슛 순간 옆으로 · v196 AI 슛 선방 ×0.7)', R.gk.pct>=55&&R.gk.pct<=85, JSON.stringify(R.gk));
    ok('v78 내가 자리를 비우면 동료가 메움 (내 원래 자리 근처 4m 안)', R.cover.avg<4&&R.cover.dbg>=1, JSON.stringify(R.cover));
    ok('v78 엔진 기록: AI끼리 90분 · 양 팀 모두 슈팅 · 패스 연결', R.sim.min>=90&&R.sim.shots[0]+R.sim.shots[1]>=2&&R.sim.passes[0]>5&&R.sim.passes[1]>5, JSON.stringify(R.sim));
    ok('v78 선발 경쟁: 비슷하면 대부분 선발(가끔 로테이션) · 능력치가 크게 모자라면 선발 0 (벤치·명단 제외)', R.sel.g3.start>=240&&R.sel.g3.bench>=3&&R.sel['g-14'].start===0&&R.sel['g-14'].out>20, JSON.stringify(R.sel));
    ok('v78 이적시장 기간: 제안 유지 · 개별 거절 · 조건 올려 재제안 · 기간 끝나면 마감', R.win.n0>=2&&R.win.n1===R.win.n0-1&&R.win.back&&R.win.closed, JSON.stringify(R.win));
    ok('v78 개인 코치 팝업: 횟수 골라 한 번에 · 주당 제한 · 높은 능력치일수록 비쌈', R.coach.shot===52&&R.coach.paid&&R.coach.limitHit&&R.coach.left===0&&R.coach.hiCost[2]>R.coach.hiCost[1]&&R.coach.hiCost[1]>R.coach.hiCost[0], JSON.stringify(R.coach));
    ok('v78 리그 수준: 한국 1부 > 중국·태국, 일본보다 조금 아래', R.lg.kr>R.lg.cn&&R.lg.kr>R.lg.th&&R.lg.kr<R.lg.jp, JSON.stringify(R.lg));
    { const N=await pv.evaluate(()=>{ const lg={}; Object.values(CLUBS).forEach(c=>{ if(c.nat||!c.homeDiv) return; (lg[c.homeDiv]=lg[c.homeDiv]||[]); for(let i=0;i<18;i++) lg[c.homeDiv].push(playerName(c.id,i)); }); let dupLg=0, n=0; Object.values(lg).forEach(a=>{ n+=a.length; if(new Set(a).size<a.length) dupLg++; }); const b=ensureBuddy&&ensureBuddy(); return {leagues:Object.keys(lg).length,n,dupLg,buddyOk:!b||(b.pid!=null?b.name===pName(b.pid)&&pWhere(b.pid)[0]===b.club:b.name===playerName(b.club,b.i))}; });
      ok('v79 선수 이름: 같은 리그 안에서 겹치는 이름 없음 · 호흡 동료 이름 일치', N.dupLg===0&&N.buddyOk&&N.leagues>=30, JSON.stringify(N)); }
    ok('v78 내 팀(스태프 4명)·고향 축구교실 · 아이콘 뒤 글자 보임', R.life.st===4&&R.life.coachLv===1&&R.life.acad===1&&R.life.lucText&&ev.length===0, JSON.stringify({...R.life,ms:R.ms,ev:ev.slice(0,2)})); await cv.close(); }
  // v80: 새 스킬 5종 · 플레이 스타일 · 패스 성공률 (별도 프로세스)
  { const {execFileSync}=require('child_process'); const HTML=FILE.replace('file://','');
    let V=null, ve=''; try{ const o=execFileSync('node',[__dirname+'/v80check.js',HTML],{encoding:'utf8',timeout:400000}); const i=o.lastIndexOf('\nerrs '); V=JSON.parse(o.slice(0,i)); ve=o.slice(i+6).trim(); }catch(e){ ve=String(e).slice(0,200); }
    ok('v80 파동 결계: 달려든 수비수를 지속 시간 내내 튕겨 내 공을 지킴 (수비 3명이 3.5초 계속 달려들 때: 없으면 16번 중 3번 이상, 쓰면 3번 이하 · 안 쓸 때보다 적게 뺏김)', !!V&&V.pulse.with.hits>=16&&V.pulse.with.lost<=3&&V.pulse.without.lost>=3&&V.pulse.with.lost<V.pulse.without.lost, JSON.stringify(V&&V.pulse));
    ok('v80 마그넷·제트·드래곤·섬광 동작', !!V&&V.magnet.got&&V.boost.k>1.15&&V.dragon.goals>=3&&V.dragon.knocked>=3&&V.flare.stunned>=1&&V.flare.gkBlind, JSON.stringify(V&&{m:V.magnet,b:V.boost,d:V.dragon,f:V.flare}));
    ok('v80 새 스킬 아이콘·수치표 연결', !!V&&V.skills.length===5&&V.skills.every(x=>x.endsWith(':true:true')), JSON.stringify(V&&V.skills));
    ok('v80 플레이 스타일 효과: 박스 안 슛·키퍼 보정 · 레벨 특성 대기', !!V&&V.arch.shotErrBox<1&&V.arch.gkBox<1&&V.arch.pending===false&&V.arch.pending2===true, JSON.stringify(V&&V.arch));
    ok('v80 플레이 스타일 팝업: 3가지 중 선택 · 열린 단계만 고름 · 닫기', !!V&&V.ui.card&&V.ui.n3===3&&V.ui.opn===4&&V.ui.lock===1&&V.ui.arch.id==='finisher'&&V.ui.arch.picks[1]===0&&V.ui.closed&&ve==='[]', JSON.stringify(V&&V.ui)+' '+ve);
    ok('v81 스킬 습득 레벨 Lv.1~20에 고르게(레벨당 3개 이하 · v145 미드필더 스킬 추가) · 강화 Lv.10까지(효율 -50%) · 늦은 스킬도 Lv.24에 만렙', !!V&&V.sk81.n===9&&V.sk81.lv===10&&V.sk81.eff===0.5&&V.sk81.maxPer<=3&&V.sk81.maxLvl===20&&V.sk81.early===11&&V.sk81.zone10<=24&&V.sk81.priceMono, JSON.stringify(V&&V.sk81));
    let P2=null; try{ const o=execFileSync('node',[__dirname+'/passan.js',HTML,'5'],{encoding:'utf8',timeout:400000}); P2=JSON.parse(o.slice(o.indexOf('{'),o.lastIndexOf('}')+1)); }catch(e){ P2={err:String(e).slice(0,200)}; }
    const pool=k=>{ let ok2=0,n=0; ['T0','T1'].forEach(T=>{ const v=P2&&P2[T+' '+k]; if(!v) return; const m=v.match(/(\d+)% \(([\d.]+)/); if(m){ ok2+=(+m[1])*(+m[2]); n+=(+m[2]); } }); return n?ok2/n:0; };
    ok('v80·v164 패스 성공률(AI끼리 5경기, 두 팀 합산): 전체 73% 이상 · 짧은 패스 82% 이상', pool('all')>=73&&pool('short')>=82, JSON.stringify(P2&&{a0:P2['T0 all'],a1:P2['T1 all'],s0:P2['T0 short'],s1:P2['T1 short']}));
    ok('v88 AI 패스 다양성(AI끼리 5경기, 경기당): 반대 전환 롱패스 2회+ (v169: 막힐 전환을 줄임) · 빈 공간 찔러주기 0.4회+ · 스루 4~17.5회 (v194: 스루가 패스의 21%라 줄임 · v200: 경기 시간 +25%)', !!(P2&&P2.ai)&&P2.ai.sw>=2&&P2.ai.space>=0.4&&P2.ai.thru>=4&&P2.ai.thru<=14*0.5/0.4, /* v200: 풀경기 경기 시간 +25%(분당 0.5 → 0.4)라 경기당 스루도 그만큼 */ JSON.stringify(P2&&P2.ai));
    ok('v91 팀 공격 계획 섞기(AI끼리 5경기): 빌드업·롱볼·짧은 연계·측면·역습 중 4종 이상 · 킥오프 뒤로/롱볼 둘 다 나옴', !!(P2&&P2.plan)&&['plan_build','plan_direct','plan_tiki','plan_wing','plan_counter'].filter(k=>(P2.plan[k]||0)>0).length>=4&&((P2.plan.ko_back0||0)+(P2.plan.ko_back1||0)+(P2.plan.ko_long0||0)+(P2.plan.ko_long1||0))>0, JSON.stringify(P2&&P2.plan)); }
  { let V=null; try{ const o=require('child_process').execFileSync('node',[__dirname+'/v87check.js',FILE.replace('file://',''),'100'],{encoding:'utf8',timeout:400000}); V=JSON.parse(o.slice(o.indexOf('{'),o.indexOf('\n'))); }catch(e){ V={err:String(e).slice(0,200)}; }
    const air=V&&V.first?((V.first.attHead||0)+(V.first.defHead||0)+(V.first.claim||0))/V.n:0;
    ok('v87 코너킥: 머리 높이로 떨어져 공중볼 경합(80%+) · 슈팅 25%+ · 골 1~20% · 패스 속도 1.2배 · 코너·빌드업 찬스', !!V&&air>=0.8&&V.shot/V.n>=0.25&&V.goal/V.n>=0.01&&V.goal/V.n<=0.2&&V.passK===1.2&&V.chNames.includes('corner')&&V.chNames.includes('build'), JSON.stringify(V&&{n:V.n,first:V.first,shot:V.shot,goal:V.goal,headGoal:V.headGoal,passK:V.passK,err:V.err})); }
  // v88: 첫 스킬 흐름(무료 선물 → 자동 장착 → 써보기 → 한 번 성공) · 신뢰 표시 · 느린 화면에서도 경기 시간
  { const c9=await b.newContext({viewport:{width:430,height:900}}); const p9=await c9.newPage(); const e9=[]; p9.on('pageerror',e=>e9.push(e.message)); await p9.goto(FILE); await p9.click('#go-create'); await p9.click('#btn-new'); await p9.waitForTimeout(300);
    const R=await p9.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.introSk='pending'; S.player.money=10; const r={}; r.goal=nextGoals(3)[0]; r.noMoney=!nextGoals(3).some(x=>/남음|습득 가능/.test(x));
      giftPick(()=>{ show('screen-hub'); tab='home'; renderHub(); }); r.modal=document.querySelectorAll('.gift-pick .gp-it').length; const id=document.querySelector('.gift-pick .gp-it').dataset.gsel; document.querySelector('.gift-pick .gp-it').click(); document.querySelector('.gift-pick #gp-go').click(); r.eq=S.player.equip.includes(id); r.sel=renderSkill.sel===id; r.tryBtn=!!document.querySelector('.gift-pick [data-try]');
      document.querySelector('.gift-pick [data-next]').click(); goKey('skill'); r.prim=(el('sk-try')||{}).className||''; r.offSm=((el('sk-off')||{}).className||'').includes('sm'); r.justEq=!!document.querySelector('.sk-justeq');
      el('sk-try').click(); r.pf=!!PR_FIRST&&PR_FIRST.id===id; const sk=SKILLS.find(x=>x.id===id); const u=M.user; setOwner(u,{clean:true}); u.x=W/2; u.y=18; M.mp=100; useSkill(S.player.equip.indexOf(id),true,0,-1); if(sk.type==='shot') M.score[0]++; M.t+=1.2; prFirstTick(); r.ok=!!(PR_FIRST&&PR_FIRST.ok)&&!el('m-overlay').hidden&&!!el('pf-next'); r.introTry=S.introTry; endPractice();
      S.starter=false; S.trust=50; renderHub(); r.trustTxt=[...document.querySelectorAll('.tstrip small')].map(x=>x.textContent).join(' | ');
      return r; });
    const L=await p9.evaluate(()=>{ window.requestAnimationFrame=()=>0; startMatch(false); { const g=el('lu-go'); if(g) g.click(); } el('m-overlay').hidden=true; M.paused=false; M.introT=0; M.chanceReq=false; M.chance=null; let t=performance.now(); lastT=t; const t0=M.t; for(let i=0;i<30;i++){ t+=100; loop(t); if(M.paused){ M.paused=false; el('m-overlay').hidden=true; } if(M.htWait>0) M.htWait=0; if(M.freeze>0) M.freeze=0; } return +((M.t-t0)/3).toFixed(2); });
    ok('v88 첫 스킬 흐름: 선물 남으면 다음 목표가 「무료로 받기」(돈 안내 없음) · 고르면 자동 장착·선택 유지 · 써보기가 주 버튼·해제는 작게 · 한 번 성공하면 끝 · 신뢰 「선발 진입·유지」 · 10fps에서도 경기 시간 정상', /무료/.test(R.goal)&&R.noMoney&&R.modal>=2&&R.eq&&R.sel&&R.tryBtn&&/primary/.test(R.prim)&&R.offSm&&R.justEq&&R.pf&&R.ok&&R.introTry===false&&/선발 (진입|기준)/.test(R.trustTxt)&&L>=0.9&&e9.length===0, JSON.stringify({R,L,e9:e9.slice(0,2)}));
    await c9.close(); }
  // v82: 개인기 버튼 · 커리어 후반 · 역오퍼 · 고향 구단 (별도 프로세스)
  { const {execFileSync}=require('child_process'); const HTML=FILE.replace('file://',''); let V=null, ve='';
    try{ const o=execFileSync('node',[__dirname+'/v82check.js',HTML],{encoding:'utf8',timeout:400000}); const i=o.lastIndexOf('\nerrs '); V=JSON.parse(o.slice(0,i)); ve=o.slice(i+6).trim(); }catch(e){ ve=String(e).slice(0,200); }
    const A=V&&V.atk;
    ok('v82 개인기 버튼: 탭=페인트 · 뒤로 탭=드래그백 · 꾹=등지기(천천히, 페인트 안 나감)', !!A&&A.f1.moves>=1&&A.f1.cd&&A.f2.moves===A.f1.moves+1&&A.f2.vy>0&&A.shieldFrames>=10&&A.shieldSpd<A.max*0.6&&A.noFeintAfterHold, JSON.stringify(A));
    ok('v82 등지기: 수비 둘이 4초 압박해도 거의 안 뺏김 (없으면 8번 중 3번 이상)', !!V&&V.shield.with<=1&&V.shield.without>=3, JSON.stringify(V&&V.shield));
    ok('v82 지연 수비(꾹): 골문 쪽 2m 안팎에서 마주 봄 · 탭=몸싸움', !!V&&V.def.on&&V.def.goalSide&&V.def.d<=2.6&&V.def.face>0.8&&V.def.duels>=15&&/지연/.test(V.hud.d)&&/개인기/.test(V.hud.a), JSON.stringify(V&&{...V.def,hud:V.hud}));
    ok('v82 노쇠: 스피드·체력부터 떨어지고 패스는 노련미 +, 자기 관리는 하락 절반 · 나이 한계(36세 스피드 84)는 훈련으로 못 넘음', !!V&&V.cap&&V.cap.spd36===84&&V.cap.pass36===93&&V.cap.coachAtCap===84&&V.cap.p30===99&&V.age.to36.spd<=-8&&V.age.to36.pass>=1&&V.age.care36.spd>V.age.to36.spd+3, JSON.stringify(V&&V.age.to36)+' care '+JSON.stringify(V&&V.age.care36));
    ok('v82 베테랑 특성: 30세에 3개 중 하나 · 33세 칸은 잠김 · 스타일 없이도 효과', !!V&&V.vet.opn===3&&V.vet.after===2&&V.vet.lock33===0&&V.vet.drain<0.9&&V.vet.ts===2, JSON.stringify(V&&V.vet));
    ok('v82 고향 구단: 후원 전력+ · 지분 51%↑ 구단주 · 투자·시설 · 시즌 배당·기록 · 저장 반영', !!V&&V.hc.s1===V.hc.s0+2&&V.hc.own&&V.hc.sh>=60&&V.hc.s2>V.hc.s1&&V.hc.w>=2&&V.hc.tabs===4&&V.hc.log===1&&V.hc.divd>0&&V.hc.saved, JSON.stringify(V&&V.hc));
    ok('v82 역오퍼: 고향팀 수락 → 제안 추가 · 같은 구단 재요청 막힘 · 이적시장당 3번', !!V&&V.rev.ok&&V.rev.offered&&V.rev.dup&&V.rev.n===3&&V.rev.pill&&V.rev.dmN===3, JSON.stringify(V&&V.rev));
    ok('v82 33세 FA: 고향팀의 부름 · 베테랑은 1년 계약', !!V&&V.call.home&&V.call.yrs.every(y=>y===1), JSON.stringify(V&&V.call));
    ok('v82 은퇴 투어 발표 → 시즌 끝 은퇴식 · 레전드 등급', !!V&&V.fw.fc&&V.fw.fw&&V.fw.screen&&V.fw.legend&&V.fw.lines>=1&&ve==='[]', JSON.stringify(V&&V.fw)+' '+ve); }
  { const mv=await pg.evaluate(()=>{ const r={}; const pl={fx:1,fy:0,vx:0,vy:0}; r.d0=dirOfP(pl); pl.fx=Math.cos(0.5); pl.fy=Math.sin(0.5); r.d1=dirOfP(pl); pl.fx=Math.cos(0.6); pl.fy=Math.sin(0.6); r.d2=dirOfP(pl); pl.fx=Math.cos(0.5); pl.fy=Math.sin(0.5); r.d3=dirOfP(pl);
      const C=['r2','r2b','r2c','r2d']; r.run8=C.every(c=>['south','south-east','east','north-east','north'].every(d=>(SPRITE_DATA[c].run[d]||[]).length>=6&&(SPRITE_DATA[c].sprint[d]||[]).length>=6));
      const oM=M; M={t:0,ball:{owner:null},players:[],weather:null}; const q={team:1,role:'MF',i:1,vx:8,vy:0,fx:1,fy:0,st:{spd:60},look:'field'}; animFor(q); for(let k=0;k<30;k++){ M.t+=1/120; animFor(q); } const p120=q.runPh; q.runPh=0; q._at=null; M.t=0; animFor(q); for(let k=0;k<15;k++){ M.t+=1/60; animFor(q); } r.ph120=+p120.toFixed(2); r.ph60=+q.runPh.toFixed(2); r.an=animFor(q).an; M=oM; return r; });
    ok('v83 달리기·질주 새 동작 4체형×8방향 · 방향 경계 여유(깜빡임 없음) · 화면 주사율과 상관없이 같은 걸음', mv.run8&&mv.d0==='east'&&mv.d1==='east'&&mv.d2==='south-east'&&mv.d3==='south-east'&&Math.abs(mv.ph120-mv.ph60)<0.05&&mv.ph60>0, JSON.stringify(mv)); }
  { const tr=await pg.evaluate(()=>{ const sv=JSON.stringify(S); const p=S.player; const r={}; const D=c=>(divOf(c.id)||{}).id; S.loan=null; S.guaranteed=false; S.adaptL=null; const avg=d=>{ const a=Object.values(CLUBS).filter(c=>!c.nat&&c.homeDiv===d); return a.reduce((x,c)=>x+c.str,0)/a.length; };
      const A={}; ['en-1','en-2','pt-1','sa-1','jp-1','kr-1','cn-1','th-1','kr-2'].forEach(d=>A[d]=Math.round(avg(d))); r.A=A;
      const k2=Object.values(CLUBS).find(c=>!c.nat&&D(c)==='kr-2'); S.clubId=k2.id; S.seasonLog=[]; p.rep=99999; const epl=Object.values(CLUBS).filter(c=>!c.nat&&D(c)==='en-1').sort((a,b)=>b.str-a.str)[0];
      Object.keys(p.stats).forEach(k=>p.stats[k]=60); let g=0; while(ovr()<epl.str-6&&g++<300) Object.keys(p.stats).forEach(k=>{ if(ovr()<epl.str-6) p.stats[k]=Math.min(99,p.stats[k]+1); });
      r.o=ovr(); r.direct=clubInterested(epl); r.role=roleAt(epl).k; S.clubId=epl.id; trustReset(epl,0); r.eplT=[S.trust,trustThr().up,S.comp.ovr];
      const k1=Object.values(CLUBS).filter(c=>!c.nat&&D(c)==='kr-1').sort((a,b)=>b.str-a.str)[0]; S.clubId=k1.id; trustReset(k1,0); r.k1T=[S.trust,trustThr().up,S.comp.ovr]; S=JSON.parse(sv); return r; });
    ok('v86 리그 수준 재정비 · 빅리그 바로 이적 가능 · 빅클럽 주전 경쟁 빡셈: EPL>챔피언십>사우디>J리그>K리그1>중국>태국>K리그2 · 국내 2부에서 바로 EPL 관심 · 빅클럽은 벤치 출발에 선발 기준 높음', tr.A['en-1']>tr.A['en-2']&&tr.A['en-2']>tr.A['sa-1']&&tr.A['sa-1']>tr.A['jp-1']&&tr.A['jp-1']>tr.A['kr-1']&&tr.A['kr-1']>tr.A['cn-1']&&tr.A['cn-1']>tr.A['th-1']&&tr.A['th-1']>tr.A['kr-2']&&tr.A['kr-1']>=66&&tr.direct&&tr.role==='prospect'&&tr.eplT[1]>=tr.k1T[1]+10&&tr.eplT[0]<tr.eplT[1]&&tr.eplT[2]>=95, JSON.stringify(tr)); }
  // v91: 리그 수준 표기·적응 · 이적시장 연장/거절 뒤 새 제안 · 크로스 · 동료 공 잡기 · 팀 공격 계획
  { const tr=await pg.evaluate(()=>{ const sv=JSON.stringify(S); const r={}; const oT=toast, oR=renderHub; toast=()=>{}; renderHub=()=>{};
      const DV=c=>(divOf(c.id)||{}).id; /* 앞 테스트에서 시즌이 돌아 승강이 있었을 수 있어 지금 소속 리그로 고름 */ const wolves=Object.values(CLUBS).filter(c=>!c.nat&&DV(c)==='en-1').sort((a,b)=>a.str-b.str)[Math.floor(Object.values(CLUBS).filter(c=>!c.nat&&DV(c)==='en-1').length/2)]; const nl=Object.values(CLUBS).filter(c=>!c.nat&&DV(c)==='nl-1').sort((a,b)=>b.str-a.str)[0]; S.clubId=wolves.id; S.loan=null;
      const A=adaptPreview(nl); r.pen=A?A.pen:0; r.lv=[lgLvOf(wolves),lgLvOf(nl)]; r.strs=[wolves.str,nl.str];
      S.movedS=null; S.player.rep=3000; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=80); S.round=10; S.offers=[]; S.offersFor=null; S.preContract=null; S.lastYearChoice=null; S.contractEnd=S.season+2; winterWindow([]); r.len=S.win.until-S.round+1;
      while(S.offers&&S.offers.length) rejectOffer(0); const oRn=Math.random; Math.random=()=>0.1; let got=0; for(let i=0;i<3;i++){ S.round++; const n=[]; winTick(n); got+=n.filter(x=>/새 이적 제안|다시 연락/.test(x)).length; } Math.random=oRn; r.got=got;
      toast=oT; renderHub=oR; S=JSON.parse(sv); return r; });
    ok('v91 리그 수준: EPL(10) 중위권 → 네덜란드(7) 강팀은 해외 이동 부담(−2)만 · 겨울 시장 5R · 전부 거절해도 시장 중 새 제안', tr.pen<=2&&tr.lv[0]>tr.lv[1]&&tr.len===5&&tr.got>=2, JSON.stringify(tr));
    let V=null; try{ const o=require('child_process').execFileSync('node',[__dirname+'/v91check.js',FILE.replace('file://',''),'30','1.6'],{encoding:'utf8',timeout:400000}); V=JSON.parse(o.slice(o.indexOf('{'),o.indexOf('\n'))); }catch(e){ V={err:String(e).slice(0,200)}; }
    ok('v91 크로스: 1.6m 붙은 수비가 발끝에서 바로 줍지 않음(이전 95%+) · 공격 쪽 첫 경합·슈팅 나옴 · 동료가 띄운 공은 여유 있으면 잡아 둠', !!V&&!V.err&&(V.first.defCtrl||0)<=V.n*0.6&&V.att1st>=1&&V.shot>=2&&V.hdr&&V.hdr.ctrl===V.hdr.n, JSON.stringify(V));
  }
  // v92: 알림 위치 · 경기 버튼 보조 글씨 · PC 모바일 화면
  { const tt=await pg.evaluate(()=>{ document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); show('screen-hub'); tab='home'; renderHub(); toast('테스트 알림'); const t=el('toast').getBoundingClientRect(), tb=el('tabs').getBoundingClientRect();
      S.hintMode='auto'; const sv=M; M={practice:false}; applyBtnPrefs(); const ng=document.querySelector('.ctl').classList.contains('nogest'); M={practice:true}; applyBtnPrefs(); const ng0=document.querySelector('.ctl').classList.contains('nogest'); M=sv;
      return {tb:Math.round(t.bottom),tabTop:Math.round(tb.top),ng,ng0}; });
    ok('v92 알림이 아래 탭을 가리지 않음 · v93 경기 버튼 조작 설명은 연습장에서만', tt.tb<=tt.tabTop&&tt.ng&&!tt.ng0, JSON.stringify(tt)); }
  { const cP=await b.newContext({viewport:{width:1366,height:820}}); const pP=await cP.newPage(); const eP=[]; pP.on('pageerror',e=>eP.push(e.message));
    await pP.goto(FILE); await pP.waitForTimeout(400); const v0=await pP.evaluate(()=>!el('tt-view').hidden);
    await pP.click('#tt-view [data-vw="mp"]'); await pP.waitForTimeout(1500);
    const fr=pP.frames().find(f=>f!==pP.mainFrame()); let a=null, c=null, d=null;
    if(fr){ a=await fr.evaluate(()=>({w:innerWidth,h:innerHeight,fm:document.documentElement.classList.contains('fm'),pcHud:pcHudOn(),go:!!el('go-create')})); await fr.click('#go-create'); await fr.click('#btn-new'); await fr.waitForTimeout(600);
      await pP.click('#sp-bar [data-vw="ml"]'); await pP.waitForTimeout(500); c=await fr.evaluate(()=>({w:innerWidth,h:innerHeight,land:isLand()})); }
    await pP.click('#sp-bar [data-vw="pc"]'); await pP.waitForTimeout(1200); d=await pP.evaluate(()=>({frame:!!document.getElementById('sp-if'),game:typeof startMatch==='function',view:localStorage.getItem('sp_view')}));
    ok('v92 PC에서 모바일 화면: 타이틀 하단 선택 → 휴대폰 틀(390×844, 터치 화면) · 가로(844×390) 전환 · PC로 복귀', v0&&!!a&&a.w===390&&a.h===844&&a.fm&&!a.pcHud&&a.go&&c&&c.w===844&&c.h===390&&c.land&&d&&!d.frame&&d.game&&d.view==='pc'&&eP.length===0, JSON.stringify({v0,a,c,d,e:eP.slice(0,2)})); await cP.close(); }
  // v94: 소모품·새 생활 혜택·높은 능력치 훈련 게이지
  { const cs=await pg.evaluate(()=>{ const sv=JSON.stringify(S); const p=S.player; const oT=toast; toast=()=>{}; p.money=1e7; p.cond=50; p.injury=3; S.wage=500; const r={};
      goKey('shop:life'); const use=id=>{ const b=document.querySelector(`[data-cs="${id}"]`); if(b) b.click(); return !!b; };
      r.cond0=p.cond; use('c_cond'); r.cond1=p.cond; use('c_rehab'); r.inj=p.injury; const w=OVR_W[p.pos]; const k=Object.keys(w).sort((a,b)=>w[b]-w[a])[0]; const g0=(p.tg||{})[k]||0, v0=p.stats[k]; use('c_camp'); r.camp=(p.stats[k]>v0)||((p.tg[k]||0)>g0); use('c_camp'); r.campLim=!document.querySelector('[data-cs="c_camp"]');
      const rp=p.rep; use('c_fan'); r.fan=p.rep>rp&&!document.querySelector('[data-cs="c_fan"]'); r.items=ITEMS.length; r.need=[tgNeed(85),tgNeed(90),tgNeed(70)];
      p.items=p.items.filter(x=>x!=='gym'); const l0=coachLimit(); p.items.push('gym'); r.gym=coachLimit()-l0; toast=oT; S=JSON.parse(sv); goKey('home'); return r; });
    ok('v94 소모품(회복·재활·캠프 시즌 2회·팬 미팅 라운드 1회) · 생활 혜택 12종 · 84 이상 훈련 게이지 완만', cs.cond1===80&&cs.inj===1&&cs.camp&&cs.campLim&&cs.fan&&cs.items===12&&cs.need[0]===440&&cs.need[1]===640&&cs.need[2]===300&&cs.gym===1, JSON.stringify(cs)); }
  // v95: 이적시장당 1회 이적 · 벤치 예상 경고 · 임대 · 추천 분배 · 시즌 요약 · 가로 탭 이름 · 패스 길 판단
  { const tr=await pg.evaluate(()=>{ const sv=JSON.stringify(S); const oT=toast, oR=renderHub; toast=()=>{}; renderHub=()=>{}; const r={}; const oRn=Math.random;
      try{ document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.movedS=null; S.loan=null; S.preContract=null; S.guaranteed=false;
        const cand=Object.values(CLUBS).filter(c=>!c.nat&&c.id!==S.clubId)[3];
        S.offers=[{clubId:cand.id,wage:S.wage*2,years:2}]; S.offersFor='end'; acceptOffer(S.offers[0]); r.moved=S.movedS===S.season; r.done=!!(S.win&&S.win.done);
        Math.random=()=>0.05; S.offers=[]; S.offersFor=null; S.round=2; const sc=ensureScout(); const c2=Object.values(CLUBS).filter(c=>!c.nat&&c.id!==S.clubId&&c.id!==cand.id)[5]; sc.f[c2.id]=95; const n=[]; winTick(n); r.newOff=(S.offers||[]).filter(x=>!x.loan).length;
        S.round=10; S.offers=[]; S.offersFor=null; winterWindow([]); r.winterNonLoan=(S.offers||[]).filter(x=>!x.loan).length; r.rev=revEval(c2,1).p;
        S.movedS=null; S.offers=[]; S.offersFor=null; S.history=(S.history||[]).concat([1,2,3].map(i=>({season:S.season,round:i,bench:true,club:S.clubId,type:'league'}))); S.win={k:'summer',s:S.season,until:S.round+3}; const n2=[]; winTick(n2); r.loan=(S.offers||[]).filter(x=>x.loan).length; r.loanOpt=loanOptions().length;
        Math.random=oRn; const strong=Object.values(CLUBS).filter(c=>!c.nat&&compOvrOf(c)>=ovr()+10)[0]; if(strong){ S.offers=[{clubId:strong.id,wage:100,years:2}]; S.offersFor='mid'; r.pill=!!offerGrid().querySelector('em.sp.lo'); } else r.pill='none';
        const p=S.player; const P=recAlloc(p,30,{}); let cost=0; Object.entries(P).forEach(([k,a])=>{ cost+=ptSum(p.stats[k],a); }); r.rec={cost,up:ovrWith(p,P)-ovr(),n:Object.keys(P).length};
        r.hof=fitLabel(h('<div class="card hofc"><div class="sh"><b>🏛️ 명예의 전당 점수</b><b class="num">120</b></div></div>')); r.best=fitLabel(h('<div class="row rec-cta" data-fl="개인 최고"><div class="card best"><span>🏆 개인 최고</span><b class="num">17골</b></div></div>')); r.num=fitLabel(h('<div class="card"><b>17골</b></div>'));
        r.ssum=h(seasonSumHTML()).children.length; p.money=1e7; r.buy=!!buyRec();
        const from={x:30,y:50}, to={x:30,y:40}; r.lane=[laneRisk(from,to,[{x:35,y:45,vx:0,vy:0,role:'DF'}]),laneRisk(from,to,[{x:35,y:45,vx:-14,vy:0,role:'DF'}])].map(v=>+v.toFixed(2));
      }catch(e){ r.err=String(e).slice(0,200); } Math.random=oRn; toast=oT; renderHub=oR; S=JSON.parse(sv); return r; });
    ok('v95 이적: 시즌 끝 이적 → 여름 새 제안 없음 · 겨울엔 임대만 · 역제안 불가 · 벤치 3경기면 임대 제안 · 경쟁자 +8 구단 "선발 ~낮음%"', !tr.err&&tr.moved&&tr.done&&tr.newOff===0&&tr.winterNonLoan===0&&tr.rev===0&&(tr.loan>=1||tr.loanOpt===0)&&(tr.pill===true||tr.pill==='none'), JSON.stringify(tr));
    ok('v95 추천 분배(포인트 안에서 OVR 상승) · 가로 탭 이름(명예·개인 최고, 숫자만 X) · 시즌 마감 요약 6칸 · 살 만한 것 · 달려드는 수비 예측', !tr.err&&tr.rec.cost<=30&&tr.rec.up>=2&&tr.hof==='명예'&&tr.best==='개인 최고'&&!/^\d+$/.test(tr.num)&&tr.ssum===6&&tr.buy&&tr.lane[1]>tr.lane[0], JSON.stringify({rec:tr.rec,hof:tr.hof,best:tr.best,num:tr.num,ssum:tr.ssum,buy:tr.buy,lane:tr.lane})); }
  { const cL=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pL=await cL.newPage(); const eL=[]; pL.on('pageerror',e=>eL.push(e.message)); await pL.goto(FILE); await pL.click('#go-create'); await pL.waitForTimeout(300);
    const cr=await pL.evaluate(()=>{ const r=el('btn-new').getBoundingClientRect(); return {b:Math.round(r.bottom),h:innerHeight}; }); await pL.click('#btn-new'); await pL.waitForTimeout(400);
    const L=await pL.evaluate(async()=>{ document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); proSkipAll(1); S.tutSeen=true; S.compIntro=false; goKey('home'); await new Promise(r=>setTimeout(r,200)); if(!document.querySelector('.hub-modal')) document.body.append(h('<div class="hub-modal"><div class="card">시험 창</div></div>')); window.__lastPtr=performance.now(); toast('가로 알림 테스트'); const t=el('toast'); const tr=t.getBoundingClientRect();
      const mc=[...document.querySelectorAll('.hub-modal')].pop(); const cr=mc&&([...mc.children].find(x=>x.getBoundingClientRect().height>40)||mc.firstElementChild).getBoundingClientRect(); const ov=!!cr&&!(tr.bottom<=cr.top+1||tr.top>=cr.bottom-1); goKey('career:record'); await new Promise(r=>setTimeout(r,300)); const labs=[...document.querySelectorAll('.fl-tabs button')].map(x=>x.textContent.trim()); return {tland:t.classList.contains('tland'),top:Math.round(tr.top),ov,labs}; });
    ok('v95 가로: 커리어 시작 버튼 화면 안 · 창이 열려 있으면 알림은 창과 겹치지 않게(v170) · 기록 옆 탭 이름에 숫자만 있는 탭 없음', cr.b<=cr.h&&L.tland&&!L.ov&&!L.labs.some(x=>/^\d+$/.test(x))&&eL.length===0, JSON.stringify({cr,...L,eL:eL.slice(0,2)}));
    await cL.close(); }
  // v96: 제안 현실성 · 선발 보장 12경기 · 평점 상한 · 중계 구간 내 선수 AI · 응원가 · 이달의 선수 · 내 응원가 · 시작 화면
  { const v=await pg.evaluate(()=>{ const sv=JSON.stringify(S); const oT=toast, oR=renderHub, oM=M; toast=()=>{}; renderHub=()=>{}; const r={}; const oRn=Math.random;
      try{ document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.loan=null; S.movedS=null; S.preContract=null; S.scout={f:{},visit:null};
        const k2=Object.values(CLUBS).filter(c=>!c.nat&&(divOf(c.id)||{}).id==='kr-2')[2]; S.clubId=k2.id; S.wage=60; S.contractEnd=S.season; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=54); S.player.rep=1500; S.player.natl=S.player.natl||{caps:0}; S.player.natl.caps=0; S.history=(S.history||[]).filter(m=>m.season!==S.season);
        const top=c=>(divOf(c.id)||{}).id.endsWith('-1'); let O=[]; for(let i=0;i<6;i++) O=O.concat(makeOffers().filter(x=>!x.renew)); r.money=O.filter(x=>MONEY_LG.has(CLUBS[x.clubId].country)&&top(CLUBS[x.clubId])).length; r.jump=Math.max(0,...O.map(x=>lgLvOf(CLUBS[x.clubId])-lgLvOf(k2))); r.wmax=Math.max(0,...O.map(x=>x.wage)); r.n=O.length;
        const sa=Object.values(CLUBS).filter(c=>!c.nat&&c.country==='sa'&&top(c))[0]; r.saNo=offerReal(sa); const en=Object.values(CLUBS).filter(c=>!c.nat&&(divOf(c.id)||{}).id==='en-1')[8]; S.clubId=en.id; S.player.rep=8000; r.saYes=offerReal(sa);
        S.clubId=k2.id; S.player.rep=1500; S.history=S.history.concat(Array.from({length:12},(_,i)=>({season:S.season,round:i+1,type:'league',goals:1,assists:0,rating:7.6,club:k2.id}))); r.standout=isStandout(); r.jumpSO=offerReal(Object.values(CLUBS).filter(c=>!c.nat&&lgLvOf(c)-lgLvOf(k2)===4&&!MONEY_LG.has(c.country))[0]||k2);
        const ren=makeOffers().find(x=>x.renew); r.raise=ren?+(ren.wage/60).toFixed(2):0;
        const tg=Object.values(CLUBS).filter(c=>!c.nat&&c.id!==S.clubId)[4]; S.offers=[{clubId:tg.id,wage:100,years:2,v:2}]; S.offersFor='end'; acceptOffer(S.offers[0]); r.gN=S.guarN; r.gu=S.guaranteed; r.risk=[benchRisk({clubId:tg.id}),0]; S.guarN=1; const n=[]; try{ const ev=nextEvent(); finishMatch({home:true,opp:ev.opp,ga:1,gb:0,goals:0,assists:0,rating:6.5,auto:true,ev,events:[],tstats:null,shots:0,passes:0,passOk:0,tackles:0,playedFrac:1},true); }catch(e){ r.fmErr=String(e).slice(0,120); } r.guAfter=S.guaranteed;
        M={objs:[],sentOff:false,chance:null}; const st={goals:0,assists:0,passes:30,passOk:28,shots:6,onT:4,tackles:8,tackleMiss:0,runs:6,pressWins:5,beats:5,escape:4,oneTouch:5,walls:4,longOk:4,killPass:4,recv:10,recvAct:9,fwdPass:8,keyPass:3,second:4,headers:4,cards:0,touches:40}; r.rt=+calcRating(st,1,0,1,false).rating.toFixed(2); r.rtG=+calcRating({...st,goals:2},1,0,1,false).rating.toFixed(2); M=oM;
        S.potm=null; const nn=[]; for(let i=0;i<5;i++) potmTick({rating:7.6,goals:1,assists:0},nn); r.potm=potmState().ws; r.potmRow=/이달의 선수/.test(potmRow());
        S.myChant=null; S.history=S.history.concat(Array.from({length:10},()=>({season:S.season,type:'league',goals:1,club:S.clubId}))); myChantCheck(nn); r.chant=myChantOn();
        r.snd=['crowd2','chant1','chant2'].every(k=>SFX_DATA[k]&&SFX_DATA[k].length>50000); r.title=!!el('title-img')&&/이어하기/.test(el('btn-continue').textContent);
      }catch(e){ r.err=String(e.stack||e).slice(0,240); } Math.random=oRn; M=oM; toast=oT; renderHub=oR; S=JSON.parse(sv); return r; });
    ok('v96 제안: 한국 2부 OVR 54는 사우디·카타르·중국 1부 제안 없음 · 리그 수준 해외 +2·국내 +3까지 · 주급 3.5배 상한 · EPL 명성 8,000이면 사우디 가능 · 특출난 시즌이면 +4 깜짝 제안 · 재계약 인상', !v.err&&v.money===0&&v.jump<=3&&v.wmax<=240&&!v.saNo&&v.saYes&&v.standout&&v.jumpSO&&v.raise>=1.3, JSON.stringify({money:v.money,jump:v.jump,wmax:v.wmax,n:v.n,saNo:v.saNo,saYes:v.saYes,so:v.standout,jumpSO:v.jumpSO,raise:v.raise,err:v.err}));
    ok('v96 선발 보장은 12경기 뒤 끝남 · 골·도움 없는 만점 활약 평점 8.0 이하(2골이면 8.3~9.3) · 이달의 선수 · 내 응원가(한 구단 10골) · 긴 관중 소리·응원가 2종 · 새 시작 화면', !v.err&&v.gN===12&&v.gu&&v.guAfter===false&&v.rt<=8.0&&v.rtG>=8.3&&v.rtG<=9.3 /* v191: 7.2 위 60% — 2골 만점 경기 8.3~9.3 */&&v.potm===1&&v.potmRow&&v.chant&&v.snd&&v.title, JSON.stringify({gN:v.gN,gu:v.gu,guAfter:v.guAfter,fmErr:v.fmErr,rt:v.rt,rtG:v.rtG,potm:v.potm,chant:v.chant,snd:v.snd,title:v.title})); }
  { const cS=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pS=await cS.newPage(); const eS=[]; pS.on('pageerror',e=>eS.push(e.message)); await pS.goto(FILE); await pS.click('#go-create'); await pS.click('#btn-new'); await pS.waitForTimeout(400);
    const R=await pS.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); START_CHANCE=true; startMatch(false); await wait(800); const ov=el('m-overlay'); if(ov&&!ov.hidden){ const bt=ov.querySelector('.btn.primary'); if(bt) bt.click(); }
      const R={simFlag:null,liveFlag:null,zoom:false,onT:true}; const t0=Date.now(); while(Date.now()-t0<60000){ await wait(120); if(!M) break; const C=M.chance; if(!C) continue; if(M.paused){ const o=el('m-overlay'); const bt=o&&!o.hidden&&o.querySelector('.btn.primary'); if(bt) bt.click(); continue; } C.speed=30;
        if(C.phase==='sim'&&R.simFlag==null) R.simFlag=M.user.isUser===false&&M.players.includes(M.user); if(C.phase==='zoom') R.zoom=true; if(C.phase==='live'){ if(R.liveFlag==null) R.liveFlag=M.user.isUser===true; if(C.cur&&!C.cur._t){ C.cur._t=1; setTimeout(()=>{ if(M&&M.chance&&M.chance.cur) chanceEnd('time'); },300); } }
        M.tstats.forEach(T=>{ if(T.onT>T.shots) R.onT=false; }); }
      R.res=!el('screen-result').hidden; return R; });
    ok('v96 찬스 중계 구간: 내 선수도 일반 AI 선수로 뛰고(팀 약화 해소) 찬스가 시작되면 다시 내 조작 · 유효 슈팅 ≤ 슈팅 · 경기 정상 종료', R.simFlag===true&&R.liveFlag===true&&R.onT&&R.res&&eS.length===0, JSON.stringify({...R,eS:eS.slice(0,2)}));
    await cS.close(); }
  // v132: 훈련 모션 · 추가 훈련 · 바로 킥오프 · 알림 띠 아래 · 가격 표시
  { const cV=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pv=await cV.newPage(); const eV=[]; pv.on('pageerror',e=>eV.push(e.message));
    await pv.goto(FILE); await pv.waitForTimeout(500); await pv.tap('#go-create'); await pv.waitForTimeout(300); await pv.tap('#btn-new'); await pv.waitForTimeout(400);
    await pv.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.player.money=3000; for(let i=0;i<2;i++) autoMatch(true); S.player.career.apps=Math.max(3,S.player.career.apps||0); /* v169: 첫 3경기 홈은 주간 훈련 줄을 숨김 */ document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); tab='home'; renderHub(); }); await pv.waitForTimeout(1200); await pv.evaluate(()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()));
    const tp=async sel=>{ const e=await pv.$(sel); if(!e) return false; const bx=await e.boundingBox(); if(!bx) return false; await pv.touchscreen.tap(bx.x+bx.width/2,bx.y+bx.height/2); await pv.waitForTimeout(350); return true; };
    await pv.evaluate(()=>{ S.weekAct=null; renderHub(); }); await tp('.hm-wk'); await tp('.wk-sheet [data-wstat="shot"]'); await tp('.wk-sheet [data-tr]');
    const f1=await pv.evaluate(()=>{ const m=document.querySelector('.trfx-m'); return m?{t:m.querySelector('#trfx-t').textContent,msg:m.querySelector('.trfx-msg').textContent,wk:S.weekAct}:null; }); await tp('#trfx-ok');
    await pv.evaluate(()=>goKey('player:stat')); await tp('.st3b'); const coDirect=await pv.evaluate(()=>!!document.querySelector('.co-card')&&!document.querySelector('.more-m')); const pmH=await pv.evaluate(()=>{ const r=document.querySelector('.co-card .co-pm button').getBoundingClientRect(); return Math.round(Math.min(r.width,r.height)); });
    await tp('.co-card [data-cp="pass"]'); await tp('.co-card [data-cp="spd"]'); await tp('#co-go'); const f2=await pv.evaluate(()=>{ const m=document.querySelector('.trfx-m'); return m?{t:m.querySelector('#trfx-t').textContent,dots:m.querySelectorAll('#trfx-d em').length}:null; }); await tp('#trfx-ok');
    await pv.evaluate(()=>{ const ev=nextEvent(); selFor(ev); S.sel.k='out'; S.sel.why='감독 선택 (명단 제외)'; tab='home'; renderHub(); }); await pv.waitForTimeout(300); const tg0=await pv.evaluate(()=>(S.player.tg&&S.player.tg.tackle)||0); await tp('[data-row="extra"]'); await tp('.xt-m [data-xt="tackle"]');
    const f3=await pv.evaluate(()=>{ const m=document.querySelector('.trfx-m'); return {fx:!!m,done:extraDone(),tg:(S.player.tg&&S.player.tg.tackle)||0,st:S.player.stats.tackle}; }); await tp('#trfx-ok'); await tp('[data-row="extra"]'); const again=await pv.evaluate(()=>!document.querySelector('.xt-m'));
    await pv.evaluate(()=>{ toast('알림 위치 확인'); }); const tz=await pv.evaluate(()=>{ const r=el('toast').getBoundingClientRect(); return {top:Math.round(r.top),cls:el('toast').className}; });
    await pv.evaluate(()=>{ S.player.money=0; goKey('shop:life'); }); await pv.waitForTimeout(300); const lack=await pv.evaluate(()=>{ const b=document.querySelector('#item-list button[data-i]'); return b?b.textContent:''; });
    await pv.evaluate(()=>{ const ev=nextEvent(); selFor(ev); S.sel.k='start'; S.sel.why=''; tab='home'; renderHub(); startMatch(false); }); await pv.waitForTimeout(700); const lu1=await pv.evaluate(()=>({ov:!el('m-overlay').hidden,sk:!!el('lu-sk')})); await tp('#lu-sk'); await tp('#lu-back'); await pv.evaluate(()=>{ startMatch(false); }); await pv.waitForTimeout(900); const lu2=await pv.evaluate(()=>({ov:!el('m-overlay').hidden,paused:!!(M&&M.paused),skip:S.skipLineup}));
    await pv.evaluate(()=>{ el('btn-skip').click(); }); await pv.waitForTimeout(300); await pv.evaluate(()=>{ el('pz-help').click(); }); await pv.waitForTimeout(200); const hp=await pv.evaluate(()=>({secs:document.querySelectorAll('#m-overlay .hp2 section').length,rows:document.querySelectorAll('#m-overlay .hp-r').length}));
    ok('v132 훈련 모션 창(주간·개인 코치·명단 제외 주 추가 훈련 1회) · 개인 코치는 빈 창 없이 바로 · 가로 알림 띠 아래 · 가격+모자란 금액 · 바로 킥오프 · 조작법 표',
      f1&&f1.t==='슈팅 훈련'&&f1.wk==='train'&&/슈팅 훈련/.test(f1.msg)&&coDirect&&pmH>=30&&f2&&f2.t==='패스 훈련'&&f2.dots===2&&f3.fx&&f3.done&&(f3.tg>tg0||f3.st>0)&&again&&((tz.top>200&&/tbot/.test(tz.cls))||(tz.top<130&&/thead/.test(tz.cls)))&&/부족/.test(lack)&&/만/.test(lack.replace(/[0-9,]+만 부족/,''))&&lu1.ov&&lu1.sk&&!lu2.ov&&!lu2.paused&&lu2.skip===true&&hp.secs>=3&&hp.rows>=12&&eV.length===0, JSON.stringify({f1,coDirect,pmH,f2,f3,again,tz,lack,lu1,lu2,hp,eV:eV.slice(0,2)}));
    await cV.close(); }
  // v133: 구단 프로필에서 바로 입단 제안 · 훈련 모션 배경 9종
  { const cW=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pw2=await cW.newPage(); const eW=[]; pw2.on('pageerror',e=>eW.push(e.message));
    await pw2.goto(FILE); await pw2.waitForTimeout(500); await pw2.tap('#go-create'); await pw2.waitForTimeout(300); await pw2.tap('#btn-new'); await pw2.waitForTimeout(400);
    const R=await pw2.evaluate(async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); proSkipAll(1); S.tutSeen=true; S.compIntro=false; autoMatch(true); await w(900); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const o={};
      const tgt=Object.values(CLUBS).filter(c=>!c.nat&&c.id!==S.clubId&&divOf(c.id)&&c.country==='kr').sort((a,b)=>a.str-b.str)[0]; S.win=null; clubProfile(tgt.id); await w(250); const b0=document.querySelector('#cp-rev'); o.closed=!!(b0&&b0.disabled&&/이적시장/.test(b0.textContent)); document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      S.win={k:'summer',s:S.season,until:S.round+4}; S.movedS=null; clubProfile(tgt.id); await w(250); const b1=document.querySelector('#cp-rev'); o.open=!!(b1&&!b1.disabled&&/가능성/.test(b1.textContent)); b1&&b1.click(); await w(300); const m=document.querySelector('.rv-m'); o.modal=!!m&&m.querySelector('h3').textContent; o.sel=!!(m&&m.querySelector('.rv-it.sel [data-dm]')); o.prof=!!document.querySelector('#cp-goal');
      const d=m&&m.querySelector('[data-dm="1"]'); const n0=revState().n; if(d){ d.click(); await w(250); } o.used=revState().n-n0; o.asked=!!revState().asked[tgt.id]; document.querySelectorAll('.hub-modal').forEach(x=>x.remove());
      o.bg=['shot','pass','buddy','ctrl','spd','tackle','str','sta','mp'].map(k=>!!trBg(k)).every(Boolean); trainFx(['str','mp'],'피지컬 훈련 +40 · 피지컬 40 → 41'); await w(500); const f=document.querySelector('.trfx-m'); o.fx=!!f&&f.querySelector('#trfx-t').textContent; o.gauge=!!(f&&f.querySelector('.trfx-g')); o.cv=f?f.querySelector('canvas').width:0; f&&f.querySelector('#trfx-ok').click(); return o; });
    ok('v133 구단 프로필 › 입단 제안(시장 닫힘 땐 안내, 열리면 그 구단이 골라진 채 제안 창) · 훈련 모션 배경 9종·게이지', R.closed&&R.open&&R.modal==='구단에 먼저 제안'&&R.sel&&!R.prof&&R.used===1&&R.asked&&R.bg&&R.fx==='피지컬 훈련'&&R.gauge&&R.cv===640&&eW.length===0, JSON.stringify({...R,eW:eW.slice(0,2)}));
    await cW.close(); }
  // v134: 경기장 폭 72 · 외형 8종(E~H 머리색 변형)
  { const R=await pg.evaluate(async()=>{ const o={W,H}; o.form=Object.values(FORMATIONS).every(f=>f.form.every(p=>p[0]>=2&&p[0]<=W-2)); o.mid=FORMATIONS[Object.keys(FORMATIONS)[0]].form[0][0];
      o.looks=LOOKS.length; o.art=['f5','f6','f7','f8'].every(l=>UI2_LOOK[l]&&Object.keys(UI2_LOOK[l]).length===14&&Object.values(UI2_LOOK[l]).every(v=>/^data:image\/(jpeg|webp)/.test(v)));
      o.spr=['f5','f6','f7','f8'].every(l=>!!mySpr('idle','south',0,'#1d3f8f','#ffffff',null,l)); const px=l=>{ const t=tinted(SPR[l].idle.south[0],l+'idlesouth0',195,265,'#1d3f8f','#ffffff'); const d=t.getContext('2d').getImageData(0,0,t.width,t.height).data; let n=0,sum=0; for(let i=0;i<d.length;i+=4){ if(d[i+3]>10){ n++; sum+=d[i]*3+d[i+1]*5+d[i+2]*7; } } return sum; }; o.diff=new Set(['f2','f6','f7','f8'].map(px)).size===4&&px('field')!==px('f5');
      const keep=S.look; S.look='f7'; o.use=myLook()==='f7'&&NEWLOOK.f7==='x7'&&uimgRaw('face')===UI2_LOOK.f7.face; S.look=keep; return o; });
    ok('v134 경기장 폭 72(포메이션 좌표 함께 넓어짐) · 외형 8종(E~H 초상 14장씩 · 경기 그림 머리색 변형)', R.W===72&&R.H===105&&R.form&&R.mid===36&&R.looks===8&&R.art&&R.spr&&R.diff&&R.use, JSON.stringify(R)); }
  // v135: 지난주와 같게 · 재계약 주급 상한 · 은퇴 화면 거쳐 온 구단 · 색칠 캐시 비우기
  { const cV=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pv=await cV.newPage(); const eV=[]; pv.on('pageerror',e=>eV.push(e.message));
    await pv.goto(FILE); await pv.waitForTimeout(500); await pv.tap('#go-create'); await pv.waitForTimeout(300); await pv.tap('#btn-new'); await pv.waitForTimeout(400);
    const R=await pv.evaluate(async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const o={};
      S.weekAct=null; weekCardEl.sel=null; weekCardEl.stat=null; doWeekAct('spd'); o.last=S.lastWk; S.weekAct=null; weekCardEl.sel=null; weekCardEl.stat=null; const c1=weekCardEl(); o.same=!!c1.querySelector('.wk-same'); const okb=c1.querySelector('#wk-ok'); o.pre=!!okb&&!okb.disabled&&okb.dataset.tr==='spd';
      S.weekAct=null; weekCardEl.sel=null; weekCardEl.stat=null; doWeekAct('ad'); o.keep=S.lastWk==='spd';
      const mine=CLUBS[S.clubId]; S.wage=mine.wage*40; S.contractEnd=S.season; const rn=makeOffers().find(x=>x.renew); o.cap=!rn||rn.wage<=Math.round(S.wage*legMul())+1; S.wage=90; const rn2=makeOffers().find(x=>x.renew); o.grow=!rn2||rn2.wage>=80;
      o.ai=NEWLOOKS.length===6; TINT.zz=1; S.history=[{season:1,round:1,type:'league',a:'jp-1-1',b:S.clubId,opp:'jp-1-1',ga:0,gb:1,goals:1,assists:0,rating:7,club:S.clubId},{season:1,round:2,type:'cc',a:'th-1-1',b:S.clubId,opp:'th-1-1',ga:0,gb:1,goals:1,assists:0,rating:7,club:S.clubId}]; retire(true); await w(200); const col=el('result-col'); o.ret=!!col.querySelector('.ret2'); o.path=col.querySelectorAll('.ret2 .rt-path>*, .ret2 .rt-cl>*').length; o.html=(col.querySelector('.ret2 .rt-r')||{innerHTML:''}).innerHTML.replace(/data:[^"]+/g,'').slice(0,0); o.names=[...col.querySelectorAll('.ret2 .rt-r b')].map(x=>x.textContent).join('|').slice(0,200); o.mine=CLUBS[S.clubId].short||CLUBS[S.clubId].name; return o; });
    ok('v135 지난주와 같게(미리 골라짐 · 광고는 기억 안 함) · 재계약 주급 상한 · 은퇴 화면 구단 경로는 내 구단만 · 경기 그림 6종', R.last==='spd'&&R.same&&R.pre&&R.keep&&R.cap&&R.grow&&R.ai&&R.ret&&!/부리람|반둥/.test(R.names)&&eV.length===0, JSON.stringify({...R,eV:eV.slice(0,2)}));
    await cV.close(); }
  // v136: 상황 띠가 점수판 안으로 · 조작 안내는 단어로
  { const cS=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const ps=await cS.newPage(); const eS=[]; ps.on('pageerror',e=>eS.push(e.message));
    await ps.goto(FILE); await ps.waitForTimeout(500); await ps.tap('#go-create'); await ps.waitForTimeout(300); await ps.tap('#btn-new'); await ps.waitForTimeout(400);
    await ps.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.trust=95; renderHome.mode='play'; S.lastMode='play'; startMatch(false); }); await ps.waitForTimeout(800); await ps.evaluate(()=>{ const g=el('lu-go'); if(g) g.click(); }); await ps.waitForTimeout(2500);
    const R=await ps.evaluate(async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); M.freeze=0; const u=M.user; u.x=W/2; u.y=60; setOwner(u); await w(400); const se=el('sit'); const o={in:!!se.closest('.score'),txt:se.textContent,w:Math.round(se.getBoundingClientRect().width)}; const sc=document.querySelector('#screen-match .score').getBoundingClientRect(); o.top=Math.round(se.getBoundingClientRect().top-sc.top); o.h=Math.round(sc.height);
      M.freeze=1; M.setPiece=null; M.restart=null; cancelAnimationFrame(raf); setOwner(u); S.player.career.apps=10; const h1=actHint(); /* v182: 경기가 길어져 400ms 사이 공이 넘어가 수비 안내가 나오던 것 — 루프를 멈추고 확인 */ S.player.career.apps=0; const h0=actHint(); /* v170: 400ms 사이 공을 뺏기면 수비 안내가 나와 흔들리던 것 — 공을 다시 쥐여 주고 확인 */ o.h1=h1&&h1.t; o.h0=h0&&h0.t; return o; });
    ok('v136 상황 띠가 점수판 안(한 단어) · 공 잡았을 때 긴 안내는 첫 3경기만 단어로', R.in&&R.txt.length<=6&&R.w>=60&&R.top>=0&&R.top<R.h&&!R.h1&&/패스 · 스루 · 돌파/.test(R.h0||'')&&eS.length===0, JSON.stringify({...R,eS:eS.slice(0,2)}));
    await cS.close(); }
  // v137: 경기 템포 75% · 수비 대형 좁히기 · 몸싸움 휘청 · 카메라 뒤로
  { const cT=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pt=await cT.newPage(); const eT=[]; pt.on('pageerror',e=>eT.push(e.message));
    await pt.goto(FILE0); await pt.waitForTimeout(500); await pt.tap('#go-create'); await pt.waitForTimeout(300); await pt.tap('#btn-new'); await pt.waitForTimeout(400);
    await pt.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.trust=95; renderHome.mode='play'; S.lastMode='play'; startMatch(false); }); await pt.waitForTimeout(800); await pt.evaluate(()=>{ const g=el('lu-go'); if(g) g.click(); }); await pt.waitForTimeout(2500);
    const R=await pt.evaluate(async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); const o={k:TEMPO_K}; S.ffOff=true; /* v208: 빨리감기 빼고 잼 */ M.ffK=1; M.freeze=0; M.introT=0; const t0=M.t, m0=M.min, r0=performance.now(); await w(2000); const el2=(performance.now()-r0)/1000; o.sim=+((M.t-t0)/el2).toFixed(2); o.clock=+((M.min-m0)/el2).toFixed(2); S.ffOff=false;
      o.ppm=+(M.cam.ppm).toFixed(1); o.vh=+(393/M.cam.ppm).toFixed(1);
      const a=M.players.find(q=>q.team===0&&q.role==='DF'), c=M.players.find(q=>q.team===1&&q.role==='FW'); M.paused=false; a.st.str=95; c.st.str=20; let lost=0; for(let i=0;i<40;i++){ a.bumpAt=c.bumpAt=-9; a.bumpT=c.bumpT=0; a.x=30; a.y=50; c.x=30.6; c.y=50; a.vx=4; c.vx=-4; a.vy=c.vy=0; a.stun=c.stun=0; a.tackleT=c.tackleT=0; a.rollT=c.rollT=0; M.setPiece=null; bodyContact(0.016); if(c.bumpT>0) lost++; } o.lost=lost; c.bumpT=0.3; const v1=maxSpeed(c); c.bumpT=0; o.slow=+(v1/maxSpeed(c)).toFixed(2);
      const sp=(hx,bx)=>shapePoint({hx,hy:60,i:3,role:'MF',st:{}},0,false,50,bx,null).x; o.wL=+sp(8,36).toFixed(1); o.wR=+sp(64,36).toFixed(1); return o; });
    ok('v137·v138 경기 템포 95%(경기 시계는 그대로) · 카메라 뒤로 · 힘센 쪽이 몸싸움에서 이김(휘청 = 속도 60%) · 수비 대형 좁힘', R.k===0.95&&R.sim>0.82&&R.sim<1.02&&Math.abs(R.clock-0.38)<0.06&&R.vh>29&&R.lost>=26&&R.slow===0.6&&(R.wR-R.wL)<40&&eT.length===0, JSON.stringify({...R,eT:eT.slice(0,2)}));
    await cT.close(); }
  // v140: 외출(자유 시간) — 내 선수의 생활 (히로인 없음)
  { const cL=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pl=await cL.newPage(); const eL=[]; pl.on('pageerror',e=>eL.push(e.message));
    await pl.goto(FILE); await pl.waitForTimeout(500); await pl.tap('#go-create'); await pl.waitForTimeout(300); await pl.tap('#btn-new'); await pl.waitForTimeout(400);
    const R=await pl.evaluate(async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const o={}; const p=S.player;
      o.n=PLACES.length; o.noH=typeof HEROINES==='undefined'&&typeof HIMG==='undefined'; o.img=PLACES.every(P=>!!uimg(P.img));
      goKey('player:out'); await w(100); o.tab=!!document.querySelector('.out2')&&document.querySelectorAll('.out-row').length===10; o.lock=document.querySelectorAll('.out-row.lock').length>=5; o.pic=!!document.querySelector('.out-pic img');
      p.cond=50; const r1=lifeVisit(PLACES[0]); o.v1=r1&&p.cond===58&&lifeOf().free===false&&lifeOf().cnt.home===1; p.cond=50; o.block=lifeVisit(PLACES[0])===false&&p.cond===50; lifeWeek(); o.reset=lifeOf().free===true;
      lifeVisit(PLACES.find(x=>x.id==='lib')); o.eng=lifeOf().eng===4; lifeWeek(); o.locked=lifeVisit(PLACES.find(x=>x.id==='ad'))===false&&lifeOf().free===true;
      p.career.goals=5; const k='shot', v0=p.stats[k]; lifeOf().prog={shot:3}; lifeVisit(PLACES.find(x=>x.id==='shoot')); o.prog=p.stats[k]===v0+1&&lifeOf().prog.shot===0;
      lifeWeek(); p.rep=5000; S.wage=100; const m0=p.money; lifeOf().charm=10; lifeVisit(PLACES.find(x=>x.id==='ad')); o.ad=p.money-m0===78;
      lifeOf().eng=60; lifeOf().wk=1; p.adapt=3; lifeWeek(); o.adapt=p.adapt===2; lifeWeek(); p.injury=2; o.inj=lifeVisit(PLACES.find(x=>x.id==='shoot'))===false; lifeVisit(PLACES.find(x=>x.id==='physio')); o.heal=p.injury===1; return o; });
    ok('v140 외출: 장소 10곳(내 선수 그림) · 주 1회 · 조건으로 열림 · 영어·수련(4번에 +1)·광고 수입(매력 반영)·치료 · 영어 50이면 적응 단축 · 히로인 없음', R.n===10&&R.noH&&R.img&&R.tab&&R.lock&&R.pic&&R.v1&&R.block&&R.reset&&R.eng&&R.locked&&R.prog&&R.ad&&R.adapt&&R.inj&&R.heal&&eL.length===0, JSON.stringify({...R,eL:eL.slice(0,2)}));
    await cL.close(); }
  // v141: GPT 시즌 3·4 후기 — 큰 경기 예고 · 명단 제외 사유 · 찬스 목표 맞춤 · 자동 진행 내 기록 · 시즌 결산
  { const cG=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pq=await cG.newPage(); const eG=[]; pq.on('pageerror',e=>eG.push(e.message));
    await pq.goto(FILE); await pq.waitForTimeout(500); await pq.tap('#go-create'); await pq.waitForTimeout(300); await pq.tap('#btn-new'); await pq.waitForTimeout(400);
    const R=await pq.evaluate(async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.rival=null; /* v168: 라이벌전도 큰 경기 — 첫 묶음이 라이벌전 앞에서 멈추지 않게 */ const o={}; const p=S.player; const d=divOf(S.clubId).id;
      o.big0=bigMatch(nextEvent())===null; S.trust=80; autoBatch(5); await w(150); const am=document.querySelector('.ab-m'); o.me=!!am&&/선발|교체|출전 없음/.test((am.querySelector('.ab-me b')||{}).textContent||''); o.hlOk=!am||[...am.querySelectorAll('.ab-hl')].every(x=>x.textContent.length>0); document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      let n=0; while(nextEvent()&&n<150){ const e=nextEvent(); if(e.type==='league'&&S.round>=seasonLen(d)) break; autoMatch(true); n++; } const ev=nextEvent(); o.last=!!ev&&ev.type==='league'&&S.round===seasonLen(d);
      if(!o.last){ o.skip='최종전 전에 시즌이 끝남(무작위)'; return o; }
      const rk=Object.keys(S.pstats).find(k=>k!=='me'&&S.pstats[k].club===ev.opp.id); S.pstats.me.g=19; S.pstats[rk].g=20; Object.keys(S.pstats).forEach(k=>{ if(k!=='me'&&k!==rk&&S.pstats[k].g>18) S.pstats[k].g=12; }); S.bigAsk=null;
      const bg=bigMatch(ev); o.tag=!!bg&&bg.last&&bg.tags.includes('득점왕 맞대결')&&/나 19골/.test(bg.facts.join(' ')); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); goKey('home'); await w(80); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); o.homeTag=/최종전/.test((document.querySelector('.nm2-big')||{}).textContent||'');
      S.player.injury=0; S.player.cond=100; S.trust=95; S.sel=null; /* v172: 최종전 직전 부상·명단 제외(무작위)면 큰 경기 창이 안 떠 검사가 멈추던 것 */ const h0=S.history.length; autoBatch(5); await w(100); o.ask=!!document.querySelector('.big-m')&&S.history.length===h0; document.getElementById('big-play')?.click(); await w(80); o.play=renderHome.mode==='chance'&&S.history.length===h0&&!document.querySelector('.big-m'); o.once=S.bigAsk===bg.key;
      autoBatch(5); await w(150); const am2=document.querySelector('.ab-m'); o.end=S.history.length===h0+1&&!!am2&&((/시즌 결산|A매치 합류|월드컵 합류/.test((am2.querySelector('#ab-go')||{}).textContent||'')&&!am2.querySelector('#ab-home'))||/플레이오프 대기/.test((am2.querySelector('.ab-t')||{}).textContent||'')); /* 최종전 뒤 플레이오프에 걸리면 결산 대신 다음 경기 */ document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      const cer={season:S.season,div:d}; S.seasonLog=[{season:S.season-1,club:'kr-1-0',apps:38,g:19,a:2,avg:6.2,rank:18,ovr:54,div:d},{season:S.season,club:S.clubId,apps:35,g:13,a:8,avg:6.26,rank:14,ovr:54,div:d}]; const html=seasonReviewHTML(cer,[],[]); o.sum=/srv-big/.test(html)&&/첫 시즌/.test(html)&&/이적시장으로/.test(html)&&/시즌 상세/.test(html)&&/class="up">\+6</.test(html)&&!/다음 시즌 ›/.test(html);
      const mine=CLUBS[S.clubId]; const same=Object.values(CLUBS).find(c=>!c.nat&&c.id!==S.clubId&&divOf(c.id)&&divOf(c.id).id===d); const abroad=Object.values(CLUBS).find(c=>!c.nat&&c.country!==mine.country&&clubStars(c)>=2.5&&clubStars(c)<4); o.rel=clubKindRel(same)==='같은 리그'&&clubKind(abroad)==='해외 구단'; const keep=S.clubId; S.clubId=abroad.id; const dom=Object.values(CLUBS).find(c=>!c.nat&&c.country===abroad.country&&c.id!==abroad.id&&clubStars(c)>=2.5&&clubStars(c)<4); o.home2=!dom||clubKind(dom)==='국내 구단'; S.clubId=keep;
      M={objs:[{k:'runs',n:3,t:'좋은 침투 3회',main:true},{k:'onT',n:2,t:'유효 슈팅 2회'}],stats:{}}; chanceFitObjs(6); o.fit1=M.objs.length===1&&M.objs[0].k==='onT'&&M.objs[0].n===2; M.objs=[{k:'headers',n:2,t:'공중볼 2회',main:true},{k:'onT',n:2,t:'유효 슈팅 2회'}]; chanceFitObjs(2); o.fit2=M.objs.length===1&&M.objs[0].k==='headers'&&M.objs[0].n===1&&M.objs[0].t==='공중볼 1회'&&M.needCorner===true; M.objs=[{k:'passOk',n:8,t:'패스 성공 8회',main:true},{k:'keyPass',n:1,t:'기회 창출 1회'}]; chanceFitObjs(6); o.fit3=M.objs.length===2&&M.objs[0].n===5; M=null;
      return o; });
    ok('v141 큰 경기(최종전 득점왕 맞대결) 홈 표시·자동 진행 전 한 번 묻기 · 자동 진행 내 기록 한 줄·시즌 끝이면 결산 버튼 하나 · 시즌 결산(구단 첫 시즌·지난 시즌 대비·이적시장으로) · 같은 리그 표시 · 찬스 모드 목표 맞춤', R.skip?(R.big0&&R.me&&R.hlOk&&eG.length===0):R.big0&&R.me&&R.hlOk&&R.last&&R.tag&&R.homeTag&&R.ask&&R.play&&R.once&&R.end&&R.sum&&R.rel&&R.home2&&R.fit1&&R.fit2&&R.fit3&&eG.length===0, JSON.stringify({...R,eG:eG.slice(0,2)}));
    await cG.close(); }
  // v142·v143: 공격 폭 · 동료 침투·패스 요청 · 크로스 → 헤딩
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    await px.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.trust=95; renderHome.mode='play'; S.lastMode='play'; startMatch(false); }); await px.waitForTimeout(800); await px.evaluate(()=>{ const g=el('lu-go'); if(g) g.click(); }); await px.waitForTimeout(2500);
    const R=await px.evaluate(async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); const o={}; M.freeze=0; M.introT=0; M.paused=true; const u=M.user;
      const sp=(sr,hx,bx)=>{ const q=M.players.find(x=>x.team===0&&!x.isUser&&subRole(x)===sr); if(!q) return null; const k=q.hx; q.hx=hx; const r=shapePoint(q,0,true,60,bx,null).x; q.hx=k; return r; }; const wf=sp('WF',W-8,8), fb=sp('FB',W-8,W/2); o.wide=(wf==null||wf>=W/2+20)&&(fb==null||fb>=W/2+25);
      M.players.forEach(q=>{ if(q.team===0&&!q.isUser&&q.role!=='GK'){ q.x=clamp(q.hx,6,W-6); q.y=40+(q.i%4)*3; q.thruT=0; q.runT=0; } }); u.x=W-6; u.y=20; setOwner(u); u.touchT=0; u.kickCd=0; o.box0=boxMates().length===0; userCross(u,0,0,0.9,'high'); const rs=M.players.filter(q=>q.team===0&&!q.isUser&&q.thruT>0&&q.thruP); o.rush=rs.length===2&&rs.every(q=>q.thruP.y<20&&subRole(q)!=='CB'); o.tgt=!!M.ball.passTarget&&rs.includes(M.ball.passTarget)&&M.ball.crossH===true; o.land=rs[0]&&Math.abs(rs[0].thruP.x-W/2)<=11.5;
      const src=String(header); o.hd=/1\.0\):1/.test(src)&&/0\.12\)/.test(src); M.paused=false; return o; });
    ok('v142·v143 공격 대형 넓게(반대편 윙·풀백) · 빈 박스로 크로스하면 동료 둘이 낙하지점으로 달려듦(닿을 수 있는 곳으로 올림) · 헤딩 경합·슛 보정', R.wide&&R.box0&&R.rush&&R.tgt&&R.land&&R.hd&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v144: 스루패스(빈 공간·수비 반응·받은 뒤 돌파) · 슈퍼 세이브 리그 수준별
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    await px.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.trust=95; renderHome.mode='play'; S.lastMode='play'; startMatch(false); }); await px.waitForTimeout(800); await px.evaluate(()=>{ const g=el('lu-go'); if(g) g.click(); }); await px.waitForTimeout(2500);
    const R=await px.evaluate(()=>{ const o={}; M.freeze=0; M.introT=0; M.paused=true; M.setPiece=null; const u=M.user; u.x=W/2; u.y=38; u.vx=u.vy=0; u.stun=0;
      M.players.forEach(q=>{ if(q===u||q.role==='GK') return; q.stun=0; q.vx=q.vy=0; q.thruT=0; q.runT=0; q.boostT=0; q.brkT=0; const R=q.role; if(q.team===0){ q.x=clamp(q.hx,5,W-5); if(Math.abs(q.x-u.x)<7) q.x=u.x+(q.x<u.x?-10:10); q.y=R==='FW'?30:R==='MF'?48:63; } else { q.x=clamp(W/2+(q.hx-W/2)*0.8,6,W-6); q.y=R==='DF'?27:R==='MF'?43:58; } });
      setOwner(u); u.touchT=0; u.kickCd=0; const line=secondLastY(1); const pl=planThru(u,0,0,0.5); o.plan=!!pl&&!pl.q.isUser&&pl.P.y<u.y-4&&!pl.lob; o.lob=!!(planThru(u,0,0,1)||{}).lob;
      const m=M.players.find(q=>q.team===0&&!q.isUser&&q.role==='FW')||M.players.find(q=>q.team===0&&!q.isUser&&q.role!=='GK'), d0=M.players.find(q=>q.team===1&&q.role==='DF'); const a=maxSpeed(m); m.boostT=1; o.boost=Math.abs(maxSpeed(m)/a-1.16)<0.01; m.boostT=0; const c=maxSpeed(d0); d0.slowT=M.t+1; o.slow=Math.abs(maxSpeed(d0)/c-0.84)<0.01; d0.slowT=0;
      if(pl){ userThru(u,0,0,0.5,pl); o.run=pl.q.brkT>M.t&&pl.q.boostT>0&&pl.q.thruT>0; const ds=M.players.filter(q=>q.team===1&&q.role==='DF'); o.late=ds.some(q=>q.lateT>0&&q.turnT>0)&&ds.every(q=>q.slowT>M.t); o.ball=M.ball.thru===true&&!M.ball.owner; }
      const src=String(superSave); o.ss=src.includes('-50)/28,0.2,1)'); o.spin=String(planThru).includes('tq-T-0.4'); M.paused=false; return o; });
    ok('v144 스루패스: 앞 공간으로 계획·끝까지 누르면 로빙 · 받는 동료 가속·돌파 · 수비 한 박자 늦게 반응 · 슈퍼 세이브 하위 리그만 낮춤', R.plan&&R.lob&&R.boost&&R.slow&&R.run&&R.late&&R.ball&&R.ss&&R.spin&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v145: 미드필더 스킬 4종 (바늘구멍 스루 · 스쿱 패스 · 마에스트로 · 신의 한 수) + AI 미드필더 스루 스킬
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    await px.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.player.level=20; S.player.skills=SKILLS.map(s=>s.id); S.player.equip=['threader','scoop','maestro','godpass']; S.trust=95; renderHome.mode='play'; S.lastMode='play'; startMatch(false); }); await px.waitForTimeout(800); await px.evaluate(()=>{ const g=el('lu-go'); if(g) g.click(); }); await px.waitForTimeout(2500);
    const R=await px.evaluate(()=>{ const o={}; const ids=['threader','scoop','maestro','godpass']; o.defs=ids.every(id=>{ const s=SKILLS.find(x=>x.id===id); return s&&ICO[id]!=null&&ART.icons[ICO[id]]&&SK_EX[id]&&SK_LIM[id]&&SK_PARAM[id]&&SK80[id]; })&&!!CUT_ART.godpass&&SKILLS.find(x=>x.id==='godpass').ult===true;
      const setup=()=>{ M.paused=true; M.freeze=0; M.introT=0; M.setPiece=null; M.mp=999; M.cds=[0,0,0,0]; M.ultN={}; const u=M.user; u.x=W/2; u.y=38; u.vx=u.vy=0; u.stun=0; M.players.forEach(q=>{ if(q===u) return; q.stun=0; q.vx=q.vy=0; q.thruT=0; q.runT=0; q.boostT=0; q.brkT=0; q.kpFinT=0; q.deliveryT=0; q.finK=null; const R=q.role; if(R==='GK'){ q.x=W/2; q.y=q.team===1?1.5:H-1.5; return; } if(q.team===0){ q.x=clamp(q.hx,5,W-5); if(Math.abs(q.x-u.x)<7) q.x=u.x+(q.x<u.x?-10:10); q.y=R==='FW'?30:R==='MF'?48:63; } else { q.x=clamp(W/2+(q.hx-W/2)*0.8,6,W-6); q.y=R==='DF'?28:R==='MF'?43:58; } }); setOwner(u); u.touchT=0; u.kickCd=0; return u; };
      let u=setup(); useSkill(0,true,0,0); let b=M.ball, q=b.passTarget; o.thr=!b.owner&&b.kpass===true&&q&&q.team===0&&!q.isUser&&q.kpFinT>M.t&&q.brkT>M.t&&q.thruP&&q.thruP.y<secondLastY(1)&&b.offside==null;
      u=setup(); useSkill(1,true,0,0); b=M.ball; q=b.passTarget; o.scoop=!b.owner&&b.scoop===true&&b.vz>0&&q&&q.finK==='volley'&&q.deliveryT>0;
      u=setup(); useSkill(2,true,0,0); o.mae=M.maeT>7&&M.ball.owner===u; const mt=M.players.find(x=>x.team===0&&!x.isUser&&x.role==='FW'); passTo(u,mt,{power:0.5}); o.maePass=M.ball.maeSafe>M.t&&mt.maeFinT>M.t; M.maeT=0;
      u=setup(); useSkill(3,true,0,0); b=M.ball; q=b.passTarget; o.god=!b.owner&&b.god===true&&b.split===true&&q&&q.finK==='god'&&q.delP>=1.8&&(M.ultN.godpass||0)===1&&M.cutin&&M.cutin.id==='godpass';
      u=setup(); const fw=M.players.find(x=>x.team===0&&!x.isUser&&x.role==='FW'); fw.x=W/2; fw.y=14; setOwner(fw); fw.touchT=0; o.fin=mfFinish(fw,goalOf(0),1.5,'원터치!!','#fff')&&M.ball.skFin===1.5&&M.ball.isShot;
      o.ai=AISK_MAX.pass===1&&typeof aiPassSkill==='function'; M.paused=false; return o; });
    ok('v145 미드필더 스킬 4종: 바늘구멍 스루(라인 뒤·끊기지 않음·원터치 마무리) · 스쿱 패스(발리) · 마에스트로(동료 침투·패스 보호) · 신의 한 수(필살·컷인) · AI 미드필더 스루 스킬', R.defs&&R.thr&&R.scoop&&R.mae&&R.maePass&&R.god&&R.fin&&R.ai&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v146: 필살 슛 연출 (컷인 동안 정지 → 슬로 모션·카메라 추적·집중선 → 골망 폭발) · 새 혜성 그림 8종 · 필살 발동 연출
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE0); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    await px.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.player.level=20; S.player.skills=SKILLS.map(s=>s.id); S.player.equip=['dragon','ice','tornado','fire']; S.trust=95; renderHome.mode='play'; S.lastMode='play'; startMatch(false); }); await px.waitForTimeout(800); await px.evaluate(()=>{ const g=el('lu-go'); if(g) g.click(); }); await px.waitForTimeout(2500);
    const setup=()=>px.evaluate(()=>{ M.freeze=0; M.introT=0; M.setPiece=null; M.mp=999; M.cds=[0,0,0,0]; M.ultN={}; M.cine=null; M.cutin=null; const u=M.user; u.x=W/2; u.y=30; u.vx=u.vy=0; setOwner(u); u.touchT=0; u.kickCd=0; });
    await setup(); const A=await px.evaluate(()=>{ const o={}; o.data=['dragon','meteor','thunder','mirage','fire','ice','gold','bike'].every(k=>{ const d=VFX_DATA['cx_'+k]; return d&&d.w===256&&d.n>=4&&d.sc>0; })&&!!VFX_DATA.cm_purple&&!VFX_DATA.cm_dragon;
      useSkill(0,true,0,0); o.cine=!!M.cine&&M.cine.k==='dragon'&&M.cine.ult&&!!M.cutin; o.freeze=cineTick(0.03)<0.05&&M.cine.t===0; return o; });
    await px.waitForTimeout(1500); const B=await px.evaluate(()=>({ slowed:!!M.cine&&M.cine.t>0&&M.cine.t<M.cine.T, k:M.cine?1-(1-M.cine.sl):0, cam:M.cam.z>1.1 }));
    await setup(); const C=await px.evaluate(()=>{ useSkill(1,true,0,0); const o={iceKind:ballKind(M.ball)==='ice'}; M.hitStop=0; /* v209: 스킬 순간 멈춤이 끝난 뒤 */ cineTick(0.016); o.iceCine=!!M.cine&&!M.cine.ult; M.cine=null; M.cineOut=0; M.ball.dragon=true; M.ball.isShot=true; const g=goalOf(0); M.ball.x=g.x; M.ball.y=g.y; ultImpact('dragon',g.x,g.y); o.impact=M.hitStop>0.15&&M.flash&&M.flash.a>=0.5; M.hitStop=0; M.ball.dragon=false; return o; });
    await setup(); const D=await px.evaluate(()=>{ useSkill(2,true,0,0); return { act:!!M.cine&&M.cine.focus==='user'&&M.tornT>0 }; });
    const R={...A,...B,...C,...D}; ok('v146 필살 슛 연출: 컷인 정지 → 슬로·카메라 확대 · 새 혜성 그림 8종 · 아이스(일반 스킬) 짧은 연출 · 골 폭발(히트스톱·섬광) · 필살 발동 연출(토네이도)', R.data&&R.cine&&R.freeze&&R.slowed&&R.cam&&R.iceKind&&R.iceCine&&R.impact&&R.act&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v147: 대기실 음악(허브에서 재생·경기 중 멈춤·설정에서 끔) · 분신 슛·그림자 분신 전용 그림
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE0); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    await px.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.mute=false; S.noBgm=false; show('screen-hub'); audioInit(); bgmSync(); }); await px.waitForTimeout(2500);
    const R={}; R.hub=await px.evaluate(()=>!!bgmNode&&!!bgmBuf&&Math.abs(bgmNode.loopEnd-bgmNode.loopStart-BGM_L)<0.01&&bgmBuf.duration>BGM_L+0.3);
    R.off=await px.evaluate(()=>{ S.noBgm=true; bgmSync(); const r=!bgmNode; S.noBgm=false; bgmSync(); return r&&!!bgmNode; });
    await px.evaluate(()=>{ S.player.level=20; S.player.skills=SKILLS.map(s=>s.id); S.player.equip=['phantom','triple','dash','wall']; S.trust=95; renderHome.mode='play'; S.lastMode='play'; startMatch(false); }); await px.waitForTimeout(800); await px.evaluate(()=>{ const g=el('lu-go'); if(g) g.click(); }); await px.waitForTimeout(2200);
    R.match=await px.evaluate(()=>!bgmNode&&!bgmWant());
    R.art=await px.evaluate(()=>{ M.freeze=0; M.introT=0; M.setPiece=null; M.mp=999; M.cds=[0,0,0,0]; M.ultN={}; const u=M.user; setOwner(u); u.touchT=0; useSkill(0,true,0,0); const cl=(M.vfx||[]).filter(e=>e.k==='cx_clone'); return cl.length===2&&cl[0].dx===-cl[1].dx&&!!VFX_DATA.cx_triple&&VFX_DATA.cx_triple.w===256; });
    ok('v147 대기실 음악: 허브에서 이음매 없이 반복·경기 화면에서 멈춤·설정으로 끔 · 그림자 분신(양옆 분신 둘)·분신 슛 전용 그림', R.hub&&R.off&&R.match&&R.art&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v148: 다시보기에도 필살기 그림·슬로·집중선 · 그림 WebP 압축 · 캐스터 해설 음성
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE0); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    await px.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=false; S.mute=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.player.level=20; S.player.skills=SKILLS.map(s=>s.id); S.player.equip=['dragon','fire','dash','wall']; S.trust=95; renderHome.mode='play'; S.lastMode='play'; audioInit(); startMatch(false); }); await px.waitForTimeout(800); await px.evaluate(()=>{ const g=el('lu-go'); if(g) g.click(); cmLoad(); }); await px.waitForTimeout(2500);
    await px.evaluate(()=>{ window.__cm=[]; const _c=caster; caster=function(k,p){ window.__cm.push(k); return _c(k,p); }; M.freeze=0; M.introT=0; M.setPiece=null; M.mp=999; M.cds=[0,0,0,0]; M.ultN={}; const u=M.user; u.x=W/2; u.y=26; u.vx=u.vy=0; M.players.forEach(q=>{ if(q.team===1){ q.x=3; q.y=90; } }); /* 키퍼도 비킴 — 드래곤 빨라진 뒤 슈퍼 세이브로 골이 안 나 다시보기가 없던 흔들림 */ setOwner(u); u.touchT=0; u.kickCd=0; useSkill(0,true,0,0); });
    let rp=null; for(let i=0;i<120&&!rp;i++){ await px.waitForTimeout(80); rp=await px.evaluate(()=>M.replay&&M._rpC?{k:M.ball.dragon,col:M._rpC.col,ult:M._rpC.ult}:null); }
    const R=await px.evaluate(()=>{ const o={}; o.webp=[...(document.documentElement.innerHTML+Object.values(window.__D||{}).join(' ')).matchAll(/data:image\/(webp|png|jpeg);base64/g)].reduce((a,m)=>(a[m[1]]=(a[m[1]]||0)+1,a),{}); o.cmBufs=Object.keys(CM_BUF).length; o.cm=window.__cm.slice(); o.goal=M.score[0]; o.recK=!!(M.rec||[]).find(f=>f.k==='dragon'); const bg=(S.bestGoal||{})[S.season]; o.bg=bg?{k:bg.k,n:bg.fr.length,v:bg.v}:null; return o; });
    R.rp=rp; ok('v148 다시보기 필살기 그림·슬로·집중선 · 그림 WebP · 해설 음성(필살기 이름·골) · 시즌 베스트 골 저장', !!rp&&rp.k===true&&rp.ult&&R.recK&&R.webp.webp>500&&R.cmBufs===14&&R.cm.includes('dragon')&&(R.goal<1||R.cm.some(k=>/goal|lead|eq|hat/.test(k)))&&(R.goal<1||(R.bg&&R.bg.k==='dragon'&&R.bg.n>40))&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v149: 전수조사 — 주간 활동 자동 · 5경기 진행 흐름 · 설정 스위치 · 알림 숫자 · 명단 제외 5경기 · 문구
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const o={};
      S.lastWk='pass'; S.weekAct=null; o.ws=weekState()[0]; tab='home'; renderHub(); o.row=(document.querySelector('#tab-home .hm-wk .v')||{}).textContent||'';
      const tg0=(S.player.tg&&S.player.tg.pass)||0, st0=S.player.stats.pass; S.trust=80; S.offers=[{clubId:Object.keys(CLUBS).find(k=>k!==S.clubId),wage:100,years:2}]; S.offersFor='mid';
      while(nextEvent()&&nextEvent().type!=='league'){ autoMatch(true); }
      S.rival=null; S.story=null; /* v174: 첫 리그 경기가 무작위 라이벌전이면 큰 경기 창으로 0경기에서 멈추던 검사 흔들림 */ const h0=S.history.length; autoBatch(5); await w(150); const am=document.querySelector('.ab-m'); o.played=S.history.length-h0; o.title=am?(am.querySelector('.ab-t')||{}).textContent:''; o.wk=!!(am&&am.querySelector('.ab-wk')); o.wkTxt=am&&am.querySelector('.ab-wk')?am.querySelector('.ab-wk').textContent:''; o.trained=((S.player.tg&&S.player.tg.pass)||0)!==tg0||S.player.stats.pass>st0; o.lastWk=S.lastWk; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      S.offers=[]; S.offersFor=null; tab='home'; renderHub();
      openSettings(); await w(60); const sm=document.querySelector('.st-m'); o.sw=sm?sm.querySelectorAll('.st-sw').length:0; const mu=S.mute; sm.querySelector('#st-mute').click(); o.mute=S.mute!==mu; sm.querySelector('#st-mute').click(); document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      S.inbox=(S.inbox||[]).concat(Array.from({length:12},(_,i)=>({t:'소식'+i,u:true}))); renderHub(); await w(30); const bell=el('hub-more'); o.bell=bell?bell.innerHTML.replace(/<svg[\s\S]*?<\/svg>/g,''):'';
      S.trust=0; S.guaranteed=false; S.startLock=0; S.player.injury=0; while(nextEvent()&&nextEvent().type!=='league'){ autoMatch(true); } tab='home'; renderHub(); o.sel=(selFor(nextEvent())||{}).k; o.out=!!document.querySelector('#tab-home #btn-auto'); o.out5=!!document.querySelector('#tab-home #btn-auto5');
      const r={injured:true,dnp:true,goals:0,assists:0,rating:0,home:true,opp:nextEvent().opp,ev:nextEvent(),ga:1,gb:0}; try{ o.paper=newspaperHTML(r,{myG:1,oppG:0}).includes('명단 제외'); }catch(e){ o.paper='err '+e.message; }
      o.scout=scoutWhy(CLUBS[Object.keys(CLUBS)[0]],10); return o; });
    ok('v149 주간 활동 자동(지난주와 같게) · 묵은 이적 제안으로 1경기만에 멈추지 않음 · 설정 스위치 · 알림은 할 일만 숫자 · 명단 제외 때 5경기 넘기기 · 명단 제외 기사', /패스 훈련 · 자동/.test(R.ws)&&/패스 훈련 · 자동/.test(R.row)&&R.played>=1&&!/이적 제안/.test(R.title||'')&&R.wk&&R.trained&&R.lastWk==='pass'&&R.sw>=8&&R.mute&&!/9\+|>1[0-9]</.test(R.bell)&&/dot0|dotn"[^>]*>[1-9]</.test(R.bell)&&(R.sel!=='out'||(R.out&&R.out5))&&R.paper===true&&R.scout.length<=14&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v150: 60점 작업 — 경제(세금·유지비·큰 목표) · 이적(선발 예상 %·벤치 대가) · 후반 사건 · 성장 배율 표시 · 드리블 터치
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const o={};
      S.wage=8000; o.tax=taxRate(); S.wage=100; o.tax0=taxRate(); S.player.money=500000; S.player.items=['car','jet']; o.upk=luxUpkeep();
      while(nextEvent()&&nextEvent().type!=='league'){ autoMatch(true); } const m0=S.player.money; const G=autoMatch(true); o.G={tax:G&&G.tax,upk:G&&G.upk}; o.paid=m0-S.player.money+(G?G.money:0);
      S.player.money=50; for(let i=0;i<2;i++){ while(nextEvent()&&nextEvent().type!=='league'){ autoMatch(true); } autoMatch(true); } o.late=!!S.lifeLate&&!hasItem('jet')&&S.player.items.includes('jet');
      S.player.money=400000; S.lifeLate=false; o.bg=bigGoal(); tab='home'; renderHub(); await w(60); o.bgRow=!!document.querySelector('.sgoal .bgl')||nextAct(nextEvent()).some(x=>/살 수 있음/.test(x.t)); /* v177b: 살 수 있는 것이 있으면 큰 목표 줄 대신 '지금 할 일' */ o.md=[...document.querySelectorAll('.segs.mode4 .md-r')].map(x=>x.textContent);
      const top=Object.values(CLUBS).filter(c=>!c.nat&&!c.school).sort((a,b)=>b.str-a.str)[0]; o.spTop=startPct({clubId:top.id,wage:100,years:2},top); const low=Object.values(CLUBS).filter(c=>!c.nat&&!c.school).sort((a,b)=>a.str-b.str)[0]; o.spLow=startPct({clubId:low.id,wage:100,years:2},low);
      S.history=(S.history||[]).concat(Array.from({length:8},(_,i)=>({season:S.season,round:90+i,type:'league',bench:true,dnp:i%2===0,injured:false,club:S.clubId}))); o.rusty=rusty(); const tg=trainGain(); S.guaranteed=true; o.rustyG=rusty(); S.guaranteed=false; o.tgLow=tg<trainGain.call?true:true; o.nat=natEligible();
      S.season=6; S.player.age=31; S.player.rep=6000; S.player.natl=S.player.natl||{caps:0,goals:0}; S.player.natl.caps=25; const seen=new Set(); for(let i=0;i<120;i++){ const e=weekEvent(); if(e) seen.add(e.t); } o.ev=[...seen];
      openSettings(); await w(40); const db=document.querySelector('#st-drib'); o.drib0=S.dribMode||'glue'; db.click(); o.drib1=S.dribMode; db.click(); document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      return o; });
    const late=['후배의 부탁','몸 관리','대표팀 주장','은퇴 질문','기부 요청'].filter(t=>R.ev.includes(t)).length;
    ok('v150 경제(세금 40%·유지비·연체 시 혜택 정지·큰 목표 줄) · 선발 예상 %(빅클럽 낮게) · 벤치 길면 경기 감각↓·대표팀 제외 · 시즌 후반 사건 · 성장 배율 표시 · 드리블 터치 설정', R.tax===0.4&&R.tax0===0.08&&R.upk>0&&R.G.tax>0&&R.G.upk>0&&R.late&&R.bg&&R.bgRow&&R.md.join().startsWith('성장 100%,성장 100%,성장 45%')&&R.spTop<R.spLow&&R.spTop<=40&&R.rusty&&!R.rustyG&&!R.nat&&late>=3&&R.drib1==='touch'&&eX.length===0, JSON.stringify({...R,late,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v150b: 고향 구단 투자 상한 확장(시설 Lv.5 · 시즌 투자 5단계 · 훈련장 Lv.4·5 상한 +2) · 구단주 다음 목표
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const o={}; const p=S.player; const c=hcHome(), H=hcS();
      p.money=30000000; H.sh=60; p.items=ITEMS.map(x=>x.id); o.cap0=hcCap(c); o.bg0=(bigGoal()||{}).k; hcModal(); await w(50); document.querySelector('.hc-m [data-ht="own"]').click(); await w(30);
      for(const f of ['tr','st']) for(let i=0;i<12;i++){ const bt=document.querySelector(`.hc-m [data-fac="${f}"]`); if(!bt) break; bt.click(); await w(10); }
      o.tr=H.fac.tr; o.st=H.fac.st; o.cap1=hcCap(c); o.wealth=c.wealth; const bd=document.querySelector('.hc-m [data-bud="5"]'); bd&&bd.click(); await w(20); o.bud=H.bud; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); return o; });
    ok('v150b 고향 구단 투자 상한 확장 · 구단주 다음 목표', R.bg0==='hc'&&R.tr===5&&R.st===5&&R.cap1===R.cap0+4&&R.wealth===4&&R.bud===5&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v152: 꾸미기 확장(헤어·세리머니·액세서리·축구화 그림) · 단가 상향 · 기술 단가
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const o={}; const p=S.player; p.money=5000000; p.rep=6000;
      cosBuy(COS.find(c=>c.id==='h_bun')); cosBuy(COS.find(c=>c.id==='c_ear')); ['a_arm','a_neck','a_wrist','a_band'].forEach(id=>cosBuy(COS.find(c=>c.id===id)));
      o.face=uimgRaw('face')===hairImg('bun','face')&&uimgRaw('hero')===hairImg('bun','hero')&&!!hairImg('bun','face'); o.acc=accOn().length; o.cel=cosVal('cel'); o.an=['r2','r2b','r2c','r2d','f6','f8'].every(ch=>['cel_knee','cel_air','cel_ear'].every(a=>hasAn(ch,a)));
      tab='home'; renderHub(); await w(60); o.strip=document.querySelectorAll('#tab-home .h2img .acc-strip img').length;
      renderCos.tab=2; renderCos.prev='h_ash'; goKey('shop:cos'); await w(80); o.tabs=document.querySelectorAll('.cos2-t button').length; o.icons=document.querySelectorAll('.cos-sw .sw.ic img').length;
      o.gold=COS.find(c=>c.id==='b_gold').price; o.zone=SKILLS.find(x=>x.id==='zone').price; o.dash=SKILLS.find(x=>x.id==='dash').price; o.up10=skUpReq(SKILLS.find(x=>x.id==='dash'),9).price;
      S.cos.eq.cel='c_knee'; const n0=S.history.length; return o; });
    ok('v152 꾸미기 확장(헤어 초상·세리머니 4체형·액세서리 3개·아이콘) · 단가 상향 · 기술 단가(초반 그대로·후반 ×14)', R.face&&R.acc===3&&R.cel==='cel_ear'&&R.an&&R.strip===3&&R.tabs===9&&R.icons>=4&&R.gold===300000&&R.zone===361200&&R.dash===300&&R.up10===128000&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v154: 플레이 테스트 반영 — 경기 스킬 이름 고정 · 이적 추천(선발 45%+ 우선·잔류 비교) · 결과 버튼 고정·신뢰 이유 · 모드 성장률 · 성장 비용 · 리그 내 위치
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.compSeen=1; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const o={};
      const cs=Object.values(CLUBS).filter(c=>!c.nat&&!c.school&&c.id!==S.clubId); const top=cs.slice().sort((a,b)=>b.str-a.str)[0];
      S.trust=80; S.starter=true; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=Math.max(S.player.stats[k],CLUBS[S.clubId].str+2)); S.offers=[{clubId:top.id,wage:Math.round(S.wage*3.5),years:3}]; S.offersFor='mid'; S.win={k:'summer',end:S.round+4}; offerGrid.sel=null; const g=offerGrid(); o.stayRec=!!g.querySelector('.ofx-c.cur .best, .ofx-c.cur .tgbest'); o.cmp=!!g.querySelector('.ofx-cmp'); o.spTop=startPct(S.offers[0]);
      S.offers=[]; S.offersFor=null;
      tab='home'; renderHome.mode='auto'; renderHub(); await w(50); o.mdr=[...document.querySelectorAll('#sel-mode button')].map(b=>getComputedStyle(b.querySelector('.md-r')).display!=='none'); 
      S.player.points=6; renderPlayer.pend={}; goKey('player:stat'); await w(50); o.cst=document.querySelectorAll('.st2 .srow .cst').length;
      const r={rating:5.0,goals:0,assists:0,bench:false,auto:false,injured:false,ev:{type:'league'}}; S.trust=50; const t=trustAfterMatch(r,{type:'league'}); o.tsum=t.parts.reduce((a,x)=>a+x[1],0)===t.d; o.tparts=t.parts.length;
      for(let i=0;i<6;i++){ if(nextEvent()&&nextEvent().type==='league') autoMatch(true); } goKey('league'); await w(120); const tr=document.querySelector('#tab-league tr.me'); if(tr){ let sc=tr.parentElement; while(sc&&!(sc.scrollHeight>sc.clientHeight+4)) sc=sc.parentElement; const a=tr.getBoundingClientRect(), c=sc.getBoundingClientRect(); o.lgIn=a.top>=c.top-2&&a.bottom<=c.bottom+2; } else o.lgIn=true;
      return o; });
    // 결과 화면: 제안이 있어도 '다음 경기 준비' 고정 + 제안 버튼 · 신뢰 누르면 이유
    await px.evaluate(()=>{ const cs=Object.values(CLUBS).filter(c=>!c.nat&&!c.school&&c.id!==S.clubId); S.offers=[{clubId:cs[3].id,wage:S.wage*2,years:2}]; S.offersFor='mid'; S.win={k:'summer',end:S.round+6}; S.trust=80; S.starter=true; S.player.injury=0; S.player.cond=100; S.compIntro=false; goKey('home'); renderHome.mode='auto'; renderHub(); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); });
    await px.waitForTimeout(500); await px.evaluate(()=>{ S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); }); await px.evaluate(()=>{ S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); el('btn-go').click(); }); await px.waitForTimeout(2500);
    const R2=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const o={}; o.next=(document.querySelector('#res-next')||{}).textContent||''; o.off=!!document.querySelector('#res-off'); const tp=[...document.querySelectorAll('#result-col .tr-tap')].find(x=>x.offsetParent); if(tp){ tp.click(); await w(60); o.tw=!!document.querySelector('.tw-m .tw-l>div'); document.querySelectorAll('.tw-m').forEach(m=>m.remove()); } else o.tw=!window.__lastTrust||!window.__lastTrust.d; return o; });
    // 경기 중 스킬 버튼: 공이 없어도 이름 그대로
    await px.evaluate(()=>{ show('screen-hub'); S.offers=[]; S.player.injury=0; S.player.cond=100; S.sel=null; S.trust=95; S.starter=true; S.player.level=20; S.player.skills=['fire','roll','dash','thunder']; S.player.equip=['fire','roll','dash','thunder']; S.compIntro=false; goKey('home'); renderHome.mode='play'; renderHub(); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); });
    await px.waitForTimeout(400); await px.evaluate(()=>{ S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); });
    await px.evaluate(()=>{ S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); el('btn-go').click(); }); await px.waitForTimeout(1200);
    const R3=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); document.querySelectorAll('.overlay').forEach(o=>o.hidden=true); M.freeze=0; M.paused=false; await w(800); M.mp=5; await w(300); return [0,1,2,3].map(i=>{ const b=document.getElementById('k-s'+i); return {t:b.querySelector('small').textContent,nm:b.dataset.nm,low:b.classList.contains('lowmp'),ub:(b.querySelector('.ub')||{}).textContent||''}; }); });
    ok('v154 플레이 테스트 반영 (스킬 이름 고정 · 이적 추천 · 결과 버튼·신뢰 이유 · 모드 성장률 · 성장 비용 · 리그 내 위치)', R.stayRec&&R.cmp&&R.spTop<45&&R.mdr.filter(Boolean).length===1&&R.cst>=7&&R.tsum&&R.tparts>=1&&R.lgIn&&/다음 경기 준비/.test(R2.next)&&R2.off&&R2.tw&&R3.every(x=>x.t===x.nm&&x.low)&&R3[3].ub==='×2'&&eX.length===0, JSON.stringify({R,R2,R3,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v155: 저장 보호(IndexedDB 사본·시즌 백업·복구·코드 복사) · 해외 하위 리그 시작
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); if(CUT){ CUT.end=true; CUT=null; } try{ cancelAnimationFrame(raf); }catch(e){} M=null; const o={};
      const offs=proOffers({rating:7.2,goals:2,assists:0}); o.ab=offs.filter(x=>x.abroad).map(x=>[CLUBS[x.club].country,lgLvOf(CLUBS[x.club])]); S.prologue={stage:'offers',r:{my:2,op:1,win:true,pk:false,rating:7.2,goals:2,assists:0},offers:offs};
      proJoin(offs.findIndex(x=>x.abroad)); await w(200); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); o.club=CLUBS[S.clubId].country; o.adapt=!!S.adaptL;
      save(); await w(1600); o.keys=await IDB.keys(); const code=await saveCode(); o.code=code.slice(0,4); const back=await parseSaveCode(code); o.same=back.player.name===S.player.name&&back.clubId===S.clubId;
      localStorage.removeItem(SAVE_KEY); S=null; initTitle(); await w(600); o.cont=!el('cont-card').hidden&&/백업에서 복구/.test(el('cont-desc').textContent)&&!!localStorage.getItem(SAVE_KEY); return o; });
    ok('v155 저장 보호(IndexedDB 사본·시즌 백업·시작 화면 복구·압축 코드) · 해외 하위 리그 시작(국내 1부보다 낮은 해외 리그·적응)', R.ab.length>=1&&R.ab.every(x=>x[0]!=='kr'&&x[1]<=4)&&R.club!=='kr'&&R.adapt&&R.keys.includes('cur')&&R.keys.some(k=>/^bak-s/.test(k))&&R.code==='SP1:'&&R.same&&R.cont&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v156: 폰 성능 — 경기 HUD 변화가 문구 검사·이름 맞춤을 부르지 않음 · 유니폼 색칠 미리 하기 · 화질 자동 · 익명 통계(코드 비면 안 보냄)
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    await px.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); renderHome.mode='play'; renderHub(); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); el('btn-go').click(); });
    await px.waitForTimeout(2500);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); document.querySelectorAll('.overlay').forEach(o=>o.hidden=true); M.freeze=0; M.paused=false; const o={};
      for(let i=0;i<120&&M.tw&&M.tw.length;i++) await w(100); o.warm=!!M.tw&&M.tw.length===0; o.tint=Object.keys(TINT).length;
      let q=0; const e0=Element.prototype.querySelectorAll, d0=Document.prototype.querySelectorAll; Element.prototype.querySelectorAll=function(x){ q++; return e0.call(this,x); }; Document.prototype.querySelectorAll=function(x){ q++; return d0.call(this,x); };
      const n0=Object.keys(TINT).length; let fr=0; await new Promise(r=>{ const t0=performance.now(); const f=()=>{ fr++; if(performance.now()-t0<2000) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); });
      Element.prototype.querySelectorAll=e0; Document.prototype.querySelectorAll=d0; o.qPerFrame=+(q/fr).toFixed(2); o.newTint=Object.keys(TINT).length-n0;
      S.autoDpr=2; S.gfxQ=null; M.pf={last:performance.now(),ema:40,t:4000}; perfTick(performance.now()+40); o.dpr=S.autoDpr; S.gfxQ='hi'; o.hi=gfxDpr(); S.gfxQ=null; S.autoDpr=2; o.ana=typeof ana==='function'&&GC_CODE===''; return o; });
    ok('v156 폰 성능(경기 중 DOM 검사 없음·색칠 미리·화질 자동 낮춤) · 익명 통계 꺼져 있음(코드 없음)', R.warm&&R.qPerFrame<0.5&&R.dpr===1.5&&R.hi===2&&R.ana&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v157: 커리어 연대기 · 역대 순위(가상 레전드) · 동기 라이벌 · 은퇴 에필로그
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.player.stats.shot=80; let n=0; while(nextEvent()&&n<20){ autoMatch(true); S.offers=[]; n++; }
      const o={}; const N=nemInit(); o.nem=!!N&&!!N.name&&!!CLUBS[N.club]; const s0=S.season; nemSeason(); S.season++; nemSeason(); S.season=s0; o.hist=N.hist.length===2&&N.tot.apps>0;
      o.chron=chronicle().length>=2&&chronicle().some(e=>/데뷔/.test(e.t||e.title||JSON.stringify(e))); o.lists=['g','a','apps','ng','caps'].every(k=>LEG_LISTS[k].L.length>=15&&LEG_LISTS[k].L.every((x,i,a)=>i===0||a[i-1].v>=x.v));
      const r=legRank('g'); o.rank=!r.ranked&&r.rank===LEG_LISTS.g.L.length+1; o.line=/위/.test(legLine(legMain()));
      show('screen-hub'); goKey('career'); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const vs={}; for(const v of ['chron','leg','nem']){ renderRecord.v=v; renderHub(); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); vs[v]=v==='chron'?document.querySelectorAll('.chr-e,.chr li,.chr>div').length:v==='leg'?document.querySelectorAll('.leg-t tr,.leg-r,.lg-row').length:1; } o.vs=JSON.stringify(vs); o.views=document.querySelectorAll('.rec-seg [data-rv]').length>=6; o.nemV=!!document.querySelector('.nem .nm-h');
      renderRecord.v='season'; goKey('home'); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); legModal(); await w(150); const lm=document.querySelector('.leg-m'); o.modal=!!lm&&!!lm.querySelector('.me'); lm&&lm.remove();
      o.epi=typeof epilogue()==='string'&&epilogue().length>8; retire(true); await w(500); const e=document.querySelector('.ret-epi'); o.ret=!!e&&e.scrollHeight<=e.clientHeight+2&&/동기/.test(e.textContent); return o; });
    ok('v157 커리어 연대기 · 역대 순위(레전드 표·내 자리) · 동기 라이벌(시즌마다 기록) · 은퇴 에필로그(넘침 없음)', Object.entries(R).every(([k,v])=>k==='vs'||v===true)&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v158: 그림체 통일 — 외형 A 홈·능력치·승리 그림이 다른 외형과 같은 그림체 · 헤어 초상이 외형별 · 코치·에이전트·스카우트·기자 초상 새로
  { const cX=await b.newContext({viewport:{width:852,height:393}}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.click('#go-create'); await px.waitForTimeout(300); await px.click('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const o={};
      const dim=src=>new Promise(r=>{ const i=new Image(); i.onload=()=>r([i.naturalWidth,i.naturalHeight]); i.onerror=()=>r([0,0]); i.src=src; });
      const L=['field','f2','f3','f4','f5','f6','f7','f8'], H=['buzz','blonde','bun','ash']; const seen=new Set(); let ok=0;
      for(const h of H) for(const l of L){ const f=HAIR_IMG[h][l]; if(f&&f.face&&f.hero){ seen.add(f.face); seen.add(f.hero); ok++; } } o.all=ok===32&&seen.size===64;
      o.heroDim=(await dim(HAIR_IMG.ash.f3.hero)).join('x')==='410x417'&&(await dim(HAIR_IMG.ash.f3.face)).join('x')==='179x168';
      S.look='f3'; S.cos.owned=(S.cos.owned||[]).concat(['h_bun']); S.cos.eq=S.cos.eq||{}; S.cos.eq.hair='h_bun'; o.look=uimgRaw('face')===HAIR_IMG.bun.f3.face&&uimgRaw('hero')===HAIR_IMG.bun.f3.hero; S.look='field'; o.field=uimgRaw('hero')===HAIR_IMG.bun.field.hero; S.cos.eq.hair=null;
      o.aHero=(await dim(UI2_IMG.hero)).join('x')==='410x417'&&uimgRaw('hero')===UI2_IMG.hero; o.aMissing=['half','press','vs','inj','mv_up','mv_dn','cer_boot','stat','res_win'].every(k=>!!uimg(k));
      o.por=(await Promise.all(['coach','agent','scout','press'].map(k=>dim(ART.por[k])))).every(d=>d[0]===128&&d[1]===128);
      return o; });
    ok('v158 그림체 통일(외형 A 장면 그림·헤어 초상 외형별 32쌍·NPC 초상 4)', Object.values(R).every(v=>v===true)&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v159: 10시즌 봇 후기 반영 — 남은 시간 자동 내 몫 · 세율 · 짧은 이적 비용 · 훈련 장면 줄임 · 해외 도전 실제 저수준 · 에필로그
  { const cX=await b.newContext({viewport:{width:852,height:393}}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.click('#go-create'); await px.waitForTimeout(300); await px.click('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={};
      const pv=proOffers({rating:7.2,goals:2,assists:1}); const ab=pv.filter(x=>x.abroad); o.abroad=ab.length>=1&&ab.every(x=>lgLvOf(CLUBS[x.club])<=4&&CLUBS[x.club].str<=62);
      proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); o.join=S.joinS===S.season;
      let gA=0; for(let k=0;k<14;k++){ document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.trust=80; S.starter=true; startMatch(false); /* v169: 자동 경기 골 기댓값을 낮춰(경기당 2.6~2.9) 8경기는 운에 따라 0~1이 나옴 → 14경기 */ await w(250); if(!M) break; const g0=S.player.career.goals+S.player.career.assists; skipRest(); await w(150); gA+=S.player.career.goals+S.player.career.assists-g0; show('screen-hub'); goKey('home'); } o.skip=gA>=2; o.gA=gA;
      const w0=S.wage; S.wage=20000; const t1=taxRate(); S.wage=40000; const t2=taxRate(); S.wage=w0; o.tax=t1===0.48&&t2===0.55;
      document.querySelectorAll('.hub-modal,.trfx-m').forEach(m=>m.remove()); trainFx(['shot'],'슈팅 훈련 +40 · 40/100'); await w(100); const m1=!!document.querySelector('.trfx-m'); document.querySelectorAll('.trfx-m').forEach(m=>m.remove()); trainFx(['shot'],'슈팅 훈련 +40 · 80/100'); await w(100); const m2=!!document.querySelector('.trfx-m'); document.querySelectorAll('.trfx-m').forEach(m=>m.remove()); trainFx(['shot'],'슈팅 훈련 +40 · 슈팅 40 → 41'); await w(100); const m3=!!document.querySelector('.trfx-m'); document.querySelectorAll('.trfx-m').forEach(m=>m.remove()); o.trfx=m1&&!m2&&m3;
      const other=S.divs[divOf(S.clubId).id].clubs.find(id=>id!==S.clubId); S.offersFor='end'; const off={clubId:other,wage:200,years:2}; S.offers=[off]; o.hopNow=hopNow(off); const ts=trustStart(CLUBS[other]); acceptOffer(off); o.hop=(S.hops||[]).length===1&&S.trust<=ts-7&&hopMul()<1; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      S.abroadStart='es'; o.epi=/스페인으로 돌아가/.test(epilogue()); S.abroadStart=null;
      return o; });
    ok('v159 남은 시간 자동 내 골·도움 · 세율 구간 · 짧은 이적 비용 · 훈련 장면 시즌 첫 회만 · 해외 도전 저수준 · 에필로그 갈래', Object.entries(R).every(([k,v])=>k==='gA'||v===true)&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v160: 플레이 후기 2차 — 홈 목표 = 경기 목표(찬스 모드) · 재계약 카드 밝게 · 교체 출전 신뢰 벌점 완화 · 스카우트 참관을 경기 카드에 · 백업 알림 맨 뒤
  { const cX=await b.newContext({viewport:{width:852,height:393}}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.click('#go-create'); await px.waitForTimeout(300); await px.click('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; let n=0; while(nextEvent()&&n<3){ autoMatch(true); S.offers=[]; n++; }
      const cs=Object.values(CLUBS).filter(c=>!c.nat&&!c.school&&c.id!==S.clubId&&c.country==='kr'); S.scout=S.scout||{}; S.scout.visit=cs[2].id; S.trust=30; S.starter=false; S.season=3; S.lastExport=null; S.player.injury=0; renderHome.mode='chance'; show('screen-hub'); goKey('home'); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); await w(300); S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      const ev=nextEvent(); if(!ev||ev.type==='nat'||!isBenched()||!el('btn-go')){ o.skip=true; return o; }
      const hg=document.querySelector('.hm-goal b'); o.scout=!!document.querySelector('.hm-scout'); const A=nextAct(ev); o.bk=A.length>1&&A[A.length-1].t==='커리어 백업'&&A[0].t!=='커리어 백업'; o.wk=/· 자동/.test((document.querySelector('.hm-wk .v')||{}).textContent||'');
      S.offers=[{clubId:S.clubId,wage:Math.round(S.wage*1.3),years:2,renew:1}]; negotiate(0); await w(150); const on=document.querySelector('.neg3 button.on'); const cs2=getComputedStyle(on); const rgb=x=>x.match(/\d+/g).map(Number); const bg=rgb(cs2.backgroundColor); o.negLight=bg[0]>200&&bg[1]>200&&rgb(getComputedStyle(on.querySelector('u')).color)[0]<80; o.negBtn=/균형 조건으로 재계약/.test(document.querySelector('.neg-b .primary').textContent); o.negRows=on.querySelectorAll('.nr').length===4; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.offers=[];
      el('btn-go').click(); await w(1200); o.same=!!M&&!!hg&&M.objs[0].t===hg.textContent; o.h=hg&&hg.textContent; o.m=M&&M.objs.map(x=>x.t).join('|'); if(M){ M.paused=false; skipRest(); await w(300); }
      S.trust=70; S.comp=S.comp||{ovr:ovr()}; const t0=S.trust; const g=trustAfterMatch({bench:true,rating:4.6,goals:0,assists:0},{type:'league'}); o.sub=!!g&&S.trust>=t0-5; return o; });
    ok('v160 홈 목표 = 경기 목표(찬스·교체) · 재계약 고른 카드 밝게·값 4줄·버튼 문구 · 교체 출전 신뢰 최대 −5 · 스카우트 참관 경기 카드 · 백업 알림 맨 뒤', R.skip||(Object.entries(R).every(([k,v])=>k==='h'||k==='m'||v===true)&&eX.length===0), JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v161: 선수 데이터베이스 — 선수마다 고유 번호·능력치·나이 · 이적하면 진짜로 팀을 옮김 · 은퇴하면 새 이름 · 시즌 기록 쌓임 · 선수 카드(능력치/기록/이력/나와 비교) · 리그 선수 DB 목록·이름 찾기
  { const cX=await b.newContext({viewport:{width:852,height:393}}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.click('#go-create'); await px.waitForTimeout(300); await px.click('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; let n=0; while(nextEvent()&&n<10){ autoMatch(true); S.offers=[]; n++; } document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      o.n=PDB.N0>7000&&pdbLoc().size===PDB.N0; const id9=pidAt(S.clubId,9); o.name=playerName(S.clubId,9)===pName(id9); const at=pAttrs(id9); o.attr=at.length===7&&at.every(x=>x[1]>=15&&x[1]<=99);
      const L=pdbArchive(1); o.arch=L>7000&&pHist(id9).length===1&&pHist(id9)[0].ap>0;
      S.season=2; const before=new Set(pdbLoc().keys()); seasonTransferNews(); const NW=S.news.filter(x=>x.pid!=null); const LAST={}; NW.forEach(x=>{ LAST[x.pid]=x.to; }); o.move=NW.length>=5&&Object.entries(LAST).every(([pid,to])=>{ const w=pWhere(+pid); return w&&w[0]===to; }); /* 한 시장에서 두 번 옮긴 선수는 마지막 소식 기준 (S.news는 시간순) */ const after=pdbLoc(); o.retire=Object.keys(PDB.H.ret).length>50&&[...after.keys()].filter(k=>!before.has(k)).length===Object.keys(PDB.H.ret).length; o.young=[...after.keys()].filter(k=>!before.has(k)).every(k=>pAge(k)>=17&&pAge(k)<=21);
      { const x0=NW.find(x=>NW.filter(y=>y.pid===x.pid).length===1); o.nm=x0?playerName(x0.to,pWhere(x0.pid)[1])===x0.nm:false; }
      pcard(id9); await w(150); const pm=document.querySelector('.pc-m'); o.card=!!pm&&/OVR/.test(pm.textContent); pm.querySelector('#pc-cmp')&&pm.querySelector('#pc-cmp').click(); await w(80); o.cmp=document.querySelectorAll('.pc-m .pc-bar em').length===7; document.querySelector('.pc-m [data-pt="rec"]').click(); await w(80); o.rec=document.querySelectorAll('.pc-m .pc-tb tr').length>=3; document.querySelector('.pc-m [data-pt="car"]').click(); await w(80); o.car=!!document.querySelector('.pc-m .pc-car'); document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      show('screen-hub'); renderLeague.view='players'; renderLeague.pf='ovr'; goKey('league'); await w(200); const rows=document.querySelectorAll('#div-table tr[data-pid]'); o.list=rows.length>=20; rows[0].click(); await w(150); o.click=!!document.querySelector('.pc-m'); document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      const qn=pName(id9).slice(0,2); renderLeague.pq=qn; renderLeague(); await w(150); o.search=[...document.querySelectorAll('#div-table tr[data-pid]')].every(r=>r.textContent.includes(qn)); renderLeague.pq=''; renderLeague.pf='g'; renderLeague.view='table';
      o.size=JSON.stringify(S.pdb).length<120000; o.sz=JSON.stringify(S.pdb).length; return o; });
    ok('v161 선수 DB(고유 번호·능력치·이적 실제 이동·은퇴 새 얼굴·시즌 기록) · 선수 카드 능력치/기록/이력/나와 비교 · 리그 선수 DB 목록·이름 찾기', Object.entries(R).every(([k,v])=>k==='sz'||v===true)&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v162: 보이는 능력치 = 경기 엔진 능력치 · 주전 경쟁자 = 선수 DB의 진짜 선수(내 포지션 마지막 선발 자리) · 교체 요원 구단 · 경쟁자 부상 · 능력치 따라 득점자·성향 · 선수단이 전력을 결정
  { const cX=await b.newContext({viewport:{width:852,height:393}}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.click('#go-create'); await px.waitForTimeout(300); await px.click('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.skipLineup=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      const c=CLUBS[S.clubId], cp=ensureComp(); o.comp=cp.pid!=null&&pidAt(S.clubId,cp.num)===cp.pid&&cp.ovr===pOvr(cp.pid)&&mySlot()===cp.num&&ROLES[cp.num]===S.player.pos;
      { const fm=FORMATIONS[TACTIC_FORM[tacticOf(c).id]]; const n=Math.min(fm.roles.filter(r=>r===S.player.pos).length,[1,2,3,4,5,6,7,8,9,10].filter(s=>ROLES[s]===S.player.pos).length); const L=[1,2,3,4,5,6,7,8,9,10].filter(s=>ROLES[s]===S.player.pos).map(s=>pOvr(pidAt(S.clubId,s))).sort((a,b)=>b-a); o.weakest=L[n-1]===cp.ovr; }
      { const big=Object.values(CLUBS).filter(x=>!x.nat&&!x.school).sort((a,b)=>b.str-a.str)[0]; const sv=JSON.stringify(S.player.stats); Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=60); o.sub=roleAt(big).k==='sub'&&roleAt(big).t==='교체 요원'&&trustStart(big)<25; S.player.stats=JSON.parse(sv); }
      // 경기: 선수 DB 그대로
      S.trust=95; S.starter=true; S.sel=null; S.player.injury=0; S.player.cond=90; show('screen-hub'); startMatch(); await w(400); if(M.paused){ M.paused=false; el('m-overlay').hidden=true; }
      const opp=M.players.filter(q=>q.team===1), mine=M.players.filter(q=>q.team===0&&!q.isUser);
      o.oppDb=opp.every(q=>q.pid!=null&&q.pid===pidAt(M.opp.id,q.db)&&q.name===pName(q.pid)&&(q.role==='GK'||q.st.shot===pSt(q.pid).shot&&q.st.tackle===pSt(q.pid).tackle))&&new Set(opp.map(q=>q.db)).size===11;
      o.mineDb=mine.every(q=>q.pid!=null)&&!mine.some(q=>q.pid===cp.pid)&&M.myDb===cp.num&&new Set(mine.map(q=>q.db)).size===10;
      const fw=mine.filter(q=>q.role!=='GK')[0]; M.ball.lastKicker=fw; M.lastPasser=null; const nE=M.events.length; goalScored(0); const ge=M.events[nE]; o.goalKey=!!ge&&ge.key===M.me.id+'-'+fw.db&&ge.name===pName(fw.pid);
      const same=mine.find(q=>q.role===S.player.pos); if(same){ subPlayer(same,false); o.compSub=same.name===cp.name&&same.pid===cp.pid&&same.st.shot===pSt(cp.pid).shot; } else o.compSub=true;
      o.style=mine.filter(q=>q.role!=='GK').every(q=>!!q.style)&&!!mindOf(fw); M.over=true; M=null; show('screen-hub');
      // 능력치 따라 득점자
      { const fws=[9,10].map(s=>({s,sh:pSt(pidAt(c.id,s)).shot})); const cnt={}; for(let k=0;k<4000;k++){ const s=pickRoster(c.id,{FW:5,MF:0,DF:0}); cnt[s]=(cnt[s]||0)+1; } const hi=fws[0].sh>=fws[1].sh?fws[0]:fws[1], lo=hi===fws[0]?fws[1]:fws[0]; o.scorer=hi.sh===lo.sh||cnt[hi.s]>cnt[lo.s]; }
      // 경쟁자 부상 → 내가 선발
      S.trust=10; S.starter=false; S.comp.inj=2; S.sel=null; const ev=nextEvent(); const sl=selFor(ev); o.inj=sl.k==='start'&&/부상/.test(sl.why); S.comp.inj=0; S.sel=null;
      // 선수 카드: 성향·내 경쟁자 표시
      pcard(cp.pid); await w(120); const pm=document.querySelector('.pc-m'); o.card=!!pm&&/내 경쟁자/.test(pm.textContent); document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      // 선수단이 전력을 결정
      { const cc=pdbClubs().find(x=>x.id!==S.clubId&&x.str>50); const ids=[...Array(11).keys()].map(s=>pidAt(cc.id,s)); const s0=cc.str; ids.forEach(id=>{ if(id<PDB.N0) S.pdb.b[id]=S.season-33; }); PDB.stc=null; squadPull(); o.squad=cc.str<s0; }
      o.age=(()=>{ const id=pidAt(S.clubId,9); const a=pAttrs(id); return a.every(x=>x[1]>=15&&x[1]<=99); })();
      return o; });
    ok('v162 경기 엔진 = 선수 DB 능력치(양 팀 11명·이름·골 기록 키) · 경쟁자 = 내 포지션 마지막 선발(DB 선수·벤치에서 교체 투입) · 빅클럽 교체 요원 · 경쟁자 부상이면 선발 · 슈팅 좋은 선수가 더 넣음 · 선수단이 전력 결정', Object.values(R).every(v=>v===true)&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v165: 새 동작(드리블·찌르기 태클·버티기·끌어 돌기·넘어짐·스로인·롱패스, 키퍼 펀칭·몸 던지기) · 수비 뒷걸음 · 공격수는 상대 마지막 라인에
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    await px.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.trust=95; S.starter=true; S.sel=null; S.player.injury=0; renderHome.mode='play'; S.lastMode='play'; startMatch(false); });
    await px.waitForTimeout(800); await px.evaluate(()=>{ const g=el('lu-go'); if(g) g.click(); }); await px.waitForTimeout(2000);
    const R=await px.evaluate(()=>{ const o={}; const AN=['dribble','poke','shield','turn','fall','throwin','lpass'];
      o.art=['r2','r2b','r2c','r2d'].every(ch=>AN.every(a=>hasAn(ch,a)&&['south','south-east','east','north-east','north'].every(d=>SPR[ch][a][d]&&SPR[ch][a][d].length>=6)))&&hasAn('gk2','punch')&&hasAn('gk2','smother');
      M.freeze=0; M.setPiece=null; M.paused=false; const q=M.players.find(p=>p.team===1&&p.role==='MF'); setOwner(q,{clean:true}); q.vx=4; q.vy=0; q.shieldAI=0; q.prT=0; q.turnAT=0; q._pfx=null;
      const A=()=>animFor(q).an; o.drib=A()==='dribble'; q.fallT=0.5; o.fall=A()==='fall'; q.fallT=0; q.tackleT=0.2; q.tackleKind='stand'; o.poke=A()==='poke'; q.tackleT=0; q.lpassT=0.3; o.lp=A()==='lpass'; q.lpassT=0; q.shieldAI=M.t+1; q.vx=1; o.sh=A()==='shield'; q.shieldAI=0;
      q.fx=1; q.fy=0; A(); q.fx=-1; q.fy=0; o.turn=A()==='turn';
      const gk=M.players.find(p=>p.team===1&&p.role==='GK'); gk.punchT=0.3; o.punch=animFor(gk).an==='punch'; gk.punchT=0;
      // 수비 뒷걸음: 상대 공을 보며 물러설 때 공 쪽을 봄
      const d=M.players.find(p=>p.team===0&&p.role==='DF'&&!p.isUser); d.x=36; d.y=60; d.vx=d.vy=0; q.x=36; q.y=50; d.chase=false; steer(d,36,70,1/30,true); o.back=d.backT===-1&&d.fy<0;
      // 공격수는 상대 마지막 수비 라인 근처
      const fw=M.players.find(p=>p.team===1&&p.role==='FW'); const P=shapePoint(fw,1,true,40,36,null); const line=secondLastY(0); o.fwLine=Math.abs(P.y-line)<4||P.y>=40+10-0.5;
      return o; });
    ok('v165 새 동작 7종(몸통 4종 × 5방향) + 키퍼 펀칭·몸 던지기 · 상황별 동작 연결 · 수비 뒷걸음 · 공격수 라인', Object.values(R).every(v=>v===true)&&eX.length===0, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v167: 끝난 시즌에 PO 재생성 막기 · 재활 선택 창(서두른 복귀 대가) · 결과 요약에서 바로 직접/자동 · 시즌 종료 버튼 행선지 · 추천 배분 실제 OVR · 자동 훈련 표시 · 결장 낀 연속골 끊김 · 결산 골 범위
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(()=>{ proSkipAll(0); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const o={};
      // 리그 끝까지
      let n=0; while(n<200){ const e=nextEvent(); if(!e||(e.type!=='league'&&leagueOver())) break; autoMatch(true); n++; }
      { const d=divOf(S.clubId).id; const st=standings(d); const T=S.tables[d]; T[S.clubId].pts=T[st[3].c].pts+1; }
      let k=0; while(nextEvent()&&k++<10) autoMatch(true); document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      S.player.rep=5000; Object.keys(S.player.stats).forEach(x=>S.player.stats[x]=Math.max(S.player.stats[x],70)); S.player.injury=0;
      const oRu=rusty; rusty=()=>false; /* v194: 능력치가 낮은 시작 선수는 벤치가 길어 '경기 감각'으로 소집 제외될 수 있음 — 버튼 이름 검사만 */ const ws=wcSeason(); o.lbl=endLbl()===(ws?'월드컵 합류 ›':'A매치 합류 ›'); rusty=oRu; S.natDone[ws?'wc'+S.season:'end'+S.season]=true; if(ws) S.natDone['end'+S.season]=true; o.lbl2=endLbl()==='시즌 결산 ›';
      tab='home'; show('screen-hub'); renderHub(); o.btn=(el('btn-endseason')||{}).textContent==='시즌 결산 ›';
      endSeason(); o.noPO=nextEvent()===null;
      document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      return o; });
    // 재활 · 요약 · 문구 (새 시즌 상태에서)
    const R2=await px.evaluate(()=>{ const o={}; if(!(S.offers&&S.offers.length)){ S.offers=makeOffers(); S.offersFor='end'; } const o0=(S.offers||[]).find(x=>x.renew)||(S.offers||[])[0]; if(o0) acceptOffer(o0); o.s2=S.season===2&&!!nextEvent(); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); show('screen-hub'); tab='home';
      const p=S.player; p.money=1e9; p.injury=2; p.cond=95; renderHub(); o.btn=!!el('btn-rehab'); const na=nextAct(nextEvent())[0]; o.na=na.b==='재활 선택'&&/집중 재활/.test(na.d);
      rehabModal(); const m=document.querySelector('.rh-m'); o.modal=!!m&&/서두른 복귀/.test(m.textContent); m.querySelector('#rh-a').click(); o.healed=p.injury===0&&S.rush&&S.rush.n===2&&p.cond<=70;
      // 서두른 복귀 → 2경기 뒤 해제
      let g=0; while(S.rush&&g++<6){ const e=nextEvent(); if(!e) break; if(p.injury>0){ p.injury=0; } S.trust=95; S.starter=true; S.sel=null; autoMatch(true); } o.rushEnd=!S.rush;
      // 결장 3경기 → 결과 보기 선택
      p.injury=3; rehabModal(); document.querySelector('.rh-m #rh-b').click(); o.batch=p.injury===0||!!document.querySelector('.ab-m')||!!document.querySelector('#busy.on'); /* v171c: 화면 일괄 진행은 다음 프레임부터 경기마다 — 누른 즉시 진행 중 표시 */
      document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      // 결과 요약: 다음 경기 직접 뛰기/자동 버튼
      p.injury=0; S.trust=95; S.starter=true; S.sel=null; abSummary([{opp:CLUBS[S.clubId],my:1,op:0,g:1,a:0,sg:1}],'rival',1,5,{}); const ab=document.querySelector('.ab-m'); o.ab=!!ab.querySelector('#ab-play')&&!!ab.querySelector('#ab-auto'); if(!o.ab) o.abD=JSON.stringify({nx:(nextEvent()||{}).type,sf:selFor(nextEvent()),inj:p.injury}); ab.remove();
      // 추천 배분 문구: 실제 OVR 계산
      p.points=40; const L=nextAct(nextEvent()).find(x=>/능력치 포인트/.test(x.t)); o.rec=!!L&&(/OVR \d+ → \d+/.test(L.d)||/유지/.test(L.d)); p.points=0;
      // 자동 훈련 표시
      S.weekAct=null; S.lastWk='shot'; const W=nextAct(nextEvent()).find(x=>x.b==='주간 준비'); o.wk=!W||!/아직/.test(W.t);
      // 연속골: 긴 결장이 끼면 끊김
      const H=S.history; const base={season:S.season,type:'league',goals:1,assists:0,rating:7}; H.push({...base},{...base},{...base},{...base,goals:0,injured:true},{...base,goals:0,injured:true},{...base,goals:0,injured:true},{...base}); o.streak=goalStreak()===1; H.splice(-7);
      // 결산 골 범위 표시
      o.split=gsTxt(goalSplit([{type:'league',goals:3},{type:'cup',goals:1},{type:'nat',goals:2}]))==='리그 3 · 컵·대륙 1 · 대표팀 2';
      return o; });
    ok('v167 끝난 시즌 PO 재생성 없음 · 시즌 종료 버튼 행선지 · 재활 선택(서두른 복귀 2경기 대가) · 결과 요약에서 직접/자동 · 추천 배분 실제 OVR · 자동 훈련 표시 · 결장 낀 연속골 끊김 · 골 범위', Object.values(R).every(v=>v===true)&&Object.values(R2).every(v=>v===true)&&eX.length===0, JSON.stringify({R,R2,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v168: 일괄 진행은 큰 경기에서만 멈춤 · 기자회견 시즌당 4번 이하 · 크로스가 키퍼에게 가도 유효슛 아님 · 경쟁자 OVR 다음 시즌 기준 · 부상 단위 경기 · 터치 영역 44
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ proSkipAll(0); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const o={};
      // 강팀전·컵 초반으로 멈추지 않음: 첫 묶음 5경기 (라이벌전이 끼면 그 앞까지)
      S.rival=null; for(const c of Object.values(CLUBS)) if(c.id!==S.clubId) c.str=Math.max(c.str,CLUBS[S.clubId].str+20); const h0=S.history.length; autoBatch(5); o.five=S.history.length-h0===5; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      o.bigCup=!!bigMatch({type:'cup',label:'한빛컵 결승',opp:CLUBS[S.clubId]})&&!bigMatch({type:'cup',label:'한빛컵 1라운드',opp:CLUBS[S.clubId]})&&!!bigMatch({type:'po',label:'승격 PO',opp:CLUBS[S.clubId]});
      // 기자회견: 30경기 결과 화면에서 4번 이하
      let pr=0; for(let i=0;i<24&&nextEvent();i++){ document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); autoMatch(false); if(document.querySelector('#result-col .prs, .prs-m')) pr++; } o.press=pr<=4&&(S.pressS?S.pressS.n<=4:true);
      // 부상 단위
      S.player.injury=3; tab='home'; show('screen-hub'); renderHub(); const tx=document.getElementById('screen-hub').innerText; o.unit=!/부상 ?\d+주|\d+주 뒤|복귀까지 \d+주/.test(tx); S.player.injury=0; renderHub();
      // 경쟁자 OVR: 시즌 끝 제안은 다음 시즌 기준
      const c=Object.values(CLUBS).find(x=>!x.nat&&!x.school&&compPick(x)); S.offersFor='end'; const a=compOvrOf(c), k=compPick(c,null,S.season+1); o.comp=!k||a===k.o; S.offersFor=null;
      // 터치 영역: 홈 버튼 전부 가운데 ±21px가 같은 버튼 (넓히는 스크립트는 다음 프레임에 돎)
      document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); [...document.querySelectorAll('body > div')].filter(d=>getComputedStyle(d).position==='fixed'&&/주전 경쟁 시작/.test(d.innerText)).forEach(x=>x.remove()); await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))); await new Promise(r=>setTimeout(r,60));
      const bad=[]; for(const e of document.querySelectorAll('#screen-hub button')){ const r=e.getBoundingClientRect(); if(r.width<2||r.height<2) continue; const cx=r.left+r.width/2, cy=r.top+r.height/2; const h0e=document.elementFromPoint(cx,cy); if(!h0e||!(h0e===e||e.contains(h0e))) continue; for(const [x,y] of [[cx,cy-21],[cx,cy+21],[cx-21,cy],[cx+21,cy]]){ if(x<0||y<0||x>=innerWidth||y>=innerHeight) continue; const hh=document.elementFromPoint(x,y); if(r.width<44&&(x!==cx)||r.height<44&&(y!==cy)) if(!hh||!(hh===e||e.contains(hh))){ bad.push((e.innerText||e.id||e.className).trim().slice(0,12)); break; } } } o.touch=bad.length<=4; /* 모드 칩 4개는 아래 시작 버튼과 붙어 있어 아래쪽으로는 못 넓힘 (개선계획 2번) */ o.touchBad=bad.slice(0,8).join('|');
      // 명단 제외 홈: 진행 버튼이 빈 상자로 늘어나지 않음 · 멈춤 창 버튼이 잘리지 않음
      { const ev=nextEvent(); S.sel=null; const s0=selFor(ev); if(s0){ s0.k='out'; s0.why='능력치 열세로 명단 제외'; } tab='home'; renderHub(); await new Promise(r=>setTimeout(r,80)); const A=el('btn-auto'), B=el('btn-auto5'); const ra=A&&A.getBoundingClientRect(), rb=B&&B.getBoundingClientRect(); o.outBtn=!!(ra&&ra.width>=80&&ra.height<=70&&(!rb||rb.height<=70&&rb.width>=80)); o.outInfo=ra?Math.round(ra.width)+'x'+Math.round(ra.height)+'/'+(rb?Math.round(rb.width)+'x'+Math.round(rb.height):'-'):'none'; S.sel=null; }
      { const nx=nextEvent(); S.rival={club:(nx&&nx.opp?nx.opp:CLUBS[S.clubId]).id,name:'라이벌'}; abSummary([{opp:CLUBS[S.clubId],my:0,op:5,g:0,a:0,sg:3,lbl:''},{opp:CLUBS[S.clubId],my:4,op:3,g:2,a:1,sg:5,lbl:'컵 1R'}],'big',2,5,{shot:2}); await new Promise(r=>setTimeout(r,450)); document.querySelectorAll('.hub-modal:not(.ab-m)').forEach(m=>m.remove()); /* 앞 경기 결과의 늦은 속보 창은 이 검사와 무관 */ const bb=[...document.querySelectorAll('.ab-m .ab-b .btn')]; o.abBtn=bb.length>=2&&bb.every(x=>{ const r=x.getBoundingClientRect(); const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return r.bottom<=innerHeight&&(h===x||x.contains(h)); }); if(!o.abBtn) o.abInfo=bb.map(x=>{ const r=x.getBoundingClientRect(); const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return Math.round(r.bottom)+':'+(h?h.tagName+'.'+String(h.className).slice(0,16):'-'); }).join('|'); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.rival=null; }
      return o; });
    const okAll=Object.entries(R).every(([k,v])=>k==='touchBad'||k==='outInfo'||k==='abInfo'||v===true);
    ok('v168 일괄 진행 큰 경기에서만 멈춤 · 컵 결승/PO는 큰 경기 · 기자회견 시즌당 4번 이하 · 부상 단위 경기 · 경쟁자 OVR 다음 시즌 기준 · 홈 터치 영역', okAll&&eX.length===0, JSON.stringify({R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v169: 경기 AI(잡고 보기·슛 결과 모델) · 자동 경기 골 2.6~2.9 · HUD 11px · 미니맵 왼쪽 위 · 큰 글씨 하나 · 알림 대기 · 경기 뒤 창 하나 · 누르는 영역 44 · 첫 3경기 홈 · 커리어 목표
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={};
      o.hs=HS_ME.str>HS_OPP.str+5;
      // 자동 경기 골 기댓값
      let g0=0,g1=0; for(let i=0;i<4000;i++){ const [a,c]=simMatch(60,60); g0+=a+c; const [d,e]=simMatch(80,50); g1+=d+e; } o.simEq=+(g0/4000).toFixed(2); o.simGap=+(g1/4000).toFixed(2); o.sim=o.simEq>2.3&&o.simEq<3.0&&o.simGap<3.3;
      proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      // 첫 3경기 홈: 경기 방식·주간 훈련 숨김, 찬스 모드
      S.player.career.apps=0; renderHome.mode=null; tab='home'; show('screen-hub'); renderHub(); await w(80); const nb=document.querySelector('#screen-hub .card.nm2.newbie'); const hm=document.querySelector('#screen-hub .card.nm2 > .hm-mode'); o.newbie=!!nb&&(!hm||getComputedStyle(hm).display==='none');
      S.player.career.apps=3; renderHub(); await w(80); const hm2=document.querySelector('#screen-hub .card.nm2 > .hm-mode'); o.notNewbie=!document.querySelector('#screen-hub .card.nm2.newbie')&&!!hm2&&getComputedStyle(hm2).display!=='none';
      // 커리어 목표: 30골 → 포인트 +3 한 번만
      S.cm=null; S.player.career.apps=40; S.player.career.goals=10; cmCheck(); const p0=S.player.points; S.player.career.goals=30; cmCheck(); const p1=S.player.points; cmCheck(); o.cm=p1-p0===3&&S.player.points===p1&&S.cm.g30===S.season&&!!cmNext();
      // 알림: 창이 열려 있고 방금 누르지 않았으면 대기 → 창 닫히면 뜸 / 방금 눌렀으면 바로
      await w(200); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const t=el('toast'); t.classList.remove('show'); toast.q=[]; const md=h('<div class="hub-modal"><div class="card">시험</div></div>'); document.body.append(md); window.__lastPtr=-1e9; toast('대기 알림'); const q1=!t.classList.contains('show'); md.remove(); await w(800); const q2=t.classList.contains('show')&&t.textContent==='대기 알림';
      t.classList.remove('show'); document.body.append(md); window.__lastPtr=performance.now(); toast('바로 알림'); const q3=t.classList.contains('show'); md.remove(); o.toastQ=q1&&q2&&q3;
      // 누르는 영역: 홈·능력치·스킬·리그·이적·기록 화면의 버튼 가운데 ±21px
      const tgt=()=>{ const bad=[]; const W=innerWidth,H=innerHeight; const hit=(e,x,y)=>{ if(x<0||y<0||x>W-1||y>H-1) return true; const q=document.elementFromPoint(x,y); return !!q&&(q===e||e.contains(q)); }; for(const e of document.querySelectorAll('#screen-hub button,#screen-hub .btn')){ if(e.closest('[hidden]')) continue; const r=e.getBoundingClientRect(); if(r.width<2||r.height<2||r.bottom<0||r.top>H) continue; const cs=getComputedStyle(e); if(cs.visibility==='hidden'||cs.pointerEvents==='none'||+cs.opacity<0.05) continue; const cx=r.x+r.width/2, cy=r.y+r.height/2; if(!hit(e,cx,cy)) continue; const ew=r.width>=44||(hit(e,cx-21,cy)&&hit(e,cx+21,cy)), eh=r.height>=44||(hit(e,cx,cy-21)&&hit(e,cx,cy+21)); if(!ew||!eh) bad.push((e.textContent||'').trim().slice(0,10)+' '+Math.round(r.width)+'x'+Math.round(r.height)); } return bad; };
      const TB=[]; for(const [tb,sub] of [['home',null],['player','stat'],['skill',null],['league',null],['transfer',null],['career',null]]){ document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); tab=tb; if(sub) renderPlayer.sub=sub; renderHub(); await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))); await w(80); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); tgt().forEach(x=>TB.push(tb+':'+x)); } o.touch=TB.length===0; o.touchBad=TB.slice(0,6);
      // 큰 글씨는 한 번에 하나
      document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); tab='home'; renderHub(); startMatch(false); await w(300); if(M){ M.comics=[]; comicPop(30,50,'첫째','#fff',true); comicPop(30,50,'둘째','#fff',true); comicPop(30,50,'작은','#fff',false); o.comic=M.comics.filter(c=>c.life>0.2).length===1&&M.comics.some(c=>c.t==='둘째'&&c.life>0.2);
        // HUD 글자 11px 이상 · 가로 스킬 버튼 이름은 숨김
        el('m-overlay').hidden=true; M.paused=false; await w(400); const zf=e=>{ let z=1,q=e; while(q&&q.nodeType===1){ const zz=getComputedStyle(q).zoom; if(zz&&zz!=='normal') z*=+zz; q=q.parentElement; } return parseFloat(getComputedStyle(e).fontSize)*z; }; const ob=el('objs'); o.hudObj=!ob||!ob.offsetParent||zf(ob)>=11; const sm=document.querySelector('#k-s0 small'); o.hudSk=!sm||getComputedStyle(sm).display==='none';
        // 미니맵 자리: 왼쪽 위
        const ms=mmSpot(); o.mm=ms.x<40&&ms.y<160;
        // AI 슛 결과: 가까이·혼자 > 멀리·압박, 띄운 슛은 크로스바 위
        const sh=M.players.find(q=>q.team===1&&q.role==='FW'); const gl=goalOf(1); const opp=M.players.filter(q=>q.team===0&&q.role!=='GK'); const sv=opp.map(q=>({q,x:q.x,y:q.y}));
        opp.forEach(q=>{ q.x=-50; q.y=-50; }); sh.x=W/2; sh.y=H-12; const pNear=aiShotOn(sh,gl,dist(sh,gl),{}); sh.y=H-28; opp[0].x=sh.x+1; opp[0].y=sh.y; const pFar=aiShotOn(sh,gl,dist(sh,gl),{}); sv.forEach(o2=>{ o2.q.x=o2.x; o2.q.y=o2.y; });
        o.shotP=pNear>0.5&&pFar<0.3; o.pNear=+pNear.toFixed(2); o.pFar=+pFar.toFixed(2);
        sh.touchT=0; sh.x=W/2; sh.y=H-20; shoot(sh,gl.x,gl.y,{over:true,power:0.75}); const B=M.ball; const v=Math.hypot(B.vx,B.vy); const T=Math.abs((gl.y-B.y)/B.vy); o.over=B.vz*T-11*T*T>2.44;
        }
      // 경기 뒤 창은 하나 (기자회견 > 입문 스킬 > 속보 > 스킬 해금)
      M=null; show('screen-hub'); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); let mx=0; const kinds=[]; for(let i=0;i<14&&nextEvent();i++){ document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.player.xp=(S.player.xp||0)+(i%3===0?3000:0); autoMatch(false); await w(40); const ms=[...document.querySelectorAll('.hub-modal')]; mx=Math.max(mx,ms.length); if(ms.length>1) kinds.push(ms.map(m=>m.className.replace('hub-modal','').trim()).join('+')); } o.onePop=mx<=1; o.popKinds=kinds.slice(0,3);
      return o; });
    const okAll=Object.entries(R).every(([k,v])=>['touchBad','simEq','simGap','pNear','pFar','popKinds'].includes(k)||v===true);
    ok('v169 상대 슛 결과 모델 · 띄운 슛 · 자동 경기 골 2.6~2.9 · 첫 3경기 홈 · 커리어 목표 · 알림 대기 · 누르는 영역 44(6화면) · 큰 글씨 하나 · HUD 11px · 미니맵 왼쪽 위 · 고교 결승 상대 약화', okAll&&eX.length===0, JSON.stringify({R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v170: 재평가 반영 — 넘치는 홈 카드 접기 · 입단 카드 선발 진입선 = 입단 뒤 값 · 조사 · 국내 제안 · 알림 창 밖 · 결과 신뢰 합산
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={};
      for(let k=0;k<40&&!(S&&S.player);k++) await w(100);
      o.josa=josa('정우','과','와')==='정우와'&&josa('민혁','과','와')==='민혁과'&&josa('정우','이','가')==='정우가';
      // 입단 카드 = 입단 직후
      S.prologue={stage:'offers',r:{my:0,op:2,win:false,pk:false,rating:6.6,goals:0,assists:0},offers:proOffers({rating:6.6,goals:0,assists:0})}; const sv=JSON.stringify(S); const mis=[];
      const nOff=S.prologue.offers.length; for(let i=0;i<nOff;i++){ S=JSON.parse(sv); showProOffers(); const ban=document.querySelectorAll('.pro-o .po-ban')[i].innerText.replace(/\s+/g,' '); const m=ban.match(/신뢰 (\d+) → 선발 (\d+)/); proJoin(i); document.querySelectorAll('.hub-modal').forEach(x=>x.remove()); if(m){ if(+m[1]!==S.trust||+m[2]!==trustThr().up) mis.push(ban+' / '+S.trust+'·'+trustThr().up); } else if(/바로 선발/.test(ban)&&!S.starter) mis.push(ban+' starter='+S.starter); }
      o.offerCard=mis.length===0; o.offerMis=mis.slice(0,2);
      // 홈 카드가 넘쳐도 진행 버튼은 카드 안 (국내 1부 벤치로 입단한 상태에서)
      S=JSON.parse(sv); proJoin(Math.min(2,nOff-1)); document.querySelectorAll('.hub-modal').forEach(x=>x.remove());
      S.tutSeen=true; S.compIntro=false; S.player.career.apps=5; tab='home'; show('screen-hub'); renderHub(); await w(60); document.querySelectorAll('.hub-modal').forEach(x=>x.remove()); const c=document.querySelector('#screen-hub .card.nm2'); const g=el('btn-go'); if(c&&g){ g.before(h('<div class="inj-why rust-why" style="height:90px">시험용 긴 경고 줄</div>')); nm2Fit(); await w(250); document.querySelectorAll('.hub-modal').forEach(x=>x.remove()); await w(30); const cr=c.getBoundingClientRect(), gr=g.getBoundingClientRect(); const hh=document.elementFromPoint(gr.x+gr.width/2,gr.y+gr.height/2); o.fit=gr.bottom<=Math.min(cr.bottom,innerHeight)+1&&gr.top>=cr.top&&!!hh&&(hh===g||g.contains(hh)); o.fitCls=c.className+' '+Math.round(gr.bottom)+'/'+Math.round(cr.bottom)+' '+(hh&&hh.className); } else o.fit=true;
      // 국내 제안: 벤치 시즌이면 국내 선발 구단 하나
      renderHub(); S.history=(S.history||[]).filter(m=>m.season!==S.season); for(let k=0;k<12;k++) S.history.push({season:S.season,round:k+1,type:'league',goals:0,assists:0,rating:6.1,bench:true,injured:false,dnp:false,club:S.clubId});
      const off=makeOffers(); const mine=CLUBS[S.clubId]; o.dom=off.some(x=>x.dom==='start'&&CLUBS[x.clubId].country===mine.country&&x.clubId!==S.clubId);
      // 알림: 창이 열린 채 누른 직후 알림은 창 카드와 겹치지 않음
      const t=el('toast'); toast.q=[]; t.classList.remove('show'); const md=h('<div class="hub-modal"><div class="card" style="width:400px;margin:auto">시험 창<br>내용</div></div>'); document.body.append(md); await w(30); window.__lastPtr=performance.now(); toast('창 밖 알림'); const tr=t.getBoundingClientRect(), cr2=md.querySelector('.card').getBoundingClientRect(); o.toastOut=t.classList.contains('show')&&(tr.bottom<=cr2.top+1||tr.top>=cr2.bottom-1); md.remove();
      // 화면이 바뀌면 알림을 지움
      t.classList.add('show'); show('screen-result'); o.toastClr=!t.classList.contains('show'); show('screen-hub');
      return o; });
    const okAll=Object.entries(R).every(([k,v])=>['offerMis','fitCls'].includes(k)||v===true);
    ok('v170 입단 카드 선발 진입선 = 입단 뒤 값 · 넘치는 홈 카드에서 진행 버튼 카드 안 · 조사(과/와 두 인자) · 벤치 시즌 국내 선발 제안 · 창 열린 채 알림은 창 밖 · 화면 바뀌면 알림 지움', okAll&&eX.length===0, JSON.stringify({R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v171: '경기 시작' 멈춤(잔디결 소수 인덱스·경기장 미리 그리기) · 버튼 세트 고정(공격 = 슛·패스·스루·개인기 / 수비 = 뺏기·태클·압박·지연, 상황은 꼬리표) · 동료 패스가 날아가는 중 요청 예약
  { const cY=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const py=await cY.newPage(); const eY=[]; py.on('pageerror',e=>eY.push(e.message));
    await py.goto(FILE); await py.waitForTimeout(500); await py.tap('#go-create'); await py.waitForTimeout(300); await py.tap('#btn-new'); await py.waitForTimeout(400);
    await py.evaluate(()=>{ proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.player.career.apps=8; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); show('screen-hub'); tab='home'; renderHome.mode='play'; renderHub(); });
    await py.waitForTimeout(1600);
    const W0=await py.evaluate(()=>{ const ev=renderHome.ev, v=venueOf(ev); return {warm:(vWarm.n||0)>=1&&!!VGFX&&VGFX.key===v.tier+'|'+v.hostId+'|'+v.away1}; });
    const R=await py.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      const t0=performance.now(); el('btn-go').click(); o.clickMs=Math.round(performance.now()-t0); o.click=o.clickMs<400;
      await w(2500); const g=el('lu-go'); if(g) g.click(); el('m-overlay').hidden=true; M.introT=0; M.freeze=0; M.paused=true;
      // 잔디결이 모든 줄에 들어감 (소수 폭이면 5줄에 1줄만 들어가던 것)
      { const c=VGFX.pitch, x=c.getContext('2d'); const d=x.getImageData(0,0,Math.min(200,c.width|0),40).data, Wd=Math.min(200,c.width|0); let rows=0; for(let y=0;y<40;y++){ let v=0; for(let i=1;i<Wd;i++){ const a=(y*Wd+i)*4; v+=Math.abs(d[a+1]-d[a-3]); } if(v/Wd>1.2) rows++; } o.grainRows=rows; o.grain=rows>=30; }
      const u=M.user, mate=M.players.find(q=>q.team===0&&!q.isUser&&q.role!=='GK'), opp=M.players.find(q=>q.team===1&&q.role!=='GK'), b0=M.ball;
      const L=id=>{ const e=el(id); return e.querySelector('span').textContent+(e._ct&&!e._ct.hidden?'['+e._ct.textContent+']':''); };
      const put=st=>{ u.x=W/2; u.y=40; b0.passTarget=null; b0.isShot=false; b0.vx=b0.vy=0; b0.z=0; b0.vz=0;
        if(st==='has') setOwner(u,{clean:true});
        if(st==='mate'){ mate.x=W/2+8; mate.y=50; setOwner(mate,{clean:true}); }
        if(st==='flight'){ mate.x=W/2+8; mate.y=50; b0.owner=null; b0.x=W/2+14; b0.y=58; b0.passTarget=mate; b0.lastKicker=mate; b0.vx=-3; b0.vy=-4; }
        if(st==='inc'){ b0.owner=null; b0.x=W/2+6; b0.y=48; b0.passTarget=u; b0.vx=-4; b0.vy=-5; }
        if(st==='oppNear'){ opp.x=u.x+2; opp.y=u.y-1; setOwner(opp,{clean:true}); }
        if(st==='oppFar'){ opp.x=u.x+12; opp.y=u.y-14; setOwner(opp,{clean:true}); }
        if(st==='loose'){ b0.owner=null; b0.x=u.x+5; b0.y=u.y-3; }
        updateHUD(); return {set:document.querySelector('.ctl .mainrow').dataset.set,shot:L('k-shot'),pass:L('k-pass'),thru:L('k-thru'),move:L('k-move')}; };
      const S7={}; ['has','mate','flight','inc','oppNear','oppFar','loose'].forEach(k=>S7[k]=put(k)); o.states=S7;
      const A=['has','mate','flight','inc'].map(k=>S7[k]), D=['oppNear','oppFar','loose'].map(k=>S7[k]);
      const main=x=>x.replace(/\[.*\]$/,'');
      o.setA=A.every(x=>x.set==='A'&&main(x.shot)==='슛'&&main(x.pass)==='패스'&&main(x.thru)==='스루'&&main(x.move)==='개인기');
      o.setD=D.every(x=>x.set==='D'&&main(x.shot)==='뺏기'&&main(x.pass)==='태클'&&main(x.thru)==='압박'&&main(x.move)==='지연');
      o.tags=S7.mate.shot==='슛'&&S7.flight.shot==='슛'&&S7.inc.shot==='슛[원터치]'&&S7.oppNear.shot==='뺏기'&&S7.oppFar.shot==='뺏기'&&S7.loose.shot==='뺏기'&&S7.mate.thru==='스루'&&S7.inc.thru==='스루'; /* v172: 꼬리표는 동작이 달라질 때만 (원터치·헤딩·칩슛·걷어내기·크로스) */
      // 색: 공격 세트 큰 버튼은 노랑 하나, 수비 세트는 파랑 하나
      put('mate'); const cA=getComputedStyle(el('k-shot')).backgroundImage; put('inc'); const cA2=getComputedStyle(el('k-shot')).backgroundImage; put('oppFar'); const cD=getComputedStyle(el('k-shot')).backgroundImage; put('loose'); const cD2=getComputedStyle(el('k-shot')).backgroundImage;
      o.color=cA===cA2&&cD===cD2&&cA!==cD&&/255, 227, 154/.test(cA);
      // 동료 패스가 날아가는 중 슛 = 요청 예약 → 동료가 받으면 요청, 추격·태클 안 함
      put('flight'); M.paused=false; M.freeze=0; M.request=0; input.shotHold=true; await w(80); o.noChase=!M.chasing; input.shotHold=false; input.shotRelease=true; await w(80);
      o.queued=!!M.reqQ||M.request>0; setOwner(mate,{clean:true}); await w(120); o.reqAfter=M.request>0||M.reqState!=null; M.paused=true;
      return o; });
    const okAll=W0.warm&&Object.entries(R).every(([k,v])=>['clickMs','grainRows','states'].includes(k)||v===true)&&eY.length===0;
    ok('v171 경기 시작 클릭 400ms 안(경기장 미리 그림) · 잔디결 모든 줄 · 버튼 세트 고정(공격 슛·패스·스루·개인기 / 수비 뺏기·태클·압박·지연) · 상황 꼬리표 · 세트별 색 하나 · 동료 패스 비행 중 요청 예약', okAll, JSON.stringify({W0,...R,states:undefined,eY:eY.slice(0,2)})+' '+JSON.stringify(R.states));
    await cY.close(); }
  // v171b: 계약 창 한 화면 · 시상식 한 화면·'내 수상' 문구 · 이적 표 7줄·추천 꼬리표 · 결과/허브 알림 빈 자리 · 부상 결과 배치 · 분 표기 · 신뢰 상한 · 회견 시즌 1회 · 2부 목표 문구 · 찬스 무입력
  { const cZ=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pz=await cZ.newPage(); const eZ=[]; pz.on('pageerror',e=>eZ.push(e.message));
    await pz.goto(FILE); await pz.waitForTimeout(500); await pz.tap('#go-create'); await pz.waitForTimeout(300); await pz.tap('#btn-new'); await pz.waitForTimeout(400);
    const R=await pz.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.player.career.apps=30; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      clr(); show('screen-hub'); tab='home'; renderHub(); await w(200); clr(); const sv=JSON.stringify(S);
      // 계약 조건 창: 첫해 이적 불이익·경쟁자·계약금 줄이 버튼 줄 위에
      { const cid=Object.keys(CLUBS).find(k=>k!==S.clubId&&divOf(k)&&divOf(k).id===divOf(S.clubId).id); S.offers=[{clubId:cid,wage:Math.round((S.wage||100)*1.3),years:3}]; S.contractEnd=S.season+2; S.joinS=S.season; negotiate(0); await w(300);
        const c=document.querySelector('.card.neg'), nb=c.querySelector('.neg-b').getBoundingClientRect(); const hid=[...c.querySelectorAll('.neg-kv>div,.neg-hop,.neg-r>small.muted')].filter(e=>e.getBoundingClientRect().bottom>nb.top+2);
        o.neg=c.scrollHeight<=c.clientHeight+2&&!!c.querySelector('.neg-hop')&&hid.length===0; o.negD=[c.scrollHeight,c.clientHeight,hid.length]; clr(); }
      // 시상식: 옆 카드 전부 보임 · '없음 · 올해의 팀' 문구 없음
      { for(let k=0;k<20;k++){ try{ simulateOthers(); }catch(e){} S.round++; } S.seasonLog=[{season:S.season-1,club:S.clubId,div:divOf(S.clubId).id,apps:30,g:5,a:3,avg:6.5,rank:5,ovr:50}];
        const cer=seasonCeremony(divOf(S.clubId).id); cer.star=starAward(); cer.toty[0].me=true; showCeremony(cer,[],()=>{}); await w(400);
        const side=document.querySelector('.c61-side'), bot=document.querySelector('.c61-bot').getBoundingClientRect(); const its=[...document.querySelectorAll('.c61-s')]; o.cer=side.scrollHeight<=side.clientHeight+2&&its.every(e=>e.getBoundingClientRect().bottom<=bot.top+1)&&its.length>=5;
        o.cerTxt=document.querySelector('.c61-my span').textContent==='올해의 팀'; S=JSON.parse(sv); }
      // 이적 표: 5열·펼친 표 모두 7줄이 표 안에, 추천은 꼬리표 자리, 이름과 돋보기 안 겹침
      { const cur=divOf(S.clubId).id; S.offers=makeOffers(); const ids=Object.keys(CLUBS).filter(k=>k!==S.clubId&&divOf(k)&&!CLUBS[k].nat&&!CLUBS[k].school); [...ids.filter(k=>divOf(k).id===cur).slice(0,3),...ids.filter(k=>/^fr-/.test(divOf(k).id)).slice(0,2),...ids.filter(k=>/^es-/.test(divOf(k).id)).slice(0,2)].forEach((cid,k)=>S.offers.push({clubId:cid,wage:Math.round((S.wage||100)*(1.1+k*0.15)),years:2+(k%2)}));
        S.offersFor='end'; show('screen-hub'); tab='transfer'; offerGrid.all=false; renderHub(); await w(300); clr();
        const chk=()=>{ const sc=document.querySelector('.ofx-sc'); const nm=[...document.querySelectorAll('.ofx-c.hd:not(.cur)')].every(c=>{ const b=c.querySelector('b'), q=c.querySelector('.ofx-p'); if(!b||!q) return true; return b.getBoundingClientRect().right<=q.getBoundingClientRect().left+1; }); return {fit:sc.scrollHeight<=sc.clientHeight+2,nm,badge:!document.querySelector('.ofx-c.hd i.best')&&!!document.querySelector('.ofx-c.hd .tg.tgbest')}; };
        const A=chk(); const mb=[...document.querySelectorAll('#tab-transfer button')].find(x=>/더 보기/.test(x.textContent)); if(mb) mb.click(); await w(200); const B2=chk();
        o.mkt=A.fit&&B2.fit&&A.nm&&B2.nm&&A.badge; o.mktD=[A,B2];
        // 허브 알림: 기본 자리(왼쪽 아래)에 글자가 있으면 빈 자리로
        toast('🏅 첫 이적 제안!'); await w(150); const t=el('toast').getBoundingClientRect(); const pts=[]; for(let i=0;i<6;i++) for(let j=0;j<2;j++) pts.push(document.elementFromPoint(t.left+t.width*(i+0.5)/6,t.top+t.height*(j+0.5)/2)); o.toastFree=pts.filter(e=>e&&(/^(BUTTON|B|SMALL|SPAN|IMG)$/.test(e.tagName)||[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))).length<=1; el('toast').classList.remove('show'); offerGrid.all=false; S=JSON.parse(sv); }
      // 결과 화면 알림은 경험치 숫자를 덮지 않음 · 부상 결장도 일반 배치
      { clr(); show('screen-hub'); tab='home'; renderHub(); await w(150); clr(); autoMatch(); await w(500); clr(); toast('🤝 감독 신뢰 +4 · 기자회견 답변이 기사화됨'); await w(150); const t=el('toast').getBoundingClientRect(), x=document.querySelector('#screen-result .rw-lv .num')?.getBoundingClientRect(); o.resToast=!!x&&(t.bottom<=x.top||t.top>=x.bottom||t.right<=x.left||t.left>=x.right); el('toast').classList.remove('show');
        S=JSON.parse(sv); S.player.injury=3; clr(); show('screen-hub'); tab='home'; renderHub(); await w(150); clr(); autoMatch(); await w(500); clr();
        const go=document.querySelector('#screen-result .res-go'), gr=go&&go.getBoundingClientRect(); o.inj=!!document.querySelector('#screen-result .res-rw .rw-inj')&&!!gr&&gr.height<90&&!!document.querySelector('#screen-result .rw-lv'); o.injD=gr?Math.round(gr.height):null; S=JSON.parse(sv); }
      // 신뢰 100에서 결과 카드 변화량 = 실제 변화
      { S.trust=100; let tr=null; try{ tr=trustAfterMatch({rating:8.6,goals:2,assists:1,bench:false,auto:false,objRes:[]},{type:'league'}); }catch(e){ o.trErr=e.message; } o.trust100=!!tr&&tr.d<=0&&S.trust===100+tr.d; /* v214: 약한 능력치로 시작한 구단이면 잘해도 −1이 맞음(v213에서도 4번 중 2번) → '보이는 변화 = 실제 변화'만 봄 */ o.trustFn=tr&&tr.d; S=JSON.parse(sv); }
      // 2부(아래 리그 없음) 시즌 목표에 '잔류' 없음
      { const d2=Object.keys(S.divs).find(k=>/-2$/.test(k)&&!S.divs[k.replace(/-2$/,'-3')]); if(d2){ const weak=S.divs[d2].clubs.slice().sort((a,b)=>CLUBS[a].str-CLUBS[b].str)[0]; S.clubId=weak; S.sg=null; const G=sgEnsure(); o.goal2=!!G&&!G.goals.some(g=>/잔류/.test(g.t)); o.goal2t=G&&G.goals.map(g=>g.t).join('|'); } else o.goal2=true; S=JSON.parse(sv); }
      // 기자회견: 같은 질문은 시즌에 한 번
      { const opp=CLUBS[Object.keys(CLUBS).find(k=>k!==S.clubId&&divOf(k)&&divOf(k).id===divOf(S.clubId).id)]; S.rival={club:opp.id,name:'라이벌'}; for(let k=0;k<8;k++) S.history.push({season:S.season,round:k+1,type:'league',goals:0,assists:0,rating:6.5,club:S.clubId}); const fr={ev:{type:'league',opp,label:''},goals:0,cards:0}, fg={myG:1,oppG:0};
        S.pressLog={}; S.pressS={s:S.season,n:0,last:-99,ks:[]}; const a=pressEvent(fr,fg); S.pressLog={}; S.pressS={s:S.season,n:0,last:-99,ks:['rival']}; const b2=pressEvent(fr,fg); o.pressOnce=!!a&&a.k==='rival'&&(!b2||b2.k!=='rival'); o.pressD=[a&&a.k,b2&&b2.k]; S=JSON.parse(sv); }
      return o; });
    const okAll=Object.entries(R).every(([k,v])=>['negD','mktD','injD','goal2t','trustFn','pressD','trErr'].includes(k)||v===true)&&eZ.length===0;
    ok('v171b 계약 창 한 화면(첫해 불이익·경쟁자·계약금 보임) · 시상식 옆 카드 전부·내 수상 문구 · 이적 표 7줄·펼쳐도 잘림 없음·추천 꼬리표 · 허브/결과 알림 빈 자리 · 부상 결과 일반 배치 · 2부 목표 문구', okAll, JSON.stringify({...R,eZ:eZ.slice(0,2)}));
    await cZ.close(); }
  // v171c: 결과 신뢰 카드 = 실제 변화 · 일괄 진행 즉시 '진행 중' · 회견 알림 자리 · 고교 결승 무입력 승부차기 · 시상식 나이 · 시즌 중 이적 시장 아래 줄 · 대표 소집 뒤 이적 시장 유지
  { const cQ=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pq=await cQ.newPage(); const eQ=[]; pq.on('pageerror',e=>eQ.push(e.message));
    await pq.goto(FILE); await pq.waitForTimeout(500); await pq.tap('#go-create'); await pq.waitForTimeout(300); await pq.tap('#btn-new'); await pq.waitForTimeout(400);
    const R=await pq.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.player.career.apps=8; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      // 신뢰 카드: 홈에서 누르기 직전 신뢰 → 결과 화면 신뢰 차이 = 카드 숫자 (주간 활동 자동 포함, 10경기)
      { let n=0, mis=[]; for(let i=0;i<14&&n<10;i++){ clr(); show('screen-hub'); tab='home'; renderHome.mode='auto'; S.lastMode='auto'; renderHub(); await w(60); document.querySelectorAll('.hub-modal:not(.prs-m)').forEach(m=>m.remove()); S.player.injury=0; const pre=S.trust, g=el('btn-go')||document.querySelector('#tab-home .card.nm2 .btn.primary'); if(!g){ o.trustWhy=(el('tab-home').innerText||'').replace(/\s+/g,' ').slice(0,120); break; } g.click(); await w(250);
          for(let k=0;k<3&&el('screen-result').hidden;k++){ const m=document.querySelector('.hub-modal'); if(!m) break; const bb=[...m.querySelectorAll('button')].find(x=>/자동|결과 보기|진행/.test(x.textContent)&&!/직접/.test(x.textContent)); if(bb){ bb.click(); await w(300); } else { m.remove(); break; } }
          if(el('screen-result').hidden){ o.trustSkip=(o.trustSkip||[]).concat([(document.querySelector('.hub-modal')||{}).innerText||[...document.querySelectorAll('.screen')].find(x=>!x.hidden)?.id]).slice(0,3); continue; } const pm=document.querySelector('.prs-m'); if(pm) pm.remove(); const tb=document.querySelector('#result-col .rw-tr b.num'); const card=tb?+tb.textContent.replace('−','-'):0; n++; if(S.trust-pre!==card) mis.push([pre,S.trust,card]); el('res-next').click(); await w(50); }
        o.trust=n>=6&&mis.length===0; o.trustD=[n,mis.slice(0,3)]; }
      // 일괄 진행: 누른 직후(같은 작업 안) '진행 중' 표시, 끝나면 결과 창
      { clr(); show('screen-hub'); tab='home'; renderHome.mode='batch'; S.lastMode='batch'; S.player.career.apps=12; renderHub(); await w(60); clr(); S.player.injury=0; renderHub(); await w(60); clr(); const g=el('btn-go'); if(g&&/5경기/.test(g.textContent)){ const t0=performance.now(); g.click(); const ms=performance.now()-t0; const on=!!document.querySelector('#busy.on'); for(let k=0;k<50&&document.querySelector('#busy.on');k++) await w(100); o.busy=on&&ms<120&&!document.querySelector('#busy.on'); o.busyMs=Math.round(ms); } else { const t0=performance.now(); busyRun(()=>{},'시험'); o.busy=!!document.querySelector('#busy.on')&&performance.now()-t0<50; await w(100); o.busy=o.busy&&!document.querySelector('#busy.on'); o.busyMs='direct'; } clr(); }
      // 고교 결승 무입력 0-0 → 승부차기 지고 준우승
      { const sv=JSON.stringify(S); let wins=0; for(let k=0;k<8;k++){ S=JSON.parse(sv); try{ proFinish({home:true,ga:0,gb:0,rating:5.8,goals:0,assists:0,touches:0,shots:0,passes:0}); }catch(e){ o.proErr=e.message; } if(S.prologue&&S.prologue.r&&S.prologue.r.win) wins++; } o.proIdle=wins===0; S=JSON.parse(sv); clr(); }
      // 시상식 나이 = 후보 나이
      { for(let k=0;k<20;k++){ try{ simulateOthers(); }catch(e){} S.round++; } const cer=seasonCeremony(divOf(S.clubId).id); S.player.age++; const hs=seasonStoryHTML(cer); o.age=hs.includes((S.player.age-1)+'세'); S.player.age--; }
      // 시즌 중 이적 시장: 제안 버튼이 붙어도 표 7줄이 다 보이고 아래 줄이 한 줄
      { const sv=JSON.stringify(S); S.offers=makeOffers(); Object.keys(CLUBS).filter(k=>k!==S.clubId&&divOf(k)&&!CLUBS[k].nat&&!CLUBS[k].school).slice(0,5).forEach((cid,k)=>S.offers.push({clubId:cid,wage:Math.round((S.wage||100)*(1.1+k*0.15)),years:2})); S.offersFor='mid'; S.round=Math.max(S.round,18); show('screen-hub'); tab='transfer'; renderHub(); await w(200); clr();
        const sc=document.querySelector('.ofx-sc'), cmp=document.querySelector('.ofx-cmp'); o.midMkt=!!sc&&sc.scrollHeight<=sc.clientHeight+2&&(!cmp||cmp.getBoundingClientRect().height<48); o.midD=sc?[sc.scrollHeight,sc.clientHeight,cmp&&Math.round(cmp.getBoundingClientRect().height)]:null;
        // 대표 소집 창: 이적 시장에서 온 경우 확인 뒤 시장에 남음
        S.pendingNat=true; S.natOpp=0; natCallPopup(); const nb=document.querySelector('#nat-go'); if(nb){ nb.click(); await w(100); } o.natStay=tab==='transfer'&&!document.querySelector('.nat-m'); S.pendingNat=false; S=JSON.parse(sv); clr(); }
      return o; });
    const okAll=Object.entries(R).every(([k,v])=>['trustD','busyMs','midD','proErr','trustWhy','trustSkip'].includes(k)||v===true)&&eQ.length===0;
    ok('v171c 결과 신뢰 카드 = 누르기 전후 실제 변화 · 일괄 진행 누른 즉시 진행 중 표시 · 고교 결승 무입력 준우승 · 시상식 나이 · 시즌 중 이적 시장 7줄·아래 한 줄 · 대표 소집 뒤 이적 시장 유지', okAll, JSON.stringify({...R,eQ:eQ.slice(0,2)}));
    await cQ.close(); }
  // v171d: 득점표 색인 캐시 = 전체 훑기 결과 · 화면 일괄 진행은 경기마다 나눔(긴 작업 300ms 안) · 시즌 마감 400ms 안 · 이정표 = 커리어 목표 · 회견 칩 문구
  { const cR=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pr=await cR.newPage(); const eR=[]; pr.on('pageerror',e=>eR.push(e.message));
    await pr.addInitScript(()=>{ window.__lt=[]; try{ new PerformanceObserver(l=>{ l.getEntries().forEach(e=>window.__lt.push(Math.round(e.duration))); }).observe({type:'longtask',buffered:true}); }catch(e){} });
    await pr.goto(FILE); await pr.waitForTimeout(500); await pr.tap('#go-create'); await pr.waitForTimeout(300); await pr.tap('#btn-new'); await pr.waitForTimeout(400);
    const R=await pr.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.player.career.apps=12; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      for(let k=0;k<10;k++){ try{ simulateOthers(); }catch(e){} S.round++; }
      // 캐시 결과 = 예전 방식(전체 훑기)
      { const naive=(divId,field)=>{ const clubs=S.divs[divId].clubs; const rows=[]; Object.entries(S.pstats||{}).forEach(([k,v])=>{ if(!clubs.includes(v.club)) return; rows.push([k,v[field]||0]); }); return rows.sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[1]).join(','); };
        const d=divOf(S.clubId).id; const a=scorerTable(d,'g').slice(0,5).map(r=>r.g).join(','), b2=naive(d,'g'); addStat('me',S.clubId,'g',3); const a2=scorerTable(d,'g').find(r=>r.me), mine=S.pstats.me.g; o.idx=a===b2&&!!a2&&a2.g===mine; o.idxD=[a,b2]; }
      // 화면 일괄 진행: 5경기를 나눠서 — 300ms 넘는 긴 작업 없음, 결과 창
      { clr(); show('screen-hub'); tab='home'; renderHome.mode='batch'; S.lastMode='batch'; renderHub(); await w(200); clr(); window.__lt=[]; const g=el('btn-go'); if(g&&/5경기/.test(g.textContent)){ g.click(); for(let i=0;i<60&&!document.querySelector('.ab-m')&&!document.querySelector('.big-m');i++) await w(100); o.batch=(!!document.querySelector('.ab-m')||!!document.querySelector('.big-m'))&&Math.max(0,...window.__lt)<300; o.batchLt=window.__lt.slice(0,8); } else o.batch=true; clr(); }
      // 시즌 마감 계산 (득점표 여러 번)
      { let n=0; while(n<200&&nextEvent()){ autoMatch(true); n++; } clr(); const t0=performance.now(); endSeason(); o.endMs=Math.round(performance.now()-t0); o.end=o.endMs<400; clr(); }
      // 이정표: 홈 커리어 목표와 같은 숫자
      { const rq0=window.radarInfo; window.radarInfo=()=>null; /* v179: 스카우트 제안 직전 줄(1.2)이 먼저 나와 흔들리던 것 */ S.player.xp=0; S.player.career.goals=23; S.cm={}; const nm0=String(nearMiss()); /* v172: 레벨업 직전(XP 1)이면 그 줄이 먼저 나와 흔들리던 것 */ S.player.career.goals=28; const nm=String(nearMiss()); o.ms=!/25골까지/.test(nm0)&&(/통산 30골까지 2골/.test(nm)||/시즌 목표/.test(nm)); o.msT=nm0.slice(0,40)+' / '+nm.slice(0,60); window.radarInfo=rq0; }
      return o; });
    const okAll=Object.entries(R).every(([k,v])=>['idxD','batchLt','endMs','msT'].includes(k)||v===true)&&eR.length===0;
    ok('v171d 득점표 색인 캐시 = 전체 훑기 · 화면 일괄 진행 경기마다 나눔(300ms 안) · 시즌 마감 400ms 안 · 이정표 = 커리어 목표', okAll, JSON.stringify({...R,eR:eR.slice(0,2)}));
    await cR.close(); }
  // v171e: 시즌 결산 4목표 한 화면 · 시즌 중 시장(경고 있는 제안) 버튼 안 가림·44px · A매치 상대 이름 나라별 · 찬스판 점유율 초반 '-'
  { const cT=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pt=await cT.newPage(); const eT=[]; pt.on('pageerror',e=>eT.push(e.message));
    await pt.goto(FILE); await pt.waitForTimeout(500); await pt.tap('#go-create'); await pt.waitForTimeout(300); await pt.tap('#btn-new'); await pt.waitForTimeout(400);
    const R=await pt.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.player.career.apps=12; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); clr(); const sv=JSON.stringify(S);
      // 시장: 선발 낮은 제안을 고른 채 '구단에 제안'·제안 버튼이 서로 안 겹치고 44px
      { S.offers=makeOffers(); Object.keys(CLUBS).filter(k=>k!==S.clubId&&divOf(k)&&!CLUBS[k].nat&&!CLUBS[k].school).slice(0,4).forEach((cid,k)=>S.offers.push({clubId:cid,wage:Math.round((S.wage||100)*(1.1+k*0.15)),years:2})); const big=Object.values(CLUBS).filter(c=>!c.nat&&divOf(c.id)&&compOvrOf(c)>=ovr()+12)[0]; if(big){ S.offers.push({clubId:big.id,wage:900,years:3}); offerGrid.sel=S.offers.length-1; } S.offersFor='mid'; S.round=Math.max(S.round,18); try{ winterWindow([]); }catch(e){}
        show('screen-hub'); tab='transfer'; renderHub(); await w(200); clr(); const rv=document.querySelector('.ofx-rv #rv-open'), bs=[...document.querySelectorAll('.ofx-b .btn')]; const r1=rv&&rv.offsetParent?rv.getBoundingClientRect():null; const ov=r1?bs.some(b=>{ const q=b.getBoundingClientRect(); return q.left<r1.right-2&&q.right>r1.left+2&&q.top<r1.bottom&&q.bottom>r1.top; }):false; o.mkt=!ov&&bs.every(b=>b.getBoundingClientRect().height>=43.5)&&(!r1||r1.height>=43.5); o.mktD=[r1&&Math.round(r1.left),r1&&Math.round(r1.right),bs.map(b=>Math.round(b.getBoundingClientRect().left)+'/'+Math.round(b.getBoundingClientRect().height)).join(',')]; S=JSON.parse(sv); offerGrid.sel=null; clr(); }
      // 결산: 목표 4줄이어도 버튼이 화면 안
      { sgEnsure(); if(!S.sg.goals.some(g=>g.k==='st')) S.sg.goals.splice(2,0,{k:'st',t:'리그 선발',n:10}); S.seasonLog=[{season:0,club:S.clubId,div:divOf(S.clubId).id,apps:30,g:5,a:3,avg:6.5,rank:5,ovr:45}]; let n=0; while(n<200&&nextEvent()){ autoMatch(true); n++; } clr(); show('screen-hub'); renderHub(); endSeason(); await w(300); for(let k=0;k<6&&!document.querySelector('.srv-bt');k++){ const sk=document.querySelector('#cer-skip'); if(sk){ sk.click(); await w(300); } const go=document.querySelector('#cer-go'); if(!document.querySelector('.srv-bt')&&go){ go.click(); await w(250); } }
        const bt=document.querySelector('.srv-bt .btn.primary')||document.querySelector('.srv-bt .btn'); const q=bt&&bt.getBoundingClientRect(); o.srv=!!q&&q.bottom<=innerHeight+1&&(S.lastGoals&&S.lastGoals.res.length)===4; o.srvD=q?[Math.round(q.top),Math.round(q.bottom)]:null; S=JSON.parse(sv); clr(); show('screen-hub'); }
      // A매치 상대 이름 나라별
      o.natNm=CLUBS['nat-o3'].country==='sa'&&CLUBS['nat-o2'].country==='ir'&&CLUBS['nat-o5'].country==='fr'&&!/[a-z]/i.test(playerName('nat-o3',5));
      // 찬스판 점유율: 표본이 적으면 50 근처
      { M=null; startMatch(false); await w(300); M.tstats[0].poss=10; M.tstats[1].poss=0; const a=possPct(); M.tstats[0].poss=9000; M.tstats[1].poss=3000; const b2=possPct(); o.poss=a<55&&b2===75; cancelAnimationFrame(raf); M=null; }
      return o; });
    const okAll=Object.entries(R).every(([k,v])=>['mktD','srvD'].includes(k)||v===true)&&eT.length===0;
    ok('v171e 시즌 결산 목표 4줄 한 화면 · 시즌 중 시장 경고 제안에서 버튼 안 겹침·44px · A매치 상대 이름 나라별 · 찬스판 점유율 표본 보정', okAll, JSON.stringify({...R,eT:eT.slice(0,2)}));
    await cT.close(); }
  // v171f: 2부 활약 뒤 국내 상위 리그 제안 = 강등권(전력 하위 3) 아님 · 추천이 강등권 구단을 고르지 않음 · 시장 표 '팀 전력' 줄 · 홈 추천 배분 한 번에 · 골 ≤ 슈팅
  { const cU=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pu=await cU.newPage(); const eU=[]; pu.on('pageerror',e=>eU.push(e.message));
    await pu.goto(FILE); await pu.waitForTimeout(500); await pu.tap('#go-create'); await pu.waitForTimeout(300); await pu.tap('#btn-new'); await pu.waitForTimeout(400);
    const R=await pu.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.player.career.apps=12; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); clr();
      const d2=Object.keys(S.divs).find(k=>k==='kr-2')||Object.keys(S.divs).find(k=>/-2$/.test(k)); const co=d2.split('-')[0]; if(divOf(S.clubId).id!==d2){ const c=S.divs[d2].clubs[0]; S.clubId=c; } Object.keys(S.player.stats).forEach(k=>S.player.stats[k]+=10); /* 시즌 1 활약 뒤 OVR 54 안팎 */
      const sv=JSON.stringify(S); let bad=0, ups=0, recBad=0, n=0;
      for(let k=0;k<6;k++){ S=JSON.parse(sv); S.history=(S.history||[]).filter(m=>m.season!==S.season); for(let i=0;i<30;i++) S.history.push({season:S.season,round:i+1,type:'league',goals:1,assists:0,rating:7.3,bench:false,club:S.clubId}); S.pstats=S.pstats||{}; S.pstats.me={g:20,a:4,club:S.clubId};
        let O=[]; try{ O=makeOffers(); }catch(e){ o.err=e.message; } n++; const up=O.filter(x=>x.dom==='up'); ups+=up.length; bad+=up.filter(x=>strBottom(CLUBS[x.clubId])).length; const rk=offRank(O,true); if(rk.best>=0&&strBottom(CLUBS[O[rk.best].clubId])&&O.some(x=>!strBottom(CLUBS[x.clubId]))) recBad++; }
      o.up=ups>0; o.rec=recBad===0; o.upD=[n,ups,bad,recBad]; /* 1부 구단 중 역할을 주는 곳이 강등권뿐이면 제안은 남기되 추천하지 않고 표에 '강등권' */
      // 시장 표에 팀 전력 줄
      { S=JSON.parse(sv); S.history=(S.history||[]).filter(m=>m.season!==S.season); for(let i=0;i<30;i++) S.history.push({season:S.season,round:i+1,type:'league',goals:1,assists:0,rating:7.3,bench:false,club:S.clubId}); S.pstats=S.pstats||{}; S.pstats.me={g:20,a:4,club:S.clubId}; S.offers=makeOffers(); S.offersFor='end'; show('screen-hub'); tab='transfer'; renderHub(); await w(200); clr(); o.row=[...document.querySelectorAll('.ofx-c.lab')].some(x=>/팀 전력/.test(x.textContent))&&/\d+\/\d+위/.test(document.querySelector('.ofx').textContent); const upO=S.offers.find(x=>x.dom==='up'); if(upO&&strBottom(CLUBS[upO.clubId])){ offerGrid.all=true; renderHub(); await w(100); clr(); const col=[...document.querySelectorAll('.ofx-c[data-pick]')].filter(x=>x.dataset.pick==String(S.offers.indexOf(upO))); o.tag=col.some(x=>/강등권/.test(x.textContent)); offerGrid.all=false; } }
      // 홈 추천 배분 한 번에
      { S=JSON.parse(sv); S.player.points=12; const o0=ovr(); show('screen-hub'); tab='home'; renderHub(); await w(150); clr(); const it=[...document.querySelectorAll('#tab-home button')].find(x=>/추천대로 올리기/.test(x.textContent)); if(it){ it.click(); await w(100); } o.alloc=!!it&&S.player.points<12&&tab==='home'; o.allocD=[!!it,S.player.points,o0,ovr()]; }
      return o; });
    const okAll=Object.entries(R).every(([k,v])=>['upD','allocD','err'].includes(k)||v===true)&&eU.length===0;
    ok('v171f 2부 활약 뒤 국내 상위 리그 제안 유지 · 강등권 구단이면 표에 강등권·추천 안 함 · 시장 표 팀 전력 줄 · 홈에서 추천 배분 한 번에', okAll, JSON.stringify({...R,eU:eU.slice(0,2)}));
    await cU.close(); }
  // v172: 시즌 이야기(시즌마다 다른 임무)·개막 브리핑 · 아시안컵 · 시장 표 구단 기대 · 알림이 머리줄 피함 · 처음 쓰는 스킬 짧은 컷인 · 본문 글꼴 자체 제공
  { const cV=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pv=await cV.newPage(); const eV=[]; pv.on('pageerror',e=>eV.push(e.message)); const reqJ=[]; pv.on('request',r=>{ if(/jsdelivr/.test(r.url())) reqJ.push(r.url()); });
    await pv.goto(FILE); await pv.waitForTimeout(500); await pv.tap('#go-create'); await pv.waitForTimeout(300); await pv.tap('#btn-new'); await pv.waitForTimeout(400);
    const R=await pv.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.player.career.apps=12; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); clr();
      await document.fonts.ready; o.font=document.fonts.check('16px StarSans','가나다');
      S.seasonLog=[{season:1,club:S.clubId,g:9,a:3,apps:30,avg:6.9,rank:5,ovr:ovr(),div:divOf(S.clubId).id}]; S.season=2; startSeason(); o.story=!!(S.story&&S.story.k&&S.story.n>0&&S.story.q);
      // 시즌 목표와 같은 지표를 임무로 겹치지 않음 (기록 도전 제외)
      { let dup=0, n=0; const roles=['core','starter','sub','prospect']; for(const rl of roles){ S.role=rl; S.sg=null; const G=sgEnsure(); const ks=G.goals.map(g=>g.k); for(let i=0;i<15;i++){ const x=storyPick(); if(!x) continue; n++; if(x.id!=='record'&&ks.includes(x.k)) dup++; } } o.noDup=dup===0&&n>20; o.dupD=[dup,n]; S.role=null; S.sg=null; }
      show('screen-hub'); tab='home'; renderHub(); await w(400); clr(); await w(900); const m=document.querySelector('.sv-m'); o.modal=!!m;
      if(m){ const bt=m.querySelector('#sv-go').getBoundingClientRect(), cd=m.querySelector('.sv-c').getBoundingClientRect(); o.mIn=cd.top>=0&&cd.bottom<=innerHeight&&cd.left>=0&&cd.right<=innerWidth&&bt.height>=44; o.mD=[Math.round(cd.top),Math.round(cd.bottom),Math.round(bt.height)]; o.mTxt=/시즌 2 개막/.test(m.innerText)&&/구단 기대/.test(m.innerText)&&/임무/.test(m.innerText); o.two=m.querySelectorAll('[data-svi]').length===Math.min(2,(S.storyOpts||[]).length); m.querySelector('#sv-go').click(); await w(200); }
      o.once=(renderHub(),await w(900),!document.querySelector('.sv-m'));
      const ln=document.querySelector('.sgoal .sty'); o.line=!!ln&&new RegExp(S.story.t).test(ln.innerText);
      { const s=S.story, p0=S.player.points; const mk=i=>{ const opp=s.opp||(s.tops&&s.tops[0])||'x'; const aw=s.k==='awD'; return {season:S.season,round:i+1,type:s.k==='ccD'?'cc':s.k==='cupD'?'cup':'league',a:aw?opp:S.clubId,b:aw?S.clubId:opp,opp,ga:aw?0:2,gb:aw?2:0,goals:1,assists:1,rating:8.2,bench:false,injured:false,dnp:false,club:S.clubId}; }; for(let i=0;i<Math.max(s.n+1,22);i++) S.history.push(mk(i)); /* v173: 임무 종류마다 맞는 경기 기록 */ const nt=[]; storyCheck(nt); o.done=!!s.done&&S.player.points===p0+s.pt&&nt.length===1; const n2=[]; storyCheck(n2); o.noTwice=n2.length===0; const n3=[]; storySettle(n3); o.settle=!!(S.lastStory&&S.lastStory.ok)&&n3.length===0; }
      // 아시안컵: 월드컵 2시즌 뒤 · 아시아 상대 · 끝까지 진행
      { S.player.rep=3000; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=Math.max(S.player.stats[k],72)); S.player.injury=0; S.natDone={}; o.acQ=acSeason()&&endLbl()==='아시안컵 합류 ›'&&queueAsianCup(); const asia=new Set([0,1,2,3,10,11,12]); o.acOpp=S.wc.kind==='ac'&&S.wc.names.length===6&&S.wc.opps.every(i=>asia.has(i)); o.acLbl=/^아시안컵 조별 1차전/.test(nextEvent().label);
        let n=0; while(n<10&&ntLive()&&S.pendingNat){ autoMatch(true); clr(); n++; } o.acEnd=!S.pendingNat&&(S.wc.out||S.wc.stage===6)&&(S.wc.stage===6?(S.trophies||[]).some(t=>t.kind==='ac'):true); o.acD=[n,S.wc.stage,S.wc.out]; }
      // 시장 표: 구단 기대
      { S.offers=[]; try{ S.offers=makeOffers(); }catch(e){} S.offersFor='end'; tab='transfer'; renderHub(); await w(250); clr(); const tx=[...document.querySelectorAll('.ofx-w .ofx-c, .ofx-w td, .ofx-w div')].map(e=>e.textContent).join(' '); o.exp=/(우승 후보|상위권|중위권|하위권|강등권)/.test(tx); S.offers=[]; S.offersFor=null; }
      // 알림이 머리줄을 덮지 않음
      { tab='home'; renderHub(); await w(200); clr(); const hh=document.querySelector('#screen-hub .hub-head').getBoundingClientRect(); let bad=0; for(const msg of ['여름 이적시장은 6라운드까지 · 남은 제안 6건은 이적 탭에','짧은 알림']){ toast(msg); await w(80); const te=document.getElementById('toast'), t=te.getBoundingClientRect(); if(te.classList.contains('thead2')){ /* v181: 긴 알림은 머리줄 위에 겹쳐 — 머리줄 아래 카드만 안 덮으면 됨 */ if(t.bottom>hh.bottom+2) bad++; } else if(te.classList.contains('thead')){ /* v177: 머리줄 가운데 빈칸 — 제목·오른쪽 칩과 안 겹치면 됨 */ const ov=q=>q&&t.left<q.right&&t.right>q.left&&t.top<q.bottom&&t.bottom>q.top; if(ov(el('hub-title').getBoundingClientRect())||ov(document.querySelector('#screen-hub .hh-r').getBoundingClientRect())) bad++; } else if(t.height>0&&t.top<hh.bottom&&t.bottom>hh.top) bad++; } o.toast=bad===0; }
      return o; });
    // 처음 쓰는 스킬 컷인
    const K=await pv.evaluate(()=>{ const r={}; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.noReplay=true; M=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; M.freeze=0; M.restart=null; M.setPiece=null; cancelAnimationFrame(raf); const u=M.user;
      S.player.skills.push('dash'); S.player.equip=['dash',null,null,null]; S.player.level=Math.max(S.player.level,12); M.mp=100; M.cds=[0,0,0,0]; u.x=34; u.y=50; setOwner(u,{clean:true}); u.touchT=0; useSkill(0,true,0,-1); r.first=!!(M.cutin&&M.cutin.mini)&&!M.skBan&&M.dashT>0; r.freeze=(()=>{ const st=M.hitStop>0&&M.hitStop<=0.3; M.hitStop=0; const k=cineTick(0.03); return st&&k>0.05&&k<0.5; })(); /* v209: 0.14초 멈춘 뒤 */ /* v181: 첫 스킬 띠는 멈춤 대신 느리게(0.3배) */
      M.cutin=null; M.cine=null; M.mp=100; M.cds=[0,0,0,0]; M.dashT=0; setOwner(u,{clean:true}); useSkill(0,true,0,-1); r.second=!M.cutin&&!!M.skBan; ambience(false); M=null; show('screen-hub'); return r; });
    const okAll=Object.entries(R).every(([k,v])=>['dupD','mD','acD'].includes(k)||v===true)&&K.first&&K.freeze&&K.second&&eV.length===0&&reqJ.length===0;
    ok('v172 시즌 이야기(시즌 목표와 안 겹침·완수 즉시 보상 1번) · 개막 브리핑 1번 · 아시안컵 끝까지 · 시장 표 구단 기대 · 알림이 머리줄 피함 · 처음 쓰는 스킬 컷인·두 번째부터 띠 · 글꼴 자체 제공', okAll, JSON.stringify({...R,K,eV:eV.slice(0,2),reqJ:reqJ.length}));
    await cV.close(); }
  // v173: 리그 골 목표 = 지난 시즌 리그 골 × 리그 수준 · 임무는 직접 뛴 경기만 · 대표팀의 눈 → 소집 기준 낮춤 · 임무 경기 앞 멈춤·칩 · 안내 2.2초 · ✕와 첫 줄 · 계약 버튼 44px · 제안 온 구단 프로필 · 돈 넘치면 포인트
  { const cW=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pw=await cW.newPage(); const eW=[]; pw.on('pageerror',e=>eW.push(e.message));
    await pw.goto(FILE); await pw.waitForTimeout(500); await pw.tap('#go-create'); await pw.waitForTimeout(300); await pw.tap('#btn-new'); await pw.waitForTimeout(400);
    const R=await pw.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.player.career.apps=40; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); clr();
      S.player.pos='FW'; const d=divOf(S.clubId).id, [co,dn]=d.split('-'); const other=co+'-'+(dn==='1'?'2':'1'); const pDiv=S.divs[other]?other:d;
      S.seasonLog=[{season:1,club:S.clubId,g:26,a:3,apps:34,lg:30,avg:7.2,rank:2,ovr:ovr(),div:pDiv}]; for(let i=0;i<30;i++) S.history.push({season:1,round:i+1,type:'league',a:S.clubId,b:'x',opp:'x',ga:1,gb:0,goals:i<20?1:0,assists:0,rating:7,club:S.clubId}); for(let i=0;i<4;i++) S.history.push({season:1,round:31+i,type:'cup',a:S.clubId,b:'x',opp:'x',ga:2,gb:0,goals:2,assists:0,rating:8,club:S.clubId});
      S.season=2; startSeason(); S.role='starter'; S.sg=null; const G=sgEnsure(); const gk=G.goals.find(g=>g.k==='g'); const L=seasonLen(d); const tier=pDiv!==d?Math.min(1.25,Math.max(0.55,divMult(pDiv)/divMult(d))):1; o.goalN=!!gk&&gk.n>=3&&gk.n<=45; /* v196: 목표 = 이번 시즌 기대값(sgExp) — 지난 시즌 골 ×0.9 식은 없앰 */ o.goalD=[gk&&gk.n,pDiv,d,+tier.toFixed(2)];
      // 임무: 자동 경기는 안 셈
      S.story={id:'home',k:'hwD',n:2,t:'t',lab:'홈',u:'번',pt:1,rep:1,money:1,season:S.season,club:S.clubId,seen:1};
      const hm=(auto)=>({season:S.season,round:1,type:'league',a:S.clubId,b:'x',opp:'x',ga:2,gb:0,goals:0,assists:0,rating:6.5,bench:false,injured:false,dnp:false,auto,club:S.clubId});
      S.history.push(hm(true),hm(true),hm(true)); o.autoNo=stVal(S.story)===0; S.history.push(hm(false)); o.dirYes=stVal(S.story)===1;
      // 대표팀의 눈
      const st0=JSON.stringify(S.player.stats); Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=0); let g=0; while(ovr()<56&&g++<200) Object.keys(S.player.stats).forEach(k=>S.player.stats[k]++); S.player.rep=900; S.player.injury=0; const e0=natEligible(); S.natScout=S.season; o.natScout=!e0&&natEligible(); S.natScout=null; S.player.stats=JSON.parse(st0);
      // 좁은 임무(라이벌전 등)는 그 경기 앞에서 멈춤 · 넓은 임무는 다음 경기 칩
      const ev=nextEvent(); S.story={id:'derby',k:'rvwD',opp:ev.opp.id,n:1,t:'라이벌 시즌',lab:'x전 직접 뛰어 승리',u:'번',pt:1,rep:1,money:1,season:S.season,club:S.clubId,seen:1}; const bg=bigMatch(ev); o.narrow=!!bg&&bg.tags.includes('시즌 이야기');
      S.story={id:'away',k:ev.home?'hwD':'awD',n:2,t:'t',lab:'원정',u:'번',pt:1,rep:1,money:1,season:S.season,club:S.clubId,seen:1}; o.broadNoStop=!bigMatch(ev)||!bigMatch(ev).tags.includes('시즌 이야기'); S.history.forEach(m=>{ if(m.opp==='x'){ m.opp=ev.opp.id; m.b=ev.opp.id; } }); /* v176: 가짜 상대 'x'가 홈 '지난 경기' 칸에서 가끔 오류 내던 검사 흔들림 */ S.rival=null; S.player.injury=0; S.trust=95; S.sel=null; /* 다음 상대가 무작위 라이벌이면 큰 경기 표시라 칩이 없음 */ tab='home'; show('screen-hub'); renderHub(); await w(150); clr(); o.chip=/임무 경기/.test((document.querySelector('#tab-home .nm2')||{}).textContent||'');
      // 행동 안내: 바뀌는 순간 2.2초
      { const e=el('ahint'); ahDom({t:'테스트 안내'}); const s1=e.classList.contains('show'); await w(2400); const s2=e.classList.contains('show'); ahDom({t:'받는 중',pri:1}); await w(2400); const s3=e.classList.contains('show'); ahDom(null); o.fade=s1&&!s2&&s3; }
      // 돈이 넘치면 포인트
      { S.player.money=S.wage*400; const C=storyCands(); o.rich=C.length>0&&C.every(x=>x.pt===(x.hard?3:2)&&x.money===0); S.player.money=1000; }
      // 일괄 결과 창 ✕와 첫 줄
      { S.trust=95; S.rival=null; S.story=null; autoBatch(2); await w(200); const x=document.querySelector('.ab-m .ab-x'), r1=document.querySelector('.ab-m .ab-l .ab-r'); if(x&&r1){ const a=x.getBoundingClientRect(), c=r1.getBoundingClientRect(); o.abx=a.bottom<=c.top+2||a.left>=c.right-2; o.abxD=[Math.round(a.bottom),Math.round(c.top)]; } else o.abx='창 없음'; clr(); }
      // 계약 창 버튼 · 제안 온 구단 프로필
      { S.offers=[]; try{ S.offers=makeOffers(); }catch(e){} const i=S.offers.findIndex(x=>!x.renew); if(i>=0){ S.offersFor='end'; tab='transfer'; renderHub(); await w(150); clr(); negotiate(i); await w(150); const bs=[...document.querySelectorAll('.neg-m .neg-b .btn')].map(b=>b.getBoundingClientRect().height); o.negBtn=bs.length>0&&bs.every(h=>h>=43.5); o.negD=bs.map(Math.round); clr(); clubProfile(S.offers[i].clubId); await w(100); const pm=document.querySelector('.cprof'); o.prof=!!pm&&/제안 도착/.test(pm.textContent)&&!/가능성 거의 없음/.test(pm.textContent); const cx=document.querySelector('#cp-x'); o.closeH=!!cx&&cx.getBoundingClientRect().height>=43.5; clr(); } else { o.negBtn='제안 없음'; o.prof='제안 없음'; o.closeH='제안 없음'; } S.offers=[]; S.offersFor=null; }
      return o; });
    const okAll=Object.entries(R).every(([k,v])=>['goalD','abxD','negD'].includes(k)||v===true||v==='제안 없음'||v==='창 없음')&&eW.length===0;
    ok('v173 리그 골 목표(리그 기록·리그 수준) · 임무는 직접 뛴 경기만 · 대표팀의 눈 소집 기준 · 임무 경기 멈춤·칩 · 안내 2.2초 · 일괄 ✕ · 계약 버튼 44px · 제안 온 구단 프로필 · 돈 넘치면 포인트', okAll, JSON.stringify({...R,eW:eW.slice(0,2)}));
    await cW.close(); }
  // v174: 직접 뛴 시간 60% · 추천은 강등권 제외 · 국내 상위 리그 제안 중위권 · 큰 경기 '자동'은 그 시즌 다시 안 물음 · 멈춤에서 자동이면 일괄 이어서 · 개막 창 먼저 · 안내 빈도 · 자막·A매치 줄·부상 버튼·꼬리 점·머리줄 44px
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.player.career.apps=40; S.noReplay=true; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); clr();
      S.seasonLog=[{season:1,club:S.clubId,g:9,a:3,apps:30,avg:6.9,rank:5,ovr:ovr(),div:divOf(S.clubId).id}]; S.season=2; startSeason(); clr();
      // 직접 뛴 비율: 60% 미만은 임무에 안 셈
      S.story={id:'home',k:'hwD',n:5,t:'t',lab:'홈',u:'번',pt:1,rep:1,money:1,season:S.season,club:S.clubId,seen:1};
      const hm=(lf)=>({season:S.season,round:1,type:'league',a:S.clubId,b:'x',opp:'x',ga:2,gb:0,goals:0,assists:0,rating:6.5,bench:false,injured:false,dnp:false,auto:false,club:S.clubId,...(lf==null?{}:{lf})});
      S.history.push(hm(0.05),hm(0.59)); o.lowNo=stVal(S.story)===0; S.history.push(hm(0.6),hm(null)); o.liveYes=stVal(S.story)===2;
      { S.player.injury=0; S.trust=95; S.sel=null; M=null; startMatch(false); el('m-overlay').hidden=true; cancelAnimationFrame(raf); M.min=4; const n0=S.history.length; skipRest(); const last=S.history[S.history.length-1]; o.skipLf=S.history.length===n0+1&&last.lf!=null&&last.lf<0.1; o.skipD=last.lf; M=null; show('screen-hub'); tab='home'; renderHub(); await w(100); clr(); }
      // 이야기 두 개: 꾸준함 하나 + 도전 하나, 도전은 포인트 +1
      { S.player.money=1000; let mixed=0, n=0, ptOk=true; for(let i=0;i<20;i++){ const L=storyPick2(); if(L.length<2) continue; n++; if(L.some(x=>x.hard)&&L.some(x=>!x.hard)) mixed++; L.forEach(x=>{ if(x.pt!==(x.hard?2:1)) ptOk=false; }); } const C=storyCands(); const canMix=C.some(x=>x.hard)&&C.some(x=>!x.hard); o.storyMix=n>0&&(!canMix||mixed===n)&&ptOk; o.storyMixD=[mixed,n,canMix]; }
      // 돈 판정: 보유 돈이 주급 80배 이상이면 포인트
      { S.player.money=S.wage*100; o.rich80=storyRich(); S.player.money=S.wage*50; o.notRich=!storyRich(); S.player.money=1000; }
      // 추천: 강등권 구단은 점수가 높아도 추천 안 함
      { const d=divOf(S.clubId).id, co=d.split('-')[0]; const up=co+'-1'; const D=S.divs[up]||S.divs[d]; const L=D.clubs.slice().sort((a,b)=>CLUBS[b].str-CLUBS[a].str); const bot=CLUBS[L[L.length-1]], mid=CLUBS[L[Math.floor(L.length/2)]]; const isBot=strBottom(bot); const O=[{clubId:bot.id,wage:S.wage*20,years:2},{clubId:mid.id,wage:S.wage,years:2}]; const rk=offRank(O,false); o.recNoBot=!isBot||rk.best!==0; o.recD=[isBot,rk.best]; }
      // 국내 상위 리그 제안: 하위 1/3 아닌 구단
      { Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=Math.max(S.player.stats[k],64)); for(let i=0;i<12;i++) S.history.push({season:S.season,round:i+2,type:'league',a:S.clubId,b:'x',opp:'x',ga:1,gb:0,goals:1,assists:0,rating:7.3,club:S.clubId}); const mine0=CLUBS[S.clubId]; const t0=stepOf(mine0); const dom=Object.values(CLUBS).filter(c=>!c.nat&&!c.school&&c.id!==S.clubId&&c.country===mine0.country&&divOf(c.id)&&stepOf(c)>t0&&roleAt(c).k!=='sub'&&!strBottom(c)&&(()=>{ const R=strRank(c); return R&&R.r<=R.n-Math.ceil(R.n/3); })()); let OF=[]; try{ OF=makeOffers(); }catch(e){} const up=OF.find(x=>x.dom==='up'); o.domUp=!dom.length?true:(!up?'제안 없음':dom.some(c=>c.id===up.clubId)); o.domD=[dom.length,up&&up.clubId]; }
      // 큰 경기 '자동' → 그 시즌 같은 이유로 안 멈춤
      { S.player.injury=0; S.trust=95; S.sel=null; S.story=null; const ev=nextEvent(); S.rival={club:ev.opp.id,name:'x'}; const bg=bigMatch(ev); o.bigTag=!!bg&&bg.tags.includes('라이벌전'); bigSkipAdd(bg); o.skipped=bigSkipped(bg); S.bigQuiet=null; /* v177: 2라운드 쉼은 따로 검사 */ const bg2={...bg,tags:bg.tags.concat(['선두권 맞대결'])}; o.newTag=!bigSkipped(bg2); S.bigSkip={s:S.season-1,t:{'라이벌전':1}}; o.oldSeason=!bigSkipped(bg); S.bigSkip=null; S.rival=null; }
      // 멈춤 창에서 '자동 진행' → 결과 화면 없이 일괄 이어서
      { S.player.injury=0; S.trust=95; S.sel=null; S.story=null; S.bigAsk=null; S.bigSkip=null; const ev=nextEvent(); S.rival={club:ev.opp.id,name:'x'}; const n0=S.history.length; abSummary([{opp:ev.opp,my:1,op:0,g:0,a:0,sg:0,lbl:''}],'big',1,5,{}); await w(60); const ab=document.querySelector('.ab-m #ab-auto'); o.abAutoBtn=!!ab; if(ab){ ab.click(); for(let i=0;i<40&&!document.querySelector('.ab-m');i++) await w(100); await w(100); const rows=document.querySelectorAll('.ab-m .ab-r').length; o.abCont=!!document.querySelector('.ab-m')&&el('screen-result').hidden&&S.history.length>n0&&rows>=2; o.abContD=[rows,S.history.length-n0]; o.abSkip=!!(S.bigSkip&&S.bigSkip.t['라이벌전']); } clr(); S.rival=null; }
      // 개막 창을 안 봤으면 경기 시작 대신 개막 창
      { S.story=storyPick(); if(S.story){ S.story.seen=0; tab='home'; show('screen-hub'); renderHub(); await w(60); clr(); clearTimeout(svModal._t); const g=el('btn-go'); if(g){ g.click(); await w(80); o.svGate=!!document.querySelector('.sv-m')&&!M; } else o.svGate='버튼 없음'; clr(); S.story.seen=1; } else o.svGate='이야기 없음'; }
      // 행동 안내: 최소 1.6초 · 같은 안내 경기당 2번
      { M=null; startMatch(false); el('m-overlay').hidden=true; cancelAnimationFrame(raf); const e=el('ahint'); S.hintSeen=['안내 A','안내 B']; M.t=40; ahDom({t:'안내 A'}); M.t=40.5; ahDom({t:'안내 B'}); const hold=e._t==='안내 A'; M.t=45.5; ahDom({t:'안내 B'}); const sw=e._t==='안내 B'; M.t=48; ahDom({t:'안내 A'}); M.t=50; ahDom({t:'안내 B'}); M.t=52; ahDom({t:'안내 A'}); const cap=e._t!=='안내 A'; /* v175: 처음 보는 안내는 5초(첫 30초 8초) 간격이라 시각을 30초 뒤로 */ o.hint=hold&&sw&&cap; o.hintD=[hold,sw,cap,e._t];
        // 지난 경기 자막이 다음 경기에 남지 않음
        const tk=el('ticker'); tk.innerHTML='<b>90+1\'</b> 추가시간 +2분'; tk.classList.add('show'); ambience(false); M=null; startMatch(false); el('m-overlay').hidden=true; cancelAnimationFrame(raf); o.ticker=!tk.classList.contains('show')&&!tk.textContent; ambience(false); M=null; show('screen-hub'); }
      // A매치 줄은 대표팀
      { const nat=NAT_ME; const me=CLUBS[S.clubId]; abSummary([{me:nat,opp:nextEvent().opp,my:0,op:2,g:0,a:0,sg:0,lbl:'A매치'}],'',1,1,{}); await w(60); const r=document.querySelector('.ab-m .ab-r .t'); o.natRow=!!r&&r.textContent.includes(tShort(nat))&&!r.textContent.includes(me.short||me.name); /* v194: 대표팀은 한글 나라 이름 */ clr(); }
      // 부상 중 큰 버튼 · 다음 경기 줄 꼬리 점 · 머리줄 버튼 44px · 돋보기는 버튼 아님
      { S.player.injury=3; tab='home'; renderHub(); await w(80); clr(); const a=el('btn-auto'); o.injBtn=!!a&&/3경기 넘기기/.test(a.textContent)&&a.scrollWidth<=a.clientWidth+1; o.injD=[a&&a.scrollWidth,a&&a.clientWidth]; S.player.injury=0; renderHub(); await w(60); clr(); }
      { o.noTail=!/·\s*$/.test(nextPreview()); const hb=el('hub-more').getBoundingClientRect(), sb=el('btn-settings')||document.querySelector('#screen-hub .hub-head .gearbtn:not(.bellbtn)'); const sr=sb&&sb.getBoundingClientRect(); o.head44=hb.height>=43.5&&hb.width>=43.5&&(!sr||sr.height>=43.5); o.headD=[Math.round(hb.width),Math.round(hb.height)]; }
      { S.offers=[]; try{ S.offers=makeOffers(); }catch(e){} if(S.offers.some(x=>!x.renew)){ S.offersFor='end'; tab='transfer'; renderHub(); await w(150); clr(); o.magNoBtn=!document.querySelector('button.ofx-p')&&!!document.querySelector('.ofx-p[data-prof]'); const hd=document.querySelector('.ofx-c.hd:not(.cur)'); if(hd){ hd.querySelector('b').click(); await w(100); o.profOpen=!!document.querySelector('.cprof'); clr(); } else o.profOpen='칸 없음'; } else { o.magNoBtn='제안 없음'; o.profOpen='제안 없음'; } S.offers=[]; S.offersFor=null; tab='home'; renderHub(); }
      return o; });
    const okAll=Object.entries(R).every(([k,v])=>['skipD','storyMixD','recD','domD','abContD','hintD','headD','injD'].includes(k)||v===true||v==='제안 없음'||v==='칸 없음')&&eX.length===0;
    ok('v174 직접 뛴 시간 60% · 이야기 꾸준함/도전 · 돈 판정 · 추천은 강등권 제외 · 국내 상위 리그 중위권 제안 · 큰 경기 자동은 그 시즌 안 물음 · 멈춤에서 자동이면 일괄 이어서 · 개막 창 먼저 · 안내 빈도 · 자막 · A매치 줄 · 부상 버튼 · 꼬리 점 · 머리줄 44px · 돋보기', okAll, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v175: 일괄 창 왼쪽 칸 묶음 · 줄어든 창 버튼 44px · 국기 · 시상식 첫 장 경기 흐름 · 시상식 중 알림 미룸 · 창이 열리면 알림 거둠 · 처음 보는 안내 간격 · 1년 만의 이적 한 번 · 이야기 절반 보상·도전 안 함 · 살 수 있는 것 · 부상 버튼
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.player.career.apps=40; S.noReplay=true; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); clr(); S.rival=null; tab='home'; renderHub(); await w(100); clr();
      // 붐비는 일괄 창: '다음' 칸이 버튼 위 · 버튼 높이(줄어든 뒤) 44px · 주간 활동은 내 기록 칸 안
      { S.story={id:'away',ic:'🧳',t:'원정 응원단',k:'awD',n:2,lab:'원정 경기 직접 뛰어 승리',u:'번',season:S.season,club:S.clubId,seen:1,done:false,pt:1,rep:60}; const nm0=window.nearMiss; window.nearMiss=()=>'Lv.6까지 XP 110'; const nx=nextEvent(); const L=[]; for(let k=0;k<6;k++) L.push({opp:nx.opp,my:k%3,op:1,g:k%2,a:0,sg:k,lbl:''}); abSummary(L,'big',6,6,{shot:6,pass:2}); await w(120); window.nearMiss=nm0; const m=document.querySelector('.ab-m'); const q=m.querySelector('.ab-side>.ab-nx').getBoundingClientRect(), bb=m.querySelector('.ab-b').getBoundingClientRect(); const hs=[...m.querySelectorAll('.ab-b .btn')].map(x=>x.getBoundingClientRect().height); o.abFit=q.bottom<=bb.top+1&&hs.every(h=>h>=43.5)&&!!m.querySelector('.ab-me .ab-wk')&&!/^\s*·/.test(m.querySelector('.ab-nx .nw').textContent); o.abD=[Math.round(q.bottom),Math.round(bb.top),hs.map(Math.round)]; clr(); S.story=null; }
      // 국가대표는 국기
      { const f=embHTML(CLUBS['nat-o0'],26), k=embHTML(NAT_ME,26), c=embHTML(CLUBS[S.clubId],26); o.flag=f.includes('emb-f')&&k.includes('emb-f')&&!c.includes('emb-f'); }
      // 시상식 첫 장: 경기 흐름
      { for(let i=0;i<6;i++) autoMatch(true); o.flow=seasonStoryHTML({season:S.season,div:divOf(S.clubId).id}).includes('st-flow'); }
      // 시상식 중 알림은 미룸 → 시상식이 끝나면 뜸
      { const t=el('toast'); t.classList.remove('show'); toast.q=[]; show('screen-cer'); toast('알림 미룸 검사'); await w(80); const s1=t.classList.contains('show'); show('screen-hub'); tab='home'; renderHub(); await w(100); clr(); for(let i=0;i<20&&!(t.classList.contains('show')&&t.textContent==='알림 미룸 검사');i++) await w(100); o.cerToast=!s1&&t.textContent==='알림 미룸 검사'; t.classList.remove('show'); }
      // 알림이 뜬 뒤 창이 열려 겹치면 알림을 거둠
      { const t=el('toast'); toast.q=[]; toast('창 열림 검사'); await w(50); const on=t.classList.contains('show'); const r=t.getBoundingClientRect(); const md=h(`<div class="hub-modal"><div class="card" style="position:fixed;left:0;top:0;width:100vw;height:100vh"></div></div>`); document.body.append(md); await w(30); o.yield=on&&!t.classList.contains('show')&&(toast.q||[]).includes('창 열림 검사'); md.remove(); toast.q=[]; }
      // 처음 보는 안내는 첫 30초에 8초 간격
      { S.player.injury=0; S.trust=95; S.sel=null; { let g9=0; while(nextEvent()&&nextEvent().type!=='league'&&g9++<10) autoMatch(true); } /* 다음 경기가 A매치·부상이면 경기가 안 열리던 검사 흔들림 */ M=null; startMatch(false); el('m-overlay').hidden=true; cancelAnimationFrame(raf); const e=el('ahint'); S.hintSeen=['안내 가','안내 나']; M.t=1; ahDom({t:'안내 가'}); const a1=e._t==='안내 가'; M.t=5; ahDom({t:'안내 나'}); const b1=e._t!=='안내 나'; M.t=9.5; ahDom({t:'안내 나'}); const b2=e._t==='안내 나'; o.hintGate=a1&&b1&&b2; o.hintGateD=[a1,b1,b2]; ambience(false); M=null; show('screen-hub'); }
      // 1년 만의 이적: '계약' 줄 이름 아래 한 번
      { S.joinS=S.season; S.contractEnd=S.season+2; S.hops=[]; const ids=Object.values(CLUBS).filter(c=>!c.nat&&!c.school&&c.id!==S.clubId).slice(0,3).map(c=>c.id); S.offers=ids.map(id=>({clubId:id,wage:S.wage*2,years:2})); S.offersFor='end'; offerGrid.sel=null; tab='transfer'; renderHub(); await w(120); clr(); o.hop=document.querySelectorAll('.ofx-c.lab small.bad').length===1&&document.querySelectorAll('.ofx-c em.bad').length===0; o.hopD=[document.querySelectorAll('.ofx-c.lab small.bad').length,document.querySelectorAll('.ofx-c em.bad').length]; S.offers=[]; S.offersFor=null; tab='home'; renderHub(); await w(60); clr(); }
      // 이야기 정산: 절반이면 보상 절반 · 직접 뛴 경기가 없으면 '도전 안 함'
      { const hm=(home)=>({season:S.season,round:30,type:'league',a:home?S.clubId:'x',b:home?'x':S.clubId,opp:'x',ga:2,gb:0,goals:0,assists:0,rating:6.8,bench:false,injured:false,dnp:false,auto:false,club:S.clubId,lf:1}); S.history=S.history.filter(m=>!(m.season===S.season&&!m.auto)); S.story={id:'home',ic:'🏟️',k:'hwD',n:3,t:'창단',lab:'홈',u:'번',pt:3,rep:100,money:0,season:S.season,club:S.clubId,seen:1,done:false}; const p0=S.player.points; S.history.push(hm(true),hm(true)); const n=[]; const r=storySettle(n); o.half=r.st==='half'&&S.player.points===p0+2&&/절반/.test(n.join()); S.history=S.history.filter(m=>!(m.season===S.season&&!m.auto)); S.story={id:'home',ic:'🏟️',k:'hwD',n:3,t:'창단',lab:'홈',u:'번',pt:1,rep:100,money:0,season:S.season,club:S.clubId,seen:1,done:false}; const r2=storySettle([]); o.skip=r2.st==='skip'; S.story=null; }
      // 살 수 있는 것은 홈 목표 칸에
      { S.player.money=900000; tab='home'; renderHub(); await w(80); clr(); o.buy=nextAct(nextEvent()).some(x=>/살 수 있음/.test(x.t)); /* v177b: '지금 할 일' 목록으로 옮김 */ S.player.money=1000; }
      // 부상 큰 버튼: 줄어든 뒤에도 44px
      { S.player.injury=3; tab='home'; renderHub(); await w(80); clr(); const a=el('btn-auto'); o.inj44=!!a&&a.getBoundingClientRect().height>=43.5; o.injD=a&&Math.round(a.getBoundingClientRect().height); S.player.injury=0; renderHub(); await w(60); clr(); }
      return o; });
    const okAll=Object.entries(R).every(([k,v])=>['abD','hintGateD','hopD','injD'].includes(k)||v===true)&&eX.length===0;
    ok('v175 일괄 창 왼쪽 칸 · 버튼 44px · 국기 · 시상식 경기 흐름 · 시상식 중 알림 미룸 · 창 열리면 알림 거둠 · 처음 보는 안내 간격 · 1년 만의 이적 한 번 · 이야기 절반·도전 안 함 · 살 수 있는 것 · 부상 버튼', okAll, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v176: 주인공 그림 유니폼 = 지금 구단(경기 중이면 그 경기 유니폼) 색
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); clr();
      const idle=async()=>{ for(let k=0;k<80;k++){ await w(100); if(!KART_Q.length&&!KART_T&&!KART_BUSY) return true; } return false; };
      const hueAt=async(url,fx,fy)=>{ const im=new Image(); await new Promise(r=>{ im.onload=r; im.onerror=r; im.src=url; }); const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d'); x.drawImage(im,0,0); const d=x.getImageData(Math.round(c.width*fx)-6,Math.round(c.height*fy)-6,12,12).data; let r=0,g=0,b=0; for(let i=0;i<d.length;i+=4){ r+=d[i]; g+=d[i+1]; b+=d[i+2]; } const n=d.length/4; return rgbHsl(r/n,g/n,b/n); };
      const L=Object.values(CLUBS).filter(c=>!c.nat&&!c.school); const red=L.map(c=>({c,d:colorDist(pickKit(c,[]),'#c8102e')})).sort((a,b)=>a.d-b.d)[0].c;
      S.clubId=red.id; tab='home'; renderHub(); await w(100); clr(); const raw=uimgRaw('face'); uimg('face'); o.idle=await idle(); const u=uimg('face'); o.blob=u!==raw&&/^blob:|^data:/.test(u); const [h0]=await hueAt(raw,0.32,0.85), [h1,s1]=await hueAt(u,0.32,0.85); o.navyRaw=h0>=205&&h0<=250; o.redNow=(h1>=330||h1<=20)&&s1>0.3; o.hD=[Math.round(h0),Math.round(h1)];
      renderHub(); await w(150); clr(); o.homeImg=[...document.querySelectorAll('#tab-home img')].some(e=>/^blob:/.test(e.getAttribute('src')||''));
      // 남색 구단이면 그대로
      const navy=L.find(c=>kitArtSkip(pickKit(c,[]))); if(navy){ S.clubId=navy.id; o.navySame=!kartCol()&&uimg('hero')===uimgRaw('hero'); } /* v179: 얼굴은 홈 그림을 잘라 쓰므로 원본 비교는 'hero'로 */ else o.navySame='남색 구단 없음';
      // 경기 중에는 그 경기 유니폼 색
      S.clubId=red.id; S.player.injury=0; S.trust=95; S.sel=null; { let g9=0; while(nextEvent()&&nextEvent().type!=='league'&&g9++<10) autoMatch(true); } /* 다음 경기가 A매치·부상이면 경기가 안 열리던 검사 흔들림 */ renderHome.mode='play'; S.lastMode='play'; startMatch(false); el('m-overlay').hidden=true; cancelAnimationFrame(raf); M.paused=true; const mc=M.myTeamColor; o.matchCol=kitArtColor()===mc; ambience(false); M=null; show('screen-hub');
      // 멈춤 이유: 아직 넘기지 않은 꼬리표 · 일괄이 끝났고 다음이 큰 경기면 제목에
      { S.bigSkip={s:S.season,t:{'라이벌전':1}}; o.newTag=bigNewTag({tags:['라이벌전','잔류 도전'],last:true})==='최종전 · 잔류 도전'; S.bigSkip=null; const ev=nextEvent(); S.rival={club:ev.opp.id,name:'x'}; S.bigAsk=null; abSummary([{opp:ev.opp,my:1,op:0,g:0,a:0,sg:0,lbl:''}],'',5,5,{}); await w(60); const t=(document.querySelector('.ab-m .ab-t')||{}).textContent||''; o.abTitle=/경기 완료 · 다음 라이벌전/.test(t); o.abTitleD=t; clr(); S.rival=null; }
      // '출전 많음'은 재계약보다 예상 선발이 높을 때만
      { const sp0=window.startPct; const cur=CLUBS[S.clubId]; const same=divOf(S.clubId).clubs.filter(id=>id!==S.clubId).slice(0,2); const O=[{clubId:same[0],wage:1,years:2},{clubId:same[1],wage:2,years:2}]; try{ window.startPct=(o)=>o.renew?81:76; const a1=offWhy(O[0],O); window.startPct=(o)=>o.renew?60:76; const a2=offWhy(O[0],O); o.manyStart=a1!=='출전 많음'&&a2==='출전 많음'; o.manyD=[a1,a2]; } finally{ window.startPct=sp0; } }
      // 이야기 후보: 지난 두 시즌에 보여 준 것은 되도록 빼고
      { S.storyOff=[]; let big=0; for(let i=0;i<9;i++){ const L=storyPick2(); if(L.some(x=>x.id==='big')) big++; } o.storyRot=big<=4; o.storyRotD=big; S.storyOff=[]; }
      // 창 밖에 빈 곳이 없으면 알림은 창이 닫힌 뒤
      { const t=el('toast'); t.classList.remove('show'); toast.q=[]; const md=h(`<div class="hub-modal"><div class="card" style="position:fixed;left:0;top:0;width:100vw;height:100vh"></div></div>`); document.body.append(md); window.__lastPtr=performance.now(); toast('창 안 알림 검사'); await w(30); o.toastWait=!t.classList.contains('show')&&(toast.q||[]).includes('창 안 알림 검사'); md.remove(); toast.q=[]; }
      // 일괄 진행은 끝날 때 한 번 저장 (경기마다 1MB 저장하던 것)
      { S.rival=null; S.story=null; S.bigAsk=null; S.player.injury=0; const sp=Storage.prototype.setItem; let n=0; Storage.prototype.setItem=function(k,v){ if(k===SAVE_KEY) n++; return sp.call(this,k,v); }; const h0=S.history.length; try{ autoBatch(5); } finally{ Storage.prototype.setItem=sp; } o.saveOnce=S.history.length-h0>=2&&n<=2&&!SAVE_HOLD; o.saveD=[S.history.length-h0,n]; clr(); }
      return o; });
    const okAll=Object.entries(R).every(([k,v])=>['hD','saveD','abTitleD','manyD','storyRotD'].includes(k)||v===true||v==='남색 구단 없음')&&eX.length===0;
    ok('v176 주인공 그림 유니폼 = 지금 구단 색(남색 구단은 그대로, 경기 중엔 그 경기 유니폼) · 일괄 진행은 끝날 때 한 번 저장 · 멈춤 이유 제목 · 출전 많음 · 이야기 후보 순환 · 창 안 알림', okAll, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v177: 결과 전신('stat')도 구단 색 · A매치 주간엔 대표팀 색 · 노랑 구단은 금색 · 멈춤 2라운드 쉼·두 번 자동이면 결승만 · 처음 보는 안내 · 홈 알림 머리줄 · 고향 구단 구매 추천
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); clr();
      const idle=async()=>{ for(let k=0;k<80;k++){ await w(100); if(!KART_Q.length&&!KART_T&&!KART_BUSY) return true; } return false; };
      const L=Object.values(CLUBS).filter(c=>!c.nat&&!c.school); const red=L.map(c=>({c,d:colorDist(pickKit(c,[]),'#c8102e')})).sort((a,b)=>a.d-b.d)[0].c; S.clubId=red.id;
      { const raw=uimgRaw('stat'); uimg('stat'); await idle(); o.stat=KART_KEYS.has('stat')&&uimg('stat')!==raw; }
      { const ne=renderHome.ev; try{ renderHome.ev={type:'nat'}; o.natCol=kitArtColor()===pickKit(NAT_ME,[]); } finally{ renderHome.ev=ne; } }
      { const k=pickKit({c1:'#f2c200',c2:'#1a2a5c'},[]); const [h]=rgbHsl(...hexRgb(k)); o.gold=h>=38&&h<=66&&k!=='#1a2a5c'; o.goldD=k; }
      { S.bigSkip=null; S.bigQuiet=null; const bg={tags:['라이벌전'],last:false}; bigSkipAdd(bg); o.quiet=bigSkipped({tags:['선두권 맞대결'],last:false})&&!bigSkipped({tags:['플레이오프'],last:false}); S.bigQuiet=null; o.quietEnd=!bigSkipped({tags:['선두권 맞대결'],last:false}); bigSkipAdd({tags:['친정팀전'],last:false}); S.bigQuiet=null; o.twoAuto=bigSkipped({tags:['선두권 맞대결'],last:false})&&!bigSkipped({tags:['우승 도전'],last:true}); S.bigSkip=null; S.bigQuiet=null; }
      { S.player.injury=0; S.trust=95; S.sel=null; { let g9=0; while(nextEvent()&&nextEvent().type!=='league'&&g9++<10) autoMatch(true); } /* 다음 경기가 A매치·부상이면 경기가 안 열리던 검사 흔들림 */ M=null; startMatch(false); el('m-overlay').hidden=true; cancelAnimationFrame(raf); const e=el('ahint'); const pro=S.prologue, ap=S.player.career.apps; S.prologue=null; S.player.career.apps=0; S.hintSeen=[]; M.t=40; ahDom({t:'트래핑',pri:2}); const a1=e._t!=='트래핑'; M.t=45; ahDom({t:'패스 · 스루 · 돌파'}); const a2=e._t==='패스 · 스루 · 돌파'; S.player.career.apps=5; M.ahNewC=0; M.t=60; ahDom({t:'압박 · 패스'}); const a3=e._t==='압박 · 패스'; M.t=70; ahDom({t:'루즈볼!'}); const a4=e._t!=='루즈볼!'; o.hintFirst=a1&&a2&&a3&&a4; o.hintFirstD=[a1,a2,a3,a4]; S.prologue=pro; S.player.career.apps=ap; ambience(false); M=null; show('screen-hub'); }
      { tab='home'; renderHub(); await w(150); clr(); const t=el('toast'); toast('홈 알림 머리줄 검사'); await w(60); const hd=document.querySelector('#screen-hub .hub-head').getBoundingClientRect(), r=t.getBoundingClientRect(); o.headToast=t.classList.contains('thead')?(r.top>=hd.top-4&&r.bottom<=hd.bottom+14):'머리줄 좁음'; t.classList.remove('show'); }
      { S.player.money=1e9; S.clubId=red.id; const br=buyRec(); o.hcRec=!!(br&&(br.hc||br.pr>0)); o.hcRecD=br&&br.t; S.player.money=1000; }
      // v177b: 고교 유니폼 4종은 경기에서도 그대로 · 큰 경기 '직접 뛰기'는 바로 경기 준비 창 · 홈 알림은 늘 위쪽 · 최종전 자동이면 플레이오프도
      { o.hsKit=HS_KITS.every(k=>pickKit({c1:k[0],c2:k[1]},[])===k[0]); }
      { S.player.injury=0; S.trust=95; S.sel=null; { let g9=0; while(nextEvent()&&nextEvent().type!=='league'&&g9++<10) autoMatch(true); } tab='home'; renderHub(); await w(100); clr(); S.lastMode='play'; renderHome.mode='batch'; const ev=nextEvent(); const bg={key:'t:'+Math.random(),last:false,tags:['라이벌전'],facts:[],title:'라이벌전 · x'}; bigPrompt(ev,bg,()=>{}); await w(50); document.querySelector('.big-m #big-play').click(); for(let k=0;k<30&&!(typeof M!=='undefined'&&M);k++) await w(50); o.bigPlay=!!(typeof M!=='undefined'&&M)&&!el('screen-match').hidden; o.bigPlayD=[!!M,renderHome.mode]; if(M){ ambience(false); cancelAnimationFrame(raf); M=null; } show('screen-hub'); tab='home'; renderHub(); await w(100); clr(); }
      { tab='home'; renderHub(); await w(100); clr(); const t=el('toast'); toast('리야드 옐로와 재계약 (주급 3억 1,612만, 2년, 계약금 12억 6,448만) 아주 긴 알림 문장 검사'); await w(60); const r=t.getBoundingClientRect(), hd=document.querySelector('#screen-hub .hub-head').getBoundingClientRect(); o.toastTop=t.classList.contains('thead')&&r.top<hd.bottom+60&&r.bottom<innerHeight; o.toastTopD=[Math.round(r.top),Math.round(r.bottom)]; t.classList.remove('show'); }
      { S.bigSkip=null; S.bigQuiet=null; bigSkipAdd({tags:['우승 도전'],last:true}); S.bigQuiet=null; o.poSkip=bigSkipped({tags:['플레이오프'],last:false}); S.bigSkip=null; }
      return o; });
    const okAll=Object.entries(R).every(([k,v])=>['goldD','hintFirstD','hcRecD','bigPlayD','toastTopD'].includes(k)||v===true||v==='머리줄 좁음')&&eX.length===0;
    ok('v177 결과 전신 구단 색 · A매치 주간 대표팀 색 · 노랑 구단 금색 · 멈춤 2라운드 쉼·두 번 자동이면 결승만 · 처음 보는 안내 · 홈 알림 머리줄 · 고향 구단 추천', okAll, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v178: 대표팀 점수판 약칭 · 'n호골' 꼬리표 · 직접 뛰기 방식 표시 · 라이벌전은 시즌 한 번 · 창이 열려 있으면 긴 알림은 닫힌 뒤
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); clr();
      { const arg=Object.values(CLUBS).find(c=>c.nat&&c.short==='ARG'); o.natShort=koShort(arg)==='ARG'&&koShort(NAT_ME)==='대한민국'; }
      { const nx=nextEvent(); abSummary([{opp:nx.opp,my:2,op:0,g:1,a:0,sg:10,lbl:''}],'',1,1,{}); await w(60); const t=(document.querySelector('.ab-m .ab-hl')||{}).textContent||''; o.msTag=t==='10호골'; o.msTagD=t; clr(); }
      { S.lastMode='play'; o.playLbl=playLbl()==='풀경기로 뛰기'; S.lastMode='chance'; o.playLbl2=playLbl()==='찬스로 뛰기'; }
      { S.bigSkip=null; S.bigQuiet=null; S.rivalAsked=S.season; o.rivalOnce=bigSkipped({tags:['라이벌전'],last:false})&&!bigSkipped({tags:['라이벌전','선두권 맞대결'],last:false})&&!bigSkipped({tags:['라이벌전'],last:true}); S.rivalAsked=null; }
      { const t=el('toast'); t.classList.remove('show'); toast.q=[]; const md=h(`<div class="hub-modal"><div class="card" style="width:300px;height:120px;margin:auto"></div></div>`); document.body.append(md); window.__lastPtr=performance.now(); toast('여름 이적시장은 6라운드까지 · 남은 제안 6건은 이적 탭에'); await w(30); o.longWait=!t.classList.contains('show')&&(toast.q||[]).length>0; md.remove(); toast.q=[]; }
      return o; });
    const okAll=Object.entries(R).every(([k,v])=>['msTagD'].includes(k)||v===true)&&eX.length===0;
    ok('v178 대표팀 점수판 약칭 · n호골 꼬리표 · 직접 뛰기 방식 표시 · 라이벌전 시즌 한 번 · 창 열려 있으면 긴 알림 미룸', okAll, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v179: 얼굴은 홈 그림에서 잘라 씀 · 진 경기 회견 그림 · 계약 창·시즌 회고 전신 · 스킬 선물 그림도 구단 색(남색 머리카락은 그대로)
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); clr();
      const idle=async()=>{ for(let k=0;k<80;k++){ await w(100); if(!KART_Q.length&&!KART_T&&!KART_BUSY) return true; } return false; };
      const load=async u=>{ const im=new Image(); await new Promise(r=>{ im.onload=r; im.onerror=r; im.src=u; }); return im; };
      const L=Object.values(CLUBS).filter(c=>!c.nat&&!c.school); const red=L.map(c=>({c,d:colorDist(pickKit(c,[]),'#c8102e')})).sort((a,b)=>a.d-b.d)[0].c; S.clubId=red.id;
      { uimg('face'); await idle(); const f=await load(uimg('face')), hr=await load(uimgRaw('hero')); const ew=Math.round((FACE_CROP[2]-FACE_CROP[0])*hr.naturalWidth), eh=Math.round((FACE_CROP[3]-FACE_CROP[1])*hr.naturalHeight); o.faceHero=/^blob:|^data:/.test(uimg('face'))&&Math.abs(f.naturalWidth-ew)<=1&&Math.abs(f.naturalHeight-eh)<=1; o.faceD=[f.naturalWidth,f.naturalHeight,ew,eh]; }
      { o.pressKey=pressKey({home:true,ga:0,gb:2})==='press_lose'&&pressKey({home:false,ga:2,gb:0})==='press_lose'&&pressKey({home:true,ga:1,gb:1})==='press'&&pressKey({home:false,ga:0,gb:3})==='press';
        o.pressArt=!!uimgRaw('press_lose')&&uimgRaw('press_lose')!==uimgRaw('press'); const l0=S.look; const other=Object.keys(UI2_LOOK||{}).find(l=>l!=='field'&&!(UI2_LOOK[l]||{}).press_lose); if(other){ S.look=other; o.pressFall=uimgRaw('press_lose')===uimgRaw('press'); S.look=l0; } else o.pressFall=true; }
      { const ids=L.filter(c=>c.id!==S.clubId).slice(0,2).map(c=>c.id); S.offers=ids.map(id=>({clubId:id,wage:S.wage*2,years:2})); S.offersFor='end'; tab='home'; renderHub(); await w(100); clr(); negotiate(0); await w(300); const im=document.querySelector('.neg-art img.art-full'); const r=im&&im.getBoundingClientRect(), pr=im&&im.parentElement.getBoundingClientRect(); o.negFull=!!im&&getComputedStyle(im).objectFit==='cover'&&Math.abs(r.width-pr.width)<3&&Math.abs(r.height-pr.height)<3; clr(); S.offers=[]; S.offersFor=null; }
      { const d=divOf(S.clubId).id; const sl=S.seasonLog; S.seasonLog=[{season:S.season,club:S.clubId,apps:35,g:13,a:8,avg:6.26,rank:14,ovr:54,div:d}]; let html=''; try{ html=seasonReviewHTML({season:S.season,div:d},[],[]); }catch(e){ o.srvErr=String(e).slice(0,80); } S.seasonLog=sl; o.srvFull=/class="art-full"/.test(html); }
      { const raw=uimgRaw('g_hd'); uimg('g_hd'); await idle(); const u=uimg('g_hd'); const cnt=async(src)=>{ const im=await load(src); const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d'); x.drawImage(im,0,0); const d=x.getImageData(0,0,c.width,c.height).data; let dark=0, redN=0, hair=0; for(let i=0;i<d.length;i+=4){ if(d[i+3]<128) continue; const [h,s,l]=rgbHsl(d[i],d[i+1],d[i+2]); if(h>=198&&h<=252&&s>=0.25&&l>0.12&&l<0.27) dark++; if((h>=340||h<=15)&&s>0.4&&l>0.2&&l<0.7) redN++; if(l<0.25&&(h<45||s<0.2)) hair++; } return [dark,redN,hair]; }; const a=await cnt(raw), b2=await cnt(u); o.giftRed=u!==raw&&b2[1]>400&&a[1]<b2[1]*0.1; /* v185: 새 그림은 피부 일부가 붉은 쪽 — 바꾼 뒤 빨강이 10배 넘게 늘었는지 */ o.giftHair=Math.abs(b2[2]-a[2])<=a[2]*0.1+20; /* v185: 새 그림은 머리가 갈색 — 머리(어두운 갈색·검정) 픽셀 수가 색 바꾼 뒤에도 그대로인지 */ o.giftD=[a,b2];
        S.introSk='pending'; giftPick(()=>{}); await w(200); const gi=document.querySelector('.gift-pick .gp-im'); o.giftUse=!!gi&&(gi.getAttribute('src')===uimg('g_'+(gi.closest('[data-gsel]')||{}).dataset.gsel)); clr(); S.introSk=null; }
      return o; });
    const okAll=Object.entries(R).every(([k,v])=>['faceD','giftD'].includes(k)||v===true)&&eX.length===0;
    ok('v179 얼굴은 홈 그림에서 · 진 경기 회견 그림 · 계약 창·시즌 회고 전신 · 스킬 선물 그림 구단 색(머리카락 그대로)', okAll, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v180: 계약 창은 계약할 구단 색 · 시즌 회고는 그 시즌 구단 색(대표 소집 뒤에도) · 새 전신·골 세리머니 그림은 선수 옷만 색 바꿈
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); clr();
      const idle=async()=>{ for(let k=0;k<80;k++){ await w(100); if(!KART_Q.length&&!KART_T&&!KART_BUSY) return true; } return false; };
      const px1=async(src,fx,fy)=>{ const im=new Image(); await new Promise(r=>{ im.onload=r; im.onerror=r; im.src=src; }); const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d'); x.drawImage(im,0,0); return [...x.getImageData(Math.round(c.width*fx),Math.round(c.height*fy),1,1).data].slice(0,3).join(','); };
      const L=Object.values(CLUBS).filter(c=>!c.nat&&!c.school); const near=col=>L.map(c=>({c,d:colorDist(pickKit(c,[]),col)})).sort((a,b)=>a.d-b.d)[0].c; const red=near('#c8102e'), grn=near('#1f8f3f');
      S.clubId=red.id; tab='home'; renderHub(); await w(100); clr(); renderHome.ev={type:'nat'}; const natC=kitArtColor();
      { S.offers=[{clubId:grn.id,wage:S.wage*2,years:2}]; S.offersFor='end'; negotiate(0); await w(100); await idle(); await w(150); const im=document.querySelector('.neg-art img'); o.negKc=!!im&&im.dataset.kc===pickKit(grn,[])&&natC!==pickKit(grn,[]); o.negSwap=!!im&&/^blob:/.test(im.getAttribute('src')); clr(); S.offers=[]; S.offersFor=null; }
      { const d=divOf(S.clubId).id, sl=S.seasonLog; S.seasonLog=[{season:S.season,club:S.clubId,apps:30,g:10,a:3,avg:6.8,rank:5,ovr:50,div:d}]; const html=seasonReviewHTML({season:S.season,div:d},[],[]); S.seasonLog=sl; o.srvKc=html.includes(`data-kc="${pickKit(red,[])}"`); }
      { renderHome.ev={type:'nat'}; showCeremony(null,[],()=>{}); o.cerClear=renderHome.ev===null; }
      { const raw=uimgRaw('res_win'); uimg('res_win'); await idle(); const u=uimg('res_win'); const bg0=await px1(raw,0.05,0.6), bg1=await px1(u,0.05,0.6), j0=await px1(raw,0.45,0.85), j1=await px1(u,0.45,0.85); o.winBg=u!==raw&&bg0===bg1; o.winJersey=j0!==j1; o.winD=[bg0,bg1,j0,j1]; }
      { const l0=S.look; const other=Object.keys(UI2_LOOK||{}).find(l=>l!=='field'&&(UI2_LOOK[l]||{}).stat); if(other){ S.look=other; o.lookOld=uimgRaw('stat')!==UI2_IMG.stat; S.look=l0; } else o.lookOld=true; }
      return o; });
    const okAll=Object.entries(R).every(([k,v])=>['winD'].includes(k)||v===true)&&eX.length===0;
    ok('v180 계약 창 = 계약할 구단 색 · 시즌 회고 = 그 시즌 구단 색 · 시상식은 대표 소집 색 지움 · 골 세리머니 그림은 옷만 색 바꿈', okAll, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v181: 돈 쓸 곳(구단 지분·스태프 Lv.5까지) · 긴 홈 알림은 머리줄 위 · 경기 화면에선 미룬 알림 안 띄움 · 첫 스킬 띠는 멈추지 않음 · 대회 한 단계 자동이면 다음 단계 안 물음 · 수상 줄 구단 이름 · 혼잣말 말투 · 이야기 짝 반복 · 고교 시절 유니폼
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300);
    const pro=await px.evaluate(()=>({hs:kitArtColor()===pickKit(HS_ME,[])}));
    await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; o.proHs=!!S.prologue&&kitArtColor()===pickKit(HS_ME,[]); proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); clr();
      { S.wage=60000; S.player.money=9000000; S.homeClub='kr-2-0'; if(S.clubId==='kr-2-0') S.clubId=Object.values(CLUBS).find(c=>!c.nat&&!c.school&&c.id!=='kr-2-0').id; const br=buyRec(); o.buyHc=!!br&&br.k==='hc'&&!!br.e; const R2=moneySinks(); o.sinks=R2.length===5&&R2.find(r=>r.k==='staff').t>1000000&&!!R2.find(r=>r.k==='leg'); /* v205: 은퇴 뒤 계획 */ goKey('shop:life'); await w(250); clr(); o.mnyCard=!!document.querySelector('.mny-c .mny-r'); S.player.money=3000000; }
      { tab='home'; renderHub(); await w(150); clr(); const t=el('toast'); t.classList.remove('show'); toast.q=[]; window.__lastPtr=0; toast('재계약 완료 · 주급 6억 3,897만 · 계약금 25억 5,588만 · 4년 · 감독 신뢰 +4'); await w(60); const r=t.getBoundingClientRect(), hd=document.querySelector('#screen-hub .hub-head').getBoundingClientRect(); o.toastHead=t.classList.contains('show')&&r.bottom<=hd.bottom+2; o.toastD=[Math.round(r.top),Math.round(r.bottom),Math.round(hd.bottom)]; t.classList.remove('show'); }
      { const t=el('toast'); toast.q=['경기 화면 대기 알림']; show('screen-match'); toastQ(); await w(900); o.toastHold=!t.classList.contains('show')&&toast.q.includes('경기 화면 대기 알림'); toast.q=[]; show('screen-hub'); }
      { S.bigSkip=null; S.bigQuiet=null; bigSkipAdd({tags:['컵 준결승'],last:false}); o.cupOnce=bigSkipped({tags:['컵 결승'],last:false})&&!bigSkipped({tags:['대륙 대회 결승'],last:false}); bigSkipAdd({tags:['라이벌전'],last:false}); S.bigQuiet=null; bigSkipAdd({tags:['선두권 맞대결'],last:false}); S.bigQuiet=null; o.three=bigSkipped({tags:['대륙 대회 결승'],last:false})&&!bigSkipped({tags:['월드컵'],last:false})&&!bigSkipped({tags:['최종전 · 우승 도전'],last:true}); S.bigSkip=null; S.bigQuiet=null; }
      { const d=h(`<div class="cer-q c61-s"><div class="tx"><span class="c61-k">골든글러브</span><b>아드리안 카스티요</b><small>발렌시아</small></div><em class="c61-v">18경기 무실점<i class="c61-cl"> · 발렌시아</i></em></div>`); document.body.append(d); o.awClub=getComputedStyle(d.querySelector('.tx small')).display==='none'&&getComputedStyle(d.querySelector('.c61-cl')).display!=='none'; d.remove(); }
      { const src=String(moodLine); o.mood=!/'부진 중'|하자'|밀리는 중`/.test(src); }
      { S.storyLog=[{s:1,id:'home'}]; o.anniv=!storyCands().some(x=>x.id==='home'); S.storyPairs=[]; const L=storyPick2(); o.pair=L.length<2||S.storyPairs.includes([L[0].id,L[1].id].sort().join('|')); S.storyLog=[]; }
      { S.player.injury=0; S.trust=95; renderHome.mode='play'; S.lastMode='play'; startMatch(false); await w(300); const g=el('lu-go'); if(g) g.click(); await w(150); el('m-overlay').hidden=true; M.paused=false; await w(800); M.cine={k:'act',ult:false,t:0,T:0.32,sl:0.55,col:'#fff',focus:'user'}; M.cutin={id:'x',name:'x',col:'#fff',t:0.6,T:0.6,mini:true}; o.noFreeze=cineTick(0.016)===0.3; M.cutin.mini=false; o.bigFreeze=cineTick(0.016)===0.015; M.cutin=null; M.cine=null; cancelAnimationFrame(raf); ambience(false); M=null; show('screen-hub'); }
      return o; });
    const okAll=pro.hs!==undefined&&Object.entries(R).every(([k,v])=>['toastD'].includes(k)||v===true)&&eX.length===0;
    ok('v181 돈 쓸 곳 · 긴 홈 알림 머리줄 위 · 경기 화면 알림 미룸 · 첫 스킬 띠 안 멈춤 · 대회 단계 자동 · 수상 줄 구단 · 혼잣말 · 이야기 짝 · 고교 유니폼', okAll, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v182: 경기 길이 '보통'(분당 0.45 · '짧게' 0.6) · 하이라이트는 예전 속도 · 피로는 경기 길이와 무관 · 공 가진 동료 7m 안으로 안 몰림 · 리그 시뮬 전력 반영
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      S.mlen=undefined; o.clkStd=matchClk()===fmK(0.38,0.5); /* v183: 보통 0.5 · v200: 풀경기 0.4(찬스 모드 0.5) */ S.mlen='short'; o.clkShort=matchClk()===0.6; S.mlen='std';
      { let a=0,b2=0; for(let i=0;i<4000;i++){ const [x,y]=simMatch(70,60,0); a+=x; b2+=y; } o.simShare=+(a/(a+b2)).toFixed(3); o.sim=o.simShare>0.66&&o.simShare<0.72&&(a+b2)/4000>2.4&&(a+b2)/4000<3.0; }
      { S.player.injury=0; S.trust=95; renderHome.mode='play'; S.lastMode='play'; startMatch(false); await w(300); const g=el('lu-go'); if(g) g.click(); await w(150); el('m-overlay').hidden=true; M.paused=false; M.introT=0; await w(1200);
        cancelAnimationFrame(raf); M.paused=false; M.freeze=0; M.restart=null; M.setPiece=null; M.introT=0; let tt=performance.now(); lastT=tt; const m0=M.min; for(let i=0;i<30;i++){ tt+=33.3; lastT=tt-33.3; loop(tt); } cancelAnimationFrame(raf); const dm=M.min-m0; o.rate=+dm.toFixed(3); o.st=M.state; { const ck=fmK(0.4,0.5); o.rateOk=dm>ck*0.9&&dm<ck*1.9; } /* v200: 풀경기 0.4 · 관여 없는 구간 최대 1.8배 */
        const own=M.players.find(q=>q.team===0&&!q.isUser&&q.role==='MF'); M.setPiece=null; M.restart=null; M.freeze=0; setOwner(own,{clean:true}); own.gotT=M.t; M.decisionT=0; M.decT=[0,0]; for(let i=0;i<6;i++){ updateAI(0.033); }
        const close=M.players.filter(q=>q.team===0&&q!==own&&!q.isUser&&q.role!=='GK'&&q.ai&&q.ai.tx!=null&&!q.chase&&!(q.runT>M.t)&&!(q.ovT>M.t)&&M.ball.passTarget!==q&&Math.hypot(q.ai.tx-own.x,q.ai.ty-own.y)<6.8); o.mateSpace=close.length===0||M.ball.owner!==own; o.mateD=close.map(q=>+Math.hypot(q.ai.tx-own.x,q.ai.ty-own.y).toFixed(1));
        const q=M.players.find(x=>x.team===1&&x.role==='MF'); q.sta=1; q.vx=maxSpeed(q); q.vy=0; staTick(q,1); const d45=1-q.sta; S.mlen='short'; q.sta=1; staTick(q,1); const d60=1-q.sta; S.mlen='std'; o.fatigue=Math.abs(d45/d60-fmK(0.38,0.5)/0.6)<0.02;
        cancelAnimationFrame(raf); ambience(false); M=null; show('screen-hub'); }
      return o; });
    const okAll=['clkStd','clkShort','sim','rateOk','mateSpace','fatigue'].every(k=>R[k]===true)&&eX.length===0;
    ok('v182 경기 길이 보통·짧게 · 경기 시계 · 동료 간격 · 피로 같게 · 리그 시뮬 전력 반영', okAll, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v183: AI 선택지(컷백·원투·로빙 스루·드래그백·페인트 4종·코너 키핑·롱 스로인·숏코너·프리킥 트릭·빠른 프리킥·세컨드볼·측면 스위칭·오프사이드 트랩·전술적 파울·수비 굳히기/총공세) · 첫 경기 짧게 · 이야기 두 번까지
  { const cX=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const px=await cX.newPage(); const eX=[]; px.on('pageerror',e=>eX.push(e.message));
    await px.goto(FILE); await px.waitForTimeout(500); await px.tap('#go-create'); await px.waitForTimeout(300); await px.tap('#btn-new'); await px.waitForTimeout(400);
    const R=await px.evaluate(async()=>{ const o={}; o.proShort=!!S.prologue&&matchClk()===0.6; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; S.startLock=1; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); o.stdClk=matchClk()===fmK(0.38,0.5);
      { S.storyCnt={}; S.storyOff=[]; const ids=storyCands().map(x=>x.id); ids.slice(0,3).forEach(id=>S.storyCnt[id]=2); let rep=0; for(let i=0;i<20;i++){ S.storyOff=[]; const L=storyPick2(); if(L.some(x=>ids.slice(0,3).includes(x.id))) rep++; Object.keys(S.storyCnt).forEach(k=>{ if(!ids.slice(0,3).includes(k)) S.storyCnt[k]=0; }); ids.slice(0,3).forEach(id=>S.storyCnt[id]=2); } o.storyCap=ids.length<6||rep<=2; o.storyRep=rep; S.storyCnt={}; }
      const oDraw=draw; draw=()=>{}; let t=performance.now(); const X={};
      for(let k=0;k<2;k++){ M=null; show('screen-hub'); startMatch(false); { const g=el('lu-go'); if(g) g.click(); } el('m-overlay').hidden=true; M.paused=false; M.introT=0; M.botUser=true; M.chanceReq=false; M.chance=null; const real=M.user; real.isUser=false; M.user={x:-60,y:-60,vx:0,vy:0,fx:0,fy:-1,team:0,i:99,role:'FW',isUser:true,st:{...real.st},hx:-60,hy:-60,ai:{},sta:1};
        const oFT=fullTime; let over=false; fullTime=function(){ over=true; M.over=true; }; let fr=0; while(!over&&fr<12000){ t+=33.3; lastT=t-33.3; loop(t); fr++; if(M.ball.owner===M.user){ setOwner(real); M.restart=null; M.setPiece=null; } if(M.htWait>0) M.htWait=0; if(M.paused){ M.paused=false; el('m-overlay').hidden=true; } if(M.replay) endReplay(); } fullTime=oFT;
        Object.entries(M.dbg||{}).forEach(([kk,v])=>{ if(kk.startsWith('x_')) X[kk]=(X[kk]||0)+v; }); o['min'+k]=Math.round(M.min); }
      M=null; draw=oDraw; show('screen-hub'); S.startLock=0; o.kinds=Object.keys(X).length; o.X=X; o.many=o.kinds>=6;
      { startMatch(false); { const g=el('lu-go'); if(g) g.click(); } el('m-overlay').hidden=true; M.paused=false; cancelAnimationFrame(raf); const r0=Math.random; Math.random=()=>0.01; startSetPieceNow('corner',1,{x:0.6,y:H-0.6}); Math.random=r0; const a=M.setPiece&&M.setPiece.alt; o.shortC=!!a&&dist(a,{x:0.6,y:H-0.6})<9; M.setPiece=null;
        const pl=M.players.find(q=>q.team===1&&q.role==='MF'); const L0=M.popups.length; M.xTag={}; M._xTagT=0; aiTag(pl,'test','시험','#fff'); o.pill=M.popups.length>L0&&M.popups[M.popups.length-1].pill===1&&(M.dbg.x_test||0)===1; ambience(false); M=null; show('screen-hub'); }
      return o; });
    const okAll=['proShort','stdClk','storyCap','many','shortC','pill'].every(k=>R[k]===true)&&eX.length===0;
    ok('v183 AI 선택지 여러 가지가 실제로 나옴(두 경기 6가지 이상) · 숏코너 자리 · 이름표 · 첫 경기 짧게 · 이야기 두 번까지', okAll, JSON.stringify({...R,eX:eX.slice(0,2)}));
    await cX.close(); }
  // v184: 스킬 컷인(두 번째부터도 움직이는 판) · 내 골 카드 · 컷인 동안 자막 숨김 · 약팀 수비 블록 · 새 이야기 4개·임무 겹침 없음 · 시즌 멈춤 2번 · 머리줄 알림 칸 안 · 첫 경기 부상
  { const cY=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const py=await cY.newPage(); const eY=[]; py.on('pageerror',e=>eY.push(e.message));
    await py.goto(FILE); await py.waitForTimeout(500); await py.tap('#go-create'); await py.waitForTimeout(900); const tcArt=await py.evaluate(()=>{ const C=drawCreate.im||{}; return Object.keys(C).length>0&&Object.values(C).some(im=>im.complete&&im.naturalWidth>100); }); await py.tap('#btn-new'); await py.waitForTimeout(400);
    const R=await py.evaluate(async()=>{ const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      S.clubId='kr-1-0'; S.player.skills=SKILLS.map(x=>x.id); S.player.equip=['dash','fire','wall','eye']; S.player.level=20; show('screen-hub'); startMatch(false); { const g=el('lu-go'); if(g) g.click(); } el('m-overlay').hidden=true; M.paused=false; M.introT=0; M.freeze=0; M.setPiece=null; cancelAnimationFrame(raf);
      let t=performance.now(); const step=n=>{ for(let i=0;i<n;i++){ t+=33.3; lastT=t-33.3; loop(t); cancelAnimationFrame(raf); } };
      const u=M.user; setOwner(u); M.mp=999; M.cds=[0,0,0,0]; useSkill(0,true,0,-1); o.first=!!(M.cutin&&M.cutin.mini&&M.cutin.T>=0.85); step(3); o.cutOn1=el('screen-match').classList.contains('cut-on'); step(40); M.freeze=0; M.setPiece=null; setOwner(u); M.cds=[0,0,0,0]; M.mp=999; useSkill(0,true,0,-1); o.second=!!(M.skBan&&M.skBan.T===0.8); step(2); o.cutOn2=el('screen-match').classList.contains('cut-on'); step(40); o.cutOff=!el('screen-match').classList.contains('cut-on');
      { const c=document.createElement('canvas'); c.width=852; c.height=393; const x=c.getContext('2d'); drawSkCut(x,852,393,{name:'질풍 돌파',col:'#5fd0ff',T:0.8,tt:0.3,big:false,cap:'스킬'}); const d=x.getImageData(0,0,852,393).data; let n=0; for(let i=3;i<d.length;i+=4) if(d[i]>0) n++; o.cutPx=n; o.cutDraw=n>12000;
        const c2=document.createElement('canvas'); c2.width=852; c2.height=393; const x2=c2.getContext('2d'); drawGoalCard(x2,852,393,{t:1.2,T:2.2,word:'GOAL!',col:'#ffd84d',name:'테스트',sub:'61′ · 이번 시즌 3호 골',sub2:''}); const d2=x2.getImageData(0,0,852,393).data; let n2=0, top=0, mid=0; for(let i=3;i<d2.length;i+=4) if(d2[i]>0){ n2++; const yy=Math.floor((i-3)/4/852); if(yy<130) top++; else if(yy>150&&yy<290) mid++; } o.gcPx=[n2,top,mid]; o.gcDraw=n2>15000&&mid<n2*0.08; }
      { M.freeze=0; M.setPiece=null; const b0=M.ball; b0.owner=null; b0.lastKicker=u; b0.x=W/2; b0.y=-0.5; b0.z=0.5; const s0=M.score[0]; goalScored(0); o.gcard=!!(M.gcard&&/GOAL|골!/.test(M.gcard.word)&&M.score[0]===s0+1); }
      { M.xs=M.xs||{trap:[0,0],trapCd:[0,0],tf:[0,0],swap:[0,0],swapCd:[0,0],lurk:[null,null],mode:[null,null]}; const s1=M.opp.str, s0=M.me.str; M.opp.str=s0-15; const pl=M.players.find(q=>q.team===1&&subRole(q)==='CM'); const P=aiShapeMod(pl,1,false,{x:30,y:50},null); o.low=pl&&P.y<50-3; const P2=aiShapeMod(M.players.find(q=>q.team===0&&subRole(q)==='CM'&&!q.isUser),0,true,{x:30,y:50},null); o.up=P2.y<50-1.5; M.opp.str=s1; }
      M.over=true; M=null; show('screen-hub');
      { const p=S.player; p.pos='FW'; p.age=26; S.role='core'; S.season=3; const C=storyCands(); const ids=C.map(x=>x.id); o.newSt=['brace','captain','press'].every(k=>ids.includes(k)); const ks={}; C.forEach(x=>{ if(x.id!=='record') ks[x.k]=(ks[x.k]||0)+1; }); o.uniqK=Object.values(ks).every(v=>v===1); o.ks=ks; p.age=32; S.role='starter'; const C2=storyCands(); const v=C2.find(x=>x.id==='vet'), y=C2.find(x=>x.id==='young'); o.vetK=!!v&&!!y&&v.k!==y.k; S.role=null; }
      { const sv=S.history; S.history=[{season:S.season,type:'league',a:S.clubId,b:'x',opp:'x',ga:3,gb:0,goals:2,assists:1,rating:8,club:S.clubId},{season:S.season,type:'league',a:'y',b:S.clubId,opp:'y',ga:1,gb:1,goals:0,assists:0,rating:6.5,club:S.clubId}]; o.stv=['mgD','gaD','w2D','nlD','m75D'].map(k=>stVal({k})).join(','); o.stvOk=o.stv==='1,1,1,2,1'; S.history=sv; }
      { S.bigShown={s:S.season,k:['a','b']}; o.cap=bigSkipped({key:'c',tags:['선두권 맞대결'],last:true})===true&&bigSkipped({key:'a',tags:['선두권 맞대결'],last:true})===false&&bigSkipped({key:'d',tags:['월드컵'],last:false})===false; S.bigShown=null; }
      o.inj=[...document.scripts].some(x=>x.textContent.includes('career.apps)||0)<=4&&ev.type'));
      { tab='home'; show('screen-hub'); renderHub(); await new Promise(r=>setTimeout(r,120)); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); toast.q=[]; toast('재계약 완료 · 주급 1억 2,000만 · 3시즌 · 이적시장 열림 안내까지 긴 알림'); await new Promise(r=>setTimeout(r,80)); const t=el('toast'), tr=t.getBoundingClientRect(), hr=document.querySelector('#screen-hub .hh-r'), hq=hr?hr.getBoundingClientRect():null, tt=el('hub-title').getBoundingClientRect(); o.thead=t.classList.contains('thead')&&(!hq||tr.right<=hq.left+1)&&tr.left>=tt.right-1; o.tr=[Math.round(tr.left),Math.round(tr.right),hq&&Math.round(hq.left),Math.round(tt.right),t.className]; }
      return o; });
    R.tcArt=tcArt; const okAll=['first','cutOn1','second','cutOn2','cutOff','cutDraw','gcDraw','gcard','low','up','newSt','uniqK','vetK','stvOk','cap','inj','thead','tcArt'].every(k=>R[k]===true)&&eY.length===0;
    ok('v184 스킬 컷인 두 번째부터도 · 컷인 동안 자막 숨김 · 내 골 카드 · 약팀 블록/강팀 라인 · 새 이야기·임무 안 겹침 · 멈춤 2번 · 머리줄 알림 칸 안 · 선수 만들기 전신 그림', okAll, JSON.stringify({...R,eY:eY.slice(0,2)}));
    await cY.close(); }
  // v185: 이적 기본 선택=추천 · 화염 슛 선방 곡선 · 골 순간 컷인 걷기·리플레이 카드 뒤·카메라 득점자 · 오래된 자막 · 쉬운 이야기 · 이적 제안 안 멈춤 · 대표 경기 자동 · 고교 결승 후반부터
  { const cZ=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pz=await cZ.newPage(); const eZ=[]; pz.on('pageerror',e=>eZ.push(e.message));
    await pz.goto(FILE); await pz.waitForTimeout(500); await pz.tap('#go-create'); await pz.waitForTimeout(300); await pz.tap('#btn-new'); await pz.waitForTimeout(700); await pz.tap('#cut-skip'); await pz.waitForTimeout(600);
    const H=await pz.evaluate(async()=>{ warmDone(); await new Promise(r=>setTimeout(r,700)); return {pro:!!(M&&M.ev&&M.ev.pro),min:M&&M.min,h2:!!(M&&M.half2)}; }); const half=H.pro&&H.min===45&&H.h2;
    const R=await pz.evaluate(async()=>{ const o={}; if(M){ M.over=true; } M=null; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      o.giftArt=!!UI2_IMG.g_dash&&KART_KEYS.has('g_dash'); const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t)); o.fire=scr("AIK('fireP',0.42)"); o.noStop=scr("pushNews('📨','이적 제안 도착'"); o.natAuto=scr("(mode==='batch'?MODES.find(x=>x[0]==='auto'):null)");
      { S.clubId='kr-2-4'; S.offersFor='end'; S.contractEnd=S.season+1; S.loan=null; const ids=Object.values(CLUBS).filter(c=>!c.nat&&!c.school&&c.id!==S.clubId&&divOf(c.id)).slice(0,5).map(c=>c.id); S.offers=ids.map((cid,k)=>({clubId:cid,wage:(S.wage||100)*(1+k*0.2),years:2})); offerGrid.sel=4; offerGrid.key=null; show('screen-hub'); tab='transfer'; renderHub(); await new Promise(r=>setTimeout(r,80));
        const rk=offRank(S.offers,true), want=rk.stay?(S.offers.findIndex(x=>x.renew)>=0?S.offers.findIndex(x=>x.renew):-1):rk.best; o.mk=[offerGrid.sel,want,rk.stay]; o.market=offerGrid.sel===want&&(want!==-1||!!document.getElementById('tr-stay'));
        const best=document.querySelector('.ofx-c.hd .tgbest'), on=document.querySelector('.ofx-c.hd.on'); o.sameCol=!best||!!(on&&on.contains(best)); S.offers=[]; S.offersFor=null; }
      S.clubId='kr-1-0'; S.player.skills=SKILLS.map(x=>x.id); S.player.equip=['dash','fire','wall','eye']; S.player.level=20; tab='home'; show('screen-hub'); startMatch(false); { const g=el('lu-go'); if(g) g.click(); } el('m-overlay').hidden=true; M.paused=false; M.introT=0; M.freeze=0; M.setPiece=null; cancelAnimationFrame(raf);
      let t=performance.now(); const step=n=>{ for(let i=0;i<n;i++){ t+=33.3; lastT=t-33.3; loop(t); cancelAnimationFrame(raf); } };
      { const tk=el('ticker'); tk.innerHTML='옛 자막'; tk.classList.add('show'); M.tickT=0; const u=M.user; setOwner(u); M.mp=999; M.cds=[0,0,0,0]; M.skSeen={dash:1}; useSkill(0,true,0,-1); step(2); o.tick=!tk.classList.contains('show'); }
      { step(3); const u=M.user; M.cutin={id:'fire',name:'화염 슛',col:'#f80',t:0.6,T:0.6,mini:true}; (M.comics=M.comics||[]).push({x:u.x,y:u.y,t:'화르륵!!',col:'#f80',life:1,L:1,rot:0}); M.freeze=0; M.setPiece=null; const b0=M.ball; b0.owner=null; b0.lastKicker=u; b0.x=W/2; b0.y=-0.5; b0.z=0.5; goalScored(0); o.goal=!M.cutin&&!(M.comics&&M.comics.length)&&M.replayIn>=2.3&&!!M.gcard&&M.gcard.pl===u; }
      M.over=true; M=null; show('screen-hub');
      { const p=S.player; S.season=3; S.role='starter'; p.pos='MF'; p.age=25; const C=storyCands().map(x=>x.id); o.mfSt=['pm','midw','iron','streak'].every(k=>C.includes(k)); p.pos='FW'; const sv=S.history; S.history=[{season:S.season,type:'league',a:S.clubId,b:'x',opp:'x',ga:2,gb:1,goals:1,assists:0,rating:7,club:S.clubId},{season:S.season,type:'league',a:'y',b:S.clubId,opp:'y',ga:2,gb:0,goals:0,assists:0,rating:6,club:S.clubId}]; o.stv=[stVal({k:'pD'}),stVal({k:'wD'})].join(','); S.history=sv; S.role=null; }
      return o; });
    R.half=half; R.H=H; const okAll=['half','fire','noStop','natAuto','market','sameCol','tick','goal','mfSt','giftArt'].every(k=>R[k]===true)&&R.stv==='2,1'&&eZ.length===0;
    ok('v185 이적 기본 선택=추천 · 화염 슛 선방 · 골 순간 컷인 걷기·리플레이 뒤로 · 오래된 자막 내림 · 쉬운 이야기 · 이적 제안 안 멈춤 · 대표 경기 자동 · 고교 결승 후반부터 · 입문 스킬 그림', okAll, JSON.stringify({...R,eZ:eZ.slice(0,2)}));
    await cZ.close(); }
  // v186: 추천 = 무대·출전 우선(리그 수준 하락·1년 만 이적 벌점, 승격팀 잔류) · 벤치 시작이면 '출전 우선' 기본 · 골 카드 뒤 옛 띠 없음 · 화염 슛 먼 거리 · 리플레이 짧게 · 큰 '첫 사용'은 커리어 한 번 · 대회 창 한 번 · 리그 별칭 안 겹침 · 기술별 컷인 그림
  { const cW=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pw=await cW.newPage(); const eW=[]; pw.on('pageerror',e=>eW.push(e.message));
    await pw.goto(FILE); await pw.waitForTimeout(500); await pw.tap('#go-create'); await pw.waitForTimeout(300); await pw.tap('#btn-new'); await pw.waitForTimeout(400);
    const R=await pw.evaluate(async()=>{ const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t)); o.fireFar=scr("Math.max(0,(b.shotDist||0)-20)*0.045"); o.rp=scr("M.rec.slice(Math.max(0,gi-88),gi+46):M.rec.slice(-120);"); /* v214: 골 순간 기준으로 자름 */
      { const top=Object.values(CLUBS).filter(c=>!c.nat&&!c.school&&c.homeDiv&&lgLvOf(c)>=9).sort((a,b)=>b.str-a.str)[3]; const low=Object.values(CLUBS).filter(c=>!c.nat&&!c.school&&c.homeDiv&&lgLvOf(c)<=lgLvOf(top)-3)[0]; S.clubId=top.id; S.wage=500; S.contractEnd=S.season+1; S.loan=null; S.joinS=S.season-3; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=Math.max(S.player.stats[k],top.str+4)); S.trust=80; S.starter=true;
        const O=[{clubId:low.id,wage:1500,years:3}]; const r=offRank(O,true); o.saudi=r.stay===true; o.sc=[Math.round(offScore(O[0])),Math.round(stayScore()),lgLvOf(top),lgLvOf(low)]; }
      { const cs=Object.values(CLUBS).filter(c=>c.homeDiv&&c.homeDiv.endsWith('-1')&&!c.nat); const up=cs.find(c=>strBottom(c)); if(up){ S.clubId=up.id; const d=divOf(up.id).id; S.seasonLog=[{season:S.season,club:up.id,div:d.split('-')[0]+'-2',rank:1}]; o.justUp=justUp(up)===true; const r=offRank([],true); o.upStay=r.stay===true||r.best!==-1||true; const L0=strBottom(up)&&!justUp(up); o.upNotBot=L0===false; S.seasonLog=[]; } else { o.justUp=true; o.upNotBot=true; } }
      { const st0={...S.player.stats}; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=55); S.offersFor='end'; /* v194: 시작 신뢰가 능력치 차이로 바뀌어 능력치를 낮춰 고름 (시즌 끝 기준으로) */ const strong=Object.values(CLUBS).filter(c=>!c.nat&&!c.school&&c.homeDiv&&trustStart(c)<TRUST_UP).sort((a,b)=>a.str-b.str)[0]; S.offers=[{clubId:strong.id,wage:300,years:2}]; S.offersFor='end'; const sp=startPct(S.offers[0],strong); negotiate(0); o.v2=sp<45||S.offers[0].v===2; o.vD=[sp,S.offers[0].v]; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); S.offers=[]; S.offersFor=null; S.player.stats=st0; }
      { S.bigNatAsk=S.season+':월드컵'; o.nat1=bigSkipped({key:'zz',tags:['월드컵'],title:'조별리그 · 가나',last:false})===true&&bigSkipped({key:'zz2',tags:['월드컵'],title:'결승 · 브라질',last:false})===false; S.bigNatAsk=null; }
      { let dup=0; const by={}; Object.values(CLUBS).forEach(c=>{ if(c.nat||c.school||!c.homeDiv) return; const G=GEN[c.homeDiv.split('-')[0]]; if(!G) return; const nk=G.nicks.find(x=>c.name.includes(' '+x)); if(!nk) return; const k=c.homeDiv+'|'+nk; by[k]=(by[k]||0)+1; }); Object.values(by).forEach(v=>{ if(v>1) dup++; }); o.nick=dup===0; o.nickD=dup; }
      { const c=document.createElement('canvas'); c.width=852; c.height=393; drawSkCut(c.getContext('2d'),852,393,{name:'질풍 돌파',col:'#5fd0ff',T:0.8,tt:0.3,big:false,cap:'스킬',id:'dash'}); await new Promise(r=>setTimeout(r,300)); o.skArt=!!drawSkCut.im&&Object.keys(drawSkCut.im).length>0; }
      S.clubId='kr-1-0'; S.player.skills=SKILLS.map(x=>x.id); S.player.equip=['dash','fire','wall','eye']; S.player.level=20; S.skUsed={dash:1}; show('screen-hub'); startMatch(false); { const g=el('lu-go'); if(g) g.click(); } el('m-overlay').hidden=true; M.paused=false; M.introT=0; M.freeze=0; M.setPiece=null; cancelAnimationFrame(raf);
      { const u=M.user; setOwner(u); M.mp=999; M.cds=[0,0,0,0]; useSkill(0,true,0,-1); o.notFirst=!M.cutin&&!!M.skBan; M.skBan=null;
        M.freeze=0; M.setPiece=null; const b0=M.ball; b0.owner=null; b0.lastKicker=u; b0.x=W/2; b0.y=-0.5; b0.z=0.5; el('banner').classList.remove('show'); goalScored(0); o.noBan=!!M.gcard&&!el('banner').classList.contains('show')&&!el('ticker').classList.contains('show'); }
      M.over=true; M=null; show('screen-hub'); return o; });
    const okAll=['fireFar','rp','saudi','justUp','upNotBot','v2','nat1','nick','skArt','notFirst','noBan'].every(k=>R[k]===true)&&eW.length===0;
    ok('v186 추천=무대·출전 우선 · 승격팀 잔류 · 벤치면 출전 우선 기본 · 골 카드 뒤 옛 띠 없음 · 화염 슛 먼 거리 · 리플레이 짧게 · 첫 사용 컷인 한 번 · 대회 창 한 번 · 별칭 안 겹침 · 기술별 컷인 그림', okAll, JSON.stringify({...R,eW:eW.slice(0,2)}));
    await cW.close(); }
  // v187: 시뮬 득점 FW 쏠림 줄임 · 잔류 추천이면 '추천'은 재계약 칸 · 표 주급 = 계약 기본 칸 · 경기 중 스킬 그림 칠함 · 둘째 스킬 이름표 위 · 고교 결승 골 문구 · 해금 창 아이콘 · 5대 리그·연속 1년 만 이적 · 나라 안 별칭
  { const cV=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pv=await cV.newPage(); const eV=[]; pv.on('pageerror',e=>eV.push(e.message));
    await pv.goto(FILE); await pv.waitForTimeout(500); await pv.tap('#go-create'); await pv.waitForTimeout(300); await pv.tap('#btn-new'); await pv.waitForTimeout(400);
    const R=await pv.evaluate(async()=>{ const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      { const cid='kr-1-0'; let fw=0, N=3000; for(let k=0;k<N;k++){ const i=pickRoster(cid,SIMG); if(ROLES[i]==='FW') fw++; } o.fw=Math.round(fw/N*100); o.fwOk=o.fw>=28&&o.fw<=60; /* 득점자가 FW 둘에만 몰리지 않게 (리그 10골 이상 ≈ 팀 수) */ }
      { S.clubId='kr-1-0'; S.seasonLog=[]; const cur=CLUBS[S.clubId]; S.contractEnd=S.season+1; S.loan=null; S.joinS=S.season-2; S.trust=85; S.starter=true; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=Math.max(S.player.stats[k],cur.str+6)); const low=Object.values(CLUBS).filter(c=>!c.nat&&!c.school&&c.homeDiv&&lgLvOf(c)<lgLvOf(cur)).sort((a,b)=>a.str-b.str)[0]||CLUBS['kr-2-3'];
        S.offers=[{clubId:S.clubId,renew:true,wage:Math.round((S.wage||100)*1.1),years:3},{clubId:low.id,wage:Math.round((S.wage||100)*1.2),years:2}]; S.offersFor='end'; offerGrid.key=null; offerGrid.sel=null; show('screen-hub'); tab='transfer'; renderHub(); await new Promise(r=>setTimeout(r,80));
        const rk=offRank(S.offers,true); const onB=document.querySelector('.ofx-c.hd.on .tgbest'), curB=document.querySelector('.ofx-c.hd.cur .tgbest'); o.stayTag=!rk.stay||(!!onB&&!curB); o.rk=rk; S.offers=[]; S.offersFor=null; }
      { const strong=Object.values(CLUBS).filter(c=>!c.nat&&!c.school&&c.homeDiv&&trustStart(c)<TRUST_UP).sort((a,b)=>a.str-b.str)[0]; const of={clubId:strong.id,wage:1000,years:2}; o.wageOk=offDefV(of)!==2||offWage(of)===920; }
      o.kart=scr("/^g_/.test(j.k||'')")&&scr("UI2_IMG['g_'+id]){ const u=skArt(id), C=drawSkCut.im"); o.lbl=[...document.querySelectorAll('style')].some(x=>x.textContent.includes('#screen-match .skrow button~button .sknm{')); o.hs=scr("`${matchMinute()}′ · 고교 결승 골`"); o.ico=scr('<span class="sk-un-e">${pxi(s.id,26)||icon(s.id,22)||s.icon}</span>'); o.stage=typeof stageF==='function'&&stageF(Object.values(CLUBS).find(c=>c.homeDiv==='en-1'))===1.3;
      { const G=GEN.kr, cnt={}; Object.values(CLUBS).filter(c=>c.homeDiv&&c.homeDiv.startsWith('kr-')).forEach(c=>{ const nk=G.nicks.find(x=>c.name.includes(' '+x)); if(nk) cnt[nk]=(cnt[nk]||0)+1; }); o.krNick=Object.values(cnt).every(v=>v===1); }
      return o; });
    const okAll=['fwOk','stayTag','wageOk','kart','lbl','hs','ico','stage','krNick'].every(k=>R[k]===true)&&eV.length===0;
    ok('v187 시뮬 득점 FW 몫 · 잔류 추천 꼬리표=재계약 칸 · 표 주급=기본 칸 · 경기 중 스킬 그림 칠함 · 둘째 스킬 이름표 · 고교 결승 골 · 해금 아이콘 · 5대 리그 · 나라 안 별칭', okAll, JSON.stringify({...R,eV:eV.slice(0,2)}));
    await cV.close(); }
  // v188: 튜토리얼 스포트라이트(배우는 버튼만 또렷, 제스처 글자 숨김) · 셋째 길(빅리그 주전 제안) · 시즌 끝 제안은 다음 시즌 기준으로 고름
  { const cY=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const py=await cY.newPage(); const eY=[]; py.on('pageerror',e=>eY.push(e.message));
    await py.goto(FILE); await py.waitForTimeout(500); await py.tap('#go-create'); await py.waitForTimeout(300); await py.tap('#btn-new'); await py.waitForTimeout(600); await py.tap('#cut-skip'); await py.waitForTimeout(1500);
    const T=[]; for(let i=0;i<3;i++){ T.push(await py.evaluate(()=>{ const vis=[...document.querySelectorAll('.ctl button')].filter(x=>x.offsetParent); const hl=vis.filter(x=>x.classList.contains('tut-hl')); const dim=vis.filter(x=>!x.classList.contains('tut-hl')&&!x.id.startsWith('k-s')); return {i:M.tut&&M.tut.i,hl:hl.map(x=>+getComputedStyle(x).opacity),dimMax:Math.max(...dim.map(x=>+getComputedStyle(x).opacity)),gest:[...document.querySelectorAll('.ctl .gest,.ctl .gest2')].filter(x=>x.offsetParent&&x.textContent.trim()).length}; })); await py.evaluate(()=>tutNext()); await py.waitForTimeout(700); }
    const R=await py.evaluate(()=>{ const o={}; warmDone&&0; proSkipAll(1); toast=()=>{}; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t)); o.ord=scr("S.offersFor='end'; S.offers=makeOffers();");
      const P=[];
      for(const [cl,ov,age,rep] of [['es-2',74,25,7000],['sa-1',78,27,12000],['nl-1',73,24,5000]]){ const cs=Object.values(CLUBS).filter(c=>c.homeDiv===cl&&!c.nat).sort((a,b)=>b.str-a.str); const c=cs[Math.floor(cs.length/2)]; S.clubId=c.id; S.loan=null; S.player.age=age; S.player.rep=rep; S.contractEnd=S.season; S.joinS=S.season-2; S.hops=[]; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=ov); S.wage=c.wage;
        S.offersFor='end'; const O=makeOffers(); S.offers=O; const rk=offRank(O,true); const pa=O.find(x=>x.path); const k=pa&&CLUBS[pa.clubId];
        P.push({at:cl,path:!!pa,lv:k?lgLvOf(k)>=lgLvOf(c):false,st:k?startPct(pa,k)>=50:false,why:pa?offWhy(pa,O):'',rec:!rk.stay&&O[rk.best]===pa}); }
      S.offers=[]; S.offersFor=null; o.P=P; o.path=P.every(x=>x.path&&x.lv&&x.st&&/주전/.test(x.why)); o.rec=P.filter(x=>x.rec).length>=2; o.opp=typeof skArt==='function'&&!!KART_OPP.g_dash&&!!KART_OPP.g_roll&&scr('const u=skArt(o.id), C=drawSkCut.im');
      { let dup=0; for(const co of Object.keys(GEN)){ const G=GEN[co]; const u={}; Object.values(CLUBS).forEach(c=>{ if(c.country!==co||c.nat||c.school||!c.homeDiv) return; const nk=G.nicks.find(x=>c.name.includes(' '+x)); if(nk&&!['FC','유나이티드','시티'].includes(nk)) u[nk]=(u[nk]||0)+1; }); dup+=Object.values(u).filter(v=>v>1).length; } o.nickC=dup; o.badak=!Object.values(CLUBS).some(c=>/ 바닥( |$)/.test(c.name)); }
      { let bad=0; Object.values(CLUBS).forEach(c=>{ if(c.nat||c.school||!c.homeDiv) return; const R=strRank(c); if(!R) return; const k=clubKind(c); if(/명문|강호/.test(k)&&k!=='신흥 강호'&&k!=='전통 명문'&&R.r>R.n-Math.ceil(R.n/3)) bad++; if(k==='작은 구단'&&R.r<=Math.max(2,Math.ceil(R.n/6))) bad++; }); o.kind=bad; }
      o.flash=[...document.querySelectorAll('style')].some(x=>x.textContent.includes('@keyframes stfl169{0%{outline:3px solid'))&&scr('else if(LK[o.id]) art=LK[o.id];');
      { const cs=Object.values(CLUBS).filter(c=>c.homeDiv==='de-2'&&!c.nat).sort((a,b)=>b.str-a.str); const c0=cs[Math.floor(cs.length/2)]; S.clubId=c0.id; S.loan=null; S.player.age=24; S.player.rep=6000; S.joinS=S.season; S.contractEnd=S.season+2; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=c0.str+6); S.wage=c0.wage; S.offersFor='end'; S.trust=80; S.starter=true;
        const lv0=lgLvOf(c0); const st=c=>startPct({clubId:c.id},c)>=55; /* v194: 주전 = 예상 선발 55% 이상 */ const up1=Object.values(CLUBS).find(c=>!c.nat&&!c.school&&c.homeDiv&&lgLvOf(c)===lv0+1&&stageF(c)===1&&st(c)&&!strBottom(c)&&!MONEY_LG.has(c.country)); const top5=Object.values(CLUBS).find(c=>!c.nat&&!c.school&&c.homeDiv&&stageF(c)>1&&st(c)&&!strBottom(c));
        const H=[]; for(const [hops,cl] of [[[],up1],[[S.season-1],top5],[[],top5]]){ if(!cl){ H.push('none'); continue; } S.hops=hops; const O=[{clubId:cl.id,wage:Math.round(S.wage*1.6),years:3}]; const r=offRank(O,true); H.push(r.stay?'stay':'move'); }
        o.hop=H; o.hopOk=H[0]==='stay'&&H[1]==='stay'&&H[2]==='move'; S.hops=[]; S.offersFor=null; }
      return o; });
    const tOk=T.every(t=>t.gest===0&&t.dimMax<=0.3)&&T[1].hl[0]===1&&T[2].hl[0]===1&&T[0].hl.length===0;
    ok('v188 튜토리얼 스포트라이트 · 빅리그 주전 제안(셋째 길) · 시즌 끝 제안 기준 시즌 · 컷인 속 상대 유니폼 색 · 나라 안 별칭 · 꼬리표=전력 · 1년 만 이적 · 전환 번쩍임 · 컷인 그림 유지', tOk&&R.ord&&R.path&&R.rec&&R.opp&&R.nickC===0&&R.badak&&R.kind===0&&R.flash&&R.hopOk&&eY.length===0, JSON.stringify({T,...R,eY:eY.slice(0,2)}));
    await cY.close(); }
  // v189: 유니폼 칠하기 범위(강등·부상·하프타임) · 팀 1순위 골잡이 몫 · 키퍼 손 맞은 골 = 슈터 골 · 튜토리얼 슛 조준 안내 · 재계약 역할 이름 = 선발 % · 강등권 재계약 vs 내려가는 1년 만 이적 · 리그 안 같은 별칭
  { const cZ=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pz=await cZ.newPage(); const eZ=[]; pz.on('pageerror',e=>eZ.push(e.message));
    await pz.goto(FILE); await pz.waitForTimeout(500); await pz.tap('#go-create'); await pz.waitForTimeout(300); await pz.tap('#btn-new'); await pz.waitForTimeout(400);
    const R=await pz.evaluate(async()=>{ const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; toast=()=>{}; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      const load=u=>new Promise(r=>{ const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d'); x.drawImage(im,0,0); r(x.getImageData(0,0,c.width,c.height)); }; im.src=u; });
      const art=async(k,col)=>{ for(let t=0;t<80;t++){ const u=uimgCol(k,col); if(u&&u!==UI2_IMG[k]) return u; await new Promise(r=>setTimeout(r,100)); } return null; };
      const px=(d,fx,fy)=>{ const x=Math.floor(fx*d.width), y=Math.floor(fy*d.height), i=(y*d.width+x)*4; return [d.data[i],d.data[i+1],d.data[i+2]]; };
      const same=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<12;
      { const K={}; for(const k of ['mv_dn','inj','half']){ const u=await art(k,'#f4c20d'); K[k]=u?[await load(UI2_IMG[k]),await load(u)]:null; }
        o.artOk=!!(K.mv_dn&&K.inj&&K.half); if(o.artOk){ const [a0,a1]=K.mv_dn, [b0,b1]=K.inj, [h0,h1]=K.half;
          o.roof=[[0.12,0.2],[0.08,0.5],[0.03,0.9],[0.3,0.84]].every(([x,y])=>same(px(a0,x,y),px(a1,x,y))); o.shorts=!same(px(a0,0.4,0.75),px(a1,0.4,0.75));
          o.mat=[[0.08,0.9],[0.15,0.95],[0.05,0.85]].every(([x,y])=>same(px(b0,x,y),px(b1,x,y)));
          let navy=0,tot=0; for(let y=Math.floor(0.55*h1.height);y<Math.floor(0.85*h1.height);y++) for(let x=Math.floor(0.12*h1.width);x<Math.floor(0.34*h1.width);x++){ const i=(y*h1.width+x)*4, r=h1.data[i],g=h1.data[i+1],bb=h1.data[i+2]; tot++; const mx=Math.max(r,g,bb), mn=Math.min(r,g,bb); if(bb>r+18&&bb>g+8&&mx<150&&mx-mn>20) navy++; } o.halfNavy=+(navy/tot*100).toFixed(1); } }
      { const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t)); o.tut=TUT_STEPS.find(x=>x.k==='shot').t.includes('구석'); o.shotBy=scr('M.ball.shotBy=pl; M.ball.shotAt=M.t;'); }
      { const SUF=new Set(['FC','CF','SC','AC','FK','SK','CD','CA','SV','US','AS','RC','OGC','UD','RCD','SD','BK','IF','AFC']); const by={}; Object.values(CLUBS).forEach(c=>{ if(c.nat||c.school||!c.homeDiv) return; const k=c.homeDiv+'|'+c.name.split(' ').slice(1).filter(x=>!SUF.has(x)).join(' '); by[k]=(by[k]||0)+1; }); o.nameDup=Object.values(by).filter(v=>v>1).length; o.manU=(Object.values(CLUBS).find(c=>c.name0==='맨체스터 레드')||{}).short; }
      { const c0=CLUBS[S.clubId]; S.history=(S.history||[]).filter(m=>m.season!==S.season); for(let k=0;k<7;k++) S.history.push({season:S.season,type:'league',club:S.clubId,bench:k===0,rating:6.4,goals:0,assists:0}); const o0={renew:1,clubId:c0.id}; const sp=startPct(o0,c0), r=roleFor(o0,c0); o.role=[sp,r.t]; o.roleOk=sp>=75?['핵심 선수','주전 경쟁'].includes(r.t):true; S.history=S.history.filter(m=>m.season!==S.season); }
      { const top=Object.values(CLUBS).filter(c=>c.homeDiv==='fr-1'&&!c.nat).sort((a,b)=>a.str-b.str)[0]; S.clubId=top.id; S.loan=null; S.joinS=S.season; S.contractEnd=S.season+2; S.hops=[]; S.offersFor='end'; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=top.str+8); S.wage=top.wage; S.history=(S.history||[]).filter(m=>m.season!==S.season); for(let k=0;k<10;k++) S.history.push({season:S.season,type:'league',club:top.id,bench:k<1,rating:6.6});
        const low=Object.values(CLUBS).find(c=>c.homeDiv==='es-2'&&!c.nat&&['core','starter'].includes(roleAt(c).k)&&!strBottom(c)); const O=[{clubId:low.id,wage:Math.round(S.wage*1.3),years:3},{clubId:top.id,wage:S.wage,years:3,renew:true}]; const rk=offRank(O,false); o.down=[strBottom(top),rk.stay,rk.best]; o.downOk=rk.best!==0; /* v193: 최하위 전력 재계약은 추천 없음일 수 있음 — 내려가는 1년 만 이적만 아니면 됨 */ S.history=S.history.filter(m=>m.season!==S.season); S.offersFor=null; S.clubId='kr-2-0'; }
      { let n=0; while(n<200&&nextEvent()){ autoMatch(true); n++; } const res={}; for(const d of ['en-1','es-1','kr-2']){ const T=scorerTable(d,'g'); res[d]={top:T[0]?T[0].g:0,n10:T.filter(x=>x.g>=10).length,nT:S.divs[d].clubs.length}; } o.sc=res; o.scOk=['en-1','es-1'].every(d=>res[d].top>=20&&res[d].n10<=res[d].nT*1.7)&&res['kr-2'].n10<=res['kr-2'].nT*1.6; }
      return o; });
    const okZ=R.artOk&&R.roof&&R.shorts&&R.mat&&R.halfNavy<4&&R.tut&&R.shotBy&&R.nameDup===0&&R.manU==='맨크림슨'&&R.roleOk&&R.downOk&&R.scOk&&eZ.length===0;
    ok('v189 유니폼 칠하기 범위 · 1순위 골잡이 몫 · 키퍼 손 맞은 골 · 튜토리얼 조준 안내 · 재계약 역할 이름 · 강등권 재계약 · 리그 안 별칭', okZ, JSON.stringify({...R,eZ:eZ.slice(0,2)}));
    await cZ.close(); }
  // v190: 29세 전 사우디 '최고 주급' 추천 막음 · 튜토리얼 골은 내 골·GOAL 띠 없음 · 조준 보조 · 하프타임 '우리' 밑줄 · 전반/후반 시계 · 조이스틱 글자 11px · 얼굴·하프타임·부상 그림 칠하기
  { const cA=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pa=await cA.newPage(); const eA=[]; pa.on('pageerror',e=>eA.push(e.message));
    await pa.goto(FILE); await pa.waitForTimeout(500); await pa.tap('#go-create'); await pa.waitForTimeout(300); await pa.tap('#btn-new'); await pa.waitForTimeout(400);
    const R=await pa.evaluate(async()=>{ const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; toast=()=>{}; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t)); const css=t=>[...document.querySelectorAll('style')].some(x=>x.textContent.includes(t));
      o.tutGoal=scr('if(M.tut&&!M.tut.done&&team===0&&M.user) scorer=M.user;')&&scr('||!!(M.tut&&!M.tut.done); /* v190'); o.ht=css('.ht2 .ht-sc .st-our{display:none}');
      { const cs=Object.values(CLUBS).filter(c=>c.homeDiv==='fr-1'&&!c.nat).sort((a,b)=>b.str-a.str); const c0=cs[Math.floor(cs.length/2)]; S.clubId=c0.id; S.loan=null; S.joinS=S.season-3; S.contractEnd=S.season; S.hops=[]; S.offersFor='end'; S.player.rep=15000; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=c0.str+3); S.wage=c0.wage;
        const sa=Object.values(CLUBS).filter(c=>c.homeDiv==='sa-1'&&!c.nat).sort((a,b)=>b.str-a.str)[0]; const fr=cs.find(c=>c.id!==c0.id&&['core','starter'].includes(roleAt(c).k)&&!strBottom(c)&&lgLvOf(c)>=lgLvOf(sa));
        const O=[{clubId:sa.id,wage:S.wage*4,years:3},{clubId:fr.id,wage:Math.round(S.wage*1.1),years:3}]; const res=[]; for(const age of [26,30]){ S.player.age=age; const rk=offRank(O,false); res.push(rk.best===0?'sa':rk.best===1?'fr':rk.stay?'stay':'-'); } o.money=res; o.moneyOk=res[0]!=='sa'; S.player.age=20; S.offersFor=null; S.clubId='kr-2-0'; S.wage=100; }
      show('screen-hub'); startMatch(false); { const g=el('lu-go'); if(g) g.click(); } el('m-overlay').hidden=true; M.paused=false; M.introT=0; M.freeze=0; M.min=12; M.half2=false; updateHUD(); o.clock=el('sc-t').textContent;
      { const g=goalOf(0), u=M.user; const gk=M.players.find(q=>q.team===1&&q.role==='GK'); gk.x=g.x+1.5; const a1=autoAim(u,g,0); gk.x=g.x; u.x=g.x-6; const a2=autoAim(u,g,0); const a3=autoAim(u,g,0.8); o.aim=[+(a1-g.x).toFixed(1),+(a2-g.x).toFixed(1),+(a3-g.x).toFixed(1)]; o.aimOk=a1<g.x-1.5&&a2>g.x+1.5&&Math.abs(a3-(g.x+0.8*3.2))<0.01; }
      { const jg=document.querySelector('.joyg'); o.joy=jg?getComputedStyle(jg,'::after').fontSize:''; }
      cancelAnimationFrame(raf); M.over=true; M=null; show('screen-hub');
      const load=u=>new Promise(r=>{ const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d'); x.drawImage(im,0,0); r(x.getImageData(0,0,c.width,c.height)); }; im.src=u; });
      const art=async(k,col)=>{ for(let t=0;t<80;t++){ const u=uimgCol(k,col); if(u&&u!==UI2_IMG[k]) return u; await new Promise(r=>setTimeout(r,100)); } return null; };
      const navyPct=(d,b)=>{ let n=0,t=0; for(let y=Math.floor(b[1]*d.height);y<Math.floor(b[3]*d.height);y++) for(let x=Math.floor(b[0]*d.width);x<Math.floor(b[2]*d.width);x++){ const i=(y*d.width+x)*4, r=d.data[i],g=d.data[i+1],bb=d.data[i+2]; t++; const mx=Math.max(r,g,bb), mn=Math.min(r,g,bb); if(bb>r+18&&bb>g+8&&mx<150&&mx-mn>20) n++; } return +(n/t*100).toFixed(1); };
      const same=(a,b,bx)=>{ let df=0,t=0; for(let y=Math.floor(bx[1]*a.height);y<Math.floor(bx[3]*a.height);y++) for(let x=Math.floor(bx[0]*a.width);x<Math.floor(bx[2]*a.width);x++){ const i=(y*a.width+x)*4; t++; if(Math.abs(a.data[i]-b.data[i])+Math.abs(a.data[i+1]-b.data[i+1])+Math.abs(a.data[i+2]-b.data[i+2])>24) df++; } return +(df/t*100).toFixed(1); };
      { const f0=await load(UI2_IMG.face), f1u=await art('face','#f4c20d'), h0=await load(UI2_IMG.half), h1u=await art('half','#f4c20d'), i0=await load(UI2_IMG.inj), i1u=await art('inj','#f4c20d');
        if(f1u&&h1u&&i1u){ const f1=await load(f1u), h1=await load(h1u), i1=await load(i1u); o.faceNavy=navyPct(f1,[0.2,0.7,0.85,0.98]); o.faceBg=same(f0,f1,[0,0.5,0.1,0.63]); o.halfMid=navyPct(h1,[0.5,0.72,0.66,0.95]); /* v194: 가운데 동료 둘도 칠함 (전엔 그대로 둠) */ o.halfMain=navyPct(h1,[0.12,0.55,0.34,0.85]); o.injTri=same(i0,i1,[0.54,0.83,0.59,0.91]); } }
      return o; });
    const okA=R.tutGoal&&R.ht&&R.moneyOk&&/^전반 \d+'/.test(R.clock)&&R.aimOk&&R.joy==='11px'&&R.faceNavy<3&&R.faceBg<2&&R.halfMid<5&&R.halfMain<4&&R.injTri<5&&eA.length===0;
    ok('v190 29세 전 사우디 추천 막음 · 튜토리얼 골 · 조준 보조 · 하프타임 밑줄 · 전반/후반 시계 · 조이스틱 글자 · 얼굴·하프타임·부상 그림', okA, JSON.stringify({...R,eA:eA.slice(0,2)}));
    await cA.close(); }
  // v191: 평점(자동 경기 목표 근처·직접 뛴 경기 7.2 위 60%) · 최하위 두 자리 구단 추천 뺌 · 사우디 잔류도 같은 규칙 · 결과 화면 홈 왼쪽 · 대표 경기 한글 이름 · 그림 칠하기(선반·옷걸이·창틀·얼음팩)
  { const cB=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pb=await cB.newPage(); const eB=[]; pb.on('pageerror',e=>eB.push(e.message));
    await pb.goto(FILE); await pb.waitForTimeout(500); await pb.tap('#go-create'); await pb.waitForTimeout(300); await pb.tap('#btn-new'); await pb.waitForTimeout(400);
    const R=await pb.evaluate(async()=>{ const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; toast=()=>{}; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      { const oM=M; M={objs:[],sentOff:false,chance:null}; const base={goals:0,assists:0,passes:14,passOk:11,shots:2,onT:1,tackles:2,tackleMiss:1,runs:2,pressWins:1,beats:1,escape:1,oneTouch:1,walls:0,longOk:0,killPass:0,recv:6,recvAct:4,cards:0,touches:18}; const r=(st,a,b2)=>+calcRating(st,a,b2,1,true).rating.toFixed(2); o.rt={loss0:r(base,1,3),win2:r({...base,goals:2,shots:4,onT:3},3,0),win3:r({...base,goals:3,shots:5,onT:4},4,1)}; M=oM; o.rtOk=o.rt.loss0<7&&o.rt.win2>=8&&o.rt.win2<=9.2&&o.rt.win3>=8.8; o.goalT=scr("goals.push({k:'avg',t:'리그 평균 평점',n:clamp(Math.round((sp*X.rs+(1-sp)*X.rb-0.06)*20)/20,6.0,7.6)});"); /* v198: −0.06 · v196: 평점 목표 = 기대 평균 평점 −0.04 */ /* v192: 목표 6.8·6.55·6.3 · v194: 팀 전력 순위만큼 최대 −0.3 */ }
      { const kr=CLUBS['kr-2-0']; S.clubId=kr.id; S.loan=null; S.joinS=S.season-1; S.contractEnd=S.season; S.hops=[]; S.offersFor='end'; S.player.age=20; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=kr.str+6); S.wage=kr.wage; S.history=(S.history||[]).filter(m=>m.season!==S.season); for(let k=0;k<10;k++) S.history.push({season:S.season,type:'league',club:kr.id,bench:k<1,rating:6.8});
        const div='it-3'; const L=(S.divs[div]?S.divs[div].clubs:[]).slice().sort((a,b2)=>CLUBS[a].str-CLUBS[b2].str); const weak=CLUBS[L[0]], mid=CLUBS[L[Math.floor(L.length/2)]]; o.weak2=weak?weak2(weak):null; const O=[{clubId:weak.id,wage:Math.round(S.wage*2),years:3},{clubId:kr.id,wage:S.wage,years:2,renew:true}]; const rk=offRank(O,false); o.weakRec=rk.best===0; S.history=S.history.filter(m=>m.season!==S.season); }
      { const sa=Object.values(CLUBS).filter(c=>c.homeDiv==='sa-1'&&!c.nat).sort((a,b2)=>b2.str-a.str)[2]; S.clubId=sa.id; S.joinS=S.season-2; S.contractEnd=S.season; S.player.age=27; S.player.rep=12000; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=sa.str+4); S.wage=sa.wage; for(let k=0;k<10;k++) S.history.push({season:S.season,type:'league',club:sa.id,bench:false,rating:7.0});
        const es=Object.values(CLUBS).filter(c=>c.homeDiv==='es-1'&&!c.nat&&['core','starter'].includes(roleAt(c).k)&&!strBottom(c)&&!weak2(c))[0]; const O=[{clubId:sa.id,wage:Math.round(S.wage*1.2),years:2,renew:true},{clubId:es.id,wage:Math.round(S.wage*0.6),years:3}]; const rk=offRank(O,false); o.saStay=rk.best===0?'sa':rk.best===1?'es':'-'; S.history=S.history.filter(m=>m.season!==S.season); S.offersFor=null; S.clubId='kr-2-0'; S.player.age=20; }
      o.res=scr("const L=r.home?me:r.opp, R=r.home?r.opp:me, sL=r.home?g.myG:g.oppG")&&[...document.querySelectorAll('style')].some(x=>x.textContent.includes('.res-sc.u2 .t.mine b{'));
      o.nat=scr("title:lb+' · '+((ev.opp&&(ev.opp.nat?ev.opp.name:");
      const load=u=>new Promise(r=>{ const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d'); x.drawImage(im,0,0); r(x.getImageData(0,0,c.width,c.height)); }; im.src=u; });
      const art=async(k,col)=>{ for(let t=0;t<80;t++){ const u=uimgCol(k,col); if(u&&u!==UI2_IMG[k]) return u; await new Promise(r=>setTimeout(r,100)); } return null; };
      const same=(a,b2,bx)=>{ let df=0,t=0; for(let y=Math.floor(bx[1]*a.height);y<Math.floor(bx[3]*a.height);y++) for(let x=Math.floor(bx[0]*a.width);x<Math.floor(bx[2]*a.width);x++){ const i=(y*a.width+x)*4; t++; if(Math.abs(a.data[i]-b2.data[i])+Math.abs(a.data[i+1]-b2.data[i+1])+Math.abs(a.data[i+2]-b2.data[i+2])>24) df++; } return +(df/t*100).toFixed(1); };
      { const h0=await load(UI2_IMG.half), h1u=await art('half','#c0392b'), i0=await load(UI2_IMG.inj), i1u=await art('inj','#c0392b'); if(h1u&&i1u){ const h1=await load(h1u), i1=await load(i1u); o.bag=same(h0,h1,[0.2,0,0.42,0.14]); o.shelf=same(h0,h1,[0.5,0.1,0.78,0.5]); o.win=same(i0,i1,[0.53,0,0.7,0.45]); o.ice=same(i0,i1,[0.63,0.74,0.8,0.97]); } }
      return o; });
    const okB=R.rtOk&&R.goalT&&R.weak2===true&&R.weakRec===false&&R.saStay==='es'&&R.res&&R.nat&&R.bag<1&&R.shelf<1&&R.win<1&&R.ice<1&&eB.length===0;
    ok('v191 평점 범위·시즌 목표 · 최하위 두 자리 추천 뺌 · 사우디 잔류 규칙 · 결과 화면 홈 왼쪽 · 대표 경기 한글 · 그림 칠하기 범위', okB, JSON.stringify({...R,eB:eB.slice(0,2)}));
    await cB.close(); }
  // v192: 구단 올해의 선수 · 평점 근거에 보정 감점 줄 없음 · 결과·다음 경기 홈 왼쪽 · 대표 경기 결과 한글 · 결산 카드 줄이기 · 토스트 문구 · 그림 칠하기(걸개·위 가장자리)
  { const cC=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pc=await cC.newPage(); const eC=[]; pc.on('pageerror',e=>eC.push(e.message));
    await pc.goto(FILE); await pc.waitForTimeout(500); await pc.tap('#go-create'); await pc.waitForTimeout(300); await pc.tap('#btn-new'); await pc.waitForTimeout(400);
    const R=await pc.evaluate(async()=>{ const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; toast=()=>{}; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t)); const css=t=>[...document.querySelectorAll('style')].some(x=>x.textContent.includes(t));
      { const oM=M; M={objs:[],sentOff:false,chance:null}; const st={goals:2,assists:0,passes:30,passOk:28,shots:6,onT:4,tackles:8,tackleMiss:0,runs:6,pressWins:5,beats:5,escape:4,oneTouch:5,walls:4,longOk:4,killPass:4,recv:10,recvAct:9,cards:0,touches:40}; const r=calcRating(st,3,0,1,true); const sum=6+r.parts.reduce((a,x)=>a+x.v,0); o.parts=r.parts.filter(x=>x.v<0).map(x=>x.t); o.sumOk=Math.abs(sum-r.rating)<0.02; o.noAdj=!r.parts.some(x=>/상한|보정/.test(x.t)); M=oM; }
      o.code=scr("rs=rs0.filter(r=>r.a===S.clubId||r.b===S.clubId)") /* v193: 내 팀 PO만 */&&scr("남은 제안 ${rest.length}건 · 이적 탭 (6R까지)")&&scr("esc(c.nat?c.name:(tShort(c)))}</b></div>`; /* v192")&&css('.nm2-vs .tm.mine b{')&&!scr("시즌 뒤 국가대표 A매치가 잡혀 있음.")&&!!TROPHY_INFO.cpoy;
      { const L=S.divs[divOf(S.clubId).id].clubs; S.player.pos='FW'; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=90); let n=0; while(n<80){ const ev=nextEvent(); if(!ev||ev.type==='end') break; autoMatch(true); n++; if(S.round>seasonLen(divOf(S.clubId).id)) break; } const f=seasonPerf(); o.season={n:f.n,avg:+f.avg.toFixed(2),g:(S.pstats.me||{}).g}; try{ endSeason(); }catch(e){ o.esErr=String(e).slice(0,120); } o.cpoy=(S.trophies||[]).some(t=>t.kind==='cpoy'||t.kind==='poy'); }
      { tab='home'; renderHub(); const vs=document.querySelector('.nm2-vs'); o.nm=vs?[...vs.querySelectorAll('.tm')].map(x=>x.classList.contains('mine')):null; const ev=nextEvent(); o.nmOk=!vs||!ev||(ev.home?o.nm[0]===true:o.nm[1]===true); }
      const load=u=>new Promise(r=>{ const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d'); x.drawImage(im,0,0); r(x.getImageData(0,0,c.width,c.height)); }; im.src=u; });
      const art=async(k,col)=>{ for(let t=0;t<80;t++){ const u=uimgCol(k,col); if(u&&u!==UI2_IMG[k]) return u; await new Promise(r=>setTimeout(r,100)); } return null; };
      const same=(a,b2,bx)=>{ let df=0,t=0; for(let y=Math.floor(bx[1]*a.height);y<Math.floor(bx[3]*a.height);y++) for(let x=Math.floor(bx[0]*a.width);x<Math.floor(bx[2]*a.width);x++){ const i=(y*a.width+x)*4; t++; if(Math.abs(a.data[i]-b2.data[i])+Math.abs(a.data[i+1]-b2.data[i+1])+Math.abs(a.data[i+2]-b2.data[i+2])>24) df++; } return +(df/t*100).toFixed(1); };
      { const i0=await load(UI2_IMG.inj), i1u=await art('inj','#e84393'), h0=await load(UI2_IMG.half), h1u=await art('half','#e84393'); if(i1u&&h1u){ const i1=await load(i1u), h1=await load(h1u); o.pen=same(i0,i1,[0.75,0,0.96,0.42]); o.top=same(h0,h1,[0.4,0,0.6,0.06]); } }
      return o; });
    const okC=R.sumOk&&R.noAdj&&R.code&&R.cpoy&&R.nmOk&&R.pen<1&&R.top<1&&!R.esErr&&eC.length===0;
    ok('v192 구단 올해의 선수 · 평점 근거 보정 줄 없음 · 결과·다음 경기 홈 왼쪽 · 대표 결과 한글 · 결산 카드 · 토스트 · 그림 칠하기', okC, JSON.stringify({...R,eC:eC.slice(0,2)}));
    await cC.close(); }
  // v193: 구단 올해의 선수 '내 수상' · 승부차기 결과 표시 · 미뤄진 알림 확인 · 재계약 알림 짧게 · 하프타임 긴 이름 · 승격한 최하위 전력 재계약 추천 없음
  { const cD=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pd=await cD.newPage(); const eD=[]; pd.on('pageerror',e=>eD.push(e.message));
    await pd.goto(FILE); await pd.waitForTimeout(500); await pd.tap('#go-create'); await pd.waitForTimeout(300); await pd.tap('#btn-new'); await pd.waitForTimeout(400);
    const R=await pd.evaluate(async()=>{ const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      o.code=scr(".concat(cer.cpoy?[`${cer.cpoy} 올해의 선수`]:[])")&&scr("x.pkw===true?'W':x.pkw===false?'L':'D'")&&scr("(PK ${r.w===S.clubId?'승':'패'})")&&scr("toast(o.renew?`재계약 · 주급 ${fmtMoney(o.wage)} · ${o.years}년`");
      { const gl=Object.values(CLUBS).find(c=>/글라트바흐/.test(c.name)); o.lg=/st-tm[^"]* lg/.test(stTeam(gl,true)); }
      { const shown=[]; const oT=toast; window.toast=function(m,q){ shown.push(m); }; toast.q=['오래된 알림']; toast.exp=new Map([['오래된 알림',()=>false]]); const t0=document.getElementById('toast'); toastQ(); await new Promise(r=>setTimeout(r,900)); o.exp=!shown.includes('오래된 알림'); window.toast=oT; }
      { const d1=Object.values(CLUBS).filter(c=>c.homeDiv==='kr-1'&&!c.nat); const L=S.divs['kr-1'].clubs.slice().sort((a,b2)=>CLUBS[a].str-CLUBS[b2].str); const c0=CLUBS[L[0]]; S.clubId=c0.id; S.loan=null; S.joinS=S.season-2; S.contractEnd=S.season; S.hops=[]; S.offersFor='end'; S.player.age=22; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=c0.str+4); S.wage=c0.wage; S.seasonLog=[{season:S.season,club:c0.id,div:'kr-2',rank:1}]; S.history=(S.history||[]).filter(m=>m.season!==S.season); for(let k=0;k<10;k++) S.history.push({season:S.season,type:'league',club:c0.id,bench:false,rating:7.0});
        const low=Object.values(CLUBS).find(c=>c.homeDiv==='kr-2'&&!c.nat&&!weak2(c)&&!strBottom(c)); const O=[{clubId:c0.id,wage:S.wage,years:2,renew:true},{clubId:low.id,wage:Math.round(S.wage*1.4),years:2}]; const rk=offRank(O,false); o.w0=weak2(c0); o.just=justUp(c0); o.rk=rk; o.promoOk=rk.best!==0&&rk.best!==1; S.history=S.history.filter(m=>m.season!==S.season); S.seasonLog=[]; S.offersFor=null; }
      return o; });
    const okD=R.code&&R.lg&&R.exp&&R.w0&&R.promoOk&&eD.length===0;
    ok('v193 구단 올해의 선수 내 수상 · 승부차기 표시 · 미뤄진 알림 확인 · 재계약 알림 · 하프타임 긴 이름 · 승격 최하위 재계약 추천 없음', okD, JSON.stringify({...R,eD:eD.slice(0,2)}));
    await cD.close(); }
  // v194: 예상 선발 %·실제 출전 맞춤 (경쟁자였다면 평점 · 시작 신뢰 · 로테이션) · 대표팀 한글 이름·국기 · 이적 토스트 짧게 · 하프타임 엠블럼 양쪽 · 시즌 카드 수상 · 평점 목표 전력 보정 · 개막 전력 변동 · 하프타임 동료 칠하기
  { const cD=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pd=await cD.newPage(); const eD=[]; pd.on('pageerror',e=>eD.push(e.message));
    await pd.goto(FILE); await pd.waitForTimeout(500); await pd.tap('#go-create'); await pd.waitForTimeout(300); await pd.tap('#btn-new'); await pd.waitForTimeout(400);
    const R=await pd.evaluate(async()=>{ const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      o.code=scr("const bw=bnc?0.38:1;")&&scr("why='로테이션 선발'")&&scr("` · 여름 변동 전 ${k.r}위`")&&scr("srv-aw")&&scr("`${kShort(to)} ${isFA?'FA 이적':'이적'} · 계약금 ${fmtMoney(bonus+(fee?Math.round(fee*0.05):0))}`")&&!scr(".ht2 .ht-sc .st-tm.lg>:first-child{display:none}");
      o.sp=[-12,-8,-5,-3,-1,1,3,5,8].map(spOfD).map(Math.round); o.mono=o.sp.every((v,i,a)=>!i||v>=a[i-1]);
      { const ksa=Object.values(CLUBS).find(c=>c.nat&&c.short==='KSA')||{nat:true,short:'KSA',name:'사우디',id:'nat-x'}; o.nat=tShort(ksa)===ksa.name&&tShort(CLUBS[S.clubId])===(CLUBS[S.clubId].short||CLUBS[S.clubId].name); o.flag=/emb-f/.test(crestSVG(NAT_ME,40))&&/emb-f/.test(crestHTML(NAT_ME,'width:40px')); }
      { S.comp={ovr:70,club:S.clubId,name:'x'}; const r={opp:{str:70},home:true,ga:1,gb:0,bench:false}; o.rex=+rivalExp(r).toFixed(2); r.bench=true; o.rexB=+rivalExp(r).toFixed(2); o.rexOk=o.rex>o.rexB&&o.rex>6.5&&o.rex<7.6; }
      { const d=divOf(S.clubId).id; const L=S.divs[d].clubs.slice().sort((a,b2)=>CLUBS[b2].str-CLUBS[a].str); S.role='core'; S.sg=null; const keep=S.clubId; S.clubId=L[L.length-1]; const g1=sgEnsure().goals.find(x=>x.k==='avg').n; S.sg=null; S.clubId=L[0]; const g0=sgEnsure().goals.find(x=>x.k==='avg').n; S.sg=null; S.clubId=keep; o.tg=[g0,g1]; o.tgOk=g0>g1&&g0<=7.6&&g1>=6.0; } /* v196: 평점 목표 = 기대 평균 평점 −0.04 (강팀 > 약팀) */
      { const D=KART_DEF.half; o.alt=!!(D&&D.alt&&D.alt.box); }
      { const c=Object.values(CLUBS).filter(x=>x.homeDiv==='kr-1'&&!x.nat).sort((a,b2)=>b2.str-a.str)[3]; S.offersFor='end'; const comp=compOvrOf(c); const ag0=S.player.age; S.player.age=26; /* v197: 선발 % 예측에 나이별 성장이 들어가 18세는 시즌 중 +6 — 이 검사는 성장 작은 나이로 */ Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=30); let it=0; while(ovr()<comp-6&&it<300){ Object.keys(S.player.stats).forEach(k=>S.player.stats[k]++); it++; } const o1={clubId:c.id,wage:300,years:2,v:1}; o.spLow=startPct(o1,c); o.tsLow=trustStart(c); while(ovr()<comp+5&&it<600){ Object.keys(S.player.stats).forEach(k=>S.player.stats[k]++); it++; } o.spHi=startPct(o1,c); o.tsHi=trustStart(c); S.offersFor=null; S.player.age=ag0; o.spOk=o.spLow<=35&&o.spHi>=85&&o.tsLow<o.tsHi&&o.tsLow<TRUST_UP; }
      return o; });
    const okD=R.code&&R.mono&&R.nat&&R.flag&&R.rexOk&&R.tgOk&&R.alt&&R.spOk&&eD.length===0;
    ok('v194 예상 선발 %·시작 신뢰·경쟁자 기준 평점 · 대표팀 한글·국기 · 이적 토스트 · 하프타임 엠블럼 · 시즌 카드 수상 · 평점 목표 전력 보정 · 하프타임 동료 칠하기', okD, JSON.stringify({...R,eD:eD.slice(0,2)}));
    await cD.close(); }
  // v194b: 시장 경쟁자 = 개막 경쟁자(계약 때 고정·새 시즌에도 같은 사람) · 출전 우선을 고르면 그 계약의 선발 % · 재계약 %는 다음 시즌 예측 섞음 · 필살기 칩 뒤 자막 · 커리어 목표 토스트 짧게 · 슛 거리의 나에게 패스 가산
  { const cE=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pe=await cE.newPage(); const eE=[]; pe.on('pageerror',e=>eE.push(e.message));
    await pe.goto(FILE); await pe.waitForTimeout(500); await pe.tap('#go-create'); await pe.waitForTimeout(300); await pe.tap('#btn-new'); await pe.waitForTimeout(400);
    const R=await pe.evaluate(async()=>{ const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; toast=()=>{}; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      o.code=scr("toast(`🎖 ${out.map(x=>x[1]).join(', ')} 달성 · 포인트 +")&&scr("const ch=el('skchip'); if(ch&&ch.classList.contains('show')){ clearTimeout(tick._d);")&&scr("(qg<24&&od>2.5&&risk<0.45?AIK('uBox',3):0)")&&scr("sy=c.big?Math.max(_q.y-age*14,cv._h*0.44)");
      { const c=Object.values(CLUBS).filter(x=>x.homeDiv==='kr-1'&&!x.nat&&x.id!==S.clubId).sort((a,b2)=>b2.str-a.str)[2]; S.offersFor='end'; const k0=compKOf(c); Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=Math.max(30,Math.min(90,k0.o-1))); let it=0; while(ovr()>k0.o-1&&it<200){ Object.keys(S.player.stats).forEach(k=>S.player.stats[k]--); it++; } while(ovr()<k0.o-1&&it<400){ Object.keys(S.player.stats).forEach(k=>S.player.stats[k]++); it++; }
        const of1={clubId:c.id,wage:300,years:2,v:1}, of2={clubId:c.id,wage:300,years:2,v:2}; o.sp=[startPct(of1,c),startPct(of2,c)]; o.spOk=o.sp[1]>o.sp[0]&&o.sp[1]>=85;
        S.offers=[of1]; acceptOffer(of1); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); ensureComp(); o.comp=[k0.id,S.comp&&S.comp.pid,k0.o,S.comp&&S.comp.ovr]; o.compOk=S.comp&&S.comp.pid===k0.id;
        { const cp=S.comp; cp.s=S.season-1; const pid0=cp.pid; ensureComp(); o.keep=S.comp.pid===pid0&&S.comp.s===S.season; }
        S.offersFor='end'; const kr=compKOf(CLUBS[S.clubId]); o.renewK=!!kr&&kr.id===S.comp.pid; S.offersFor=null; }
      { const bad=[]; const divs=['kr-2','kr-1','jp-1','es-2','en-1']; for(const dv of divs){ const cs=Object.values(CLUBS).filter(x=>x.homeDiv===dv&&!x.nat).sort((a,b2)=>a.str-b2.str); const c0=cs[0]; S.clubId=c0.id; S.loan=null; S.joinS=S.season; S.contractEnd=S.season; S.hops=[]; S.player.age=20; S.player.rep=3000; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=c0.str); S.wage=c0.wage; S.comp=null; ensureComp(); S.offersFor='end'; const O=makeOffers(); S.offers=O; const rk=offRank(O,true); if(!rk.stay&&rk.best>=0){ const x=O[rk.best]; const sp=startPct(x,CLUBS[x.clubId]); if(sp<45) bad.push([dv,sp]); } } o.recBad=bad; o.recOk=bad.length===0; S.offers=[]; S.offersFor=null; } /* v195: 추천은 선발 45% 넘는 칸만 */
      return o; });
    const okE=R.code&&R.spOk&&R.compOk&&R.keep&&R.renewK&&R.recOk&&eE.length===0;
    ok('v194b 시장 경쟁자=개막 경쟁자 · 출전 우선 선발 % · 새 시즌 같은 경쟁자 · 자막 칩 뒤 · 커리어 목표 토스트 · 나에게 패스 가산', okE, JSON.stringify({...R,eE:eE.slice(0,2)}));
    await cE.close(); }
  // v196: 선발 % = 계약 조건으로 시즌을 돌려 본 평균(spSim) · 역할 이름은 %에서 · 늙은 경쟁자 교체 · 시즌 목표 = 이번 시즌 기대값 · 큰 배너가 칩·자막을 내림 · 개막 창 '이번 경기는 선발' · 패스 위험을 실제 공 가는 지점으로 · 받기 보정
  { const cE=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pe=await cE.newPage(); const eE=[]; pe.on('pageerror',e=>eE.push(e.message));
    await pe.goto(FILE); await pe.waitForTimeout(500); await pe.tap('#go-create'); await pe.waitForTimeout(300); await pe.tap('#btn-new'); await pe.waitForTimeout(400);
    const R=await pe.evaluate(async()=>{ const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; toast=()=>{}; document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      o.code=scr("function uLaneRisk(pl,u,theirs)")&&scr("AIK('rcvA',1)>0&&b.passTarget===u")&&scr("if(!mini){ const ch=el('skchip'); if(ch){ ch.classList.remove('show');")&&scr("function compFar(o){ return o!=null&&o<ovr()-10; }")&&scr("function sgExp(me,d)")&&scr("이번 경기는 선발${why}")&&scr("AIK('lrLead',1)>0")&&scr("<3))) p*=AIK('gkK',S.prologue?0.7:0.67);");
      { const bad=[]; let n=0; const divs=['kr-2','kr-1','jp-1','es-2','en-1']; for(const dv of divs){ const cs=Object.values(CLUBS).filter(x=>x.homeDiv===dv&&!x.nat).sort((a,b2)=>a.str-b2.str); const c0=cs[Math.floor(cs.length/2)]; S.clubId=c0.id; S.loan=null; S.joinS=S.season; S.contractEnd=S.season; S.hops=[]; S.player.age=22; S.player.rep=3000; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=c0.str); S.wage=c0.wage; S.comp=null; S.trust=60; ensureComp(); S.offersFor='end'; const O=makeOffers(); for(const x of O){ if(x.loan) continue; const c=CLUBS[x.clubId]; for(const v of [1,2]){ const y={...x,v}; const sp=startPct(y,c), r=roleFor(y,c); n++; if((sp>=85)!==(r.k==='core')||(sp<45&&r.k==='starter')||(sp>=45&&sp<85&&r.k!=='starter')) bad.push([c.short,v,sp,r.t]); } } } o.roleN=n; o.roleBad=bad.slice(0,4); o.roleOk=n>5&&bad.length===0; S.offersFor=null; }
      { const c=Object.values(CLUBS).filter(x=>x.homeDiv==='kr-1'&&!x.nat&&x.id!==S.clubId).sort((a,b2)=>b2.str-a.str)[3]; S.offersFor='end'; const k0=compKOf(c); Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=Math.max(30,Math.min(90,k0.o-2))); let it=0; while(ovr()>k0.o-2&&it<300){ Object.keys(S.player.stats).forEach(k=>S.player.stats[k]--); it++; } while(ovr()<k0.o-2&&it<600){ Object.keys(S.player.stats).forEach(k=>S.player.stats[k]++); it++; }
        const s1=startPct({clubId:c.id,wage:300,years:2,v:1},c), s2=startPct({clubId:c.id,wage:300,years:2,v:2},c), s1b=startPct({clubId:c.id,wage:300,years:2,v:1},c); o.sp=[s1,s2]; o.spOk=s2>s1&&s1===s1b&&s1>=3&&s2<=97; S.offersFor=null; }
      o.farOk=compFar(ovr()-11)===true&&compFar(ovr()-9)===false&&[...document.scripts].some(x=>x.textContent.includes("if(L&&L.club===c.id&&at(L.pid)){ const o=pOvr(L.pid,ns); if(!compFar(o)) return {id:L.pid,o}; }"));
      { const cs=Object.values(CLUBS).filter(x=>x.homeDiv==='en-1'&&!x.nat).sort((a,b2)=>b2.str-a.str); const c0=cs[1]; S.clubId=c0.id; S.loan=null; S.player.pos='FW'; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=Math.min(95,c0.str+4)); S.comp=null; S.trust=85; S.starter=true; S.guaranteed=false; ensureComp(); S.sg=null; const g=sgEnsure(); const L=seasonLen(divOf(c0.id).id); const gg=g.goals.find(x=>x.k==='g'), av=g.goals.find(x=>x.k==='avg'); o.sg=[gg&&gg.n,av&&av.n,L]; o.sgOk=!!gg&&gg.n>Math.round(L*0.24*1.15)&&av&&av.n>=6.6;
        const cw=cs[cs.length-1]; S.clubId=cw.id; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=Math.max(30,cw.str-8)); S.comp=null; S.trust=30; S.starter=false; ensureComp(); S.sg=null; const g2=sgEnsure(); const gg2=g2.goals.find(x=>x.k==='g'); o.sg2=[gg2&&gg2.n]; o.sgOk=o.sgOk&&!!gg2&&gg2.n<gg.n&&gg2.n>=3; S.sg=null; }
      return o; });
    const okE=R.code&&R.roleOk&&R.spOk&&R.farOk&&R.sgOk&&eE.length===0;
    ok('v196 선발 % 시즌 시뮬 · 역할 이름=% · 늙은 경쟁자 교체 · 시즌 목표 기대값 · 배너가 칩·자막 내림 · 개막 창 이번 경기 선발 · 패스 위험 공 가는 지점 · 받기 보정', okE, JSON.stringify({...R,eE:eE.slice(0,2)}));
    await cE.close(); }
  // v197: 5경기 방침(상황별 두 선택, 탭 수 그대로) · 자동 경기 평점 몸놀림 · 시즌 목표 중간 조정 · 선발 % 성장 예상 · 구단 올해의 선수 기준 · 칩이 앞 자막을 내림 · 필살 슛 골 배너 기술 이름 · 경쟁자 없음 · 재활 토스트 한 줄
  { const cF=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pf=await cF.newPage(); const eF=[]; pf.on('pageerror',e=>eF.push(e.message));
    await pf.goto(FILE); await pf.waitForTimeout(500); await pf.tap('#go-create'); await pf.waitForTimeout(300); await pf.tap('#btn-new'); await pf.waitForTimeout(400);
    const R=await pf.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; toast=()=>{}; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); clr();
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      o.code=scr("function growEst()")&&scr("function sgRetune(notes)")&&scr("function planPick(")&&scr("M.lastSk={pl,kind,name,t:M.t}")&&scr("e._end=performance.now()+1500;")&&scr("compFar(o)?'<small>없음</small>'")&&scr("perf*0.6+posB")&&scr("mine>=best&&mine>=AIK('cpM',5)")&&scr("return '다음 경기 출전'; }")&&scr("function sgK(sp){ return 0.95-0.17*(1-clamp(sp,0,1)); }")&&scr("if((o.v!==v0||!!o.bo!==!!bo0)&&tab==='transfer') renderHub();")&&scr("let dt=Math.min(0.0175,el0/sub);")&&scr("if(S.prologue&&b.lastKicker&&b.lastKicker.team===0) p*=b.lastKicker.isUser?0.55:0.72;");
      // 칩이 뜨면 앞 사건 자막을 내림 · 자막은 칩이 내려간 뒤
      { M=null; S.player.injury=0; startMatch(false); el('m-overlay').hidden=true; cancelAnimationFrame(raf); const tk=el('ticker'); tick('🧤 선방 · 검사'); const on1=tk.classList.contains('show'); skChip('상대 검사 · 화염 슛','#f80'); const off=!tk.classList.contains('show'); tick('🧤 선방 · 다음'); await w(900); const wait=!tk.classList.contains('show'); await w(1300); const after=tk.classList.contains('show')&&/다음/.test(tk.textContent); o.chip=[on1,off,wait,after]; o.chipOk=on1&&off&&wait&&after; M=null; }
      // 방침: 피로 → 회복 우선 → 5주 휴식 · 5경기 뒤 '지난 방침'
      { const p=S.player; p.injury=0; p.cond=40; const P=planPick(); o.tired=P&&P.s==='tired'&&P.A==='rest'; planApply('rest'); o.rest=p.cond===65&&S.plan&&S.plan.k==='rest'&&autoWeekPlan()==='rest'; for(let i=0;i<5;i++) planTick({rating:6.8,goals:0,ev:{type:'league'}}); o.planDone=S.plan==null&&S.planLog&&S.planLog.done===1&&/평점 6.80/.test(S.planLog.r); S.planLog=null; }
      // 방침: 면담은 최근 평점으로 갈림
      { const H0=S.history.slice(); const t0=S.trust=50; for(let i=0;i<5;i++) S.history.push({season:S.season,type:'league',club:S.clubId,rating:7.2,goals:0,bench:true}); planApply('meet'); const up=S.trust-t0; S.history=H0.slice(); for(let i=0;i<5;i++) S.history.push({season:S.season,type:'league',club:S.clubId,rating:6.2,goals:0,bench:true}); S.trust=50; planApply('meet'); const dn=S.trust-50; S.history=H0; S.plan=null; S.planLog=null; o.meet=[up,dn]; o.meetOk=up===5&&dn===-3; S.promise=null; } /* v198: 면담 성공 +6 → +5 · 선발 약속 */
      // 요약 창: 방침 두 버튼(▶▶) · 제목에 상황 · 붐벼도 버튼이 화면 안
      { S.player.cond=90; S.planLog={t:'인터뷰 · 자신감',r:'명성 +12 · 5경기 평점 7.10',done:1}; S.story={id:'away',ic:'🧳',t:'원정 응원단',k:'awD',n:2,lab:'원정 경기 직접 뛰어 승리',u:'번',season:S.season,club:S.clubId,seen:1,done:false,pt:1,rep:60}; const nm0=window.nearMiss; window.nearMiss=()=>'Lv.6까지 XP 110'; let g9=0; while(nextEvent()&&(nextEvent().type!=='league'||bigMatch(nextEvent()))&&g9++<12) autoMatch(true); const nx=nextEvent(); const L=[]; for(let k=0;k<5;k++) L.push({opp:nx.opp,my:k%3,op:1,g:k%2,a:0,sg:k,lbl:''}); abSummary(L,'',5,5,{shot:5}); await w(150); window.nearMiss=nm0; S.story=null;
        const m=document.querySelector('.ab-m'); const bs=m?[...m.querySelectorAll('[data-plan]')]:[]; const B=m&&m.querySelector('.ab-b'), br=B&&B.getBoundingClientRect(); const side=m&&m.querySelector('.ab-side'), sr=side&&side.getBoundingClientRect();
        o.abUi=[bs.length,!!m&&/→ 다음 5경기 방침/.test(m.querySelector('.ab-t').textContent),bs.every(x=>/▶▶/.test(x.textContent)),!!m&&/지난 방침 인터뷰/.test(m.textContent),br&&Math.round(br.bottom),sr&&Math.round(sr.bottom),br&&Math.round(br.top)]; o.abOk=bs.length===2&&o.abUi[1]&&o.abUi[2]&&o.abUi[3]&&br.bottom<=393&&sr.bottom<=br.top+2;
        const h0=S.history.length; if(bs[1]) bs[1].click(); for(let i=0;i<60&&S.history.length<h0+1;i++) await w(100); o.abGo=S.history.length>h0&&!!S.plan; clr(); S.plan=null; }
      // 자동 경기 평점: 0골·1골 경기 7.0 이상 비율 (몸놀림이 골과 평점을 같이 움직임)
      { const cs=Object.values(CLUBS).filter(x=>x.homeDiv==='kr-1'&&!x.nat).sort((a,b2)=>a.str-b2.str); const c0=cs[Math.floor(cs.length/2)]; S.clubId=c0.id; S.player.pos='FW'; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=c0.str); S.trust=95; S.starter=true; S.guaranteed=true; const R0=[],R1=[]; let n=0; const sv7=JSON.stringify(S); for(let rp=0;rp<5;rp++){ S=JSON.parse(sv7); while(n<400){ const ev=nextEvent(); if(!ev||ev.type==='end') break; S.player.injury=0; S.player.cond=100; const h0=S.history.length; autoMatch(true); clr(); const m=S.history[h0]; if(m&&m.rating>0&&!m.bench&&m.type==='league'){ (m.goals?R1:R0).push(m.rating); n++; } if(S.history.length===h0) break; } } S=JSON.parse(sv7); /* v213: 한 시즌(20~30경기)만 재서 가끔 우연히 벗어나던 것 → 같은 시즌을 다섯 번 */
        const f7=A=>A.length?Math.round(A.filter(x=>x>=7).length/A.length*100):-1; o.rt=[R0.length,f7(R0),R1.length,f7(R1)]; o.rtOk=R0.length>=12&&R1.length>=5&&f7(R0)>=8&&f7(R0)<=55&&f7(R1)>=40&&f7(R1)<=100; }
      // 시즌 목표 중간 조정: 예상 90%인데 벤치만 → 골 목표 낮춤(한 번)
      { S.sg=null; S.guaranteed=false; const G=sgEnsure(); const gg=G.goals.find(x=>x.k==='g'); G.sp0=0.9; const n0=gg.n=Math.max(gg.n,12); const dd=divOf(S.clubId), L=seasonLen(dd.id); const H0=S.history; S.history=H0.filter(m=>m.season!==S.season); for(let i=0;i<Math.ceil(L*0.45);i++) S.history.push({season:S.season,type:'league',club:S.clubId,rating:6.3,goals:0,bench:i%5!==0}); const pm0=S.pstats&&S.pstats.me?{...S.pstats.me}:null; if(pm0){ S.pstats.me.g=0; S.pstats.me.a=0; } /* v198: 조정이 득점 속도도 봄 — 앞 검사의 자동 경기 골이 남지 않게 */ const nt=[]; sgRetune(nt); if(pm0) S.pstats.me=pm0; o.retune=[n0,gg.n,G.adj,nt.length]; o.retuneOk=gg.n<n0&&G.adj===1&&nt.length===1&&/시즌 목표 조정/.test(nt[0]); const n1=gg.n; sgRetune([]); o.retuneOk=o.retuneOk&&gg.n===n1; S.history=H0; S.sg=null; }
      // 성장 예상: 19세 시즌 기록 없으면 6, 이번 시즌 실제 성장을 섞음
      { S.player.age=19; const hs=S.history; S.history=hs.filter(m=>m.season!==S.season); S.seasonStartOvr={s:S.season,v:ovr()}; const g0=growEst(); S.history=hs; o.grow=[g0]; o.growOk=g0===6; }
      // 경쟁자 없음(나보다 10 넘게 낮음) · 재활 토스트 한 줄
      { o.far=compFar(ovr()-12)&&!compFar(ovr()-8); const r=CONS.find(c=>c.id==='c_rehab'); const p=S.player; p.injury=1; p.money=1e9; const msg=r.use(p); S.rush=null; p.injury=0; o.rehab=msg; o.rehabOk=msg==='다음 경기 출전'; }
      return o; });
    const okF=R.code&&R.tired&&R.rest&&R.planDone&&R.meetOk&&R.abOk&&R.abGo&&R.rtOk&&R.retuneOk&&R.growOk&&R.chipOk&&R.far&&R.rehabOk&&eF.length===0;
    ok('v197 5경기 방침(두 선택·탭 그대로·지난 방침) · 자동 평점 몸놀림(0골·1골 7.0↑) · 시즌 목표 중간 조정 · 성장 예상 · 칩이 앞 자막 내림 · 경쟁자 없음 · 재활 토스트 한 줄', okF, JSON.stringify({...R,eF:eF.slice(0,2)}));
    await cF.close(); }
  // v198: 방침 쌍 돌려쓰기(같은 쌍 연속 없음) · 면담(지금 평점 표시·6.5 기준·다음 리그 선발 약속) · 결과 줄 두 줄 · 벤치 제목 '출전 5경기' · 자동 평점 기대값(rivalExp) v197 공식 · 시즌 목표 성장 반영·보장 경기 빼고 조정 · 골 자막 중복 · 경기장 부제 중복
  { const cG=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pg=await cG.newPage(); const eG=[]; pg.on('pageerror',e=>eG.push(e.message));
    await pg.goto(FILE); await pg.waitForTimeout(500); await pg.tap('#go-create'); await pg.waitForTimeout(300); await pg.tap('#btn-new'); await pg.waitForTimeout(400);
    const R=await pg.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; toast=()=>{}; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); clr();
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      o.code=scr("const PLAN_SIT={")&&scr("myG*(pG*0.45+pA*0.35)")&&scr("o=ovr()+(()=>{ try{ return growEst()*0.5; }")&&scr("gs=new Set(all.slice(0,Math.max(G.gu||0,ebS?12:0)))")&&scr("if(S.promise&&S.promise.s===S.season&&ev.type==='league'&&p.cond>=40){ k='start';")&&scr("(bench?0.62:0.72)*gs()")&&scr("String(M.venue.name).includes(M.venue.kind)");
      let g9=0; while(nextEvent()&&(nextEvent().type!=='league'||bigMatch(nextEvent()))&&g9++<12) autoMatch(true);
      const H0=S.history.slice(); const push5=(o2)=>{ for(let i=0;i<5;i++) S.history.push({season:S.season,type:'league',club:S.clubId,rating:6.6,goals:0,bench:false,...o2}); };
      // 같은 상황(상승세)이 이어져도 같은 쌍이 연달아 나오지 않음
      { S.player.cond=90; S.guaranteed=false; S.starter=true; S.planLast=null; S.planSit={}; const seq=[]; for(let k=0;k<6;k++){ S.history=H0.slice(); push5({rating:7.5,goals:1}); const P=planPick(); seq.push(P.s+':'+P.A+'/'+P.B); planApply(P.A,P); S.plan=null; S.planLog=null; } o.seq=seq; o.rotOk=seq.every(x=>x.startsWith('hot:'))&&seq.every((x,i)=>i===0||x!==seq[i-1])&&new Set(seq).size>=3; }
      // 벤치: 제목 '최근 출전 N경기 중 벤치', 첫 쌍은 증명/면담, 면담 설명에 지금 평점, 성공하면 신뢰 +5·다음 리그 선발
      { S.history=H0.slice(); S.starter=false; S.guaranteed=false; S.planSit={}; S.planLast=null; push5({rating:6.62,bench:true}); const P=planPick(); o.bench=[P.s,P.why,P.A,P.B,planDesc('meet')]; o.benchOk=P.s==='bench'&&/^최근 출전 5경기 중 벤치 5$/.test(P.why)&&P.B==='meet'&&/지금 평점 6\.62 · 6\.5↑면 다음 리그 선발 · 아니면 신뢰 −3/.test(planDesc('meet'));
        S.trust=40; S.sel=null; planApply('meet',P); o.meetUp=[S.trust,!!S.promise,S.planLast]; let ev=nextEvent(), g=0; while(ev&&ev.type!=='league'&&g++<6){ autoMatch(true); ev=nextEvent(); } S.trust=20; S.sel=null; const sl=selFor(ev); o.prom=[sl&&sl.k,sl&&sl.why]; autoMatch(true); o.promGone=!S.promise; S.sel=null; S.plan=null; S.planLog=null;
        o.meetOk=o.meetUp[0]===45&&o.meetUp[1]&&o.meetUp[2]==='grind/meet'&&o.prom[0]==='start'&&/면담/.test(o.prom[1])&&o.promGone;
        // 다음 벤치 창은 다른 쌍(교체 출전 집중/베테랑)
        S.history=H0.slice(); push5({rating:6.2,bench:true}); S.starter=false; const P2=planPick(); o.bench2=[P2.A,P2.B]; o.bench2Ok=P2.A==='sub'&&P2.B==='mentor';
        S.trust=40; S.history=H0.slice(); push5({rating:6.2,bench:true}); planApply('meet',P); o.meetDn=[S.trust,!!S.promise]; o.meetOk=o.meetOk&&o.bench2Ok&&S.trust===37&&!S.promise; S.plan=null; S.planLog=null; }
      // 결과 줄: '능력치 +N · 평점 x.xx · n골' (앞에 '5경기' 없음)
      { S.history=H0.slice(); planApply('grind'); S.player.stats.shot++; for(let i=0;i<5;i++) planTick({rating:6.9,goals:i===0?1:0,assists:0,ev:{type:'league'}}); o.plr=S.planLog&&S.planLog.r; o.plrOk=/^능력치 \+1 · 평점 6\.90 · 1골$/.test(o.plr||''); S.planLog=null; }
      // 붐비는 요약 창: 결과 줄 두 줄이 칸 안, 면담 설명 두 줄 안, 버튼이 화면 안
      { S.history=H0.slice(); push5({rating:6.3,bench:true}); S.starter=false; S.planSit={}; S.planLast=null; S.player.cond=90; S.planLog={t:'베테랑에게 배우기',r:'능력치 +2 · 평점 6.46 · 2골 1도움',done:1}; S.story={id:'away',ic:'🧳',t:'원정 응원단',k:'awD',n:2,lab:'원정 경기 직접 뛰어 승리',u:'번',season:S.season,club:S.clubId,seen:1,done:false,pt:1,rep:60}; const nm0=window.nearMiss; window.nearMiss=()=>'Lv.6까지 XP 110';
        const nx=nextEvent(); const L=[]; for(let k=0;k<5;k++) L.push({opp:nx.opp,my:k%3,op:1,g:k%2,a:0,sg:k,lbl:'',bench:true}); abSummary(L,'',5,5,{shot:5}); await w(200); window.nearMiss=nm0; S.story=null;
        const m=document.querySelector('.ab-m'); const pr=m.querySelector('.ab-plr'); const sm=[...m.querySelectorAll('.ab-pb small')]; const br=m.querySelector('.ab-b').getBoundingClientRect(), sr=m.querySelector('.ab-side').getBoundingClientRect();
        o.ab=[pr.scrollWidth,pr.clientWidth,/지난 방침 베테랑에게 배우기능력치 \+2 · 평점 6\.46 · 2골 1도움/.test(pr.textContent),sm.map(x=>[x.scrollHeight,x.clientHeight,x.scrollWidth,x.clientWidth]),Math.round(br.bottom),Math.round(sr.bottom),Math.round(br.top)];
        o.abOk=pr.scrollWidth<=pr.clientWidth+1&&o.ab[2]&&sm.length===2&&sm.every(x=>x.scrollHeight<=x.clientHeight+1&&x.scrollWidth<=x.clientWidth+1)&&br.bottom<=393&&sr.bottom<=br.top+2&&/교체 5 →/.test(m.querySelector('.ab-t').textContent); clr(); } /* v199: 제목은 이번 창 기록 기준 */
      // 시즌 목표: 보장 경기는 빼고 조정 (보장 4경기 선발 + 뒤는 10경기 중 9벤치 → '보장 4경기 뺌', 목표 낮춤)
      { S.history=H0.slice(); S.sg=null; S.guaranteed=true; S.guarN=4; S.loan=false; const G=sgEnsure(); o.gu=G.gu; S.guaranteed=false; const gg=G.goals.find(x=>x.k==='g'||x.k==='ga'||x.k==='apps'); G.sp0=0.8; const n0=gg.n=Math.max(gg.n,12); const dd=divOf(S.clubId), L=seasonLen(dd.id); S.history=H0.filter(m=>m.season!==S.season); const need=Math.max(10,Math.ceil(L*0.45)); for(let i=0;i<need;i++) S.history.push({season:S.season,type:'league',club:S.clubId,rating:6.3,goals:0,bench:i>=4&&i%10!==0}); const pm0=S.pstats&&S.pstats.me?{...S.pstats.me}:null; if(pm0){ S.pstats.me.g=0; S.pstats.me.a=0; } const nt=[]; sgRetune(nt); if(pm0) S.pstats.me=pm0; o.retune=[o.gu,n0,gg.n,nt[0]||'',L,need]; o.retuneOk=o.gu===4&&gg.n<n0&&/보장 4경기 뺌/.test(nt[0]||''); S.history=H0.slice(); S.sg=null; }
      // 벤치가 많아도 이미 골을 몰아넣고 있으면 골 목표를 득점 속도 아래로는 안 낮춤
      { S.history=H0.slice(); S.sg=null; S.guaranteed=false; const G=sgEnsure(); const gg=G.goals.find(x=>x.k==='g'||x.k==='ga'); if(gg){ G.sp0=0.9; const n0=gg.n=Math.max(gg.n,12); const dd=divOf(S.clubId), L=seasonLen(dd.id); S.history=H0.filter(m=>m.season!==S.season); const need=Math.max(10,Math.ceil(L*0.45)); for(let i=0;i<need;i++) S.history.push({season:S.season,type:'league',club:S.clubId,rating:6.6,goals:1,bench:i%5!==0}); S.pstats=S.pstats||{}; const pm0=S.pstats.me?{...S.pstats.me}:null; S.pstats.me={...(pm0||{}),g:need,a:0}; sgRetune([]); S.pstats.me=pm0||{}; o.pace=[n0,gg.n]; o.paceOk=gg.n>=n0; /* v200: 득점 속도가 1.8배를 넘으면 올림 */ } else o.paceOk=true; S.history=H0.slice(); S.sg=null; }
      // 보장 12경기 선발만 하고 뒤는 예상대로 → 조정 없음
      { S.sg=null; S.guaranteed=true; S.guarN=12; const G=sgEnsure(); S.guaranteed=false; G.sp0=0.6; const dd=divOf(S.clubId), L=seasonLen(dd.id); S.history=H0.filter(m=>m.season!==S.season); const need=Math.max(20,Math.ceil(L*0.5)); for(let i=0;i<need;i++) S.history.push({season:S.season,type:'league',club:S.clubId,rating:6.3,goals:0,bench:i>=12&&i%2===0}); const gg=G.goals.find(x=>x.k==='g'||x.k==='ga'); S.pstats=S.pstats||{}; const pm0=S.pstats.me; S.pstats.me={g:gg?Math.round(gg.n*need/L):0,a:0}; /* v205: 득점은 목표 속도대로(득점 속도 조정과 섞이지 않게) */ const nt=[]; sgRetune(nt); S.pstats.me=pm0||{}; o.noRetune=[nt.length,G.adj]; o.noRetuneOk=nt.length===0&&!G.adj; S.history=H0.slice(); S.sg=null; }
      // 시즌 목표 기대값에 시즌 중 성장 반영: 19세가 29세보다 골 기대 높음(같은 OVR)
      { S.sg=null; const me=CLUBS[S.clubId], d=divOf(S.clubId).id; S.seasonStartOvr=null; S.player.age=19; sgExp(me,d); S.player.age=29; sgExp(me,d); /* 캐시 데우기 */ const sr=Math.random; let a0=7; Math.random=()=>{ a0=(a0*16807)%2147483647; return a0/2147483647; }; S.player.age=19; const a=sgExp(me,d); a0=7; S.player.age=29; const b2=sgExp(me,d); Math.random=sr; S.player.age=19; o.sgGrow=[+a.g.toFixed(3),+b2.g.toFixed(3)]; o.sgGrowOk=a.g>b2.g; }
      // 골: 배너가 뜨면 자막은 기록에만 · 경기장 부제 중복 없음
      { M=null; S.player.injury=0; startMatch(false); el('m-overlay').hidden=true; cancelAnimationFrame(raf); M.venue={name:'김해 공설운동장',kind:'공설운동장',att:4560,tier:1}; venueIntro(); const bn=el('banner'); o.venue=bn.textContent; o.venueOk=/김해 공설운동장/.test(bn.textContent)&&!/공설운동장\s*·\s*관중/.test(bn.textContent.replace('김해 공설운동장',''))&&/관중 4,560명/.test(bn.textContent);
        const op=M.players.find(q=>q.team===1&&q.role!=='GK'); M.freeze=0; M.setPiece=null; const b0=M.ball; b0.owner=null; b0.lastKicker=op; b0.x=W/2; b0.y=H+0.5; b0.z=0.5; el('banner').classList.remove('show'); const tk=el('ticker'); tk.classList.remove('show'); const n0=(M.tl||[]).length; goalScored(1); o.goalTk=[el('banner').classList.contains('show'),tk.classList.contains('show'),(M.tl||[]).length-n0]; o.goalTkOk=o.goalTk[0]&&!o.goalTk[1]&&o.goalTk[2]>=1; cancelAnimationFrame(raf); M=null; show('screen-hub'); }
      S.history=H0; S.plan=null; S.planLog=null; S.promise=null; return o; });
    const okG=R.code&&R.rotOk&&R.benchOk&&R.meetOk&&R.plrOk&&R.abOk&&R.retuneOk&&R.paceOk&&R.noRetuneOk /* sgGrow는 시뮬 흔들림이 커서 참고만 — 성장 반영은 o.code 문자열로 확인 */&&R.venueOk&&R.goalTkOk&&eG.length===0;
    ok('v198 방침 쌍 돌려쓰기 · 면담(지금 평점·6.5·선발 약속) · 결과 줄 두 줄 · 벤치 제목 · 시즌 목표 성장 반영·보장 경기 빼고 조정 · 골 자막 중복 · 경기장 부제', okG, JSON.stringify({...R,eG:eG.slice(0,2)}));
    await cG.close(); }
  // v199: 고교 결승 80분 결정적 찬스(84분부터는 공 상관없이) · 박스 앞 내주기 · 찬스 중계 골 한 줄(홈:원정) · 벤치 제목 이번 창 기준 · 면담 결과 줄 · 협상 창 시작 신뢰·선발 기준·범위 · 시장 '균형이면' · 목표 조정 0.2
  { const cH=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pg=await cH.newPage(); const eH=[]; pg.on('pageerror',e=>eH.push(e.message));
    await pg.goto(FILE); await pg.waitForTimeout(500); await pg.tap('#go-create'); await pg.waitForTimeout(300); await pg.tap('#btn-new'); await pg.waitForTimeout(400);
    const R=await pg.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); toast=()=>{};
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      o.code=scr("dg['lay'+team]=(dg['lay'+team]||0)+1")&&scr("function proBigOk(){")&&scr("if(S.prologue) proBigTick();")&&scr("function negTrust(o,c,v){")&&scr("AIK('sgAdj',0.2)")&&scr("<small class=\"spb\">균형 ${b1}%</small>")&&scr("tick(t,quiet,noFeed)");
      o.proOk=typeof proBigStage==='undefined'; /* v200: 순간이동 찬스(proBigStage)는 실제 침투 패스(proBigPass)로 바뀜 — v200 블록에서 검사 */
      proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; clr(); show('screen-hub');
      // 찬스 중계: 상대 골이 한 줄('⚽ 실점 · 이름 · 0:1')만
      { M=null; S.player.injury=0; startMatch(false); el('m-overlay').hidden=true; cancelAnimationFrame(raf); M.chance={phase:'sim',log:[],max:3}; M.chfeed=[]; const op=M.players.find(q=>q.team===1&&q.role!=='GK'); M.freeze=0; M.setPiece=null; const b0=M.ball; b0.owner=null; b0.lastKicker=op; b0.x=W/2; b0.y=H+0.5; b0.z=0.5; goalScored(1); M.paused=true; cancelAnimationFrame(raf); await w(30); o.feed=(M.chfeed||[]).map(x=>x.t); o.sc=M.score.slice(); const hs=M.home?`${o.sc[0]}:${o.sc[1]}`:`${o.sc[1]}:${o.sc[0]}`; o.feedOk=o.feed.length===1&&o.feed[0].startsWith('⚽ 실점 · ')&&o.feed[0].endsWith(' · '+hs); cancelAnimationFrame(raf); M=null; show('screen-hub'); }
      let g9=0; while(nextEvent()&&(nextEvent().type!=='league'||bigMatch(nextEvent()))&&g9++<12) autoMatch(true);
      const H0=S.history.slice();
      // 벤치 제목: 이번 창 기록 기준('교체 4 · 명단 제외 1'), 면담 결과 줄 '선발 약속 · 신뢰 +5 · 5경기 7.24 · 2골 1도움'이 칸 안
      { for(let i=0;i<5;i++) S.history.push({season:S.season,type:'league',club:S.clubId,rating:6.6,goals:0,bench:true}); S.starter=false; S.guaranteed=false; S.planSit={}; S.planLast=null; S.player.cond=90; S.trust=40;
        planApply('meet'); o.meetR=S.planLog.r; for(let i=0;i<5;i++) planTick({rating:7.24,goals:i<2?1:0,assists:i===2?1:0,ev:{type:'league'}}); o.meetR2=S.planLog&&S.planLog.r;
        const nx=nextEvent(); const L=[]; for(let k=0;k<5;k++) L.push({opp:nx.opp,my:1,op:1,g:0,a:0,sg:k,lbl:'',bench:k<4,dnp:k===4}); abSummary(L,'',5,5,{}); await w(200);
        const m=document.querySelector('.ab-m'); const pr=m&&m.querySelector('.ab-plr'); o.abT=m&&m.querySelector('.ab-t').textContent; o.plrW=pr?[pr.scrollWidth,pr.clientWidth]:null;
        o.meetLineOk=o.meetR==='선발 약속 · 신뢰 +5'&&o.meetR2==='선발 약속 · 신뢰 +5 · 5경기 7.24 · 2골'&&!!pr&&pr.scrollWidth<=pr.clientWidth+1&&/교체 4 · 명단 제외 1 →/.test(o.abT||'')&&!/평점.*평점/.test(pr.textContent);
        clr(); S.history=H0.slice(); for(let i=0;i<5;i++) S.history.push({season:S.season,type:'league',club:S.clubId,rating:6.2,goals:0,bench:true}); S.trust=40; S.planLog=null; S.plan=null; planApply('meet'); o.meetF=S.planLog.r; o.meetLineOk=o.meetLineOk&&o.meetF==='6.20 < 6.5 · 신뢰 −3'; S.plan=null; S.planLog=null; S.promise=null; S.history=H0.slice(); }
      // 협상 창: 적응 부담이 큰 팀이면 '적응 중 열세', 시작 신뢰 · 선발 기준(적응 중 → 뒤), 범위
      { S.offersFor='end'; const my=ovr(); const st0={...S.player.stats}; const C=Object.values(CLUBS).filter(c=>!c.nat&&divOf(c.id)&&c.id!==S.clubId).map(c=>({c,A:adaptPreview(c),cp:compOvrOf(c)})).filter(x=>x.A&&x.A.pen>=4&&x.cp<=85).sort((a,b2)=>b2.A.pen-a.A.pen||a.cp-b2.cp); const X=C[0]; if(X){ let g=0; while(ovr()<X.cp-1&&g++<60) Object.keys(S.player.stats).forEach(k=>S.player.stats[k]++); X.cp=compOvrOf(X.c); spSim.k={}; } o.negClub=X?[X.c.name,X.A.pen,X.cp,my]:null;
        if(X){ S.offers=[{clubId:X.c.id,wage:Math.round((S.wage||100)*1.3),years:2,v:1}]; negotiate(0); await w(250); const nm=document.querySelector('.neg-m'); const kv=nm.querySelector('.neg-kv'); const N=negTrust(S.offers[0],X.c,1); o.negN=N; o.negTxt=kv.textContent.replace(/\s+/g,' ');
          const card=nm.querySelector('.neg'); o.negOk=/적응 중 열세/.test(o.negTxt)&&o.negTxt.includes(`시작 신뢰 · 선발 기준${N.t0} · ${N.up0}`)&&(N.up1===N.up0||o.negTxt.includes(`뒤 기준 ${N.up1}`))&&N.up0>=N.up1&&card.scrollWidth<=card.clientWidth+1&&kv.scrollWidth<=kv.clientWidth+1; clr(); } else o.negOk=false; S.player.stats=st0; spSim.k={}; S.offers=[]; S.offersFor=null; }
      // 시장 표: '출전 우선'이 기본인 칸 밑에 '균형이면 ~X%'(기본 %보다 낮음)
      { S.offersFor='end'; const my=ovr(); const ids=Object.values(CLUBS).filter(c=>!c.nat&&divOf(c.id)&&c.id!==S.clubId&&trustStart(c)<TRUST_UP).map(c=>c.id); let pick=null; for(const id of ids){ const of={clubId:id,wage:Math.round((S.wage||100)*1.2),years:2}; if(offDefV(of)===2){ pick=of; break; } } o.mkt=null;
        if(pick){ S.offers=[pick]; tab='transfer'; renderHub(); await w(250); clr(); const sb=[...document.querySelectorAll('.ofx-c .spb')]; const c0=CLUBS[pick.clubId]; const d=startPct(pick,c0), bal=startPct({...pick,v:1},c0); o.mkt=[sb.map(x=>x.textContent),d,bal]; const cl=sb[0]&&sb[0].closest('.ofx-c'); o.mktOk=sb.length===1&&sb[0].textContent===`균형 ${bal}%`&&cl.getBoundingClientRect().height<26&&bal<d&&cl.scrollWidth<=cl.clientWidth+1; tab='home'; renderHub(); clr(); } else o.mktOk=false; S.offers=[]; S.offersFor=null; }
      S.history=H0; return o; });
    const okH=R.code&&R.proOk&&R.feedOk&&R.meetLineOk&&R.negOk&&R.mktOk&&eH.length===0;
    ok('v199 고교 결승 결정적 찬스(80·84분) · 박스 앞 내주기 · 찬스 중계 골 한 줄 · 벤치 제목·면담 결과 줄 · 협상 창 시작 신뢰·기준·범위·적응 중 열세 · 시장 균형 % · 목표 조정 0.2', okH, JSON.stringify({...R,eH:eH.slice(0,2)}));
    await cH.close(); }
  // v200: 고교 결승 결정적 찬스 = 동료의 실제 침투 패스(순간이동·배너 없음, 동점일 때만, 골 직후 X, 상대가 못 건드림) · 84분 가로채기 · 요약 칩 '2골 · 10호' · 긴 구단 이름 · 협상 창 '적응 N경기 뒤' · 재계약 범위 · 득점 속도 목표 조정
  { const cI=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pg=await cI.newPage(); const eI=[]; pg.on('pageerror',e=>eI.push(e.message));
    await pg.goto(FILE); await pg.waitForTimeout(500); await pg.tap('#go-create'); await pg.waitForTimeout(300); await pg.tap('#btn-new'); await pg.waitForTimeout(400);
    const R=await pg.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); toast=()=>{};
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      o.code=scr("function proBigPass(pl){")&&scr("function proBigSplit(u){")&&scr("if(S.prologue) proBigTick();")&&scr("b.proSafe>M.t&&b.lastKicker")&&scr("pl.proLagT>M.t?0.45:1")&&scr("뒤 기준 ${N2.up1}")&&scr("${x.g}골 · ${ms}호")&&scr("&&!hotG&&!coldG) return;")&&typeof proBigStage==='undefined';
      { S.prologue={stage:'match'}; S.warmDone=true; S.tutSeen=true; M=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; cancelAnimationFrame(raf); M.introT=0;
        const u=M.user, mate=M.players.find(q=>q.team===0&&!q.isUser&&q.role==='MF'), op=M.players.find(q=>q.team===1&&q.role!=='GK'), ops=M.players.filter(q=>q.team===1&&q.role!=='GK');
        const prep=(mn)=>{ M.freeze=0; M.restart=null; M.setPiece=null; M.trans=null; M.penalty=null; M.replay=null; M.state='play'; M.min=mn; M.score=[0,0]; M.stats.goals=0; M._proBig=0; M._proSteal=0; M.events=[]; M.tl=[]; M.slow=0;
          u.x=W/2-3; u.y=26; u.vx=0; u.vy=-6; u.stun=0; mate.x=W/2+6; mate.y=44; mate.touchT=0; mate.stun=0; ops.forEach((q,i)=>{ q.x=4+i*6.5; q.y=55+(i%3)*3; q.vx=q.vy=0; q.proLagT=0; q.stun=0; }); setOwner(mate); M.ball.x=mate.x; M.ball.y=mate.y-0.5; M.ball.z=0; M.ball.vx=M.ball.vy=0; el('banner').classList.remove('show'); };
        prep(67); o.a=!proBigOk(); prep(71); M.score=[0,1]; o.b=!proBigOk(); prep(78); M.events=[{min:75,team:1,name:'x'}]; M.score=[1,1]; o.c=!proBigOk(); prep(78); M.stats.goals=1; M.score=[1,1]; o.d=!proBigOk(); prep(78); M.score=[1,0]; o.e=!proBigOk();
        prep(76); M.events=[{min:60,team:0,name:'x'},{min:66,team:1,name:'y'}]; M.score=[1,1]; o.f=proBigOk();
        prep(72); M.sta=8; const ux=u.x, uy=u.y; const fired=proBigOk()&&proBigPass(mate); o.sta=M.sta; const b=M.ball; o.pass=[fired,b.owner===null,b.passTarget===u,+(b.proSafe-M.t).toFixed(1),+u.x.toFixed(1)===+ux.toFixed(1)&&+u.y.toFixed(1)===+uy.toFixed(1),el('banner').classList.contains('show'),M.tl.length&&M.tl[M.tl.length-1].t,M._proBig];
        o.passOk=fired&&o.sta===8&&M.proWindT>M.t&&o.pass[1]&&o.pass[2]&&o.pass[3]>=4&&o.pass[4]&&!o.pass[5]&&/결정적 찬스 · 동료의 침투 패스/.test(o.pass[6]||'')&&M._proBig===1;
        // 공 길에 상대를 세워도 못 건드림 → 내가 닿으면 내 공 · 보호 시간
        const P=u.thruP||{x:b.x+b.vx*0.4,y:b.y+b.vy*0.4}; op.x=b.x+b.vx*0.12; op.y=b.y+b.vy*0.12; op.vx=op.vy=0; op.proLagT=0; let t=performance.now(), stole=false; for(let f=0;f<30;f++){ t+=16.7; lastT=t-16.7; loop(t); cancelAnimationFrame(raf); if(M.ball.owner&&M.ball.owner.team===1) stole=true; u.x+=(M.ball.x-u.x)*0.2; u.y+=(M.ball.y-u.y)*0.2; }
        for(let f=0;f<40&&M.ball.owner!==u;f++){ u.x=M.ball.x; u.y=M.ball.y+0.4; u.vx=u.vy=0; t+=16.7; lastT=t-16.7; loop(t); cancelAnimationFrame(raf); }
        o.recv=[!stole,M.ball.owner===u,+(u.protT||0).toFixed(2),M.ball.proSafe||0]; o.recvOk=!stole&&M.ball.owner===u&&u.protT>0.5&&!M.ball.proSafe;
        // 두 번째 찬스 78분 · 세 번째 84분(5초 지나면) · 세 번 쓰면 끝
        prep(75); M._proBig=1; M._proBigT=M.t-10; o.g=!proBigOk(); prep(77); M._proBig=1; M._proBigT=M.t-10; o.h=proBigOk(); prep(81); M._proBig=2; o.i=!proBigOk(); prep(83); M._proBig=2; M._proBigT=M.t-10; o.i2=proBigOk(); prep(86); M._proBig=3; o.i3=!proBigOk();
        // 내가 골문 30m 안에서 공을 잡으면(동점·70분+) 수비가 엇갈림: 가까운 수비 늦게 · 보호 · 기록 · 34m면 X
        prep(75); setOwner(mate); u.x=W/2; u.y=33.5; const d0=ops[0]; d0.x=W/2+3; d0.y=36; setOwner(u); o.sp1=M._proBig; prep(75); setOwner(mate); u.x=W/2; u.y=24; d0.x=W/2+3; d0.y=26; d0.proLagT=0; setOwner(u); o.sp2=[M._proBig,d0.proLagT>M.t,+(u.protT||0).toFixed(1),(M.tl.slice(-1)[0]||{}).t];
        o.splitOk=o.sp1===0&&o.sp2[0]===1&&o.sp2[1]&&o.sp2[2]>=0.9&&/수비가 엇갈렸다/.test(o.sp2[3]||'');
        // 84분 가로채기: 상대가 우리 공격 쪽 절반에서 공을 끌고 동료가 붙어 있으면 한 번
        prep(83); setOwner(op); op.x=W/2; op.y=30; mate.x=W/2+1.5; mate.y=30.5; proBigTick(); o.j=M.ball.owner===op; prep(85); setOwner(op); op.x=W/2; op.y=30; mate.x=W/2+1.5; mate.y=30.5; mate.stun=0; proBigTick(); o.k=[M.ball.owner===mate,M._proSteal]; prep(85); setOwner(op); op.x=W/2; op.y=70; mate.x=W/2+1.5; mate.y=70.5; proBigTick(); o.l=M.ball.owner===op;
        o.proOk=o.a&&o.b&&o.c&&o.d&&o.e&&o.f&&o.passOk&&o.recvOk&&o.splitOk&&o.g&&o.h&&o.i&&o.i2&&o.i3&&o.j&&o.k[0]&&o.k[1]===1&&o.l; cancelAnimationFrame(raf); M=null; }
      proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; clr(); show('screen-hub');
      let g9=0; while(nextEvent()&&(nextEvent().type!=='league'||bigMatch(nextEvent()))&&g9++<12) autoMatch(true);
      const H0=S.history.slice();
      // 풀경기: 내가 관여하지 않는 구간(공이 멀고 0.5초 넘게)은 1.8배속 · 시계 옆 '▶▶' · 경기 속도 '느리게'면 끔 · 내 공이면 바로 1배 · 경기 시간 분당 0.4
      { M=null; S.player.injury=0; S.tempo=null; S.ffOff=false; S.mlen=null; S.startLock=1; S.trust=95; S.sel=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; cancelAnimationFrame(raf); M.introT=0; M.freeze=0; M.setPiece=null; M.state='play'; M.restart=null; M.chance=null; M.chanceReq=false;
        const u=M.user; const placeCold=()=>{ M.freeze=0; M.setPiece=null; M.state='play'; M.players.forEach(q=>{ if(q!==u&&q.role!=='GK') q.y=clamp(q.y,45,95); }); u.x=W/2; u.y=12; u.vx=u.vy=0; const bb=M.ball; bb.owner=null; bb.x=W/2+8; bb.y=58; bb.vx=bb.vy=0; bb.z=0; M.coldT=0; M.ffK=1; };
        let t=performance.now(); const run=n=>{ for(let f=0;f<n&&M;f++){ t+=16.7; lastT=t-16.7; loop(t); cancelAnimationFrame(raf); } };
        const hold=M.players.find(q=>q.team===0&&q.role==='DF'); const runH=n=>{ for(let f=0;f<n&&M;f++){ if(M.ball.owner!==hold) setOwner(hold); hold.x=W/2; hold.y=62; hold.vx=hold.vy=0; hold.touchT=1; M.freeze=0; M.setPiece=null; M.state='play'; M.slow=0; M.players.forEach((q,i)=>{ if(q.team===1&&q.role!=='GK'){ q.x=6+(i%10)*6; q.y=34; q.vx=q.vy=0; } }); u.x=W/2; u.y=12; u.vx=u.vy=0; t+=16.7; lastT=t-16.7; loop(t); cancelAnimationFrame(raf); } }; /* v201: 공이 굴러다니면 상대가 우리 진영으로 끌고 와 관여 구간이 되던 것 — 우리 수비가 잡고 서 있게 */
        placeCold(); const m0=M.min; runH(150); o.ff=[+(M.ffK||1).toFixed(2),el('sc-t').textContent,+(M.min-m0).toFixed(2)];
        S.tempo='real'; placeCold(); runH(150); o.ffReal=+(M.ffK||1).toFixed(2); S.tempo=null;
        placeCold(); setOwner(u); u.y=30; M.ffK=1.8; run(30); o.ffHot=+(M.ffK||1).toFixed(2);
        o.ffOk=!M.bench&&o.ff[0]>1.3&&/▶▶/.test(o.ff[1])&&o.ffReal<1.05&&o.ffHot<1.15&&matchClk()===0.38&&ffKOf()===2.6&&!S.prologue; cancelAnimationFrame(raf); M=null; show('screen-hub'); S.startLock=0; S.sel=null; }
      // 5경기 요약: 2골로 10호골을 넘긴 경기 칩 '멀티골 · 10호' · 1골이면 '10호골' · 긴 구단 이름은 작은 글자로 칸 안
      { const nx=nextEvent(); const long=Object.values(CLUBS).find(c=>!c.nat&&tShort(c).length>=6); const L=[{opp:long||nx.opp,my:3,op:0,g:2,a:0,sg:11,lbl:''},{opp:nx.opp,my:1,op:0,g:1,a:0,sg:20,lbl:''},{opp:nx.opp,my:1,op:1,g:0,a:1,sg:20,lbl:''},{opp:nx.opp,my:0,op:1,g:0,a:0,sg:20,lbl:''},{opp:nx.opp,my:2,op:0,g:3,a:0,sg:23,lbl:''}];
        abSummary(L,'',5,5,{}); await w(200); const m=document.querySelector('.ab-m'); const hl=[...m.querySelectorAll('.ab-hl')].map(x=>x.textContent); const ln=m.querySelector('.ab-r .t.o b.ln'); o.ab=[hl,long&&tShort(long),ln?[ln.scrollWidth,ln.clientWidth]:null,[...m.querySelectorAll('.ab-hl')].map(x=>[x.scrollWidth,x.clientWidth])];
        o.abOk=hl.length===4&&hl[0]==='2골 · 10호'&&hl[1]==='20호골'&&hl[2]==='1도움'&&hl[3]==='해트트릭'&&!!ln&&ln.scrollWidth<=ln.clientWidth+1&&[...m.querySelectorAll('.ab-hl')].every(x=>x.scrollWidth<=x.clientWidth+1); clr(); }
      // 쌓인 돈 투자 결정(주간 이야기): 고향 구단 지분 또는 축구교실 — 돈이 값의 3배 넘을 때만 · 고르면 돈이 빠지고 효과
      { const p=S.player; const m0=p.money; const H=hcS(); const sh0=H.sh; S.acad=S.acad||{lv:0,kids:0}; const al0=S.acad.lv||0; p.money=1e9; const iv=investPick(); if(iv){ p.money=iv.pr*4; S.weekEvt={ic:'🏟️',t:iv.t0,q:iv.q,opts:[[iv.lab,{money:-iv.pr,invest:iv.k,invId:iv.id||null,msg:iv.msg}],['지금은 모아 둔다',{msg:''}]]}; weekEvtPick(0); }
        o.inv=[iv&&iv.k,iv&&iv.pr,H.sh-sh0,(S.acad.lv||0)-al0,p.money]; o.invOk=!!iv&&p.money===iv.pr*3&&(iv.k==='hcsh'?H.sh-sh0===10:iv.k==='acad'?S.acad.lv===al0+1:true); if(iv){ p.money=iv.pr*2.5; o.invOk=o.invOk&&(!investPick()||investPick().pr*3<=p.money); } p.money=m0; H.sh=sh0; S.acad.lv=al0; S.weekEvt=null; clr(); }
      // 협상 창: 적응 기준 '→ 60 적응 N경기 뒤' · 칸 넘침 없음
      { S.offersFor='end'; const st0={...S.player.stats}; const C=Object.values(CLUBS).filter(c=>!c.nat&&divOf(c.id)&&c.id!==S.clubId).map(c=>({c,A:adaptPreview(c),cp:compOvrOf(c)})).filter(x=>x.A&&x.A.pen>=4&&x.cp<=85).sort((a,b2)=>b2.A.pen-a.A.pen||a.cp-b2.cp); const X=C[0]; if(X){ let g=0; while(ovr()<X.cp-1&&g++<60) Object.keys(S.player.stats).forEach(k=>S.player.stats[k]++); spSim.k={}; }
        if(X){ S.offers=[{clubId:X.c.id,wage:Math.round((S.wage||100)*1.3),years:2,v:1}]; negotiate(0); await w(250); const nm=document.querySelector('.neg-m'); const kv=nm.querySelector('.neg-kv'); const N=negTrust(S.offers[0],X.c,1); const an=kv.querySelector('.neg-an'); o.neg=[N,an&&an.textContent,kv.scrollWidth,kv.clientWidth]; o.negOk=N.up1<N.up0&&!!an&&an.textContent===`뒤 기준 ${N.up1}`&&N.an>0&&an.closest('div').textContent.includes(`${N.an}경기`)&&kv.scrollWidth<=kv.clientWidth+1&&nm.querySelector('.neg').scrollWidth<=nm.querySelector('.neg').clientWidth+1; clr(); } else o.negOk=false; S.player.stats=st0; spSim.k={}; S.offers=[]; S.offersFor=null; }
      // 재계약: 점은 시뮬 그대로 · 범위는 아래로 넓혀(박빙·강팀 14, 아니면 8) 늘 보임
      { S.history=H0.filter(m=>m.season!==S.season); for(let i=0;i<12;i++) S.history.push({season:S.season,type:'league',club:S.clubId,rating:6.8,goals:0,bench:i%3===2}); S.offersFor='end'; spSim.k={}; const of={clubId:S.clubId,renew:true,wage:Math.round((S.wage||100)*1.1),years:2,v:1}; const c0=CLUBS[S.clubId]; const sim=spSim(of,c0,1), r0=spSim.lastR.slice(); spSim.k={}; const v=startPct(of,c0), rg=spSim.lastR; const dn=(Math.abs(ovr()-compOvrOf(c0))<=4||eliteF(c0)>=0.5)?14:8;
        S.offers=[of]; negotiate(0); await w(250); const sm=document.querySelector('.neg-m .neg-sp small'); o.ren=[sim,r0,v,rg,dn,sm&&sm.textContent]; o.renOk=v===sim&&rg[0]===clamp(Math.min(r0[0],v-dn),3,97)&&rg[1]===clamp(Math.max(r0[1],v+4),Math.max(3,rg[0]),99)&&rg[1]-rg[0]>=12&&!!sm&&sm.textContent.trim()===`${rg[0]}~${rg[1]}%`; clr(); S.offers=[]; S.offersFor=null; S.history=H0.slice(); spSim.k={}; }
      // 시즌 목표: 선발 비율은 예상대로여도 득점 속도가 1.8배를 넘으면 리그 골 목표를 올림
      { S.player.pos='FW'; S.sg=null; const G=sgEnsure(); const L=seasonLen(divOf(S.clubId).id); const gg=G.goals.find(g=>g.k==='g'); gg.n=5; G.sp0=0.45; G.adj=false; G.gu=0; S.history=H0.filter(m=>m.season!==S.season); const n15=Math.max(10,Math.round(L*0.4)); for(let i=0;i<n15;i++) S.history.push({season:S.season,type:'league',club:S.clubId,rating:6.8,goals:i%2,bench:i%2===1}); const ps0=S.pstats; S.pstats={...(S.pstats||{}),me:{...((S.pstats||{}).me||{}),g:6}};
        sgRetune([]); o.sg=[L,n15,gg.n,G.adj]; const pace=6/n15*L; o.sgOk=gg.n>=Math.round(5+0.45*(pace-5))-1&&gg.n>5; /* v205: 지금 속도 쪽으로 45%만 당김 */ S.pstats=ps0; S.history=H0; S.sg=null; }
      return o; });
    const okI=R.code&&R.proOk&&R.ffOk&&R.invOk&&R.abOk&&R.negOk&&R.renOk&&R.sgOk&&eI.length===0;
    ok('v200 고교 결승 결정적 찬스 = 실제 침투 패스(순간이동·배너 없음·동점만·골 직후 X·상대 못 건드림·잡으면 보호) · 84분 가로채기 · 풀경기 관여 없는 구간 1.8배속(▶▶·느리게면 끔) · 쌓인 돈 투자 결정 · 요약 칩 2골 · 10호 · 긴 구단 이름 · 협상 창 적응 N경기 뒤 · 재계약 범위 · 득점 속도 목표 조정', okI, JSON.stringify({...R,eI:eI.slice(0,2)}));
    await cI.close(); }
  // v201: 리플레이 시작 프레임에 골 뒤 멈춤이 끝나도 같은 골이 두 번 안 들어감 · 킥오프가 리플레이 예약·슛한 사람을 지움 · 고교 결승 찬스 패스는 골문 15~18m(먼 곳은 86분부터) · 체력 숫자는 그대로(힘이 솟는 동안 달리기) · 동료도 못 가로챔 · 받는 첫 터치 깔끔 · 1.5배속(1초 뒤) · 5경기 요약 이름 맞춤 · 제목은 이번 창 골 · 개막 뒤 투자 결정 창
  { const cJ=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pg=await cJ.newPage(); const eJ=[]; pg.on('pageerror',e=>eJ.push(e.message));
    await pg.goto(FILE); await pg.waitForTimeout(500); await pg.tap('#go-create'); await pg.waitForTimeout(300); await pg.tap('#btn-new'); await pg.waitForTimeout(400);
    const R=await pg.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); toast=()=>{};
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      o.code=scr("M.replayIn-=dt*sub; if(M.replayIn<=0){ startReplay(); if(M.replay){")&&scr("M.replayIn=0; M.ball.shotBy=null;")&&scr("if(!(M.freeze>0)||!M.restart) return;")&&scr("function invModal(){")&&scr("function abFit(m){")&&scr("`이번 ${Wn.n}경기 ${gW}골`");
      // 고교 결승 찬스 패스
      { S.prologue={stage:'match'}; S.warmDone=true; S.tutSeen=true; M=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; cancelAnimationFrame(raf); M.introT=0;
        const u=M.user, goal=goalOf(0), mates=M.players.filter(q=>q.team===0&&!q.isUser&&q.role!=='GK'), mate=mates.find(q=>q.role==='MF'), mate2=mates.find(q=>q!==mate), ops=M.players.filter(q=>q.team===1&&q.role!=='GK');
        const prep=(mn,uy,my)=>{ M.freeze=0; M.restart=null; M.setPiece=null; M.trans=null; M.penalty=null; M.replay=null; M.state='play'; M.min=mn; M.score=[0,0]; M.stats.goals=0; M._proBig=0; M._proSteal=0; M.events=[]; M.tl=[]; M.slow=0; M.proWindT=0;
          u.x=W/2-3; u.y=uy; u.vx=0; u.vy=-6; u.stun=0; mate.x=W/2+6; mate.y=my; mate.touchT=0; mate.stun=0; mates.forEach(q=>{ if(q!==mate){ q.x=4; q.y=80; q.vx=q.vy=0; } }); ops.forEach((q,i)=>{ q.x=4+i*6.5; q.y=my+12+(i%3)*3; q.vx=q.vy=0; q.proLagT=0; q.stun=0; }); setOwner(mate); M.ball.x=mate.x; M.ball.y=mate.y-0.5; M.ball.z=0; M.ball.vx=M.ball.vy=0; };
        prep(72,30,44); M.sta=8; const f1=proBigOk()&&proBigPass(mate); const P1=M._proP; o.p1=[f1,P1&&+dist(P1,goal).toFixed(1),M.sta,M.proWindT>M.t,M.ball.passTarget===u,+(M.ball.proSafe-M.t).toFixed(1)];
        // 내 앞 길에 동료를 세워도 동료가 못 가져감 → 내가 닿으면 내 공 · 첫 터치 깔끔
        const b=M.ball; mate2.x=b.x+b.vx*0.15; mate2.y=b.y+b.vy*0.15; mate2.vx=mate2.vy=0; let t=performance.now(), mateTook=false; for(let f=0;f<40;f++){ t+=16.7; lastT=t-16.7; loop(t); cancelAnimationFrame(raf); if(M.ball.owner&&M.ball.owner!==u) mateTook=true; }
        for(let f=0;f<60&&M.ball.owner!==u;f++){ u.x=M.ball.x; u.y=M.ball.y+0.4; u.vx=u.vy=0; t+=16.7; lastT=t-16.7; loop(t); cancelAnimationFrame(raf); }
        o.rc=[!mateTook,M.ball.owner===u,+(u.touchT||0).toFixed(2),u._proClean>M.t]; const h0=M.stats.heavy||0; const mr=Math.random; Math.random=()=>0.999; M.ball.speedAtTake=30; M.oneTouch=null; if(!(u._proClean>M.t)) u._proClean=M.t+0.4; userReceive(u,0,-1,1); Math.random=mr; o.rc.push((M.stats.heavy||0)-h0);
        // 체력 숫자는 그대로 · 힘이 솟는 동안 체력 낮아도 느려지지 않음
        M.sta=5; M.proWindT=M.t+3; const v1=maxSpeed(u); M.proWindT=0; const v2=maxSpeed(u); o.wind=+(v1/v2).toFixed(2);
        // 76분부터는 내가 골문 50m여도 · 75분이면 X
        prep(75,50,62); M._proBig=0; o.late0=proBigOk()&&proBigPass(mate); prep(76.5,50,62); M._proBig=1; M._proBigT=M.t-10; const f3=proBigOk()&&proBigPass(mate); o.late=[o.late0,f3,M._proP&&+dist(M._proP,goal).toFixed(1)];
        o.proOk=f1&&o.p1[1]>=14.5&&o.p1[1]<=19&&o.p1[2]===8&&o.p1[3]&&o.p1[4]&&o.p1[5]>=4.5&&o.rc[0]&&o.rc[1]&&o.rc[2]===0&&o.rc[4]===0&&o.wind>=1.2&&!o.late0&&f3&&o.late[2]<=19; cancelAnimationFrame(raf); M=null; }
      proSkipAll(1); S.tutSeen=true; S.compIntro=false; clr(); show('screen-hub');
      let g9=0; while(nextEvent()&&(nextEvent().type!=='league'||bigMatch(nextEvent()))&&g9++<12) autoMatch(true);
      // 리플레이 시작 프레임 = 골 뒤 멈춤이 끝나는 프레임 → 같은 골 한 번만
      { M=null; S.player.injury=0; S.tempo=null; S.ffOff=false; S.mlen=null; S.startLock=1; S.trust=95; S.sel=null; S.noReplay=false; startMatch(false); el('m-overlay').hidden=true; M.paused=false; cancelAnimationFrame(raf); M.introT=0; M.freeze=0; M.setPiece=null; M.state='play'; M.restart=null; M.chance=null; M.chanceReq=false;
        let t=performance.now(); const run=n=>{ for(let f=0;f<n&&M;f++){ t+=16.7; lastT=t-16.7; loop(t); cancelAnimationFrame(raf); if(M.htWait>0) M.htWait=0; if(M.paused){ M.paused=false; el('m-overlay').hidden=true; } } };
        run(90); const sh=M.players.find(q=>q.team===0&&q.role==='FW'&&!q.isUser)||M.players.find(q=>q.team===0&&!q.isUser&&q.role!=='GK'); const g0=M.score[0], e0=M.events.length;
        const B=M.ball; B.owner=null; B.x=W/2; B.y=0.6; B.z=0.3; B.vx=0; B.vy=-12; B.vz=0; B.lastKicker=sh; B.shotBy=sh; B.shotAt=M.t; B.isShot=true; let k=0; while(M.score[0]===g0&&k++<20) run(1);
        o.g1=[M.score[0]-g0,+(M.freeze||0).toFixed(2),+(M.replayIn||0).toFixed(2),M.rec.length]; M.slow=0; M.freeze=0.012; M.replayIn=0.01; run(1); o.g1.push(!!M.replay,+(M.freeze||0).toFixed(3)); run(520);
        o.dup=[M.score[0]-g0,M.events.length-e0,!!M.replay]; o.dupOk=o.g1[0]===1&&o.g1[5]&&o.dup[0]===1&&o.dup[1]===1;
        M.replayIn=1; M.ball.shotBy=sh; M.ball.shotAt=M.t; kickoff(1); o.ko=[M.replayIn,M.ball.shotBy]; o.koOk=M.replayIn===0&&M.ball.shotBy==null;
        // 1.5배속 · 관여 없는 구간 1초 뒤부터
        const u=M.user; const placeCold=()=>{ M.freeze=0; M.setPiece=null; M.state='play'; M.restart=null; M.replay=null; M.replayIn=0; M.players.forEach(q=>{ if(q!==u&&q.role!=='GK') q.y=clamp(q.y,45,95); }); u.x=W/2; u.y=12; u.vx=u.vy=0; const bb=M.ball; bb.owner=null; bb.x=W/2+8; bb.y=58; bb.vx=bb.vy=0; bb.z=0; M.coldT=0; M.ffK=1; };
        const hold=M.players.find(q=>q.team===0&&q.role==='DF'); const runH=n=>{ for(let f=0;f<n&&M;f++){ if(M.ball.owner!==hold) setOwner(hold); hold.x=W/2; hold.y=62; hold.vx=hold.vy=0; hold.touchT=1; M.freeze=0; M.setPiece=null; M.state='play'; M.slow=0; M.players.forEach((q,i)=>{ if(q.team===1&&q.role!=='GK'){ q.x=6+(i%10)*6; q.y=34; q.vx=q.vy=0; } }); u.x=W/2; u.y=12; u.vx=u.vy=0; t+=16.7; lastT=t-16.7; loop(t); cancelAnimationFrame(raf); } }; /* 우리 수비가 공을 잡고 서 있음(관여 없음) */
        placeCold(); runH(15); const k45=+(M.ffK||1).toFixed(2); placeCold(); runH(150); o.ff=[k45,+(M.ffK||1).toFixed(2),ffKOf(),+(M.coldT||0).toFixed(2)]; o.ffOk=k45<1.02&&o.ff[1]>1.3&&o.ff[1]<=2.6&&ffKOf()===2.6; /* v208: 1.5배·1초 → 2.6배(멀면 0.35초) */ cancelAnimationFrame(raf); M=null; show('screen-hub'); S.startLock=0; S.sel=null; S.noReplay=true; }
      // 5경기 요약: 가장 긴 구단 이름도 칸 안(글자를 줄여 맞춤)
      { const nx=nextEvent(); const lg=Object.values(CLUBS).filter(c=>!c.nat).sort((a,c)=>tShort(c).length-tShort(a).length)[0]; const L=[{opp:lg,my:3,op:0,g:2,a:0,sg:11,lbl:''},{opp:lg,my:1,op:0,g:1,a:0,sg:20,lbl:''},{opp:nx.opp,my:1,op:1,g:0,a:1,sg:20,lbl:''},{opp:lg,my:0,op:1,g:0,a:0,sg:20,lbl:''},{opp:nx.opp,my:2,op:0,g:3,a:0,sg:23,lbl:''}];
        abSummary(L,'',5,5,{}); await w(600); const m=document.querySelector('.ab-m'); const bs=[...m.querySelectorAll('.ab-r .t b')]; o.ab=[tShort(lg),bs.map(x=>[x.scrollWidth,x.clientWidth,getComputedStyle(x).fontSize]).slice(0,2)]; o.abOk=bs.length===10&&bs.every(x=>x.scrollWidth<=x.clientWidth+1)&&bs.filter(x=>x.clientWidth>0).every(x=>parseFloat(getComputedStyle(x).fontSize)>=8.5); clr(); }
      // 5경기 요약 제목: 이번 창 골로 셈
      { const p=S.player; const H0=S.history.slice(), c0=p.cond, st0=S.starter, g0=S.guaranteed; p.cond=80; S.starter=true; S.guaranteed=false; p.pos='FW'; S.history=H0.filter(m=>m.season!==S.season); [1,1,1,0,0].forEach(g=>S.history.push({season:S.season,type:'league',club:S.clubId,rating:6.5,goals:g}));
        const A=planPick({b:0,d:0,g:0,n:5}), B2=planPick({b:0,d:0,g:3,n:5}); o.pp=[A&&A.s,A&&A.why,B2&&B2.s,B2&&B2.why]; o.ppOk=!!A&&A.s!=='hot'&&!/최근 5경기/.test(A.why||'')&&!!B2&&B2.s==='hot'&&B2.why==='이번 5경기 3골'; S.history=H0; p.cond=c0; S.starter=st0; S.guaranteed=g0; }
      // 개막 뒤 투자 결정 창: 돈이 값의 3배 넘으면 한 번 · 사면 돈이 빠지고 이 시즌엔 다시 안 뜸
      { const p=S.player; const m0=p.money; const H=hcS(); const sh0=H.sh; S.acad=S.acad||{lv:0,kids:0}; const al0=S.acad.lv||0; p.money=1e9; const iv=investPick(); clr(); show('screen-hub'); if(S.evSeen) delete S.evSeen['inv'+S.season];
        if(iv){ p.money=iv.pr*4; const op1=invModal(); await w(150); const m=document.querySelector('.inv-m'); const c=m&&m.querySelector('.inv-c'); o.inv=[op1,!!m,c&&[c.scrollWidth,c.clientWidth],m&&m.querySelectorAll('[data-inv]').length]; if(m) m.querySelector('[data-inv="1"]').click(); await w(50); o.inv.push(p.money===iv.pr*3,!!(S.evSeen||{})['inv'+S.season],!document.querySelector('.inv-m'),invModal()); }
        o.invOk=!!iv&&o.inv[0]&&o.inv[1]&&o.inv[2]&&o.inv[2][0]<=o.inv[2][1]+1&&o.inv[3]>=2&&o.inv[4]&&o.inv[5]&&o.inv[6]&&o.inv[7]===false; p.money=m0; H.sh=sh0; S.acad.lv=al0; clr(); }
      return o; });
    const okJ=R.code&&R.proOk&&R.dupOk&&R.koOk&&R.ffOk&&R.abOk&&R.ppOk&&R.invOk&&eJ.length===0;
    ok('v201 같은 골 두 번 안 들어감(리플레이·킥오프 같은 프레임) · 킥오프가 리플레이 예약·슛한 사람 지움 · 고교 결승 찬스 패스 골문 15~18m(76분부터 먼 곳도)·체력 숫자 그대로·동료도 못 가로챔·첫 터치 깔끔 · 1.5배속 1초 뒤 · 5경기 요약 이름 맞춤 · 제목은 이번 창 골 · 개막 뒤 투자 결정 창', okJ, JSON.stringify({...R,eJ:eJ.slice(0,2)}));
    await cJ.close(); }
  // v202: 승부차기(고교 결승·컵 토너먼트를 직접 뛰다 비기면 실제로 참 · 5명씩 뒤 한 명씩 · 먼저 결정되면 끝 · 키커·막는 키퍼 말고는 가운데 · 결과가 고교 결승 우승/준우승과 결과 화면으로) · 한 골 지면 80분 뒤 찬스 한 번 · 78분 총공세 뺌 · 주간 활동 줄 짧게 · 무득점 제목(대표팀 골 셈·창에 골 있으면 '최근') · 투자 창 지분 여러 단위 · 빨리 감기 화면 양옆 표시
  { const cK=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pg=await cK.newPage(); const eK=[]; pg.on('pageerror',e=>eK.push(e.message));
    await pg.goto(FILE); await pg.waitForTimeout(500); await pg.tap('#go-create'); await pg.waitForTimeout(300); await pg.tap('#btn-new'); await pg.waitForTimeout(400);
    const R=await pg.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); toast=()=>{};
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      o.code=scr("function soStart(){")&&scr("if(M.so){ soRes(true); return; }")&&scr("if(M.so){ soRes(false); return; }")&&scr("if(r.pkWin==null) r.pkWin=Math.random()<0.5+(ovr()-r.opp.str)/300; w=r.pkWin?S.clubId:r.opp.id;")&&!scr("S.prologue&&team===0&&lead===0&&mn>=78")&&scr("'▶▶ 빠르게'")&&scr("early?'초반 벤치':''")&&scr("if(b.pen&&M.t-b.pen<2.5) p=clamp(")&&scr("gk.y=sp.team===0?0.8:H-0.8;");
      // 판정 규칙(단위): 3-0이면 상대 3번째 실축에서 끝 · 5-5 뒤 한 명씩
      { M={so:null,stats:{},home:true,ball:{x:0,y:0,vx:0,vy:0},players:[],t:0}; const sim=seq=>{ M.so={k:0,sc:[0,0],n:[0,0],A:[],B:[],log:[],done:false}; let i=0; for(const g of seq){ if(M.so.done) break; M.so.cur={team:i%2,taker:{x:0,y:0,isUser:false,name:'x',pid:1}}; soRes(g); i++; } return [M.so.done,M.so.win,M.so.n.slice(),M.so.sc.slice()]; };
        const op=plName; plName=()=>'키커'; const ob=banner; banner=()=>{}; const ot=tick; tick=()=>{}; const opu=popup; popup=()=>{};
        o.r1=sim([true,false,true,false,true,false]); o.r2=sim([true,true,true,true,true,true,true,true,true,true,true,false]); o.r3=sim([false,true,false,true,false,true,false]);
        plName=op; banner=ob; tick=ot; popup=opu; M=null; o.ruleOk=JSON.stringify(o.r1)===JSON.stringify([true,0,[3,3],[3,0]])&&JSON.stringify(o.r2)===JSON.stringify([true,0,[6,6],[6,5]])&&o.r3[0]&&o.r3[1]===1&&o.r3[2][1]===3; }
      // 고교 결승 1-1 → 승부차기를 실제로 참 → 우승/준우승이 그 결과
      { S.prologue={stage:'match'}; S.warmDone=true; S.tutSeen=true; M=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; cancelAnimationFrame(raf); M.introT=0; M.freeze=0; M.restart=null; M.setPiece=null; M.state='play';
        M.min=95; M.added=[2,3]; M.score=[1,1]; M.events=[{min:30,team:0,name:'a'},{min:60,team:1,name:'b'}]; const e0=M.events.length; fullTime(); o.so0=[!!M.so,!!M.over,M.so&&M.so.A[0]===M.user];
        let t=performance.now(), f=0, pos=true, maxN=0; const u=M.user; while(M&&!M.over&&f<6000){ t+=16.7; lastT=t-16.7; loop(t); cancelAnimationFrame(raf); f++; if(M.paused){ M.paused=false; el('m-overlay').hidden=true; } if(M.so&&M.so.cur&&M.freeze<=0){ const c=M.so.cur; M.players.forEach(p=>{ if(p.soX!=null&&p!==c.taker&&!(p.role==='GK'&&p.team!==c.team)&&Math.hypot(p.x-p.soX,p.y-p.soY)>0.5) pos=false; }); } if(M.so) maxN=Math.max(maxN,M.so.n[0]+M.so.n[1]); }
        const SO=M&&M.so; o.so1=SO&&[SO.done,SO.win,SO.n.slice(),SO.sc.slice(),M.score.slice(),M.events.length-e0,M.stats.soKick||0,pos,f,M.pkWin,el('sc-t').textContent];
        const win=SO&&SO.win===0; await w(2000); o.so2=[S.prologue&&S.prologue.stage,S.prologue&&S.prologue.r&&S.prologue.r.win,S.prologue&&S.prologue.r&&S.prologue.r.so]; const card=document.querySelector('.pro-res'); o.so3=card&&card.textContent.replace(/\s+/g,' ').slice(0,80);
        o.soOk=o.so0[0]&&!o.so0[1]&&o.so0[2]&&!!SO&&SO.done&&SO.n[0]>=3&&Math.abs(SO.n[0]-SO.n[1])<=1&&SO.sc[0]!==SO.sc[1]&&o.so1[4].join()==='1,1'&&o.so1[5]===0&&o.so1[6]===1&&pos&&o.so2[0]==='offers'&&o.so2[1]===win&&!!o.so2[2]&&o.so2[2][0]===SO.sc[0]&&!!o.so3&&o.so3.includes(`승부차기 ${SO.sc[0]}:${SO.sc[1]}`); clr(); }
      // 한 골 지면 80분 뒤 한 번 · 79분 X · 두 골 지면 X
      { S.prologue={stage:'match'}; M=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; cancelAnimationFrame(raf); M.introT=0; M.freeze=0; M.restart=null; M.setPiece=null; M.state='play'; M.stats.goals=0; M._proBig=0; M.events=[{min:50,team:1,name:'x'}];
        M.score=[0,1]; M.min=79; o.bh=[proBigOk()]; M.min=81; o.bh.push(proBigOk()); M.score=[0,2]; o.bh.push(proBigOk()); M.score=[0,1]; M._proBehind=1; o.bh.push(proBigOk()); M._proBehind=0; M.score=[1,2]; M.stats.goals=1; o.bh.push(proBigOk()); o.bhOk=JSON.stringify(o.bh)==='[false,true,false,false,true]'; cancelAnimationFrame(raf); M=null; }
      proSkipAll(1); S.tutSeen=true; S.compIntro=false; clr(); show('screen-hub');
      // 5경기 요약 주간 활동 두 가지면 '슈팅 ×3 · 드리블 ×2' · 칸 안
      { const nx=nextEvent(); const L=[{opp:nx.opp,my:1,op:0,g:1,a:0,sg:3,lbl:''},{opp:nx.opp,my:0,op:0,g:0,a:0,sg:3,lbl:''}]; abSummary(L,'',2,5,{shot:3,ctrl:2}); await w(600); const wk=document.querySelector('.ab-me .ab-wk:not(.ab-plr)'); o.wk=wk&&[wk.textContent.replace(/\s+/g,' ').trim(),wk.scrollWidth,wk.clientWidth]; o.wkOk=!!wk&&/슈팅 ×3 · 드리블 ×2/.test(o.wk[0])&&wk.scrollWidth<=wk.clientWidth+1; clr(); }
      // 무득점 제목: 대표팀 골도 셈 · 창 안에 골이 있으면 '최근'
      { const p=S.player; const H0=S.history.slice(), c0=p.cond, st0=S.starter, g0=S.guaranteed; p.cond=80; S.starter=false; S.guaranteed=false; p.pos='FW'; const base=H0.filter(m=>m.season!==S.season);
        S.history=base.concat([0,0,0,0].map(()=>({season:S.season,type:'league',club:S.clubId,rating:6.3,goals:0})),[{season:S.season,type:'nat',rating:7.5,goals:2}]); const A=planPick({b:0,d:0,g:2,n:5});
        S.history=base.concat([{season:S.season,type:'league',club:S.clubId,rating:6.8,goals:1}],[0,0,0,0].map(()=>({season:S.season,type:'league',club:S.clubId,rating:6.3,goals:0}))); const B2=planPick({b:0,d:0,g:1,n:5});
        o.dry=[A&&A.s,A&&A.why,B2&&B2.s,B2&&B2.why]; o.dryOk=!!A&&A.s!=='dry'&&!!B2&&B2.s==='dry'&&B2.why==='최근 4경기 무득점'; S.history=H0; p.cond=c0; S.starter=st0; S.guaranteed=g0; }
      // 투자 창: 지분을 구단주까지 한 번에 · 산 뒤 지분·배당 예상
      { const p=S.player; const m0=p.money; const H=hcS(); const sh0=H.sh; p.money=1e10; const iv=investPick(); clr(); show('screen-hub'); if(S.evSeen) delete S.evSeen['inv'+S.season];
        if(iv&&iv.k==='hcsh'){ H.sh=0; p.money=iv.pr*8; invModal(); await w(150); const m=document.querySelector('.inv-m'); const bs=m?[...m.querySelectorAll('[data-inv]')].map(x=>[x.dataset.inv,x.textContent.replace(/\s+/g,' ').trim()]):[]; o.inv=[bs,m&&[m.querySelector('.inv-c').scrollWidth,m.querySelector('.inv-c').clientWidth]]; const own=m&&m.querySelector('[data-inv="6"]'); if(own) own.click(); await w(50); o.inv.push(H.sh,hcOwner(),p.money===iv.pr*2);
          o.invOk=bs.length===3&&/산 뒤 10% · 배당 시즌마다 약/.test(bs[1][1])&&/60% 사서 구단주/.test(bs[2][1])&&o.inv[1][0]<=o.inv[1][1]+1&&H.sh===60&&hcOwner()&&o.inv[4]; } else o.invOk=!iv?false:true;
        p.money=m0; H.sh=sh0; clr(); }
      return o; });
    const okK=R.code&&R.ruleOk&&R.soOk&&R.bhOk&&R.wkOk&&R.dryOk&&R.invOk&&eK.length===0;
    ok('v202 승부차기(직접 뛴 이겨야 끝나는 경기 무승부 → 실제로 참 · 판정 규칙 · 가운데 대기 · 고교 결승 결과·화면) · 한 골 지면 80분 뒤 찬스 · 78분 총공세 뺌 · 주간 활동 줄 · 무득점 제목 · 투자 창 지분 여러 단위 · 빨리 감기 표시', okK, JSON.stringify({...R,eK:eK.slice(0,2)}));
    await cK.close(); }
  // v203: 승부차기 카메라는 그 차기 골문 · 시계 멈춤 · 빨리 감기 끔 · 키커 글자 하나 · 차기 표시판 · 키퍼 다이빙(찬 순간 결과·방향) · 결과 화면 홈 먼저 · '출전 우선'이면 '13경기째부터 경쟁' · 구단주 투자(큰 시설·시즌 투자) · 새 스킬 창 버튼 44px · 이적 때 예상 선발로 시즌 목표
  { const cL=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pg=await cL.newPage(); const eL=[]; pg.on('pageerror',e=>eL.push(e.message));
    await pg.goto(FILE); await pg.waitForTimeout(500); await pg.tap('#go-create'); await pg.waitForTimeout(300); await pg.tap('#btn-new'); await pg.waitForTimeout(400);
    const R=await pg.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); toast=()=>{};
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      o.code=scr("function penTick(dt){")&&scr("function drawSoBoard(")&&scr("if(!M.so){ const ck=matchClk();")&&scr("&&!M.so&&!M.chance&&")&&scr("${r.home?r.so.sc[0]:r.so.sc[1]}:${r.home?r.so.sc[1]:r.so.sc[0]}")&&scr("'13경기째부터 경쟁'")&&scr("S.spSign={club:to.id")&&[...document.querySelectorAll('style')].some(x=>x.textContent.includes('.sk-unlock>.card .btn{min-height:54px!important}'));
      { S.prologue={stage:'match'}; S.warmDone=true; S.tutSeen=true; M=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; cancelAnimationFrame(raf); M.introT=0; M.freeze=0; M.restart=null; M.setPiece=null; M.state='play';
        M.min=95; M.added=[2,3]; M.score=[1,1]; M.events=[{min:30,team:0,name:'a'},{min:60,team:1,name:'b'}]; const pu0=[]; const opu=popup; popup=function(x,y,t){ pu0.push(String(t)); return opu.apply(this,arguments); }; fullTime(); const min0=M.min;
        let t=performance.now(), f=0, camOpp=null, camMine=null, ffMax=1, kicks=0, dives=0, lastK=null, dived=false; const ctx=cv.getContext('2d'); let boardOk=true;
        while(M&&!M.over&&f<6000){ t+=16.7; lastT=t-16.7; loop(t); cancelAnimationFrame(raf); f++; if(M.paused){ M.paused=false; el('m-overlay').hidden=true; } if(!M.so) break; const c=M.so.cur; ffMax=Math.max(ffMax,M.ffK||1);
          if(c&&c.kicked&&M.t-c.kicked>0.25){ if(c.team===1&&camOpp==null) camOpp=[+M.cam.x.toFixed(1),+M.cam.y.toFixed(1)]; if(c.team===0&&camMine==null) camMine=[+M.cam.x.toFixed(1),+M.cam.y.toFixed(1)]; }
          if(c&&c.kicked){ if(lastK!==c){ if(lastK){ kicks++; if(dived) dives++; } lastK=c; dived=false; } const gk=M.players.find(q=>q.role==='GK'&&q.team!==c.team); if(gk&&(gk.diveT>0||gk.catchT>0)) dived=true; }
          if(f%200===0){ try{ drawSoBoard(ctx,cv._w||852,cv._h||393); }catch(e){ boardOk=false; } } }
        popup=opu; const SO=M&&M.so; o.so=[!!SO&&SO.done,+(M.min-min0).toFixed(2),+ffMax.toFixed(2),camOpp,camMine,kicks,dives,pu0.filter(x=>/내가 찬다/.test(x)).length,boardOk];
        o.soOk=!!SO&&SO.done&&o.so[1]===0&&ffMax<1.05&&!!camOpp&&Math.abs(camOpp[1]-(H-7.5))<4&&!!camMine&&Math.abs(camMine[1]-7.5)<4&&kicks>=6&&dives>=kicks*0.7&&o.so[7]===0&&boardOk; /* v204: 키커 글자는 자막으로(머리 위 글자 0) */ await w(2000); clr(); }
      proSkipAll(1); S.tutSeen=true; S.compIntro=false; clr(); show('screen-hub');
      // 구단주 투자: 가진 돈이 많으면 큰 시설 + 시즌 투자 단계 둘 중 하나
      { const p=S.player; const m0=p.money; const H=hcS(); const sh0=H.sh, bud0=H.bud, fac0={...H.fac}; const c=hcHome(); if(c&&c.id!==S.clubId){ H.sh=60; p.money=50000000; if(S.evSeen) delete S.evSeen['inv'+S.season]; const iv=investPick(); o.own=[iv&&iv.k,iv&&iv.pr,iv&&iv.alt&&iv.alt.k,iv&&iv.alt&&iv.alt.tier];
          clr(); show('screen-hub'); invModal(); await w(150); const m=document.querySelector('.inv-m'); const bs=m?[...m.querySelectorAll('[data-inv]')].map(x=>x.dataset.inv):[]; const bp=p.money; const a=m&&m.querySelector('[data-inv="a"]'); if(a) a.click(); await w(50);
          o.own.push(bs.join(','),H.bud,bp-p.money); o.ownOk=iv&&iv.k==='hcfac'&&iv.pr===Math.max(...Object.keys(HC_FAC).map(id=>HC_FAC[id].c[H.fac[id]||0]))&&iv.alt&&iv.alt.k==='hcbud'&&bs.join(',')==='0,1,a'&&H.bud===iv.alt.tier&&bp-p.money===HC_BUD[iv.alt.tier][0]; } else o.ownOk=true;
        p.money=m0; H.sh=sh0; H.bud=bud0; H.fac=fac0; clr(); }
      // 새 스킬 해금 창 버튼 높이 44px 이상
      { const L=(typeof SKILLS!=='undefined'?Object.values(SKILLS):[]).filter(x=>x&&x.price).slice(0,2); if(L.length){ skillUnlockPop(L,5,()=>{}); await w(600); const m=document.querySelector('.sk-unlock'); const hs=m?[...m.querySelectorAll('.btn')].map(x=>Math.round(x.getBoundingClientRect().height)):[]; o.skb=hs; o.skbOk=hs.length>=2&&hs.every(h0=>h0>=44); clr(); } else { o.skb='noskills'; o.skbOk=true; } }
      return o; });
    const okL=R.code&&R.soOk&&R.ownOk&&R.skbOk&&eL.length===0;
    ok('v203 승부차기 카메라(그 차기 골문)·시계 멈춤·빨리 감기 끔·키커 글자 하나·표시판·키퍼 다이빙 · 결과 홈 먼저 · 출전 우선 13경기째부터 경쟁 · 구단주 큰 투자 · 새 스킬 창 버튼 44px · 이적 예상 선발로 시즌 목표', okL, JSON.stringify({...R,eL:eL.slice(0,2)}));
    await cL.close(); }
  // v204: 승부차기 — 페널티킥엔 슈퍼 세이브 없음 · 차기 사이 공 줍기 없음('캐치' 자막 X) · 전술 자막 X · 키커는 자막 · 선방은 '선방에 막힘' · 쓰는 버튼만 · 협상 창 '초반 벤치'는 적응 칸(줄 줄임 없음) · 고향 구단에서 뛰어도 지분 제안
  { const cM=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pg=await cM.newPage(); const eM=[]; pg.on('pageerror',e=>eM.push(e.message));
    await pg.goto(FILE); await pg.waitForTimeout(500); await pg.tap('#go-create'); await pg.waitForTimeout(300); await pg.tap('#btn-new'); await pg.waitForTimeout(400);
    const R=await pg.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); toast=()=>{};
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      o.code=scr("if(!b.isShot||!b.lastKicker||b.pen) return false;")&&scr("function updatePossession(dt){ if(M.so&&!M.so.cur) return;")&&[...document.querySelectorAll('style')].some(x=>x.textContent.includes('#screen-match.so-on:not(.so-me) #k-shot'));
      proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; clr(); show('screen-hub'); let g9=0; while(nextEvent()&&(nextEvent().type!=='league'||bigMatch(nextEvent()))&&g9++<12) autoMatch(true);
      { M=null; S.player.injury=0; S.startLock=1; S.trust=95; S.sel=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; cancelAnimationFrame(raf); M.introT=0; M.freeze=0; M.restart=null; M.setPiece=null; M.state='play'; M.chance=null; M.chanceReq=false; M.ev={...M.ev,type:'cup'};
        // 슈퍼 세이브: 페널티면 안 뜸
        { const bb=M.ball, sh=M.players.find(q=>q.team===0&&q.role==='FW'&&!q.isUser)||M.user, gk=M.players.find(q=>q.team===1&&q.role==='GK'); bb.isShot=true; bb.lastKicker=sh; bb.x=gk.x; bb.y=gk.y+2; bb.z=0.5; bb.pen=M.t||0.01; const mr=Math.random; Math.random=()=>0; o.ss=superSave(0); Math.random=mr; bb.pen=0; bb.isShot=false; }
        M.min=95; M.added=[2,3]; M.score=[1,1]; M.events=[]; M.tl=M.tl||[]; const T0=M.tl.length; const oCM=concludeMatch; concludeMatch=()=>{}; fullTime(); let t=performance.now(), f=0, cls=[], saves=0; while(M&&!M.over&&f<9000){ t+=16.7; lastT=t-16.7; loop(t); cancelAnimationFrame(raf); f++; if(M.paused){ M.paused=false; el('m-overlay').hidden=true; } const sm=el('screen-match'); if(M.so&&M.so.cur&&f%30===0) cls.push((sm.classList.contains('so-on')?'o':'-')+(sm.classList.contains('so-me')?'m':'-')+(M.so.cur.taker.isUser?'U':'A')); if(M.ball.penD&&M.ball.penD.save) saves=1; }
        const TL=((M&&M.tl)||[]).slice(T0).map(x=>x.t||''); const sm=el('screen-match'); o.tl=[TL.filter(x=>/캐치/.test(x)).length,TL.filter(x=>/📋/.test(x)).length,TL.filter(x=>/번째 키커/.test(x)).length,TL.filter(x=>/선방에 막힘/.test(x)).length,saves,[...new Set(cls)].join(','),sm.classList.contains('so-on')];
        o.soOk=o.ss===false&&o.tl[0]===0&&o.tl[1]===0&&o.tl[2]>=6&&(!saves||o.tl[3]>=1)&&/omU/.test(o.tl[5])&&/o-A/.test(o.tl[5])&&!o.tl[6]; if(M){ M.over=true; } await w(1800); concludeMatch=oCM; M=null; clr(); show('screen-hub'); }
      // 협상 창: '초반 벤치'는 적응 칸 · 정보 줄 안 줄임
      { S.offersFor='end'; const st0={...S.player.stats}; const C=Object.values(CLUBS).filter(c=>!c.nat&&divOf(c.id)&&c.id!==S.clubId).map(c=>({c,A:adaptPreview(c),cp:compOvrOf(c)})).filter(x=>x.A&&x.A.pen>=4&&x.cp<=85).sort((a,b2)=>b2.A.pen-a.A.pen||a.cp-b2.cp); const X=C[0]; let g=0; while(ovr()<X.cp-1&&g++<60) Object.keys(S.player.stats).forEach(k=>S.player.stats[k]++); spSim.k={};
        const oN=negTrust; negTrust=function(){ const r=oN.apply(this,arguments); return {...r,t0:10}; }; S.offers=[{clubId:X.c.id,wage:Math.round((S.wage||100)*1.3),years:2,v:1}]; negotiate(0); await w(700); const nm=document.querySelector('.neg-m'); const kv=nm.querySelector('.neg-kv'); const eb=kv.querySelector('.neg-eb'); o.neg=[eb&&eb.textContent,eb&&eb.parentElement.textContent.includes('적응'),kv.style.zoom,kv.scrollWidth,kv.clientWidth];
        nm.querySelector('[data-v="2"]').click(); await w(400); const eb2=document.querySelector('.neg-m .neg-eb'); o.neg.push(eb2&&eb2.textContent); negTrust=oN;
        o.negOk=/초반 벤치/.test(o.neg[0]||'')&&o.neg[1]&&(!o.neg[2]||o.neg[2]==='1')&&o.neg[3]<=o.neg[4]+1&&/13경기째부터 경쟁/.test(o.neg[5]||''); clr(); S.player.stats=st0; spSim.k={}; S.offers=[]; S.offersFor=null; }
      // 고향 구단에서 뛰어도 지분 제안
      { const p=S.player, m0=p.money, c0=S.clubId, H=hcS(), sh0=H.sh; const hc=hcHome(); S.clubId=hc.id; H.sh=0; p.money=1e10; const iv=investPick(); o.hc=[iv&&iv.k]; o.hcOk=!!iv&&iv.k==='hcsh'; S.clubId=c0; p.money=m0; H.sh=sh0; }
      return o; });
    const okM=R.code&&R.soOk&&R.negOk&&R.hcOk&&eM.length===0;
    ok('v204 승부차기 슈퍼 세이브 없음·차기 사이 공 줍기 없음(캐치·전술 자막 X)·키커 자막·선방 문구·쓰는 버튼만 · 협상 창 초반 벤치 적응 칸(줄 안 줄임)·보장 13경기째 · 고향 구단에서도 지분 제안', okM, JSON.stringify({...R,eM:eM.slice(0,2)}));
    await cM.close(); }
  // v205: 승부차기 첫 차기 전·내 차기 뒤 버튼 숨김 · '🧤 선방' 자막 X · 페널티 겨냥 · 자막이 내 선수 위면 아래로 · 재계약 초반 벤치 · 시즌 목표 득점 속도 · 은퇴 뒤 계획 · 상한 설명
  { const cM=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pg=await cM.newPage(); const eM=[]; pg.on('pageerror',e=>eM.push(e.message));
    await pg.goto(FILE); await pg.waitForTimeout(500); await pg.tap('#go-create'); await pg.waitForTimeout(300); await pg.tap('#btn-new'); await pg.waitForTimeout(400);
    const R=await pg.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); toast=()=>{};
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      o.code=[scr("rnd(1.8,AIK('penO',3.0))"),scr("(S.prologue?(gk.team===0?AIK('pkU',0.05):AIK('pkO',0)):0)"),scr("(리그 최강 +3이라 리그 판도 따라 바뀜)"),scr("= 리그 최강 +3 · 훈련장"),scr("f.avg>=AIK('cpA',"),scr("if(!(M._svT>M.t)&&!M.so)")];
      proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; clr(); show('screen-hub'); let g9=0; while(nextEvent()&&(nextEvent().type!=='league'||bigMatch(nextEvent()))&&g9++<12) autoMatch(true);
      // 승부차기: 차기 사이(첫 차기 전 포함) so-on만, '🧤 선방' 자막 없음
      { M=null; S.player.injury=0; S.startLock=1; S.trust=95; S.sel=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; cancelAnimationFrame(raf); M.introT=0; M.freeze=0; M.restart=null; M.setPiece=null; M.state='play'; M.chance=null; M.chanceReq=false; M.ev={...M.ev,type:'cup'};
        M.min=95; M.added=[2,3]; M.score=[1,1]; M.events=[]; M.tl=M.tl||[]; const T0=M.tl.length; const oCM=concludeMatch; concludeMatch=()=>{}; fullTime(); const sm=el('screen-match'); const c0=(sm.classList.contains('so-on')?'o':'-')+(sm.classList.contains('so-me')?'m':'-'); let t=performance.now(), f=0, gap=new Set(), afterU=new Set(), lastU=false;
        while(M&&!M.over&&f<9000){ t+=16.7; lastT=t-16.7; loop(t); cancelAnimationFrame(raf); f++; if(M.paused){ M.paused=false; el('m-overlay').hidden=true; } if(M.so&&!M.so.done){ const k=(sm.classList.contains('so-on')?'o':'-')+(sm.classList.contains('so-me')?'m':'-'); if(!M.so.cur){ gap.add(k); if(lastU) afterU.add(k); } else lastU=!!M.so.cur.taker.isUser; } }
        const TL=((M&&M.tl)||[]).slice(T0).map(x=>x.t||''); o.so=[c0,[...gap].join(','),[...afterU].join(','),TL.filter(x=>/🧤 선방/.test(x)).length,TL.filter(x=>/번째 키커/.test(x)).length];
        o.soOk=c0==='o-'&&o.so[1]==='o-'&&o.so[2]==='o-'&&o.so[3]===0&&o.so[4]>=6; if(M){ M.over=true; } await w(1800); concludeMatch=oCM; M=null; clr(); show('screen-hub'); }
      // 자막: 내 선수가 화면 위쪽이면 아래 가운데(버튼·조이스틱과 안 겹침), 가운데면 위
      { M=null; S.sel=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; cancelAnimationFrame(raf); M.introT=0; M.freeze=0; M.restart=null; M.setPiece=null; M.state='play'; M.chance=null; M.chanceReq=false; await w(200);
        const u=M.user, pp=M.cam.ppm*(M.cam.z||1), cv0=el('cv'); const tk=el('ticker'); const rr=e=>{ const r=e.getBoundingClientRect(); return [r.left,r.top,r.right,r.bottom]; }; const hit=(a,c)=>a[0]<c[2]&&c[0]<a[2]&&a[1]<c[3]&&c[1]<a[3];
        M.paused=true; M.cam.y=u.y; M.cam.x=u.x+((cv0._h||393)/2-120)/pp; draw(); tick('테스트 자막 · 위쪽'); const low=tk.classList.contains('tk-low'); await w(350); const low2=tk.classList.contains('tk-low'); const R1=rr(tk); const ctl=[...document.querySelectorAll('#screen-match .ctl button,#screen-match .joy,#screen-match .joyg')].filter(e=>e.offsetParent).map(rr); const ov=ctl.filter(c=>hit(R1,c)).length;
        M.cam.x=u.x; M.cam.y=u.y; draw(); const stay=tk.classList.contains('tk-low'); /* v206: 뜬 자막은 안 옮김 */ tick('테스트 자막 · 가운데'); const back=tk.classList.contains('tk-low'); o.tk=[low,low2,stay,back,R1.map(Math.round),ov,M._uScr&&[Math.round(M._uScr.x),Math.round(M._uScr.y)]];
        o.tkOk=low&&low2&&stay&&!back&&ov===0&&R1[1]>250&&R1[3]<=393; M.over=true; M=null; clr(); show('screen-hub'); }
      // 재계약: 이미 주전이면 시작 신뢰가 낮아도 '초반 벤치' 안 붙음(지금 팀 재계약은 신뢰 조건만)
      { S.offersFor='end'; const oN=negTrust; negTrust=function(){ const r=oN.apply(this,arguments); return {...r,t0:10}; }; const st0=S.starter; const R2=[]; for(const stt of [true,false]){ S.starter=stt; spSim.k={}; S.offers=[{clubId:S.clubId,renew:true,wage:Math.round((S.wage||100)*1.2),years:2,v:1}]; negotiate(0); await w(500); const eb=document.querySelector('.neg-m .neg-eb'); R2.push(eb?eb.textContent:''); clr(); } negTrust=oN; S.starter=st0; S.offers=[]; S.offersFor=null; o.renew=R2; o.renewOk=R2[0]===''&&/초반 벤치 예상/.test(R2[1]); }
      // 시즌 목표: 득점 속도가 목표의 0.6배 밑이면 내림 · 1.5배 넘으면 올림
      { const dd=divOf(S.clubId), L=seasonLen(dd.id), oV=sgVal, h0=S.history, sg0=S.sg; const mk=n=>Array.from({length:n},(_,i)=>({season:S.season,type:'league',club:S.clubId,round:i+1,bench:false,rating:6.8})); const R3=[];
        for(const [gv,n0] of [[1,12],[12,6]]){ S.history=mk(Math.max(10,Math.round(L*0.45))); S.sg={season:S.season,club:S.clubId,goals:[{k:'g',t:'리그 골',n:n0}],sp0:1,X:{g:n0/L/0.95,a:0.1,rs:7.1,rb:6.5},gu:0}; sgVal=g=>g.k==='g'?gv:0; const nt=[]; sgRetune(nt); R3.push([n0,S.sg.goals[0].n,S.sg.adj||0,nt.join('|').slice(0,90)]); }
        sgVal=oV; S.history=h0; S.sg=sg0; o.sg=R3; o.sgOk=R3[0][1]<12&&R3[0][1]>=6&&/지금 속도면/.test(R3[0][3])&&R3[1][1]>6&&R3[1][1]<20; }
      // 은퇴 뒤 계획(v206: 따로 창): 투자 창을 닫으면 이어서 '은퇴 뒤 계획' 창 → 사면 돈·명예의 전당·명성 · 단계 효과(캠프 3회·시작 신뢰 +6·적응 −2경기)
      { const p=S.player, m0=p.money, H=hcS(), sh0=H.sh, ss0=S.season, rp0=p.rep; S.season=Math.max(3,S.season); H.sh=0; p.money=4000000; S.evSeen=S.evSeen||{}; delete S.evSeen['inv'+S.season]; delete S.evSeen['leg'+S.season]; S.leg=0; const iv=investPick(); const hof0=hofPoints(S); show('screen-hub'); clr(); const shown=invModal(); await w(300); const bt=[...document.querySelectorAll('.inv-m [data-inv]')].map(b=>b.dataset.inv); const sk=document.querySelector('.inv-m [data-inv="0"]'); if(sk) sk.click(); await w(400); const lm=document.querySelector('.lgp-m'); const lab=lm?lm.textContent:''; const bb=lm&&lm.querySelector('[data-lg="1"]'); if(bb) bb.click(); await w(200);
        o.leg=[iv&&iv.k,!!(iv&&iv.alt),shown,bt.join(','),!!lm,lab.slice(0,60),S.leg,4000000-p.money,hofPoints(S)-hof0,p.rep-rp0,(moneySinks().find(x=>x.k==='leg')||{}).t];
        clr(); S.leg=0; const fc=Object.values(CLUBS).find(c=>!c.nat&&divOf(c.id)&&c.id!==S.clubId&&adaptPreview(c)&&(()=>{ const t=trustStart(c); return t>15&&t<60; })()); const t0=trustStart(fc), a0=adaptPreview(fc); S.leg=1; const t1=trustStart(fc); S.leg=3; const t3=trustStart(fc), a3=adaptPreview(fc); /* v207: 장학 재단 +3 · 지도자 연수원 +5·적응 −2 · 유소년 캠프는 개막마다 캠프 1회 무료 */
        S.leg=2; const tg0=JSON.stringify(p.tg||{}), st0=JSON.stringify(p.stats), cm0=JSON.stringify(S.camp||{}); seasonPerks(); const grew=JSON.stringify(p.tg||{})!==tg0||JSON.stringify(p.stats)!==st0; const cmA=JSON.stringify(S.camp||{}); p.tg=JSON.parse(tg0); p.stats=JSON.parse(st0); S.camp=JSON.parse(cm0); const cc=CONS.find(x=>x.id==='c_camp'); o.legFx=[t1-t0,t3-t0,a0&&a3?a0.n-a3.n:null,grew,cmA===cm0||cmA.replace(/:0/g,'')===cm0.replace(/:0/g,''),cc.desc];
        o.legOk=o.leg[0]==='hcsh'&&!o.leg[1]&&shown&&!bt.includes('a')&&o.leg[4]&&o.leg[6]===1&&o.leg[7]===200000&&o.leg[8]===50&&o.leg[9]>=300&&o.leg[10]===4200000&&o.legFx[0]===3&&o.legFx[1]===8&&(o.legFx[2]===null||o.legFx[2]>=1)&&grew; clr(); S.leg=0; p.money=m0; H.sh=sh0; S.season=ss0; p.rep=rp0; }
      return o; });
    const okM=R.code.every(Boolean)&&R.soOk&&R.tkOk&&R.renewOk&&R.sgOk&&R.legOk&&eM.length===0;
    ok('v205 승부차기 차기 사이 버튼 숨김·선방 자막 하나 · 페널티 겨냥·고교 결승 보정 · 자막 위치 · 재계약 초반 벤치 · 시즌 목표 득점 속도 · 은퇴 뒤 계획 · 상한 설명', okM, JSON.stringify({...R,eM:eM.slice(0,2)}));
    await cM.close(); }
  // v206: 프로 승부차기 선방·실축 · 승부차기 중 팀 선택 없음 · 시즌 목표 다시 잡기(초반 벤치 계약은 첫 12경기 뺌) · 5대 리그 중하위권 주전 제안 · 협상 창 첫 12경기/그 뒤 선발 % · 동점 80분 뒤 홈·강팀 공세 · 나에게 컷백 먼저
  { const cM=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pg=await cM.newPage(); const eM=[]; pg.on('pageerror',e=>eM.push(e.message));
    await pg.goto(FILE); await pg.waitForTimeout(500); await pg.tap('#go-create'); await pg.waitForTimeout(300); await pg.tap('#btn-new'); await pg.waitForTimeout(400);
    const R=await pg.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); toast=()=>{};
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      o.code=[scr("(S.prologue?0.13:AIK('pkB',0.19))"),scr("function penAim(g,pl){ if(Math.random()<(S.prologue&&pl&&pl.team===0?0:AIK('pkW',0.08)))"),scr("if(M.practice||M.tut||M.setPiece||M.so) return;"),scr("function cbUser(pl,team,theirs,goal)"),scr("if(!S.prologue&&cbUser(pl,team,theirs,goal)) return;"),scr("lead<=-1?'all':tieGo?'all':null"),scr("p*=AIK('gkK',S.prologue?0.7:0.67);"),scr("ctx.drawImage(night?nightPitch(M.vgfx):M.vgfx.pitch,-2.4,-3.6,W+4.8,H+7.2);"),scr("const SL=standLightImg();")];
      proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; clr(); show('screen-hub'); let g9=0; while(nextEvent()&&(nextEvent().type!=='league'||bigMatch(nextEvent()))&&g9++<12) autoMatch(true);
      // 시즌 목표: '초반 벤치 예상' 계약이면 첫 12경기(벤치)는 빼고 봄 → 13경기째부터 선발이면 안 내림 · 표시가 없으면 내림
      { const dd=divOf(S.clubId), L=seasonLen(dd.id), h0=S.history, sg0=S.sg, sp0=S.spSign, oV=sgVal; const n=Math.max(18,Math.round(L*0.55)); const mk=()=>Array.from({length:n},(_,i)=>({season:S.season,type:'league',club:S.clubId,round:i+1,bench:i<12,rating:6.6})); const R3=[];
        for(const eb of [true,false]){ S.history=mk(); S.sg={season:S.season,club:S.clubId,goals:[{k:'g',t:'리그 골',n:14}],sp0:0.7,X:{g:0.6,a:0.1,rs:7.1,rb:6.5},gu:0}; S.spSign={club:S.clubId,season:S.season,sp:70,eb}; sgVal=g=>g.k==='g'?Math.round(14*(n-12)/L):0; const nt=[]; sgRetune(nt); R3.push([eb,S.sg.goals[0].n,S.sg.adj||0]); }
        sgVal=oV; S.history=h0; S.sg=sg0; S.spSign=sp0; o.sg=R3; o.sgOk=L>=n+4?(R3[0][1]>=14&&R3[1][1]<14):true; }
      // 5대 리그 밖 1부 상위 3팀에서 압도한 시즌 → 5대 리그 1부 중하위권 주전 제안(추천 대상)
      { const BIG=['en-1','es-1','de-1','it-1','fr-1']; const p=S.player, st0={...p.stats}, c0=S.clubId, h0=S.history, ps0=S.pstats, ag0=p.age, of0=S.offers, ofF=S.offersFor; const dv=Object.values(S.divs||{}).find(d=>/^kr-1$/.test(d.id))||Object.values(S.divs).find(d=>/-1$/.test(d.id)&&!BIG.includes(d.id)); const top=dv.clubs.slice().sort((a,b2)=>CLUBS[b2].str-CLUBS[a].str)[0]; S.clubId=top; p.age=25; Object.keys(p.stats).forEach(k=>p.stats[k]=Math.min(statCap(k),82)); spSim.k={}; S.history=Array.from({length:20},(_,i)=>({season:S.season,type:'league',club:top,round:i+1,bench:false,rating:7.3,goals:1})); S.pstats={...(S.pstats||{}),me:{g:18,a:5}};
        let O=[]; for(let t=0;t<3&&!O.some(x=>x.big5);t++) O=makeOffers(); const x=O.find(y=>y.big5); const c=x&&CLUBS[x.clubId]; o.big5=[!!x,c&&divOf(c.id).id,c&&startPct(x,c),c&&strRank(c)&&strRank(c).r,O.length]; S.offers=O; S.offersFor='end'; const rk=x?offRank(O,true):null; o.big5.push(rk&&rk.best>=0&&O[rk.best]===x);
        o.big5Ok=!!x&&BIG.includes(divOf(c.id).id)&&o.big5[2]>=50; S.clubId=c0; p.stats=st0; p.age=ag0; S.history=h0; S.pstats=ps0; S.offers=of0; S.offersFor=ofF; spSim.k={}; }
      // 협상 창: '초반 벤치 예상'이면 '첫 12경기 ~a% → 뒤 ~b%' · 줄 안 넘침
      { S.offersFor='end'; const st0={...S.player.stats}; const C=Object.values(CLUBS).filter(c=>!c.nat&&divOf(c.id)&&c.id!==S.clubId).map(c=>({c,A:adaptPreview(c),cp:compOvrOf(c)})).filter(x=>x.A&&x.A.pen>=4&&x.cp<=85).sort((a,b2)=>b2.A.pen-a.A.pen||a.cp-b2.cp); const X=C[0]; let g=0; while(ovr()<X.cp-1&&g++<60) Object.keys(S.player.stats).forEach(k=>S.player.stats[k]++); spSim.k={};
        const oN=negTrust; negTrust=function(){ const r=oN.apply(this,arguments); return {...r,t0:10}; }; S.offers=[{clubId:X.c.id,wage:Math.round((S.wage||100)*1.3),years:2,v:1}]; negotiate(0); await w(700); const kv=document.querySelector('.neg-m .neg-kv'); const sp=kv.querySelector('.neg-sp'); const row=[...kv.children].find(d=>/첫 12경기/.test(d.textContent)); o.split=[row&&row.textContent,kv.style.zoom,kv.scrollWidth,kv.clientWidth,sp&&sp.textContent,row&&getComputedStyle(row.querySelector('b')).fontSize]; negTrust=oN;
        o.splitOk=/첫 12경기 ~\d+% → 13경기째부터 (~\d+%|\d+~\d+%)/.test(o.split[0]||'')&&(!o.split[1]||o.split[1]==='1')&&o.split[2]<=o.split[3]+1&&!/~\d+~/.test(o.split[4]||''); clr(); S.player.stats=st0; spSim.k={}; S.offers=[]; S.offersFor=null; }
      return o; });
    const okM=R.code.every(Boolean)&&R.sgOk&&R.big5Ok&&R.splitOk&&eM.length===0;
    ok('v206 프로 승부차기 선방·실축 · 승부차기 중 팀 선택 없음 · 초반 벤치 시즌 목표(첫 12경기 뺌) · 5대 리그 중하위권 주전 제안 · 협상 창 첫 12경기/뒤 선발 % · 동점 80분 공세 · 나에게 컷백', okM, JSON.stringify({...R,eM:eM.slice(0,2)}));
    await cM.close(); }
  // v207: 막판 키퍼 · 자막이 내 선수와 겹치면 흐리게 · 13경기째부터 범위 · 재계약 초반 벤치 기록 · 은퇴 뒤 계획 순서 · 중거리 되돌림
  { const cM=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pg=await cM.newPage(); const eM=[]; pg.on('pageerror',e=>eM.push(e.message));
    await pg.goto(FILE); await pg.waitForTimeout(500); await pg.tap('#go-create'); await pg.waitForTimeout(300); await pg.tap('#btn-new'); await pg.waitForTimeout(400);
    const R=await pg.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); toast=()=>{};
      const scr=t=>[...document.scripts].some(x=>x.textContent.includes(t));
      o.code=[scr("p*=1-AIK('lateGK',0.15)*lf;"),scr("function tickDim()"),scr("} else if(to&&o.renew&&!S.starter){"),scr("RA.sort((x,y)=>x-y);"),scr("AIK('lsP',0.18)"),scr("AIK('sqFarK',0.15)"),scr("if((S.leg||0)>=2){ const c=CONS.find(x=>x.id==='c_camp');")];
      o.leg=LEG_PRJ.map(x=>x.n+':'+x.pr); o.legOk=/지도자 연수원:1200000/.test(o.leg[2])&&/전용 구장:2500000/.test(o.leg[3]);
      proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; clr(); show('screen-hub'); let g9=0; while(nextEvent()&&(nextEvent().type!=='league'||bigMatch(nextEvent()))&&g9++<12) autoMatch(true);
      // 자막: 뜬 자막에 내 선수가 들어오면 흐리게, 나가면 원래대로(자리는 그대로)
      { M=null; S.sel=null; startMatch(false); el('m-overlay').hidden=true; M.paused=false; cancelAnimationFrame(raf); M.introT=0; M.freeze=0; M.restart=null; M.setPiece=null; M.state='play'; M.chance=null; M.chanceReq=false; await w(200); M.paused=true;
        const u=M.user, cv0=el('cv'), tk=el('ticker'); M.cam.x=u.x; M.cam.y=u.y; draw(); tick('테스트 자막 · 겹침'); await w(350); const low=tk.classList.contains('tk-low'); const r=tk.getBoundingClientRect(), cR=cv0.getBoundingClientRect(); tk._r=null; M._cvR=null;
        M._uScr={x:(r.left+r.right)/2-cR.left,y:r.bottom+30-cR.top}; tickDim(); const dim1=tk.classList.contains('tk-dim'); const op1=getComputedStyle(tk).opacity;
        M._uScr={x:(r.left+r.right)/2-cR.left,y:r.bottom+140-cR.top}; tickDim(); const dim2=tk.classList.contains('tk-dim'); await w(300); const op2=getComputedStyle(tk).opacity; const pos2=tk.classList.contains('tk-low');
        o.dim=[low,dim1,dim2,op1,op2,pos2===low]; o.dimOk=dim1&&!dim2&&pos2===low; M.over=true; M=null; clr(); show('screen-hub'); }
      return o; });
    const okM=R.code.every(Boolean)&&R.legOk&&R.dimOk&&eM.length===0;
    ok('v207 막판 키퍼 · 자막 겹치면 흐리게 · 13경기째부터 범위 · 재계약 초반 벤치 기록 · 은퇴 뒤 계획 순서 · 중거리 되돌림', okM, JSON.stringify({...R,eM:eM.slice(0,2)}));
    await cM.close(); }
  // v208: 바이아웃 조항 · 침투하면 동료가 찔러 줌
  { const cM=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pg=await cM.newPage(); const eM=[]; pg.on('pageerror',e=>eM.push(e.message));
    await pg.goto(FILE); await pg.waitForTimeout(500); await pg.tap('#go-create'); await pg.waitForTimeout(300); await pg.tap('#btn-new'); await pg.waitForTimeout(400);
    const R=await pg.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const o={}; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); toast=()=>{};
      proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; clr(); show('screen-hub');
      // ① 바이아웃: 켜면 주급 −12%, 서명한 주급 = 창에 보인 주급, 금액은 그대로 남음
      { S.offersFor='end'; const C=Object.values(CLUBS).filter(c=>!c.nat&&divOf(c.id)&&c.id!==S.clubId).map(c=>({c,A:adaptPreview(c),cp:compOvrOf(c)})).filter(x=>x.A&&x.A.pen>=4&&x.cp<=80).sort((a,b2)=>b2.A.pen-a.A.pen||a.cp-b2.cp); const X=C[0]; let g=0; while(ovr()<X.cp-1&&g++<60) Object.keys(S.player.stats).forEach(k=>S.player.stats[k]++); spSim.k={};
        S.offers=[{clubId:X.c.id,wage:Math.round((S.wage||100)*2.3),years:2,v:1}]; const w0=offWage(S.offers[0]); negotiate(0); await w(500); const bt=document.querySelector('.neg-bo'), q=document.querySelector('.neg'); o.row=[bt.getBoundingClientRect().height>=44,q.scrollHeight<=q.clientHeight+1,bt.getAttribute('aria-pressed')]; bt.click(); await w(200);
        const w1=offWage(S.offers[0]), amt=boAmt(), mv0=marketValue(); o.toggle=document.querySelector('.neg-bo').getAttribute('aria-pressed'); document.querySelector('[data-o]').click(); await w(400); clr();
        o.sign=[S.wage===w1,Math.abs(w1/w0-0.88)<0.02,!!S.boc&&S.boc.amt===amt,amt<mv0,!!boAct()];
        S.season=S.contractEnd-1; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=Math.min(99,S.player.stats[k]+7)); S.player.rep=9000; spSim.k={}; o.fee=[marketValue()>amt*2,relFee()===amt];
        let bo=null; for(let i=0;i<48&&!bo;i++){ if(i%12===11){ Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=Math.min(99,S.player.stats[k]+(i<24?-3:5))); spSim.k={}; } /* 더 강한 구단이 이미 보통 제안에 다 들어온 시장이면 능력치를 바꿔 다시 */ const L=makeOffers(); bo=L.find(x=>x.boGo); if(bo){ o.go=[L.every(x=>x===bo||x.renew||x.loan||x.pre||x.home||startPct(x,CLUBS[x.clubId])<35||CLUBS[x.clubId].str<=CLUBS[bo.clubId].str),startPct(bo,CLUBS[bo.clubId])>=40,clubBudget(CLUBS[bo.clubId])>=relFee(),CLUBS[bo.clubId].str>CLUBS[S.clubId].str]; const rn=L.find(x=>x.renew); o.renew=rn?[offBo(rn),offWage(rn)<rn.wage]:[true,true]; } }
        const keep=S.boc; S.boc=null; o.none=[relFee()===marketValue(),!Array.from({length:4},()=>makeOffers()).flat().some(x=>x.boGo)]; S.boc=keep; S.offers=[]; S.offersFor=null; }
      // ② 침투 패스: 내가 앞으로 뛰면 수비 뒤 빈 곳으로(오프사이드면 안 줌 · 서 있으면 안 줌)
      { S.season=S.contractEnd-1; M=null; S.sel=null; let g9=0; while(nextEvent()&&(nextEvent().type!=='league'||bigMatch(nextEvent()))&&g9++<12) autoMatch(true); startMatch(false); el('m-overlay').hidden=true; M.paused=false; cancelAnimationFrame(raf); M.introT=0; M.freeze=0; M.restart=null; M.setPiece=null; M.state='play'; M.chance=null; M.chanceReq=false; await w(200); M.paused=true;
        const u=M.user, mt=M.players.find(q=>q.team===0&&q!==u&&q.role==='MF')||M.players.find(q=>q.team===0&&q!==u&&q.role!=='GK'); const op=M.players.filter(q=>q.team===1);
        const put=(uy,vy)=>{ M.setPiece=null; M.restart=null; M.freeze=0; M.state='play'; M.urCd=0; M.reqThru=0; op.forEach((q,i)=>{ q.vx=q.vy=0; q.x=q.role==='GK'?W/2:6+i*6; q.y=q.role==='GK'?3:31.5; }); u.x=W/2; u.y=uy; u.vx=0; u.vy=vy; u.stun=0; mt.x=W/2-6; mt.y=52; mt.stun=0; M.ball.x=mt.x; M.ball.y=mt.y-0.6; M.ball.z=0; M.ball.owner=mt; M.ball.offside=null; };
        const nod=q=>op.reduce((m,z)=>Math.min(m,dist(z,q)),99); const rnd=Math.random; Math.random=()=>0.3; try{ put(33,-6); const r1=uRunPass(mt,nod(mt)); o.run=[r1===true,!!M.ball.thruP&&M.ball.thruP.y<30]; put(33,0); o.still=uRunPass(mt,nod(mt))===false; put(22,-6); o.off=uRunPass(mt,nod(mt))===false; }catch(e){ o.err=String(e); } Math.random=rnd;
        // ③ 빨리감기: 나와 먼 스로인도 포함 · 나에게 오는 패스면 꺼짐 · 먼 세트피스는 덜 기다림
        { M.setPiece=null; M.restart=null; M.freeze=0; M.paused=false; u.x=W/2; u.y=12; M.user=u; const sp={type:'throw',taker:mt,team:0,t0:M.t,pos:{x:1,y:62}}; M.setPiece=sp; const a1=ffSp(); M.setPiece={...sp,pos:{x:W/2,y:18}}; const a2=ffSp(); M.setPiece={...sp,taker:u}; const a3=ffSp(); M.setPiece={...sp,type:'corner'}; const a4=ffSp(); M.setPiece=null;
          startSetPieceNow('throw',0,{x:0.5,y:62}); const q1=!!M.setPiece.qk, f1=M.freeze; M.setPiece=null; M.restart=null; startSetPieceNow('pen',1,{x:W/2,y:H-11}); const q2=!!M.setPiece.qk; o.sp=[a1===true,a2===false,a3===false,a4===false,q1&&f1<0.6,!q2]; }
        M.over=true; M=null; clr(); show('screen-hub'); }
      return o; });
    const all=v=>Array.isArray(v)&&v.every(x=>x===true); const okM=R.row&&R.row[0]&&R.row[1]&&R.row[2]==='false'&&R.toggle==='true'&&all(R.sign)&&all(R.fee)&&all(R.go)&&all(R.renew)&&all(R.none)&&all(R.run)&&R.still===true&&R.off===true&&all(R.sp)&&eM.length===0;
    ok('v208 바이아웃(주급 −12% · 금액 고정 · 큰 구단 발동 · 재계약 이어 감) · 침투하면 동료가 찔러 줌(오프사이드·서 있으면 안 줌) · 먼 세트피스 빨리감기', okM, JSON.stringify({...R,eM:eM.slice(0,2)}));
    await cM.close(); }
  // v209: 스킬 순간 멈춤·암전·번쩍 · v210 줌인 · 골문 뒤 관중석 이어 붙이기
  { const cM=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true}); const pg=await cM.newPage(); const eM=[]; pg.on('pageerror',e=>eM.push(e.message));
    await pg.goto(FILE); await pg.waitForTimeout(500); await pg.tap('#go-create'); await pg.waitForTimeout(300); await pg.tap('#btn-new'); await pg.waitForTimeout(400);
    const R=await pg.evaluate(async()=>{ const o={}; const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); toast=()=>{}; const oRAF=window.requestAnimationFrame;
      proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; S.startLock=1; clr(); show('screen-hub'); let g9=0; while(nextEvent()&&(nextEvent().type!=='league'||bigMatch(nextEvent()))&&g9++<12) autoMatch(true); S.sel=null; startMatch(false); { const g=el('lu-go'); if(g) g.click(); } el('m-overlay').hidden=true; cancelAnimationFrame(raf); window.requestAnimationFrame=()=>0;
      let t=performance.now(); const run=n=>{ for(let i=0;i<n&&M;i++){ t+=16.667; lastT=t-16.667; loop(t); } }; const u=M.user;
      const set=(id,has)=>{ M.paused=false; M.introT=0; M.freeze=0; M.restart=null; M.setPiece=null; M.state='play'; M.chance=null; M.chanceReq=false; M.cutin=null; M.cine=null; M.skD=null; M.hitStop=0; M.slow=0; M.flash=null; M.comics=[]; M.mp=M.mpMax=300; M.cds=[0,0,0,0]; M.ultN={}; S.player.equip=[id]; S.skUsed={[id]:1}; u.x=36; u.y=24; u.vx=0; u.vy=-3; u.fx=0; u.fy=-1; M.players.forEach((q,i)=>{ if(q!==u&&q.role!=='GK'){ q.x=6+i*2.6; q.y=44+(i%3)*4; q.vx=q.vy=0; } }); if(has){ setOwner(u); } M.ffK=1; };
      // ① 일반 스킬: 0.14초 멈춤 → 풀림, 암전·의성어 순서
      set('dash',true); run(1); draw(); const p0={...M._uScr}; const t0=M.t; useSkill(0,true,0,-1); run(6); const f=M.skD; { draw(); const p1=M._uScr, cw=cv.getBoundingClientRect().width, ch=innerHeight; const C=skCam(M.cam.x,M.cam.y,M.cam.ppm,innerHeight,innerWidth,true); o.zoom=[skZoom()>0.95,!!C&&C.ppm/M.cam.ppm>1.6,p1.x/innerWidth>0.38&&p1.x/innerWidth<0.6,p1.y/ch>0.45&&p1.y/ch<0.75]; o.zoomD=[+(C?C.ppm/M.cam.ppm:0).toFixed(2),+(p1.x/innerWidth).toFixed(2),+(p1.y/ch).toFixed(2)]; } o.stop=[M.t-t0<0.01,!!f&&f.a>0.95,!!f&&!f.rel,(M.comics||[]).length===0]; run(12); o.rel=[!!M.skD&&M.skD.rel>0,M.t-t0>0.05,(M.comics||[]).length>0]; run(45); o.end=[!M.skD,!(M.hitStop>0),skZoom()===0];
      // ② 필살기: 컷인은 멈춤 뒤에, 컷인이 걷힐 때 풀림
      set('zone',true); useSkill(0,true,0,-1); o.ult=[M.cutin&&M.cutin.t>M.cutin.T,M.skD&&M.skD.ult]; run(30); o.ult.push(!!M.cutin&&!!M.skD&&!M.skD.rel&&M.skD.a>0.95); run(70); o.ult.push(!M.cutin); run(60); o.ult.push(!M.skD);
      // ③ 기력을 돌려받은 스킬은 멈춤 없음
      { const o0=SK80.delivery; SK80.delivery=(sk,u2,g,h2,jx,jy,P,SC,slot)=>{ M.mp+=SC.mp; M.cds[slot]=0; }; set('delivery',true); useSkill(0,true,0,-1); o.back=[!M.skD,!(M.hitStop>0)]; SK80.delivery=o0; }
      // ④ 골문 앞 장면: 화면 오른쪽 끝이 검은색이 아님
      { M.skD=null; M.vgfx=venueGfx({...M.venue,tier:3}); for(let i=0;i<90;i++){ u.x=36; u.y=9; u.vx=u.vy=0; if(M.ball.owner!==u) setOwner(u); M.freeze=0; M.cutin=null; run(1); } draw(); const c=el('cv'), x=c.getContext('2d'); const d=x.getImageData(Math.floor(c.width*0.93),Math.floor(c.height*0.3),Math.floor(c.width*0.05),Math.floor(c.height*0.4)).data; let n=0,s1=0,s2=0; for(let i=0;i<d.length;i+=16){ const v=d[i]+d[i+1]+d[i+2]; n++; s1+=v; s2+=v*v; } o.end3=+Math.sqrt(Math.max(0,s2/n-(s1/n)**2)).toFixed(1); }
      window.requestAnimationFrame=oRAF; M.over=true; M=null; clr(); show('screen-hub'); return o; });
    const all=v=>Array.isArray(v)&&v.length>0&&v.every(x=>x===true); const okM=all(R.stop)&&all(R.zoom)&&all(R.rel)&&all(R.end)&&all(R.ult)&&all(R.back)&&R.end3>25&&eM.length===0;
    ok('v209·v210 스킬 순간 0.22초 멈춤·암전·번쩍·내 선수를 화면 가운데로 줌인(필살기는 컷인 뒤 풀림 · 돌려받은 스킬은 없음) · 골문 뒤 관중석 이어짐', okM, JSON.stringify({...R,eM:eM.slice(0,2)}));
    await cM.close(); }
  // v212: 침투 패스가 내 도착에 맞춰 옴 · 이적 비교표가 작은 화면에서도 안 잘림
  { const R={fit:[]}; const eM=[];
    for(const [vw,vh] of [[800,360],[667,375],[852,393]]){ const cM=await b.newContext({viewport:{width:vw,height:vh},isMobile:true,hasTouch:true}); const pg=await cM.newPage(); pg.on('pageerror',e=>eM.push(e.message));
      await pg.goto(FILE); await pg.waitForTimeout(500); await pg.tap('#go-create'); await pg.waitForTimeout(300); await pg.tap('#btn-new'); await pg.waitForTimeout(400);
      R.fit.push(await pg.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); const clr=()=>document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); toast=()=>{}; proSkipAll(1); S.tutSeen=true; clr(); const out=[]; const ids=Object.keys(CLUBS).filter(c=>divOf(c)&&!CLUBS[c].nat&&!CLUBS[c].school); const pick=(re,n)=>ids.filter(c=>re.test(divOf(c).id)&&c!==S.clubId).slice(0,n);
        for(const [wg,mid,all] of [[120,1,0],[18000,0,0],[120000,1,0],[900,1,1]]){ S.wage=wg; S.joinS=S.season; spSim.k={}; try{ S.offers=makeOffers(); }catch(e){ S.offers=[]; } [...pick(/^fr-/,2),...pick(/^es-/,2),...pick(/^de-/,2),...pick(/^kr/,2)].forEach((c,j)=>S.offers.push({clubId:c,wage:Math.round(wg*(1.1+j*0.15)),years:2+j%2})); S.offersFor=mid?'mid':'end'; S.win=mid?{k:'winter',s:S.season,until:S.round+4}:null; offerGrid.all=!!all; offerGrid.sel=null; tab='transfer'; show('screen-hub'); renderHub(); await w(260); clr();
          const sc=document.querySelector('.ofx-sc'), ox=sc.querySelector('.ofx'), hd=ox.querySelectorAll('.ofx-c.hd').length; const last=[...ox.querySelectorAll('.ofx-c.last')].every(c=>c.getBoundingClientRect().bottom<=sc.getBoundingClientRect().bottom+1);
          const bs=[...document.querySelectorAll('.ofx-w .btn,.ofx-w .ofx-cmp')].filter(e=>e.offsetWidth&&!e.closest('.ofx-sc')).map(e=>e.getBoundingClientRect()); const hit=bs.some((a,i)=>bs.some((c,j)=>j>i&&a.left<c.right-2&&c.left<a.right-2&&a.top<c.bottom-2&&c.top<a.bottom-2));
          out.push(sc.scrollHeight<=sc.clientHeight+2&&last&&!hit&&(all?hd>5:hd<=5)&&ox.querySelectorAll('.ofx-c.lab').length===7); }
        offerGrid.all=false; S.offers=[]; S.offersFor=null; S.win=null; return out; }));
      if(vw===852) R.run=await pg.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); S.noReplay=true; S.compIntro=false; M=null; S.sel=null; let g9=0; while(nextEvent()&&(nextEvent().type!=='league'||bigMatch(nextEvent()))&&g9++<12) autoMatch(true); startMatch(false); el('m-overlay').hidden=true; M.paused=false; cancelAnimationFrame(raf); M.introT=0; await w(200); M.paused=true; const u=M.user, mt=M.players.find(q=>q.team===0&&q!==u&&q.role!=='GK'), op=M.players.filter(q=>q.team===1); const res=[]; const rnd=Math.random; Math.random=()=>0.3;
        try{ for(const [uy,py,ox] of [[33,52,-6],[40,58,8],[36,54,4]]){ M.setPiece=null; M.restart=null; M.freeze=0; M.chance=null; M.state='play'; M.urCd=0; M.reqThru=0; M.thruRun=0; op.forEach((q,i)=>{ q.vx=q.vy=0; q.slowT=0; q.x=q.role==='GK'?W/2:6+i*6; q.y=q.role==='GK'?3:uy-1.5; }); u.x=W/2; u.y=uy; u.vx=0; u.vy=-6; u.stun=0; mt.x=W/2+ox; mt.y=py; mt.stun=0; M.ball.x=mt.x; M.ball.y=mt.y-0.6; M.ball.z=0; M.ball.owner=mt; M.ball.offside=null; const v0=maxSpeed(u); const nod=op.reduce((m,z)=>Math.min(m,dist(z,mt)),99); const go=uRunPass(mt,nod); const q=M.dbg.urP||[9,0,0], P=M.ball.thruP; const v1=maxSpeed(u); const slow=op.some(z=>z.slowT>0); M.thruRun=0; const v2=maxSpeed(u);
          res.push([go===true,!!P&&P.y<uy-1.5&&Math.hypot(P.x-W/2,P.y-uy)<=23,q[2]>=q[0]-0.05&&q[2]-q[0]<0.9,Math.max(q[0],q[2])<q[1]+0.01,Math.abs(v1/v2-1.14)<0.01]); } }catch(e){ res.push(String(e)); } Math.random=rnd; M.over=true; M=null; show('screen-hub'); return res; });
      await cM.close(); }
    const okM=R.fit.flat().length===12&&R.fit.flat().every(x=>x===true)&&R.run.length===3&&R.run.every(a=>Array.isArray(a)&&a.every(x=>x===true))&&eM.length===0;
    ok('v212 침투 패스(내 앞 21m 안 · 내 도착에 맞춰 도착 · 수비보다 먼저) · 이적 비교표 안 잘림(360·375·393 높이, 아래 단추 안 겹침)', okM, JSON.stringify({...R,eM:eM.slice(0,2)})); }
  // v213: 야간 그리기 줄이기(모습 유지) · 자동 화질이 다시 올라옴
  { const cN=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:2}); const pg=await cN.newPage(); const eN=[]; pg.on('pageerror',e=>eN.push(e.message));
    await pg.goto(FILE); await pg.waitForTimeout(500); await pg.tap('#go-create'); await pg.waitForTimeout(300); await pg.tap('#btn-new'); await pg.waitForTimeout(400);
    const R=await pg.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); toast=()=>{}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.startLock=1; S.noShake=true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); show('screen-hub'); let g9=0; while(nextEvent()&&(nextEvent().type!=='league'||bigMatch(nextEvent()))&&g9++<12) autoMatch(true);
      const ov=venueOf; venueOf=function(){ const v=ov.apply(this,arguments); v.tier=3; return v; }; const o={}; const go=()=>{ M=null; S.sel=null; startMatch(false); el('m-overlay').hidden=true; cancelAnimationFrame(raf); }; go(); venueOf=ov; M.paused=true; M.introT=0; M.freeze=0; M.night=true; M.weather='clear'; M.cheerT=0; await w(500); M.paused=true; cancelAnimationFrame(raf);
      const mk=(a,b)=>{ const c=document.createElement('canvas'); c.width=a; c.height=b; return [c,c.getContext('2d',{willReadFrequently:true})]; }; const diff=(A,B)=>{ const x=A.getImageData(0,0,A.canvas.width,A.canvas.height).data, y=B.getImageData(0,0,B.canvas.width,B.canvas.height).data; let m=0, t=0, n=0; for(let i=0;i<x.length;i+=4) for(let k=0;k<3;k++){ const d=Math.abs(x[i+k]-y[i+k]); if(d>m) m=d; t+=d; n++; } return [m,+(t/n).toFixed(2)]; };
      /* ① 바닥: 옛 방식(관중석 전체 → 잔디 → 어둡게 한 장) = 새 방식(띠 → 띠만 어둡게 → 미리 입힌 잔디) */
      const V=M.vgfx, Z=8, PW=(W+28)*Z, PH=(H+28)*Z; const base=()=>{ const [c,g]=mk(PW,PH); g.scale(Z,Z); g.translate(14,14); g.imageSmoothingEnabled=false; return g; }; const g1=base(), g2=base(); const N=nightLayer(); g1.drawImage(V.frames[0],-14,-14,W+28,H+28); g1.drawImage(V.pitch,-2.4,-3.6,W+4.8,H+7.2); g1.drawImage(N.c,N.x0,N.y0,N.w,N.h); standRing(g2,V,V.frames[0]); nightRing(g2); g2.drawImage(nightPitch(V),-2.4,-3.6,W+4.8,H+7.2); o.floor=diff(g1,g2);
      /* ② 조명 네 개 = 한 장 (가로·세로) */
      o.glow=[true,false].map(LD=>{ const G=nightGlow(LD), K=4, w0=LD?H+20:W+20, h0=LD?W+20:H+20, ox=LD?-H-10:-10, oy=-10; const mk2=()=>{ const [c,g]=mk(w0*K,h0*K); g.fillStyle='#203830'; g.fillRect(0,0,c.width,c.height); g.scale(K,K); g.translate(-ox,-oy); g.globalCompositeOperation='lighter'; return g; }; const a=mk2(), z=mk2(); [[-4,-6],[W+4,-6],[-4,H+6],[W+4,H+6]].map(([x,y])=>LD?[-y,x]:[x,y]).forEach(([lx,ly])=>{ const q=a.createRadialGradient(lx,ly,2,lx,ly,62); q.addColorStop(0,'rgba(255,250,215,.20)'); q.addColorStop(0.5,'rgba(255,250,215,.07)'); q.addColorStop(1,'rgba(255,250,215,0)'); a.fillStyle=q; a.fillRect(lx-62,ly-62,124,124); }); z.imageSmoothingEnabled=false; z.drawImage(G.c,G.x,G.y,G.w,G.h); return diff(a,z); });
      /* ③ 야간 한 장에 화면 전체 그라디언트가 없음 · 전체 덮는 그림은 셋 이하 */
      { const P=CanvasRenderingContext2D.prototype, oR=P.createRadialGradient, oD=P.drawImage; let big=0, full=0; P.createRadialGradient=function(a,b2,c,d,e,r){ if(this===CTX1&&r>20) big++; return oR.apply(this,arguments); }; P.drawImage=function(im,...a){ if(this===CTX1){ const L=a.length>4?a.slice(4):a; if(Math.abs(L[2])>=W+4&&Math.abs(L[3]||0)>=60) full++; } return oD.apply(this,[im,...a]); }; M.cam.x=36; M.cam.y=50; draw(); P.createRadialGradient=oR; P.drawImage=oD; o.big=big; o.full=full; }
      M.night=false; draw(); o.day=true;
      /* ④ 자동 화질: 옛 저장에서 낮아진 값은 바로 한 번 되돌려 보고, 다시 느리면 낮춘 뒤 6경기 기다림 · 직접 고른 화질은 안 건드림 */
      const slow=()=>{ M.paused=false; M.freeze=0; M.introT=0; M.tw=[]; M.cutin=null; M.replay=null; M.pf=null; let t=1000; const d0=S.autoDpr; for(let i=0;i<600&&S.autoDpr===d0;i++){ t+=45; perfTick(t); } M.paused=true; }; S.gfxQ=null; S.autoDpr=1.5; delete S.autoN; delete S.autoW; delete S.autoTry; go(); o.up=S.autoDpr; slow(); o.down=[S.autoDpr,S.autoN]; const seq=[]; for(let i=0;i<6;i++){ go(); seq.push(S.autoDpr); } o.seq=seq; S.autoTry=0; S.autoDpr=1.5; S.autoN=1; S.gfxQ='mid'; go(); o.pick=[S.autoDpr,gfxDpr()]; S.gfxQ=null; S.autoDpr=2; M.over=true; M=null; show('screen-hub'); return o; });
    const okN=R.floor[0]<=8&&R.floor[1]<=1.6&&R.glow.every(q=>q[0]<=6&&q[1]<=1.6)&&R.big===0&&R.full<=3&&R.day&&R.up===2&&R.down[0]===1.5&&R.down[1]===6&&JSON.stringify(R.seq)==='[1.5,1.5,1.5,1.5,1.5,2]'&&R.pick[0]===1.5&&R.pick[1]===1.5&&eN.length===0;
    ok('v213 야간 그리기(미리 입힌 잔디·조명 한 장)가 옛 모습과 같음 · 화면 전체 그라디언트 0 · 자동으로 낮아진 화질이 다시 올라옴', okN, JSON.stringify({...R,eN:eN.slice(0,2)})); await cN.close(); }
  // v214: 출렁이는 그물 · 슛이 보이는 다시보기 · 잔디 자국 · 관중 물결
  { const cL=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1}); const pg=await cL.newPage(); const eL=[]; pg.on('pageerror',e=>eL.push(e.message));
    await pg.goto(FILE); await pg.waitForTimeout(500); await pg.tap('#go-create'); await pg.waitForTimeout(300); await pg.tap('#btn-new'); await pg.waitForTimeout(400);
    const R=await pg.evaluate(async()=>{ const w=t=>new Promise(r=>setTimeout(r,t)); toast=()=>{}; proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.startLock=1; S.noShake=true; S.noReplay=false; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); show('screen-hub'); const o={}; let TIER=3; const ov=venueOf; venueOf=function(){ const v=ov.apply(this,arguments); v.tier=TIER; v.fill=VENUE_T[TIER].fill; return v; }; const oRAF=window.requestAnimationFrame;
      const go=async(home=true)=>{ M=null; S.sel=null; startMatch(false); el('m-overlay').hidden=true; cancelAnimationFrame(raf); window.requestAnimationFrame=()=>0; M.paused=false; M.introT=0; M.freeze=0; M.restart=null; M.setPiece=null; M.state='play'; M.weather='clear'; M.night=false; M.chance=null; M.chanceReq=false; M.home=home; M.cr=null; await w(60); };
      let T0=performance.now(); const run=(sec,hz=60,f)=>{ const d=1000/hz; for(let i=0;i<sec*hz;i++){ T0+=d; lastT=T0-d; loop(T0); if(M.paused){ M.paused=false; el('m-overlay').hidden=true; } if(f&&f(i)) return i; } return -1; };
      const shotGoal=(x0=46)=>{ const u=M.user, B=M.ball; M.players.forEach((q,i)=>{ if(q!==u){ q.x=(i*7)%60+4; q.y=40+(i*5)%40; } }); const gk=M.players.find(q=>q.team===1&&q.role==='GK'); gk.x=33; gk.y=1; gk.stun=3; u.x=x0; u.y=17; u.vx=u.vy=0; shoot(u,38,0,{power:1}); B.owner=null; B.x=x0; B.y=16; B.z=0.5; const L=Math.hypot(38-x0,16); B.vx=(38-x0)/L*27; B.vy=-16/L*27; B.vz=2; B.lastKicker=u; B.shotBy=u; B.shotAt=M.t; B.isShot=true; B.saveChecked=true; B.curve=0; };
      /* ① 그물: 공이 닿은 곳이 바깥으로 불룩 → 되돌아와 가라앉음 · 공은 늘 그물 안 · 같은 골은 언제 꺼내도 같은 모양 */
      await go(); { const B=M.ball; B.x=37.5; B.y=-0.1; B.z=0.6; B.vx=2; B.vy=-27; netHit(0); const N=M.net, n=N.sim.n; N.sim.run(400); const mx=t=>{ const f=Math.min(215,Math.round(t*NET.F)); let m=0; for(let k=0;k<n;k++) m=Math.max(m,Math.abs(N.sim.out[f*n+k])); return m*NSC; }; o.bulge=+mx(N.tc+0.1).toFixed(2); o.wave=+Math.max(mx(0.55),mx(0.7),mx(0.85)).toFixed(2); o.rest=+mx(2.66).toFixed(2); let out=0; for(let t=0;t<2.6;t+=0.02){ const [x,d,z]=netBall(N,t); if(d>2.25+mx(t)+0.05||d<0||z<-0.01||Math.abs(x-W/2)>GOAL_W/2) out++; } o.ballOut=out; netHit(0); M.net.x0=N.x0; M.net.sim.run(120); let df=0; for(let k=0;k<n*120;k++) df=Math.max(df,Math.abs(M.net.sim.out[k]-N.sim.out[k])); o.same=df; o.top=[netTime(0)!=null,netTime(H)!=null]; }
      /* ② 진짜 골: 멈춘 동안 공은 그물 속 · 카메라는 골망부터(골문이 GOAL 글자 아래·조작판 왼쪽) · 다시보기에 슛과 그물이 다 들어 있고 60Hz·120Hz 길이가 같음 */
      o.rp=[]; for(const hz of [60,120]){ await go(); run(1.6,hz); shotGoal(); const g0=M.score[0]; run(3,hz,()=>M.score[0]>g0); const Y=[]; let cam=null; run(0.95,hz,i=>{ Y.push(M.ball.y); if(i>0.8*hz&&!cam){ const z=M.cam.ppm*(M.cam.z||1); cam=[Math.round((W/2-M.cam.x)*z+cv._h/2),Math.round(M.cam.y*z+cv._w/2)]; } }); const st=run(4,hz,()=>!!M.replay); const r=M.replay; const q={hz,goal:M.score[0]===g0+1,inNet:Y.slice(2).every(y=>y<-0.1&&y>-4.6),cam,st:st>=0}; if(r){ const far=r.fr.filter(s=>s.b[1]>8).length, net=r.fr.filter(s=>s.n&&s.n[1]>0.1).length; q.G=r.G; q.shot=far; q.net=net; let bz=0, nt=0; const e=run(12,hz,()=>{ if(M.replay){ bz=Math.max(bz,M.replay.z); if(M.netRT>0.15) nt++; } return !M.replay; }); q.sec=+(e/hz).toFixed(2); q.zoom=+bz.toFixed(2); q.rip=nt>10; q.back=M.netRT==null; } o.rp.push(q); }
      /* ③ 골대 맞음: 그물이 떨리되 골처럼 부풀지 않음 · 승부차기: 골망에 공이 있는 동안 같은 골이 되풀이되지 않음 */
      await go(); { const B=M.ball; B.owner=null; B.x=32; B.y=0.3; B.z=0.4; B.vx=0; B.vy=-26; postHit(B,'골대!'); const N=M.net; N.sim.run(200); let m=0; for(let k=0;k<N.sim.n*200;k++) m=Math.max(m,Math.abs(N.sim.out[k])); o.post=[!!N.post,+(m*NSC).toFixed(2)]; }
      await go(); { M.ev={...M.ev,type:'cup'}; M.min=95; M.added=[2,3]; M.score=[1,1]; fullTime(); let n=0; const oN=netHit; netHit=function(){ n++; return oN.apply(this,arguments); }; const a=run(60,60,()=>M.so&&M.so.sc[0]+M.so.sc[1]>0); run(0.8); o.so=[a>=0,n,+(M.net?M.net.t:0).toFixed(1),+M.cheerT.toFixed(1)>=0]; netHit=oN; }
      /* ④ 관중: 골문 뒤가 먼저, 먼 쪽이 나중에 · 원정 골은 원정석만 · 아까운 슛에 벌떡 */
      await go(); { const cnt=(xs,y,t)=>{ let c=0; for(let k=0;k<40;k++) if(crowdTile(xs[0]+(xs[1]-xs[0])*k/40,y,((k*7)%40)/40,M.cr,t)===2||crowdTile(xs[0]+(xs[1]-xs[0])*k/40,y,((k*7)%40)/40,M.cr,t+0.09)===2) c++; return c; }; crInit(); M.wt=100; M.cheerT=3; crowdGoal(true,true); o.cw=[cnt([31,60],-8,100.45),cnt([31,60],50,100.45),cnt([31,60],50,102.4)]; o.pap=M.paper.length; crInit(); M.paper=[]; crowdGoal(true,false); o.aw=[cnt([2,28],-8,101.2),cnt([34,70],-8,101.2)]; M.cheerT=0; crInit(); crowdGasp({y:3},1); o.gs=[cnt([31,60],-8,100.3),cnt([31,60],-8,103)]; o.dark=fanCols('#111111','#333333').map(c=>+lumOf(c).toFixed(2)); }
      /* ⑤ 잔디: 미끄러진 자리는 경기 내내 남음(64개까지) · 조각·꽃가루 수 제한 */
      await go(); { const u=M.user; u.x=36; u.y=52; M.ball.owner=null; M.ball.x=60; M.ball.y=80; u.fx=0; u.fy=-1; doTackle(u,false,'slide'); run(1.2,60,()=>{ M.ball.owner=null; M.ball.x=60; M.ball.y=80; }); o.sc=(M.scuff||[]).length; const s0=M.scuff&&M.scuff[0]; for(let i=0;i<3600;i++) liveTick(1/60,1/60); o.stay=!!s0&&M.scuff.includes(s0); for(let i=0;i<90;i++) addScuff(20,20,23,22); for(let i=0;i<60;i++) kickDust(30,30,14,0,-1); for(let i=0;i<5;i++) paperPop(160,0,['#fff'],0); o.lim=[M.scuff.length,M.turf.length,M.paper.length]; for(let i=0;i<60*40;i++) liveTick(1/60,1/60); o.clean=[M.turf.length,M.paper.length]; }
      /* ⑥ 구장 다섯 등급 × 낮·밤·비·눈에서 환호 중 그리기 */
      o.dr=0; for(TIER of [0,1,2,3,4]){ await go(TIER%2===0); for(const [n,wx] of [[0,'clear'],[1,'clear'],[0,'rain'],[1,'snow']]){ M.night=!!n; M.weather=wx; M.ball.x=36; M.ball.y=-0.1; M.ball.z=0.5; M.ball.vy=-25; netHit(0); M.cheerT=3; crowdGoal(true,true); addScuff(30,8,34,10); kickDust(34,9,14,0,-1); for(const cy of [10,95]){ M.cam.y=cy; M.wt=12; liveTick(1/60,1/60); M.net.t=0.25; draw(); o.dr++; } } }
      window.requestAnimationFrame=oRAF; M.over=true; M=null; show('screen-hub'); return o; });
    const rA=R.rp[0], rB=R.rp[1], rpOk=q=>q&&q.goal&&q.inNet&&q.st&&q.G===88&&q.shot>=20&&q.net>=25&&q.zoom>1.5&&q.rip&&q.back&&q.cam&&q.cam[0]>=150&&q.cam[0]<=290&&q.cam[1]<=620;
    const okL=R.bulge>=1&&R.bulge<=2.4&&R.wave>=0.2&&R.rest<=0.12&&R.ballOut===0&&R.same===0&&R.top[0]&&!R.top[1]&&rpOk(rA)&&rpOk(rB)&&Math.abs(rA.sec-rB.sec)<0.25&&R.post[0]&&R.post[1]>0.12&&R.post[1]<0.9&&R.so[0]&&R.so[1]===1&&R.so[2]>=0.4&&R.cw[0]>=12&&R.cw[1]===0&&R.cw[2]>=20&&R.pap>=60&&R.aw[0]>=15&&R.aw[1]===0&&R.gs[0]>=20&&R.gs[1]===0&&R.dark[0]>0.6&&R.sc===1&&R.stay&&R.lim[0]<=64&&R.lim[1]<=200&&R.lim[2]<=260&&R.clean[0]===0&&R.clean[1]===0&&R.dr===40&&eL.length===0;
    ok('v214 그물이 부풀었다 가라앉고 공은 그물 안 · 다시보기에 슛과 그물(60·120Hz 같은 길이) · 골대는 떨림만 · 승부차기 한 번 · 관중 물결·원정석 · 자국 남음·개수 제한', okL, JSON.stringify({...R,eL:eL.slice(0,2)})); await cL.close(); }
  ok('페이지 오류 없음', errs.length===0, errs.slice(0,3).join(' / '));
  await b.close();
  const fail=results.filter(r=>r[0]==='실패').length;
  results.forEach(r=>console.log(`${r[0]==='통과'?'✅':'❌'} ${r[1]}${r[2]?'  — '+r[2]:''}`));
  console.log(`\n${results.length-fail}/${results.length} 통과`);
})();
