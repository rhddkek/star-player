// v182 실경기 흉내: 내 선수를 감사 봇처럼(공 잡으면 골문으로 몰고 22m 안이면 슛) 움직이며 — 팀 슛·골, 내가 공 잡았을 때 8m 안 상대·동료 수
const {chromium}=require('playwright'); const FILE=process.argv[2]; const N=+process.argv[3]||4; const ME=process.argv[4]||'kr-2-0', OPP=process.argv[5]||'kr-2-1'; const AIKS=process.argv[6]||'{}';
(async()=>{ const b=await chromium.launch(); const p=await b.newPage(); const er=[]; p.on('pageerror',e=>er.push(String(e.stack||e).slice(0,300)));
 await p.goto('file://'+FILE); await p.click('#go-create'); await p.click('#btn-new'); await p.waitForTimeout(300);
 const R=await p.evaluate(async([N,ME,OPP,AIKS])=>{ window.__AIK=JSON.parse(AIKS); proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; S.startLock=1; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); draw=()=>{};
  S.clubId=ME; const C={}; const cnt=(k,v=1)=>C[k]=(C[k]||0)+v; const SM={}; const smp=(k,v)=>{ const a=SM[k]||(SM[k]={n:0,s:0}); a.n++; a.s+=v; };
  let t=performance.now(); const G=[0,0], SH=[0,0];
  const kd=k=>window.dispatchEvent(new KeyboardEvent('keydown',{key:k})), ku=k=>window.dispatchEvent(new KeyboardEvent('keyup',{key:k}));
  for(let k=0;k<N;k++){ M=null; S.trust=95; S.sel=null; S.player.injury=0; show('screen-hub'); renderHome.mode='play'; S.lastMode='play'; const ev=nextEvent(); ev.opp=CLUBS[OPP]; const oNE=nextEvent; nextEvent=()=>ev; startMatch(false); nextEvent=oNE; { const g=el('lu-go'); if(g) g.click(); } el('m-overlay').hidden=true; M.paused=false; M.introT=0; M.chanceReq=false; M.chance=null;
    const oFT=fullTime; let over=false; fullTime=function(){ over=true; M.over=true; }; let fr=0, hold=0, cd=0;
    while(!over&&fr<14000){ t+=33.3; lastT=t-33.3; try{ loop(t); }catch(e){ return {err:String(e.stack).slice(0,300)}; } fr++; if(M.htWait>0) M.htWait=0; if(M.paused){ M.paused=false; el('m-overlay').hidden=true; } if(M.replay) endReplay(); document.querySelectorAll('.hub-modal').forEach(m=>m.remove());
      const u=M.user, bl=M.ball; if(!u) continue; const g=goalOf(0); input.joyActive=true; cd--;
      if(hold>0){ hold--; if(hold===0) ku('x'); }
      if(bl.owner===u){ const dx=g.x+(Math.random()-0.5)*4-u.x, dy=g.y-u.y, l=Math.hypot(dx,dy)||1; input.jx=dx/l; input.jy=dy/l; if(l<22&&cd<=0&&hold===0){ kd('x'); hold=l<12?5:9; cd=45; } else if(cd<=0&&hold===0){ const [,no]=nearest(M.players.filter(q=>q.team===1),u); const mate=M.players.some(q=>q.team===0&&q!==u&&q.role!=='GK'&&(u.y-q.y)>2&&dist(q,u)<22&&nearest(M.players.filter(o=>o.team===1),q)[1]>4); if(no<2.4&&mate){ kd('z'); setTimeout(()=>{},0); ku('z'); cd=21; cnt('uPass'); } } }
      else if(bl.owner&&bl.owner.team===0){ const tx=clamp(bl.x+(u.x<W/2?-8:8),8,W-8), ty=bl.y-14; const dx=tx-u.x, dy=ty-u.y, l=Math.hypot(dx,dy)||1; input.jx=l>1?dx/l:0; input.jy=l>1?dy/l:0; }
      else { const dx=bl.x-u.x, dy=bl.y-u.y, l=Math.hypot(dx,dy)||1; input.jx=dx/l; input.jy=dy/l; }
      if(fr%10===0&&!M.setPiece&&!(M.freeze>0)&&M.state==='play'){ const near=M.players.filter(q=>q.role!=='GK'&&!q.sentOff&&Math.hypot(q.x-bl.x,q.y-bl.y)<8).length; smp('near8',near); cnt('S'); if(near>=6) cnt('n6');
        if(bl.owner===u){ cnt('uS'); smp('uOpp8',M.players.filter(q=>q.team===1&&q.role!=='GK'&&dist(q,u)<8).length); smp('uMate8',M.players.filter(q=>q.team===0&&q!==u&&q.role!=='GK'&&dist(q,u)<8).length); smp('uMate5',M.players.filter(q=>q.team===0&&q!==u&&q.role!=='GK'&&dist(q,u)<5).length); } } }
    input.joyActive=false; input.jx=0; input.jy=0; fullTime=oFT; [0,1].forEach(i=>{ G[i]+=M.score[i]; SH[i]+=(M.tstats&&M.tstats[i]?M.tstats[i].shots:0); }); cnt('dur',M.t); M=null; }
  const f=k=>SM[k]?+(SM[k].s/SM[k].n).toFixed(2):null;
  return {uPass:+((C.uPass||0)/N).toFixed(1),N,goals:G.map(x=>+(x/N).toFixed(2)),shots:SH.map(x=>+(x/N).toFixed(1)),near8:f('near8'),n6:+((C.n6||0)/C.S*100).toFixed(1),uOwn:+((C.uS||0)/C.S*100).toFixed(1),uOpp8:f('uOpp8'),uMate8:f('uMate8'),uMate5:f('uMate5'),dur:+((C.dur||0)/N).toFixed(0)}; },[N,ME,OPP,AIKS]);
 console.log(JSON.stringify(R)); if(er.length) console.log('errs',JSON.stringify(er.slice(0,2))); await b.close(); })();
