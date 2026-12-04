// v196 패스 실패 원인 진단: AI끼리 N경기 (60fps 스텝) — 패스 종류별 성공률, 실패 유형(가로채기·나감·받기 실패 뒤 뺏김), 가로챈 위치(경로 비율), 패스 거리
const {chromium}=require('playwright'); const FILE=process.argv[2]; const N=+process.argv[3]||4; const ME=process.argv[4]||'kr-1-2', OPP=process.argv[5]||'kr-1-3'; const AIKS=process.argv[6]||'{}';
(async()=>{ const b=await chromium.launch(); const p=await b.newPage(); const er=[]; p.on('pageerror',e=>er.push(String(e.stack||e).slice(0,300)));
 await p.goto('file://'+FILE); await p.click('#go-create'); await p.click('#btn-new'); await p.waitForTimeout(300);
 const R=await p.evaluate(async([N,ME,OPP,AIKS,DTMS])=>{ window.__AIK=JSON.parse(AIKS); proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; S.startLock=1; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); draw=()=>{}; try{ drawMini=()=>{}; }catch(e){}
  S.clubId=ME; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=CLUBS[ME].str);
  const C={}; const cnt=(k,v=1)=>C[k]=(C[k]||0)+v; let cur=null; const RS={};
  const kindOf=(o,thru)=>thru?'thru':o&&o.cross?'cross':o&&(o.air||o.long||o.power>0.8)?'air':'ground';
  const site=()=>{ const st=(new Error().stack||'').split('\n').slice(2,9).map(x=>x.trim().replace(/^at /,'').replace(/\(.*?:(\d+):(\d+)\)$/,'@$2').replace(/file:.*?:(\d+):(\d+)$/,'@$2')).filter(x=>!/^(passTo0?|throughBall|site|begin)\b|^Object\.|passTo0 |eval/.test(x)); return st.slice(0,2).join('<'); };
  const begin=(pl,tg,kind,extra)=>{ if(!M||!pl||pl.isUser) return; const d=tg?dist(pl,tg):0; cur={team:pl.team,kind,from:{x:pl.x,y:pl.y},tg,d,t:M.t,lr:extra&&extra.lr,site:site(),sp0:Math.hypot(M.ball.vx,M.ball.vy),b0:{x:M.ball.x,y:M.ball.y},boff:+Math.hypot(M.ball.x-pl.x,M.ball.y-pl.y).toFixed(2),z0:M.ball.vz,opp0:M.players.filter(q=>q.team!==pl.team).map(q=>({q,x:q.x,y:q.y})),tg0:tg?{x:tg.x,y:tg.y,vx:tg.vx,vy:tg.vy}:null}; };
  const oP0=passTo0; passTo0=function(pl,tg,o){ const own0=M&&M.ball.owner; const r=oP0.apply(this,arguments); if(M&&own0===pl&&M.ball.owner!==pl&&!pl.isUser){ let lr=null; try{ lr=laneRisk(pl,tg,M.players.filter(q=>q.team!==pl.team&&q.role!=='GK')); }catch(e){} begin(pl,tg,kindOf(o,false),{lr}); } return r; };
  const oTB=throughBall; throughBall=function(pl,q){ const own0=M&&M.ball.owner; const r=oTB.apply(this,arguments); if(M&&own0===pl&&M.ball.owner!==pl&&!pl.isUser) begin(pl,q,'thru'); return r; };
  const oSPN=startSetPieceNow; startSetPieceNow=function(type,team){ if(M&&cur){ fin(team===cur.team?'out_ok':'out_lost',null); } return oSPN.apply(this,arguments); };
  const oSh=shoot; shoot=function(pl){ if(M&&cur&&pl&&pl.team===cur.team){ fin('ok_shot',pl); } return oSh.apply(this,arguments); };
  function fin(res,who){ const c=cur; cur=null; if(!c) return; const k=c.kind; cnt(k+'_n'); cnt('S'+c.site+'_n'); if(res.startsWith('ok')) cnt('S'+c.site+'_ok'); cnt(k+'_'+res); const dB=c.d<10?'<10':c.d<20?'10-20':c.d<30?'20-30':'30+'; cnt('d'+dB+'_n'); if(res.startsWith('ok')) cnt('d'+dB+'_ok');
    if(c.lr!=null){ const lb=c.lr<0.2?'<.2':c.lr<0.4?'.2-.4':c.lr<0.6?'.4-.6':'.6+'; cnt('lr'+lb+'_n'); if(res.startsWith('ok')) cnt('lr'+lb+'_ok'); }
    if(res==='int'&&who&&c.lr!=null&&c.lr<0.2&&c.kind==='ground'&&window.__LOWI.length<300){ const o0=c.opp0.find(z=>z.q===who); const tx=c.tg0.x-c.from.x, ty=c.tg0.y-c.from.y, LL=Math.hypot(tx,ty)||1; const t0=o0?((o0.x-c.from.x)*tx+(o0.y-c.from.y)*ty)/(LL*LL):null; const perp=o0?Math.abs((o0.x-c.from.x)*ty-(o0.y-c.from.y)*tx)/LL:null; const tgMv=c.tg0?Math.hypot(c.tg0.vx,c.tg0.vy):0; const tgNow=Math.hypot(c.tg.x-c.tg0.x,c.tg.y-c.tg0.y); window.__LOWI.push({boff:c.boff,ib:o0?+Math.hypot(o0.x-c.b0.x,o0.y-c.b0.y).toFixed(2):null,site:c.site,d:+c.d.toFixed(1),t0:t0!=null?+t0.toFixed(2):null,perp:perp!=null?+perp.toFixed(1):null,dt:+(M.t-c.t).toFixed(2),sp:+c.sp0.toFixed(0),tgV:+tgMv.toFixed(1),tgMoved:+tgNow.toFixed(1),bz:+M.ball.z.toFixed(1),offLine:+(Math.abs((who.x-c.from.x)*ty-(who.y-c.from.y)*tx)/LL).toFixed(1),tgDist:+Math.hypot(who.x-c.tg.x,who.y-c.tg.y).toFixed(1)}); }
    if(res==='int'&&who){ const fx=c.from.x, fy=c.from.y; const L=Math.hypot((c.tg?c.tg.x:who.x)-fx,(c.tg?c.tg.y:who.y)-fy)||1; const f=((who.x-fx)*((c.tg?c.tg.x:who.x)-fx)+(who.y-fy)*((c.tg?c.tg.y:who.y)-fy))/(L*L); cnt('intF'+(f<0.33?'0':f<0.66?'1':f<1.0?'2':'3')); const tgd=c.tg?Math.hypot(who.x-c.tg.x,who.y-c.tg.y):9; cnt('intTg'+(tgd<2?'<2':tgd<5?'2-5':'5+')); } }
  let t=performance.now(); let prevOwn=null; window.__LOWI=[];
  for(let k=0;k<N;k++){ M=null; S.trust=95; S.sel=null; show('screen-hub'); renderHome.mode='play'; const ev=nextEvent(); ev.opp=CLUBS[OPP]; const oNE=nextEvent; nextEvent=()=>ev; startMatch(false); nextEvent=oNE; { const g=el('lu-go'); if(g) g.click(); } el('m-overlay').hidden=true; M.paused=false; M.introT=0; M.botUser=true; M.chanceReq=false; M.chance=null;
    const real=M.user; real.isUser=false; M.user={x:-60,y:-60,vx:0,vy:0,fx:0,fy:-1,team:0,i:99,role:'MF',isUser:true,st:{...real.st},hx:-60,hy:-60,ai:{},sta:1};
    const oFT=fullTime; let over=false; fullTime=function(){ over=true; M.over=true; }; let fr=0; cur=null; let looseSince=null;
    while(!over&&fr<14000*33.3/DTMS){ t+=DTMS; lastT=t-DTMS; try{ loop(t); }catch(e){ return {err:String(e.stack).slice(0,300)}; } fr++;
      if(M.htWait>0) M.htWait=0; if(M.paused){ M.paused=false; el('m-overlay').hidden=true; } if(M.replay) endReplay();
      const ow=M.ball.owner;
      if(cur&&ow){ if(ow.team===cur.team) fin(ow===cur.tg?'ok_tg':'ok_other',ow); else { const lo=!!looseSince; fin(lo?'lost_loose':'int',ow); } looseSince=null; }
      else if(cur&&!ow){ const bl=M.ball; const sp=Math.hypot(bl.vx,bl.vy); if(sp<4&&!looseSince) looseSince=M.t; }
      if(cur&&M.t-cur.t>6) fin('timeout',null); }
    fullTime=oFT; M=null; }
  const o={}; ['ground','air','thru','cross'].forEach(k=>{ const n=C[k+'_n']||0; o[k]={n:+(n/N).toFixed(1),ok:+(((C[k+'_ok_tg']||0)+(C[k+'_ok_other']||0)+(C[k+'_ok_shot']||0))/Math.max(1,n)*100).toFixed(0),int:+((C[k+'_int']||0)/Math.max(1,n)*100).toFixed(0),loose:+((C[k+'_lost_loose']||0)/Math.max(1,n)*100).toFixed(0),out:+((C[k+'_out_lost']||0)/Math.max(1,n)*100).toFixed(0),outOk:+((C[k+'_out_ok']||0)/Math.max(1,n)*100).toFixed(0)}; });
  o.dist={}; ['<10','10-20','20-30','30+'].forEach(k=>o.dist[k]=[C['d'+k+'_n']||0,+(((C['d'+k+'_ok']||0)/Math.max(1,C['d'+k+'_n']||0))*100).toFixed(0)]);
  o.lr={}; ['<.2','.2-.4','.4-.6','.6+'].forEach(k=>o.lr[k]=[C['lr'+k+'_n']||0,+(((C['lr'+k+'_ok']||0)/Math.max(1,C['lr'+k+'_n']||0))*100).toFixed(0)]);
  o.sites={}; Object.keys(C).filter(k=>/^S.*_n$/.test(k)).forEach(k=>{ const s=k.slice(1,-2); o.sites[s]=[+(C[k]/N).toFixed(1),+(((C['S'+s+'_ok']||0)/C[k])*100).toFixed(0)]; }); o.lowI=window.__LOWI; o.intF=[0,1,2,3].map(i=>C['intF'+i]||0); o.intTg=['<2','2-5','5+'].map(k=>C['intTg'+k]||0);
  return o; },[N,ME,OPP,AIKS,+(process.env.DT||16.67)]);
 console.log(JSON.stringify(R)); if(er.length) console.log('errs',JSON.stringify(er.slice(0,2))); await b.close(); })();
