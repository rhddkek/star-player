// v222 패스 품질 측정: "이 동료에게 주려고 조이스틱을 정확히 그쪽으로 밀고 패스 버튼을 눌렀을 때" 실제로 무슨 일이 생기는지
// node pq1.js <html> [N판] [내팀] [상대] [AIK json] [포지션] · env MODE=tap(짧게 누름, 기본) | thru(스루 버튼) · PICK=any(아무 동료) | open(열린 동료만)
// 한 번의 시험: 내가 공을 잡고 있을 때 6~38m 안 동료 하나를 고름 → 조이스틱을 그 동료 방향으로 → 버튼 → 공이 누구에게 가는지 끝까지 따라감
// 기록: pick(게임이 고른 대상이 내가 노린 동료인가) · res(ok 노린 동료가 받음 / mate 다른 동료 / cut 상대가 끊음 / out 밖·세트피스 / back 내게 돌아옴 / loose 4.5초 안에 아무도 못 잡음)
//       d 거리 · fwd 앞쪽 거리 · od 받는 동료와 가장 가까운 상대 · lane 패스 길과 가장 가까운 상대 · risk 게임의 길 위험값 · prs 나와 가장 가까운 상대 · kind 땅볼/띄움 · T 걸린 시간 · come 받는 동료가 공 쪽으로 마중 나온 거리 · cutAt 끊긴 위치(0 내 발 ~ 1 받는 곳)
const {chromium}=require('playwright'); const FILE=process.argv[2]; const N=+process.argv[3]||2; const ME=process.argv[4]||'kr-1-2', OPP=process.argv[5]||'kr-1-3'; const AIKS=process.argv[6]||'{}'; const POS=process.argv[7]||'MF'; const MODE=process.env.MODE||'tap', PICK=process.env.PICK||'any';
(async()=>{ const b=await chromium.launch(); const p=await b.newPage(); const er=[]; p.on('pageerror',e=>er.push(String(e.stack||e).slice(0,300)));
 await p.goto('file://'+FILE); await p.click('#go-create'); await p.click('#btn-new'); await p.waitForTimeout(300);
 const R=await p.evaluate(async([N,ME,OPP,AIKS,POS,MODE,PICK])=>{ window.__AIK=JSON.parse(AIKS); proSkipAll(1); S.tutSeen=true; S.compIntro=false; S.noReplay=true; S.startLock=1; S.skipLineup=true; S.hintMode='off'; document.querySelectorAll('.hub-modal').forEach(m=>m.remove()); draw=()=>{}; try{ drawMini=()=>{}; }catch(e){} toast=()=>{};
  S.clubId=ME; S.player.pos=POS; Object.keys(S.player.stats).forEach(k=>S.player.stats[k]=CLUBS[ME].str);
  const DT=1000/60; let t=performance.now(); window.requestAnimationFrame=()=>0; const key=(ty,k)=>window.dispatchEvent(new KeyboardEvent(ty,{key:k}));
  const joy=(dx,dy)=>{ const l=Math.hypot(dx,dy); if(l<0.05){ input.joyActive=true; input.jx=0; input.jy=0; return; } dx/=l; dy/=l; input.joyActive=true; if(isLand()){ input.jx=-dy; input.jy=dx; } else { input.jx=dx; input.jy=dy; } };
  const recs=[], G=[0,0]; let err=null; const AI={n:0,ok:0};
  const oP0=passTo0; let aiP=null; passTo0=function(pl,tg,o){ const own0=M&&M.ball.owner; const r=oP0.apply(this,arguments); if(M&&own0===pl&&M.ball.owner!==pl&&!pl.isUser&&pl.team===0&&!M.setPiece){ aiP={team:0}; AI.n++; } return r; };
  for(let mi=0;mi<N&&!err;mi++){ M=null; S.trust=95; S.sel=null; show('screen-hub'); renderHome.mode='play'; const ev=nextEvent(); ev.opp=CLUBS[OPP]; const oNE=nextEvent; nextEvent=()=>ev; startMatch(false); nextEvent=oNE; { const g=el('lu-go'); if(g&&!el('m-overlay').hidden) g.click(); } el('m-overlay').hidden=true; M.paused=false; M.introT=0; M.freeze=0; M.chanceReq=false; M.chance=null;
    const oFT=fullTime; let over=false; fullTime=function(){ over=true; M.over=true; }; let fr=0, lastTest=-9, gotT=-9, wasMe=false, shotT=-9;
    const step=()=>{ t+=DT; lastT=t-DT; try{ loop(t); }catch(e){ err=String(e.stack).slice(0,300); over=true; } fr++; if(M.htWait>0) M.htWait=0; if(M.paused){ M.paused=false; el('m-overlay').hidden=true; } if(M.replay) endReplay(); const ow=M.ball.owner; if(ow&&aiP){ if(ow.team===0) AI.ok++; aiP=null; } };
    while(!over&&fr<26000){ step(); if(over) break; const u=M.user, B=M.ball, rt=fr*DT/1000; const live=M.state==='play'&&!(M.freeze>0)&&!M.setPiece&&!M.trans;
      const own=B.owner?(B.owner===u?'me':B.owner.team===0?'mate':'opp'):'none'; if(own==='me'&&!wasMe) gotT=rt; wasMe=own==='me';
      if(!live){ joy(0,0); continue; }
      const theirs=M.players.filter(q=>q.team===1), opF=theirs.filter(q=>q.role!=='GK');
      if(own==='me'){ const dG=Math.hypot(W/2-u.x,u.y);
        if(rt-gotT>0.7&&rt-lastTest>2.2&&u.touchT<=0.05&&u.y>14&&u.y<84&&!crossZone(u)){ /* ---- 시험 ---- */
          let c=M.players.filter(q=>q.team===0&&!q.isUser&&q.role!=='GK'&&!q.sentOff&&dist(q,u)>=6&&dist(q,u)<=38);
          const feat=q=>{ const d=dist(q,u); let lane=99; opF.forEach(o=>{ const vx=q.x-u.x, vy=q.y-u.y, tt=((o.x-u.x)*vx+(o.y-u.y)*vy)/(d*d); if(tt>0.1&&tt<0.95) lane=Math.min(lane,Math.hypot(o.x-u.x-vx*tt,o.y-u.y-vy*tt)); }); return {d,od:nearest(opF,q)[1],lane,risk:laneRisk(u,q,theirs)}; };
          if(PICK==='open') c=c.filter(q=>{ const f=feat(q); return f.od>=3&&f.lane>=3; });
          if(MODE==='thru') c=c.filter(q=>u.y-q.y>-2);
          if(c.length){ lastTest=rt; const T=c[Math.floor(Math.random()*c.length)], f=feat(T); const dx=T.x-u.x, dy=T.y-u.y; joy(dx,dy); step(); if(over) break;
            if(B.owner!==u||M.setPiece||M.state!=='play'){ joy(0,0); continue; }
            const f2=feat(T); const pk=pickPassTarget(u,dx/f2.d,dy/f2.d); const rec={mi,min:M.min|0,role:subRole(T),d:+f2.d.toFixed(1),fwd:+(u.y-T.y).toFixed(1),od:+f2.od.toFixed(1),lane:+Math.min(30,f2.lane).toFixed(1),risk:+f2.risk.toFixed(2),prs:+nearest(opF,u)[1].toFixed(1),pick:pk===T?1:0,pickRole:pk?subRole(pk):'-',pickD:pk?+dist(pk,u).toFixed(1):0,tv:+Math.hypot(T.vx,T.vy).toFixed(1),uy:+u.y.toFixed(0)};
            const T0={x:T.x,y:T.y}, U0={x:u.x,y:u.y}; const k=MODE==='thru'?'f':'z'; key('keydown',k); step(); step(); key('keyup',k); step(); step();
            if(B.owner===u){ rec.res='nokick'; recs.push(rec); joy(0,0); continue; }
            const tg=B.passTarget; rec.tgt=tg===T?1:0; rec.kind=B.lift?'lift':B.longP?'long':(B.z>0.5||B.vz>2)?'air':'ground'; rec.sp=+Math.hypot(B.vx,B.vy).toFixed(1); joy(0,0);
            const R0=tg||T, r0={x:R0.x,y:R0.y}; let n=0, res='loose'; while(n<270&&!over){ step(); n++; if(M.setPiece||M.state!=='play'||M.trans){ res='out'; break; } const o=B.owner; if(o){ res=o===T?'ok':o===u?'back':o.team===0?'mate':'cut'; if(res==='cut'){ const vx=T0.x-U0.x, vy=T0.y-U0.y; rec.cutAt=+clamp(((o.x-U0.x)*vx+(o.y-U0.y)*vy)/(vx*vx+vy*vy),-0.2,1.3).toFixed(2); rec.cutBy=subRole(o); } if(res==='mate'){ rec.mateIs=o===tg?'game':'other'; } break; } }
            rec.res=res; rec.T=+(n/60).toFixed(2); { const vx=U0.x-r0.x, vy=U0.y-r0.y, l=Math.hypot(vx,vy)||1; rec.come=+(((R0.x-r0.x)*vx+(R0.y-r0.y)*vy)/l).toFixed(1); } recs.push(rec); continue; } }
        if(dG<16&&rt-shotT>1.5){ shotT=rt; joy(W/2-u.x+(Math.random()<0.5?-2.5:2.5),-u.y); key('keydown','x'); for(let i=0;i<8&&!over;i++) step(); key('keyup','x'); step(); continue; }
        joy(W/2+(u.x<W/2?2:-2)-u.x,-u.y); input.sprint=false; }
      else if(own==='mate'){ joy(clamp(B.x+(u.x<W/2?-9:9),6,W-6)-u.x,(B.y-6)-u.y); }
      else { const dB=Math.hypot(B.x-u.x,B.y-u.y); if(dB<16) joy(B.x-u.x,B.y-u.y); else joy(u.hx-u.x,clamp(B.y+8,20,H-20)-u.y); }
    }
    G[0]+=M.score[0]; G[1]+=M.score[1]; fullTime=oFT; }
  return {N,recs,G,AI,err}; },[N,ME,OPP,AIKS,POS,MODE,PICK]);
 console.log(JSON.stringify(R)); if(er.length) console.error('오류',er.slice(0,3)); await b.close(); })();
