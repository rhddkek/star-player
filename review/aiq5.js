// v196 실경기 근사: 내 선수를 키보드 봇(평가자 matchbot 규칙: 늘 달리기, 골문 15m 안에서 슛, 공 없으면 공보다 14m 앞)으로 움직이며 60fps 스텝으로 풀경기 N판
// 출력: 판당 골(팀별)·0-0·팀 슛·유효·내 슛·내 터치·패스 성공(나/우리 AI/상대 AI)·슛 직전 연속 패스
const {chromium}=require('playwright'); const FILE=process.argv[2]; const N=+process.argv[3]||4; const ME=process.argv[4]||'kr-1-2', OPP=process.argv[5]||'kr-1-3'; const AIKS=process.argv[6]||'{}'; const POS=process.argv[7]||'FW';
(async()=>{ const b=await chromium.launch(); const p=await b.newPage(); const er=[]; p.on('pageerror',e=>er.push(String(e.stack||e).slice(0,300)));
 const LSF=process.env.LS; if(LSF){ const D=JSON.parse(require('fs').readFileSync(LSF,'utf8')); await p.addInitScript(D2=>{ try{ if(!sessionStorage.getItem('__ls')){ for(const k in D2) localStorage.setItem(k,D2[k]); sessionStorage.setItem('__ls','1'); } }catch(e){} },D); }
 await p.goto('file://'+FILE); if(LSF){ await p.click('#btn-continue'); await p.waitForTimeout(600); } else { await p.click('#go-create'); await p.click('#btn-new'); } await p.waitForTimeout(300);
 const R=await p.evaluate(async([N,ME,OPP,AIKS,DTMS,POS])=>{ window.__AIK=JSON.parse(AIKS); if(ME!=='save') proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; S.startLock=1; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); draw=()=>{}; try{ drawMini=()=>{}; }catch(e){}
  if(ME!=='save'){ S.clubId=ME; S.player.pos=POS; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=CLUBS[ME].str); }
  const C={}; const cnt=(k,v=1)=>C[k]=(C[k]||0)+v; const CH=[0,0], CHL=[]; const FU=[]; let pp=null, lo=null;
  const oSh=shoot; shoot=function(pl){ if(M&&pl){ CHL.push(CH[pl.team]); } return oSh.apply(this,arguments); };
  const who=pl=>pl.isUser?'u':pl.team===0?'a0':'a1';
  const oP0=passTo0; passTo0=function(pl,tg,o){ const own0=M&&M.ball.owner; const r=oP0.apply(this,arguments); if(M&&own0===pl&&M.ball.owner!==pl){ pp={site:tg&&tg.isUser?(new Error().stack||'').split('\n').slice(2,6).map(x=>x.trim().replace(/^at /,'').replace(/\(.*?:(\d+):(\d+)\)$/,'@$2')).filter(x=>!/^(passTo0?|Object\.|eval)/.test(x)&&!/passTo0 /.test(x)).slice(0,2).join('<'):'',k:who(pl)+(tg&&tg.isUser?'U':''),team:pl.team,fx:pl.x,fy:pl.y,t:M.t,u0:tg&&tg.isUser?{x:tg.x,y:tg.y,v:Math.hypot(tg.vx,tg.vy)}:null,bp:{x:M.ball.x,y:M.ball.y,vx:M.ball.vx,vy:M.ball.vy}}; cnt('P_'+pp.k); } return r; };
  const oTB=throughBall; throughBall=function(pl){ const own0=M&&M.ball.owner; const r=oTB.apply(this,arguments); if(M&&own0===pl&&M.ball.owner!==pl){ pp={k:who(pl),team:pl.team}; cnt('P_'+pp.k); cnt('TB_'+pp.k); } return r; };
  const key=(t,k)=>window.dispatchEvent(new KeyboardEvent(t,{key:k}));
  const held=new Set(); const keyset=want=>{ for(const k of [...held]) if(!want.has(k)){ key('keyup',k); held.delete(k); } for(const k of want) if(!held.has(k)){ key('keydown',k); held.add(k); } };
  let t=performance.now(); const G=[0,0], SH=[0,0], ON=[0,0]; let z0=0, myS=0, myT=0, myG=0, myA=0;
  for(let mi=0;mi<N;mi++){ M=null; S.trust=95; S.sel=null; show('screen-hub'); renderHome.mode='play'; const ev=nextEvent(); if(OPP!=='save') ev.opp=CLUBS[OPP]; const oNE=nextEvent; nextEvent=()=>ev; startMatch(false); nextEvent=oNE; { const g=el('lu-go'); if(g) g.click(); } el('m-overlay').hidden=true; M.paused=false; M.introT=0; M.chanceReq=false; M.chance=null;
    const oFT=fullTime; let over=false; fullTime=function(){ over=true; M.over=true; }; let fr=0; let shotHold=0, lastAct=-9, shotT=-9, tackHold=0; pp=null; lo=null;
    while(!over&&fr<20000){ t+=DTMS; lastT=t-DTMS; try{ loop(t); }catch(e){ return {err:String(e.stack).slice(0,300)}; } fr++;
      if(M.htWait>0) M.htWait=0; if(M.paused){ M.paused=false; el('m-overlay').hidden=true; } if(M.replay) endReplay();
      const ow=M.ball.owner; if(ow&&pp){ if(pp.k==='a0U'){ cnt('US_'+pp.site); if(ow.team===pp.team) cnt('USok_'+pp.site); } if(ow.team===pp.team){ cnt('PS_'+pp.k); CH[pp.team]++; } else { CH[pp.team]=0; if(pp.k==='a0U'&&FU.length<200){ const u=M.user; FU.push({dt:+(M.t-pp.t).toFixed(2),iu:+Math.hypot(ow.x-u.x,ow.y-u.y).toFixed(1),ib:+Math.hypot(ow.x-pp.fx,ow.y-pp.fy).toFixed(1),bu:+Math.hypot(M.ball.x-u.x,M.ball.y-u.y).toFixed(1),uv:+pp.u0.v.toFixed(1),d0:+Math.hypot(pp.u0.x-pp.fx,pp.u0.y-pp.fy).toFixed(1),uMoved:+Math.hypot(u.x-pp.u0.x,u.y-pp.u0.y).toFixed(1)}); } } pp=null; } if(ow&&lo!=null&&lo!==ow.team){ CH[lo]=0; } if(ow) lo=ow.team;
      const rt=fr*DTMS/1000; const u=M.user;
      if(shotHold>0){ shotHold--; if(shotHold===0) key('keyup','x'); continue; } if(tackHold>0){ tackHold--; if(tackHold===0) key('keyup','x'); continue; }
      if(fr%4!==0) continue;
      if(M.state!=='play'||M.freeze>0){ keyset(new Set()); if(M.setPiece&&M.setPiece.taker===u&&rt-lastAct>0.9){ key('keydown','z'); key('keyup','z'); lastAct=rt; } continue; }
      const bl=M.ball; const own=bl.owner?(bl.owner===u?'me':bl.owner.team===0?'mate':'opp'):null; const og=M.players.find(q=>q.team===1&&q.role==='GK'); const gkx=og?og.x:36;
      let near=99, nm=false; for(const q of M.players){ if(q===u) continue; const d=Math.hypot(q.x-u.x,q.y-u.y); if(q.team===1&&d<near) near=d; if(q.team===0&&q.role!=='GK'&&u.y-q.y>2&&d<22) nm=true; }
      let tx,ty; const dB=Math.hypot(bl.x-u.x,bl.y-u.y);
      if(own==='me'){ tx=36+(u.x<36?2:-2); ty=0; const dG=Math.hypot(36-u.x,0-u.y);
        if(dG<15&&rt-shotT>1.2){ shotT=rt; const aim=gkx>36?'ArrowUp':'ArrowDown'; keyset(new Set(['ArrowRight',aim])); key('keydown','x'); shotHold=Math.round((dG<9?120:200)/DTMS); lastAct=rt; continue; }
        if(near<2.4&&nm&&rt-lastAct>0.7){ key('keydown','z'); key('keyup','z'); lastAct=rt; } }
      else if(own==='mate'){ tx=Math.max(8,Math.min(64,bl.x+(u.x<36?-8:8))); ty=bl.y-14; }
      else { tx=bl.x; ty=bl.y; if(own==='opp'&&dB<5&&rt-lastAct>0.8){ key('keydown','x'); tackHold=Math.round(60/DTMS); lastAct=rt; continue; } }
      const wx=tx-u.x, wy=ty-u.y, m=Math.hypot(wx,wy)||1; const sx=-wy/m, sy=wx/m; const want=new Set();
      if(m>0.8){ if(sx>0.38) want.add('ArrowRight'); if(sx<-0.38) want.add('ArrowLeft'); if(sy>0.38) want.add('ArrowDown'); if(sy<-0.38) want.add('ArrowUp'); if(m>6) want.add('Shift'); }
      keyset(want); }
    keyset(new Set()); fullTime=oFT; [0,1].forEach(i=>{ G[i]+=M.score[i]; SH[i]+=M.tstats[i].shots; ON[i]+=M.tstats[i].onT; }); if(M.score[0]+M.score[1]===0) z0++; Object.entries(M.dbg||{}).forEach(([k,v])=>{ if(typeof v==='number') cnt('D_'+k,v); }); myS+=M.stats.shots||0; myT+=M.stats.touches||0; myG+=M.stats.goals||0; myA+=M.stats.assists||0; M=null; }
  const sl=CHL.slice().sort((a,b)=>a-b); const pk=k=>+(((C['PS_'+k]||0)/Math.max(1,C['P_'+k]||0))*100).toFixed(0);
  const dbg={}; Object.keys(C).filter(k=>k.startsWith('D_')).forEach(k=>dbg[k.slice(2)]=+(C[k]/N).toFixed(2)); return {dbg,N,goals:G.map(x=>+(x/N).toFixed(2)),zz:z0,shots:SH.map(x=>+(x/N).toFixed(1)),onT:ON.map(x=>+(x/N).toFixed(1)),myShots:+(myS/N).toFixed(2),myTouch:+(myT/N).toFixed(1),myG:+(myG/N).toFixed(2),myA:+(myA/N).toFixed(2),pass:{u:[C.P_u||0,pk('u')],a0:[C.P_a0||0,pk('a0')],a0U:[C.P_a0U||0,pk('a0U')],a1:[C.P_a1||0,pk('a1')]},thru:{a0:C.TB_a0||0,a1:C.TB_a1||0},chainMed:sl.length?sl[Math.floor(sl.length/2)]:0,US:Object.keys(C).filter(k=>k.startsWith('US_')).map(k=>[k.slice(3),C[k],C['USok_'+k.slice(3)]||0]),FU,chain2:sl.length?+(sl.filter(x=>x>=2).length/sl.length*100).toFixed(0):0};
 },[N,ME,OPP,AIKS,+(process.env.DT||16.67),POS]);
 console.log(JSON.stringify(R)); if(er.length) console.log('errs',JSON.stringify(er.slice(0,2))); await b.close(); })();
