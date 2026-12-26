/* v225: 통산 기록 순간 — 기록이 걸린 골·도움은 골 카드가 한 번 더 바뀌고(기록 이름 + 색종이), 경기 전에 예고하고, 커리어 › 기록 › 연대기에 같은 기준으로 남김.
   저장 형식은 그대로: 지나온 기록은 통산 수치에서 경기 기록(S.history)을 거슬러 올라가며 그때그때 계산 */
const MILE={g:[10,25,50,100,150,200,250,300,400,500,600,700,800],a:[10,25,50,100,150,200,300],p:[50,100,200,300,400,500,600,700]};
const MILE_LB={g:m=>m===1?'프로 첫 골':`통산 ${m}호 골`,a:m=>`통산 ${m}도움`,p:m=>`통산 ${m}경기 출전`};
/* 지금 들어간 골·도움에 걸린 기록 (경기 중) */
function mileHit(ast){ const p=S.player, c=p.career||{}; if(ast){ const n=(c.assists||0)+(M.stats.assists||0); return MILE.a.includes(n)?{k:'a',m:n,w:MILE_LB.a(n)}:null; }
  const mg=M.stats.goals||0, n=(c.goals||0)+mg, hat=mg===3?'해트트릭':'';
  if(n===1) return {k:'g',m:1,w:'프로 첫 골'};
  if(MILE.g.includes(n)) return {k:'g',m:n,w:MILE_LB.g(n),x:hat};
  if(M.ev&&M.ev.type==='nat'&&((p.natl&&p.natl.goals)||0)+mg===1) return {k:'n',m:1,w:'A매치 첫 골'};
  if(hat) return {k:'h',m:3,w:'해트트릭'};
  return null; }
function mileCard(ast){ const G=M&&M.gcard; if(!G||M.practice||M.so||S.prologue||(M.ev&&M.ev.pro)) return; const ml=mileHit(ast); if(!ml) return;
  G.mile=ml; G.T=G.t=3.4; G.sub=`${matchMinute()}′ · ${ml.w}${ml.x?' · '+ml.x:''}`; try{ tick(`🏅 ${S.player.name} · ${ml.w}`,true,true); }catch(e){} }
/* 골 뒤 멈춤·다시보기·환호를 카드 길이에 맞춤 */
function mileHold(scorer){ const G=M&&M.gcard; if(!G||!G.mile) return; M.freeze=3.9; if(!M.practice) M.replayIn=3.5; /* 다시보기 기록(5초)에 골 앞 1.5초가 다 남는 한도 */ M.cheerT=Math.max(M.cheerT||0,4.6); if(scorer&&scorer.celebT>0) scorer.celebT=Math.max(scorer.celebT,3.5); /* 넣은 선수의 환호도 카드 길이만큼 */ }
function mileFx(){ try{ sfx('cheer',0.5); }catch(e){} try{ if(M&&M.home) M.cheerT=Math.max(M.cheerT||0,3); }catch(e){} }
/* 가까운 다음 기록 (경기 전 예고). mx: 몇 개 남았을 때부터, far: 멀어도 골 기록 하나는 돌려줌(기록 화면용) */
function mileSoon(mx,far){ try{ const c=(S.player&&S.player.career)||{}, g=c.goals||0, a=c.assists||0, n=c.apps||0; mx=mx||2; const L=[];
    const ng=g===0?1:MILE.g.find(m=>m>g), na=MILE.a.find(m=>m>a), np=MILE.p.find(m=>m>n);
    if(ng&&(ng-g<=mx||far)) L.push([ng-g,ng-g===1?`1골이면 ${MILE_LB.g(ng)}`:`${MILE_LB.g(ng)}까지 ${ng-g}골`]);
    if(na&&na-a<=mx) L.push([na-a+0.2,na-a===1?`1도움이면 ${MILE_LB.a(na)}`:`${MILE_LB.a(na)}까지 ${na-a}개`]);
    if(np&&np-n===1) L.push([1.4,`오늘 뛰면 통산 ${np}경기`]);
    return (L.sort((x,y)=>x[0]-y[0])[0]||[0,''])[1]; }catch(e){ return ''; } }
function mileRow(){ try{ if(!M||M.practice||S.prologue||(M.ev&&M.ev.pro)) return ''; const t=mileSoon(2); return t?`<div class="li ml">${luc('medal',20)}<span>기록</span><b>${esc(t)}</b></div>`:''; }catch(e){ return ''; } }
/* 지나온 기록: 최근 것부터 */
function mileLog(){ const p=S.player, c=p.career||{}, H=S.history||[], out=[]; let g=c.goals||0, a=c.assists||0, n=c.apps||0; const ageOf=s=>{ const l=(S.seasonLog||[]).find(x=>x.season===s); return l?l.age:p.age; };
  for(let i=H.length-1;i>=0&&(g>0||a>0||n>0);i--){ const h=H[i]; if(h.injured) continue; const g0=g-(h.goals||0), a0=a-(h.assists||0), n0=n-1;
    const add=(k,m)=>out.push({k,m,s:h.season,r:h.round||0,age:ageOf(h.season),club:h.club,opp:h.opp,my:h.a===h.opp?h.gb:h.ga,op:h.a===h.opp?h.ga:h.gb,type:h.type});
    MILE.p.forEach(m=>{ if(n0<m&&n>=m) add('p',m); }); MILE.a.forEach(m=>{ if(a0<m&&a>=m) add('a',m); }); MILE.g.forEach(m=>{ if(g0<m&&g>=m) add('g',m); });
    g=g0; a=a0; n=n0; }
  return out; }
/* 킥오프 때 한 줄 — 입장·경기장 소개가 끝난 뒤에. venueIntro에는 입장 장면이 쓰는 속성(base)이 붙어 있어 그대로 옮김 */
(function(){ try{ const vi0=venueIntro; const vi=function(){ const r=vi0.apply(this,arguments); try{ if(M&&!M.practice&&!S.prologue&&!(M.ev&&M.ev.pro)&&!M._mlT){ M._mlT=1; const t=mileSoon(2), m0=M; let n=0; const fire=()=>{ try{ if(M!==m0||M.over||M._mlT!==1||M.stats.goals||M.stats.assists) return; if(M.wo||M.in9||M.introT>0||M.paused){ if(n++<60) setTimeout(fire,400); return; } M._mlT=2; tick('🏅 '+t); }catch(e){} }; if(t) setTimeout(fire,900); } }catch(e){} return r; }; Object.keys(vi0).forEach(k=>{ vi[k]=vi0[k]; }); venueIntro=vi; }catch(e){} })();
