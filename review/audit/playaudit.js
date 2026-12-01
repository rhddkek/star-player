// 스타 플레이어 · 플레이 감사 봇
// 사람처럼 화면에 보이고 실제로 눌리는 버튼만 탭해서 진행하고, 경기는 키보드로 직접 뛴다.
// 게임 상태(S, M)는 읽기만 한다 (판단·측정용). 진행은 전부 탭/키 입력.
// 사용: node playaudit.js [index.html 경로] [--seasons 2] [--live 2] [--late 0|1] [--out 폴더]
const {chromium}=require('playwright');
const fs=require('fs'), path=require('path');
const argv=process.argv.slice(2); const opt=(k,d)=>{ const i=argv.indexOf('--'+k); return i>=0?argv[i+1]:d; };
const FILE0=argv[0]&&!argv[0].startsWith('--')?argv[0]:'/home/claude/star-player/index.html';
const FILE='file://'+path.resolve(FILE0);
const SEASONS=+opt('seasons',2), LIVE=+opt('live',2), LATE=+opt('late',0), MAXMIN=+opt('maxmin',25);
const OUT=opt('out',path.join(__dirname,'out',new Date().toISOString().slice(0,16).replace(/[:T]/g,'-')));
fs.mkdirSync(path.join(OUT,'shots'),{recursive:true});
const T0=Date.now(); const elapsedMin=()=>(Date.now()-T0)/60000;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const DANGER=/초기화|삭제|은퇴|새 커리어|백업|불러오기|설정|덮어쓰|내보내기|로그아웃|처음부터/;

// ---------- 페이지 안 도우미 (게임 스크립트보다 먼저 심음) ----------
const INIT=`(()=>{ const A=window.__AU={last:[],lt:0,ltMs:0,frames:0};
  try{ new PerformanceObserver(l=>{ for(const e of l.getEntries()){ A.lt++; A.ltMs+=e.duration; } }).observe({entryTypes:['longtask']}); }catch(e){}
  const f=()=>{ A.frames++; requestAnimationFrame(f); }; requestAnimationFrame(f);
  const vis=e=>{ const r=e.getBoundingClientRect(); if(r.width<2||r.height<2) return null; const cs=getComputedStyle(e); if(cs.visibility==='hidden'||+cs.opacity<0.05||cs.pointerEvents==='none') return null; const x=r.left+r.width/2,y=r.top+r.height/2; if(x<0||y<0||x>innerWidth||y>innerHeight) return null; const h=document.elementFromPoint(x,y); if(!h||!(h===e||e.contains(h))) return null; return r; };
  const SEL='button,[role=button],a.btn,label.btn,.tabs [data-tab],.chip[data-k]';
  A.btns=()=>{ const all=[...document.querySelectorAll(SEL)].filter(e=>!e.parentElement.closest('button')); A.last=[]; const out=[];
    for(const e of all){ const r=vis(e); if(!r) continue; const k=A.last.push(e)-1; out.push({k,id:e.id||'',t:(e.innerText||e.getAttribute('aria-label')||e.title||'').replace(/\\s+/g,' ').trim().slice(0,40),cls:String(e.className).slice(0,60),dis:!!e.disabled||e.classList.contains('off')||e.getAttribute('aria-disabled')==='true',w:Math.round(r.width),h:Math.round(r.height),x:Math.round(r.left),y:Math.round(r.top),mode:e.dataset.mode||'',tab:e.dataset.tab||''}); }
    return out; };
  A.layer=()=>{ const ms=[...document.querySelectorAll('.hub-modal,.overlay:not([hidden]),#m-overlay:not([hidden])')].filter(m=>{ const r=m.getBoundingClientRect(); return r.width>50&&r.height>50&&getComputedStyle(m).display!=='none'&&getComputedStyle(m).visibility!=='hidden'; });
    let top=ms[ms.length-1];
    if(!top){ // 클래스가 다른 덮개 창: 화면 가운데에서 위로 올라가며 화면 대부분을 덮는 고정 요소 찾기
      let e=document.elementFromPoint(innerWidth/2,innerHeight/2); while(e&&e!==document.body&&!(e.id||'').startsWith('screen-')){ const cs=getComputedStyle(e), r=e.getBoundingClientRect(); if((cs.position==='fixed'||cs.position==='absolute')&&r.width*r.height>innerWidth*innerHeight*0.25&&+cs.zIndex>=5){ top=e; break; } e=e.parentElement; } }
    const scr=[...document.querySelectorAll('[id^=screen-]')].filter(x=>!x.hidden&&getComputedStyle(x).display!=='none').map(x=>x.id).join(',');
    const root=top||document.querySelector('[id^=screen-]:not([hidden])')||document.body;
    const hd=(root.querySelector('h1,h2,h3,.rh-h b,.ab-h,.sum-h,b')||{}).textContent||'';
    return {scr,modal:top?(String(top.className)||top.id).replace('hub-modal','').trim().slice(0,40)||top.id||top.tagName:'',head:hd.replace(/\\s+/g,' ').trim().slice(0,40),tab:(typeof tab!=='undefined'?tab:'')}; };
  A.text=()=>{ const ms=[...document.querySelectorAll('.hub-modal')]; const root=ms[ms.length-1]||document.querySelector('[id^=screen-]:not([hidden])')||document.body; return (root.innerText||'').replace(/[ \\t]+/g,' ').slice(0,3000); };
  // 화면 점검: 글자 넘침·작은 글씨·작은 터치 영역·화면 밖·버튼 겹침
  A.layout=()=>{ const P=[]; const seen=new Set(); const W=innerWidth,H=innerHeight;
    const els=[...document.querySelectorAll('body *')].filter(e=>{ if(e.closest('[hidden]')) return false; const r=e.getBoundingClientRect(); if(r.width<1||r.height<1) return false; const cs=getComputedStyle(e); return cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>0.05; });
    for(const e of els){ const tx=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join('').trim(); const r=e.getBoundingClientRect(); const cs=getComputedStyle(e);
      if(tx&&r.right>0&&r.left<W&&r.top<H&&r.bottom>0){ const fs=parseFloat(cs.fontSize); if(fs<11&&!seen.has('fs'+tx)){ seen.add('fs'+tx); P.push({k:'작은 글씨',v:fs.toFixed(1)+'px',t:tx.slice(0,30)}); }
        if((e.scrollWidth>e.clientWidth+2&&cs.overflowX!=='visible'&&cs.overflowX!=='auto'&&cs.overflowX!=='scroll')||(cs.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth+1)){ if(!seen.has('ov'+tx)){ seen.add('ov'+tx); P.push({k:'글자 잘림',t:tx.slice(0,30),v:e.scrollWidth+'>'+e.clientWidth}); } }
        if((r.right>W+2||r.left<-2)&&cs.position!=='fixed'&&!e.closest('.sc,.scroll,[style*=overflow]')){ const sp=e.parentElement&&getComputedStyle(e.parentElement).overflowX; if(sp!=='auto'&&sp!=='scroll'&&!seen.has('off'+tx)){ seen.add('off'+tx); P.push({k:'화면 밖',t:tx.slice(0,30),v:Math.round(r.left)+'~'+Math.round(r.right)}); } } } }
    const B=A.btns(); // 누르는 영역: 가운데에서 ±22px 지점을 눌렀을 때 그 버튼이 잡히는지 (보이는 크기와 별도)
    const hitOK=(e,x,y)=>{ if(x<0||y<0||x>W-1||y>H-1) return true; const h=document.elementFromPoint(x,y); return !!h&&(h===e||e.contains(h)); };
    for(const b of B){ const e=A.last[b.k]; const cx=b.x+b.w/2, cy=b.y+b.h/2; const ew=b.w>=44||(hitOK(e,cx-21,cy)&&hitOK(e,cx+21,cy)), eh=b.h>=44||(hitOK(e,cx,cy-21)&&hitOK(e,cx,cy+21));
      if((!ew||!eh)&&!seen.has('tg'+b.t+b.id)){ seen.add('tg'+b.t+b.id); P.push({k:'작은 터치 영역',t:b.t||b.id||b.cls.slice(0,20),v:'보이는 '+b.w+'×'+b.h+' · 누르는 '+(ew?'44+':b.w)+'×'+(eh?'44+':b.h)}); } }
    for(let i=0;i<B.length;i++) for(let j=i+1;j<B.length;j++){ const a=B[i],c=B[j]; const ox=Math.min(a.x+a.w,c.x+c.w)-Math.max(a.x,c.x), oy=Math.min(a.y+a.h,c.y+c.h)-Math.max(a.y,c.y); if(ox>6&&oy>6) P.push({k:'버튼 겹침',t:(a.t||a.id)+' ↔ '+(c.t||c.id),v:ox+'×'+oy}); }
    // 시스템 문구에 남은 해요체·합니다체 (따옴표 대사 제외)
    const poli=[]; for(const e of els){ for(const n of e.childNodes){ if(n.nodeType!==3) continue; const s=n.textContent.trim(); if(!s||/["“”]/.test(s)) continue; const m=s.match(/[가-힣]+(요|니다)[.!?]?$/); if(m&&!/필요|중요|주요/.test(m[0])) poli.push(s.slice(-40)); } }
    return {P:P.slice(0,40),poli:[...new Set(poli)].slice(0,20)}; };
})();`;

// ---------- 기록 ----------
const R={file:FILE0,opts:{SEASONS,LIVE,LATE},steps:[],taps:0,tapFail:[],stuck:[],errors:[],consoleErr:[],screens:{},modals:{},pairs:{},live:[],seasons:[],layout:{},poli:new Set(),goalsShown:[],firstKick:null,notes:[],matchesDone:0,tapsAtMatch:[]};
const sigOf=L=>`${L.scr}${L.modal?' {'+L.modal+'}':''}${L.head?' «'+L.head+'»':''}`;
let shotN=0, liveShots=0;

(async()=>{
  const b=await chromium.launch({args:['--enable-precise-memory-info']}); const ctx=await b.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  await ctx.addInitScript(INIT); const pg=await ctx.newPage();
  pg.on('pageerror',e=>R.errors.push(e.message.slice(0,300))); pg.on('console',m=>{ if(m.type()==='error'&&!/net::|Failed to load resource/.test(m.text())) R.consoleErr.push(m.text().slice(0,200)); });
  const tLoad=Date.now(); await pg.goto(FILE); await pg.waitForTimeout(600); R.loadMs=Date.now()-tLoad;
  const ev=(f,a)=>pg.evaluate(f,a);
  const layer=()=>ev(()=>__AU.layer());
  const btns=()=>ev(()=>__AU.btns());
  const G=()=>ev(()=>{ try{ if(typeof S==='undefined'||!S||!S.player) return null; const e=nextEvent(); return {season:S.season,round:S.round,ovr:ovr(),money:S.player.money,trust:S.trust,inj:S.player.injury,club:S.clubId,ev:e?{type:e.type,label:e.label,big:!!bigMatch(e)}:null,endDone:S.endDone===S.season,offers:(S.offers||[]).length,hist:(S.history||[]).length}; }catch(e){ return {err:e.message}; } });

  async function visit(L){ const s=sigOf(L); R.screens[s]=(R.screens[s]||0)+1; if(L.modal){ const ms=L.modal+(L.head?' «'+L.head+'»':''); R.modals[ms]=(R.modals[ms]||0)+1; }
    if(R.screens[s]===1&&!L.scr.includes('screen-match')){ shotN++; const fn=`${String(shotN).padStart(3,'0')}_${(L.modal||L.scr.replace('screen-','')).replace(/[^a-z0-9가-힣-]/gi,'_').slice(0,24)}_${(L.head||'').replace(/[^a-z0-9가-힣]/gi,'').slice(0,12)}.png`;
      await pg.screenshot({path:path.join(OUT,'shots',fn)}).catch(()=>{}); const lay=await ev(()=>__AU.layout()).catch(()=>({P:[],poli:[]})); if(lay.P.length) R.layout[s]={shot:fn,P:lay.P}; lay.poli.forEach(x=>R.poli.add(x));
      const tx=await ev(()=>__AU.text()).catch(()=>''); (tx.match(/[^\n]{0,24}\d+\s*골[^\n]{0,12}/g)||[]).slice(0,12).forEach(x=>R.goalsShown.push({s,shot:fn,t:x.trim()})); } }

  async function tap(bt,why){ const before=await layer(); try{ const h=(await pg.evaluateHandle(k=>__AU.last[k],bt.k)).asElement(); await h.tap({timeout:1500}); R.taps++; }catch(e){ R.tapFail.push({t:bt.t||bt.id,sig:sigOf(before),err:e.message.split('\n')[0].slice(0,120)}); return false; }
    await pg.waitForTimeout(380); const after=await layer(); const lbl=(bt.t||bt.id||bt.cls.slice(0,20)).slice(0,30);
    { const lk=sigOf(before)+'|'+lbl; const pk2=lk+'|'+PROG; LOOP[pk2]=(LOOP[pk2]||0)+1; LOOP[lk]=LOOP[pk2]; if(LOOP[lk]>12&&!BAN.has(lk)){ BAN.add(lk); R.notes.push(`반복 고리 차단: ${sigOf(before)}에서 '${lbl}' ${LOOP[lk]}번`); } }
    R.steps.push({t:+elapsedMin().toFixed(2),from:sigOf(before),tap:lbl,why,to:sigOf(after)});
    const pk=lbl+' ⇒ '+sigOf(after).replace(/ «.*»/,''); R.pairs[pk]=(R.pairs[pk]||0)+1; await visit(after); return true; }
  const find=(bs,re,ex)=>{ const L=Array.isArray(re)?re:[re]; for(const r of L){ const h=bs.find(x=>!x.dis&&r.test(x.t+' '+x.id)&&!DANGER.test(x.t)&&!(ex&&ex.test(x.t+' '+x.id))); if(h) return h; } return null; };
  const LOOP={}, BAN=new Set(); let PROG=''; // 진행(경기 수·시즌·라운드)이 그대로인데 같은 버튼만 반복될 때만 고리로 봄 // 같은 화면에서 같은 버튼을 계속 누르며 제자리면 그 버튼 금지

  // ---------- 경기 (키보드로 직접) ----------
  async function playLive(kind){ liveLeft--; const M0=Date.now(); const rec={kind,ticks:0,meT:0,mateT:0,oppT:0,looseT:0,nonPlayT:0,dSum:0,replaySkips:0,popups:0,stalls:0}; let held=new Set(); const keyset=async want=>{ for(const k of held) if(!want.has(k)){ await pg.keyboard.up(k); held.delete(k); } for(const k of want) if(!held.has(k)){ await pg.keyboard.down(k); held.add(k); } };
    let lastShot=0; let lastAct=0, shotT=0, f0=await ev(()=>__AU.frames), lt0=await ev(()=>({n:__AU.lt,ms:__AU.ltMs})), states={};
    while(true){ const st=await ev(()=>{ if(!M||!M.user) return {none:1,scr:__AU.layer().scr}; const u=M.user,bl=M.ball,P=M.players; const og=P.find(q=>q.team===1&&q.role==='GK'); const gy=og?(og.y<52?0:105):0; let near=99,nm=null,nmd=99; for(const q of P){ if(q===u) continue; const d=Math.hypot(q.x-u.x,q.y-u.y); if(q.team===1&&d<near) near=d; if(q.team===0&&q.role!=='GK'){ const ahead=(gy===0?u.y-q.y:q.y-u.y); let free=99; for(const o of P) if(o.team===1){ free=Math.min(free,Math.hypot(o.x-q.x,o.y-q.y)); } if(ahead>2&&free>4&&d<22&&d<nmd){ nmd=d; nm=q; } } }
        return {st:M.state,over:M.over,t:M.t,min:M.min,ux:u.x,uy:u.y,bx:bl.x,by:bl.y,bz:bl.z,own:bl.owner?(bl.owner===u?'me':bl.owner.team===0?'mate':'opp'):null,fly:!bl.owner&&(Math.hypot(bl.vx||0,bl.vy||0)>6||bl.z>0.6),near,gy,mate:!!nm,sp:!!M.setPiece,taker:!!(M.setPiece&&M.setPiece.taker===u),rep:!!M.replay,paused:!!M.paused,score:M.score.slice(),stats:{...M.stats},ts:M.tstats.map(x=>({...x})),pop:M.popups.length,scr:__AU.layer().scr,ov:!document.getElementById('m-overlay')||!document.getElementById('m-overlay').hidden}; }).catch(()=>({none:1}));
      if(st.none||!st.scr||!st.scr.includes('screen-match')) break;
      if((Date.now()-M0)>10*60000){ R.notes.push(`실경기가 10분 넘게 안 끝나 강제 종료(${kind}) — 봇 또는 게임 막힘, 마지막 상태 ${JSON.stringify({st:st.st,paused:st.paused,ov:st.ov,min:Math.round(st.min||0)})}`); await pg.screenshot({path:path.join(OUT,'shots','live_stuck.png')}).catch(()=>{}); await ev(()=>{ try{ skipRest(); }catch(e){} }); await sleep(800); break; }
      rec.ticks++; rec.last=st; if(Date.now()-lastShot>15000&&liveShots<10){ lastShot=Date.now(); liveShots++; await pg.screenshot({path:path.join(OUT,'shots',`live_${String(liveShots).padStart(2,'0')}_${Math.round(st.min||0)}분.png`)}).catch(()=>{}); }
      // 경기 중 뜨는 창(하프타임·라인업·선택 등): 컨트롤 버튼이 아닌 버튼만 처리
      if(st.paused||st.ov){ await keyset(new Set()); const bs=await btns(); const ctl=/^(🔊|🔇|메뉴)$|달리기|스루|패스|슛|개인기|질풍|압박|침투|지연|협력|태클/; const cand=bs.filter(x=>!x.dis&&!ctl.test(x.t)&&!DANGER.test(x.t)); const p=find(cand,/^킥오프/)||find(cand,/후반 시작|준비 완료|계속|재개|건너뛰기|확인|닫기/,/다음부터/)||find(cand,/›|▶/,/다음부터/)||cand.find(x=>/primary/.test(x.cls))||(rec.stalls>3?cand[0]:null); if(p){ await tap(p,'경기 중 창'); } else { rec.stalls++; await sleep(300); } if(!R.firstKick&&/킥오프/.test(p&&p.t||'')) R.firstKick={taps:R.taps,min:+elapsedMin().toFixed(2)}; continue; }
      if(st.rep){ rec.nonPlayT++; if(rec.ticks%25===0){ await pg.keyboard.press('Escape'); rec.replaySkips++; } await sleep(80); continue; }
      if(st.st!=='play'){ rec.nonPlayT++; await keyset(new Set()); if(st.taker&&Date.now()-lastAct>900){ await pg.keyboard.press('z'); lastAct=Date.now(); } await sleep(80); continue; }
      rec[st.own==='me'?'meT':st.own==='mate'?'mateT':st.own==='opp'?'oppT':'looseT']++; if(!st.own&&st.fly) rec.flyT=(rec.flyT||0)+1; const dB=Math.hypot(st.bx-st.ux,st.by-st.uy); rec.dSum+=dB; rec.popups=Math.max(rec.popups,st.pop);
      let tx,ty; const dirG=st.gy===0?-1:1;
      if(st.own==='me'){ tx=36+(Math.random()-0.5)*4; ty=st.gy; const dG=Math.hypot(36-st.ux,st.gy-st.uy);
        if(dG<24&&Date.now()-(rec.skT||0)>9000&&Math.random()<0.5){ rec.skT=Date.now(); rec.skills=(rec.skills||0)+1; await keyset(new Set()); await pg.keyboard.press('c'); await sleep(120); if(liveShots<12){ liveShots++; await pg.screenshot({path:path.join(OUT,'shots',`live_${String(liveShots).padStart(2,'0')}_skill.png`)}).catch(()=>{}); } shotT=Date.now(); lastAct=Date.now(); continue; } /* 스킬 슬롯 1(c)도 써 봄 — 평가자가 필살기 연출을 볼 수 있게 */
        if(dG<22&&Date.now()-shotT>1500){ await keyset(new Set()); await pg.keyboard.down('x'); await sleep(dG<12?180:320); await pg.keyboard.up('x'); shotT=Date.now(); lastAct=Date.now(); continue; }
        if(st.near<2.4&&st.mate&&Date.now()-lastAct>700){ await pg.keyboard.press('z'); lastAct=Date.now(); } }
      else if(st.own==='mate'){ tx=Math.max(8,Math.min(64,st.bx+(st.ux<36?-8:8))); ty=st.by+dirG*14; }
      else { tx=st.bx; ty=st.by; if(st.own==='opp'&&dB<5&&Date.now()-lastAct>800){ await pg.keyboard.down('x'); await sleep(60); await pg.keyboard.up('x'); lastAct=Date.now(); } }
      const wx=tx-st.ux, wy=ty-st.uy, m=Math.hypot(wx,wy)||1; const sx=-wy/m, sy=wx/m; // 가로 화면: 화면 오른쪽 = 공격 방향
      const want=new Set(); if(m>0.8){ if(sx>0.38) want.add('ArrowRight'); if(sx<-0.38) want.add('ArrowLeft'); if(sy>0.38) want.add('ArrowDown'); if(sy<-0.38) want.add('ArrowUp'); if(m>6) want.add('Shift'); }
      await keyset(want);
      if(elapsedMin()>MAXMIN||(Date.now()-M0)>9*60000){ rec.to=(rec.to||0)+1; if(rec.to>4){ R.notes.push(`시간 초과 처리 5회 실패(${kind}) — 실경기 중단`); break; } R.notes.push(`실경기 시간 초과(${kind}) → 메뉴에서 남은 시간 자동`); await keyset(new Set()); const bs=await btns(); const mb=bs.find(x=>x.t==='메뉴'); if(mb) await tap(mb,'시간 초과'); await sleep(300); const bs2=await btns(); const sk=find(bs2,/남은 (경기|시간) 자동|건너뛰/); if(sk) await tap(sk,'시간 초과'); await sleep(300); const bs3=await btns(); const ok=find(bs3,/^자동 진행|자동|확인|넘기기/,/복귀/); if(ok) await tap(ok,'시간 초과'); }
      await sleep(70); }
    await keyset(new Set());
    const f1=await ev(()=>__AU.frames), lt1=await ev(()=>({n:__AU.lt,ms:__AU.ltMs})); const sec=(Date.now()-M0)/1000; const L=rec.last||{}; const pt=Math.max(1,rec.meT+rec.mateT+rec.oppT+rec.looseT);
    R.live.push({kind,skills:rec.skills||0,realSec:Math.round(sec),fps:Math.round((f1-f0)/sec),longTasks:lt1.n-lt0.n,longMs:Math.round(lt1.ms-lt0.ms),score:L.score,myStats:L.stats,teamStats:L.ts,minReached:Math.round(L.min||0),
      share:{me:+(rec.meT/pt*100).toFixed(1),mate:+(rec.mateT/pt*100).toFixed(1),opp:+(rec.oppT/pt*100).toFixed(1),loose:+(rec.looseT/pt*100).toFixed(1),flight:+((rec.flyT||0)/pt*100).toFixed(1)},nonPlayPct:+(rec.nonPlayT/Math.max(1,rec.ticks)*100).toFixed(1),avgDistBall:+(rec.dSum/pt).toFixed(1),replaySkips:rec.replaySkips,stalls:rec.stalls}); }

  // ---------- 화면별 정책 ----------
  let ABORT=false; const SNAP={}; let liveLeft=LIVE, stuckN=0, lastSig='', seasonStart=null, lastMatches=0, detourLeft=0;
  const live=()=>liveLeft>0;
  async function step(){ const L=await layer(); const sig=sigOf(L); const g=await G(); const bs=(await btns()).filter(x=>!x.dis&&!BAN.has(sig+'|'+(x.t||x.id||x.cls.slice(0,20)).slice(0,30)));
    if(sig===lastSig) stuckN++; else { stuckN=0; lastSig=sig; } if(stuckN>=8){ R.stuck.push({sig,btns:bs.slice(0,8).map(x=>x.t||x.id)}); stuckN=0; if(R.stuck.filter(x=>x.sig===sig).length>=6){ R.notes.push(`같은 화면에서 6번 막혀 중단: ${sig}`); ABORT=true; return; } const x=find(bs,/닫기|×|홈/)||bs.find(x=>/ab-x|mt-x|pm-x/.test(x.cls+x.id)); if(x) await tap(x,'막힘 탈출'); else await pg.keyboard.press('Escape'); return; }
    if(g&&!g.err) PROG=`${g.season}:${g.hist}:${g.round}:${g.endDone}:${g.offers}`; else PROG='';
    if(g&&!g.err&&g.endDone&&!SNAP[g.season]){ SNAP[g.season]=1; await seasonSnap('시즌 끝'); }
    // 경기 수 측정
    if(g&&!g.err){ const h=g.hist; if(h!==lastMatches){ for(let i=lastMatches;i<h;i++) R.tapsAtMatch.push(R.taps); lastMatches=h; } }
    if(L.scr.includes('screen-match')){ const isPre=bs.some(x=>/킥오프|건너뛰기|상대 전술|내 역할|준비 완료/.test(x.t)); if(isPre){ const p=find(bs,/^킥오프/)||find(bs,/준비 완료|건너뛰기/,/다음부터/)||find(bs,/›/,/다음부터/); if(p){ if(/킥오프/.test(p.t)&&!R.firstKick) R.firstKick={taps:R.taps+1,min:+elapsedMin().toFixed(2)}; await tap(p,'경기 전'); } if(/킥오프/.test(p&&p.t||'')){ const kind=(g&&g.ev&&g.ev.label)||'경기'; await playLive(kind); } return; }
      await playLive((g&&g.ev&&g.ev.label)||'경기'); return; }
    if(L.modal){ // 창
      const bigQ=bs.some(x=>/직접 뛰기|직접/.test(x.t))&&bs.some(x=>/자동/.test(x.t));
      let p=null; if(bigQ) p=live()?find(bs,/직접/):find(bs,/자동 진행|자동/);
      p=p||find(bs,[/재계약|서명|계약하기|수락|합류|시즌 결산|이적시장/,/계속|다음|확인|좋아|완료|시작|받기|5경기 더/,/▶/,/›/],/직접 뛰기/)||bs.find(x=>/primary/.test(x.cls)&&!DANGER.test(x.t))||find(bs,/닫기|홈으로/)||bs.find(x=>/ab-x|mt-x|-x$/.test(x.cls+' '+x.id));
      if(!p){ const ch=bs.filter(x=>!DANGER.test(x.t)&&x.t); if(ch.length) p=ch[Math.floor(Math.random()*ch.length)]; } /* 선택지 창(기자회견 등): 아무거나 고름 */
      if(p) await tap(p,p&&/primary|›|▶|계속|확인/.test(p.cls+p.t)?'창':'창 선택지'); else await pg.keyboard.press('Escape'); return; }
    if(L.scr.includes('screen-title')){ const p=bs.find(x=>/새 커리어|커리어 시작/.test(x.t))||find(bs,/시작/); if(p) await tap(p,'타이틀'); return; }
    if(L.scr.includes('screen-hub')){
      if(detourLeft>0){ detourLeft--; const p=find(bs,/추천 배분|적용|올리기|확정/); if(p){ await tap(p,'성장'); return; } }
      const home=bs.find(x=>x.tab==='home'); if(L.tab!=='home'&&home&&detourLeft<=0&&!(g&&g.endDone&&g.offers>0)){ await tap(home,'홈으로'); return; }
      const es=bs.find(x=>x.id==='btn-endseason'); if(es){ await tap(es,'시즌 종료'); return; }
      if(g&&g.endDone&&g.offers>0){ // 시즌 끝 계약: 이적 시장에서 조건 검토 → 서명
        if(/이적/.test(L.head)){ const p=find(bs,/조건 검토|재계약|서명|계약|수락/); if(p){ await tap(p,'계약'); return; } }
        const sub=bs.find(x=>/^이적/.test(x.t)&&!x.tab); if(sub){ await tap(sub,'계약'); return; }
        const ct=bs.find(x=>x.tab==='career'); if(ct&&L.tab!=='career'){ await tap(ct,'계약'); return; } }
      // 가끔 '지금 할 일' 따라가기 (능력치·주간 준비·재활)
      const na=find(bs,/능력치 올리기|재활 선택/); if(na&&Math.random()<0.5){ detourLeft=3; await tap(na,'할 일'); return; }
      if(g&&g.ev&&live()&&(g.ev.big||R.live.length===0)){ const want=g.ev.big?'chance':'play'; const mb=bs.find(x=>x.mode===want); if(mb&&!/on|sel|act/.test(mb.cls)) { await tap(mb,'모드'); return; } const go=bs.find(x=>x.id==='btn-go'); if(go){ await tap(go,'직접 뛰기'); return; } }
      const a5=bs.find(x=>x.id==='btn-auto5'); if(a5){ await tap(a5,'5경기'); return; }
      const ab=bs.find(x=>x.mode==='batch'); if(ab&&!/on|sel|act/.test(ab.cls)){ await tap(ab,'모드'); return; }
      const go=bs.find(x=>x.id==='btn-go'||x.id==='btn-auto'); if(go){ await tap(go,'진행'); return; }
      if(!R._noGo){ R._noGo=1; R.notes.push(`홈에 경기 진행 버튼이 없음: ${sig} · 보이던 버튼 ${bs.slice(0,10).map(x=>x.t||x.id).join(' / ')}`); await pg.screenshot({path:path.join(OUT,'shots','home_no_go.png')}).catch(()=>{}); }
      const p=find(bs,/계약|이적|시즌|결산|합류/)||find(bs,/▶/); if(p){ await tap(p,'홈 기타'); return; }
      R.stuck.push({sig,btns:bs.slice(0,10).map(x=>x.t||x.id)}); await pg.keyboard.press('Escape'); return; }
    // 그 밖의 화면 (컷신·결과·시상식·프롤로그)
    const p=bs.find(x=>x.id==='res-next')||find(bs,[/다음 경기|시즌 결산|합류|이적시장/,/계속|다음|확인|건너뛰기|시작/,/▶/])||bs.find(x=>/primary/.test(x.cls)&&!DANGER.test(x.t))||find(bs,/›/)||bs[bs.length-1];
    if(p) await tap(p,'화면'); else { R.stuck.push({sig,btns:[]}); await pg.mouse.click(426,200); await sleep(300); }
  }

  async function seasonSnap(tag){ const s=await ev(()=>{ try{ const my=(S.history||[]).filter(m=>m.season===S.season&&!m.injured); const gs={lg:0,cup:0,nat:0}; my.forEach(m=>{ gs[m.type==='nat'?'nat':(m.type==='league'||!m.type)?'lg':'cup']+=m.goals||0; }); const T=standings(divOf(S.clubId).id); return {season:S.season,club:CLUBS[S.clubId].name,div:divOf(S.clubId).id,rank:(()=>{ const sl=(S.seasonLog||[]).slice(-1)[0]; return S.endDone===S.season&&sl&&sl.season===S.season?sl.rank:T.findIndex(x=>x.c===S.clubId)+1; })(),of:T.length,ovr:ovr(),age:S.player.age,money:S.player.money,trust:S.trust,apps:my.filter(m=>!m.dnp).length,dnp:my.filter(m=>m.dnp).length,goals:gs,assists:my.reduce((a,m)=>a+(m.assists||0),0),avgRt:+(my.filter(m=>m.rating).reduce((a,m)=>a+m.rating,0)/Math.max(1,my.filter(m=>m.rating).length)).toFixed(2),pstatsG:(S.pstats&&S.pstats.me&&S.pstats.me.g)||0}; }catch(e){ return {err:e.message}; } }); s.tag=tag; s.taps=R.taps; s.min=+elapsedMin().toFixed(1); R.seasons.push(s); }

  // ---------- 진행 ----------
  let cur=null, guard=0, FF=0; try{
  while(guard++<4000&&elapsedMin()<MAXMIN&&!ABORT){ const g=await G(); if(g&&!g.err){ if(cur===null) cur=g.season; if(g.season!==cur){ cur=g.season; if(Object.keys(SNAP).length>=SEASONS) break; } } await step(); }
  if(LATE&&elapsedMin()<MAXMIN&&!ABORT){ // 후반 커리어: 내부로 빨리 감아 시즌 11 끝 → 시즌 12(월드컵 해)를 UI로
    R.notes.push('후반 커리어: 시즌 11까지 내부 빨리 감기 뒤 시즌 12를 화면으로 진행');
    for(let k=0;k<30;k++){ const done=await ev(()=>{ if(S.season>=12) return true; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); let n=0; while(n<200&&nextEvent()){ autoMatch(true); n++; } if(S.endDone!==S.season) endSeason(); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); if(!(S.offers&&S.offers.length)) endSeasonFinish([]); const o=(S.offers||[]).find(x=>x.renew)||(S.offers||[])[0]; if(o) acceptOffer(o); document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); return S.season>=12; }); const hp=await ev(()=>performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):-1).catch(()=>-1); R.notes.push(`빨리 감기 시즌 ${k+1}: 힙 ${hp}MB`); await sleep(400); if(done) break; }
    await ev(()=>{ S.player.rep=Math.max(S.player.rep,3000); tab='home'; show('screen-hub'); renderHub(); }); FF=await ev(()=>(S.history||[]).length); lastMatches=FF;
    cur=12; liveLeft=Math.max(liveLeft,1); let gg=0; while(gg++<1500&&elapsedMin()<MAXMIN+15&&!ABORT){ const g=await G(); if(g&&!g.err&&g.season!==cur) break; await step(); } }
  await seasonSnap('마지막');
  }catch(e){ R.crash=e.message.split('\n')[0]; R.notes.push('진행 중 중단: '+R.crash+' · 마지막 화면 흐름은 아래 참고'); try{ await pg.screenshot({path:path.join(OUT,'shots','crash.png')}); }catch(_){} }

  // ---------- 보고서 ----------
  const tam=R.tapsAtMatch; const perMatch=tam.length>1?+((tam[tam.length-1]-tam[0])/(tam.length-1)).toFixed(2):null;
  const rep={...R,poli:[...R.poli],minutes:+elapsedMin().toFixed(1),matches:tam.length,tapsPerMatch:perMatch};
  fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify(rep,null,1));
  const top=(o,n)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n);
  const md=[];
  md.push(`# 플레이 감사 보고 · ${new Date().toISOString().slice(0,16).replace('T',' ')}`,'',`대상: ${FILE0} · 실행 ${rep.minutes}분 · 시즌 ${SEASONS} + 후반 ${LATE?'있음':'없음'} · 실경기 목표 ${LIVE}`,'');
  md.push('## 핵심 수치',`- 총 탭 ${R.taps} · 진행한 경기 ${rep.matches} · 경기당 탭 ${perMatch??'-'}`,`- 처음 킥오프까지: ${R.firstKick?R.firstKick.taps+'탭 · '+R.firstKick.min+'분':'도달 못 함'}`,`- 로딩 ${R.loadMs}ms · 탭 실패 ${R.tapFail.length} · 막힘 ${R.stuck.length} · 페이지 오류 ${R.errors.length} · 콘솔 오류 ${R.consoleErr.length}`,'');
  md.push('## 시즌별',...R.seasons.map(s=>s.err?`- 오류 ${s.err}`:`- [${s.tag}] 시즌 ${s.season} · ${s.club}(${s.div}) ${s.rank}/${s.of}위 · OVR ${s.ovr} · ${s.age}세 · 출전 ${s.apps}(명단 제외 ${s.dnp}) · 골 리그 ${s.goals.lg}/컵 ${s.goals.cup}/대표 ${s.goals.nat} (리그 득점표 ${s.pstatsG}) · 도움 ${s.assists} · 평점 ${s.avgRt} · 돈 ${Math.round(s.money).toLocaleString()}만 · 신뢰 ${s.trust} · 누적 탭 ${s.taps} · ${s.min}분`),'');
  md.push('## 실경기 (키보드 봇이 직접 뜀)',...R.live.map(l=>`- ${l.kind}: 실제 ${l.realSec}초 · ${l.minReached}′까지 · 스코어 ${l.score&&l.score.join('-')} · fps ${l.fps} · 긴 작업 ${l.longTasks}회 ${l.longMs}ms · 스킬 ${l.skills||0}번 · 공 소유 비율(나 ${l.share.me}% / 동료 ${l.share.mate}% / 상대 ${l.share.opp}% / 주인 없음 ${l.share.loose}% — 그중 패스·슛 비행 ${l.share.flight}%) · 플레이 아닌 시간 ${l.nonPlayPct}% · 공과 평균 거리 ${l.avgDistBall}m · 내 기록 ${JSON.stringify(l.myStats)} · 막힘 ${l.stalls}`),'');
  md.push('## 반복해서 뜬 창 (횟수)',...top(R.modals,15).map(([k,v])=>`- ${v}× ${k}`),'');
  md.push('## 화면 방문 (횟수)',...top(R.screens,20).map(([k,v])=>`- ${v}× ${k}`),'');
  md.push('## 버튼 → 실제 행선지',...top(R.pairs,60).map(([k,v])=>`- ${k} (${v})`),'');
  md.push('## 탭 실패',...(R.tapFail.length?R.tapFail.slice(0,20).map(x=>`- '${x.t}' @ ${x.sig} — ${x.err}`):['- 없음']),'');
  md.push('## 막힘',...(R.stuck.length?R.stuck.slice(0,20).map(x=>`- ${x.sig} · 보이던 버튼: ${x.btns.join(' / ')}`):['- 없음']),'');
  md.push('## 화면 점검 (글자 잘림·작은 글씨·작은 터치 영역·겹침·화면 밖)',...Object.entries(R.layout).map(([s,o])=>`- ${s} [${o.shot}]\n`+o.P.slice(0,12).map(p=>`  - ${p.k}: ${p.t} (${p.v})`).join('\n')),'');
  md.push('## 남은 해요체·합니다체 (따옴표 대사 제외)',...(rep.poli.length?rep.poli.map(x=>`- ${x}`):['- 없음']),'');
  md.push('## 화면에 나온 골 수 (실제 값은 시즌별 표와 대조)',...R.goalsShown.slice(0,60).map(x=>`- ${x.t} @ ${x.s} [${x.shot}]`),'');
  md.push('## 오류',...(R.errors.concat(R.consoleErr).length?R.errors.concat(R.consoleErr).slice(0,20).map(x=>`- ${x}`):['- 없음']),'');
  md.push('## 메모',...(R.notes.length?R.notes.map(x=>`- ${x}`):['- 없음']),'');
  md.push('## 흐름 (마지막 120탭)',...R.steps.slice(-120).map(s=>`- ${s.t}분 ${s.from} → [${s.tap}] → ${s.to}`));
  fs.writeFileSync(path.join(OUT,'report.md'),md.join('\n'));
  console.log('OUT',OUT); console.log(md.slice(0,20).join('\n'));
  await b.close(); })().catch(e=>{ console.error('감사 봇 오류',e); process.exit(1); });
