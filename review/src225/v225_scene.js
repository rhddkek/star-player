/* v225: 장면 전환 — 화면(허브 · 경기 · 결과 · 시상식 · 첫 화면)이 바뀔 때 비스듬한 띠가 지나가며 덮었다 엶.
   게임 진행 순서는 건드리지 않음: show()는 예전처럼 바로 실행되고, 이전 화면을 0.2초 위에 붙들어 둔 채(보이기만 하고 누름은 안 받음) 띠로 가린 뒤 놓음.
   꺼짐: 설정 '화면 전환' 끔 · 움직임 줄이기 · 자동 시험(navigator.webdriver, window.__vtTest로 켬) · 페이지를 연 직후 1.2초 · 탭이 뒤에 있을 때 */
(function(){ const RM=window.matchMedia('(prefers-reduced-motion:reduce)'); const T0=performance.now(); const IN=200, OUT=260; const K=()=>+(window.__scSlow||1)||1; /* __scSlow: 찍어 볼 때만 느리게 */
  const can=()=>{ try{ if(RM.matches||document.hidden) return false; if(navigator.webdriver&&!window.__vtTest) return false; if(typeof S!=='undefined'&&S&&S.noVT) return false; return performance.now()-T0>1200||!!window.__vtTest; }catch(e){ return false; } };
  let W=null, ph='', held=null, tm=[]; const ST=window.__scStat={n:0,last:null};
  const elW=()=>{ if(!W){ W=document.createElement('div'); W.id='sc-wipe'; W.setAttribute('aria-hidden','true'); W.innerHTML='<i></i>'; document.body.append(W); } return W; };
  const clr=()=>{ tm.forEach(clearTimeout); tm=[]; }; const drop=()=>{ if(held){ held.classList.remove('sc-hold'); held.style.removeProperty('display'); held=null; } };
  const end=()=>{ clr(); drop(); ph=''; if(W) W.className=''; };
  const open=()=>{ drop(); ph='out'; const w=elW(); w.classList.remove('in','full'); void w.offsetWidth; w.classList.add('out'); tm.push(setTimeout(end,OUT*K()+30)); };
  function wipe(from,to,disp){ const w=elW(); const back=to.id==='screen-hub'||to.id==='screen-title'; ST.n++; ST.last={from:from.id,to:to.id,back};
    if(ph==='in') return; /* 덮는 중에 화면이 또 바뀌면 그대로 진행 — 열릴 때 보이는 것이 마지막 화면 */
    clr(); if(ph==='out'){ drop(); w.className='on full'+(back?' back':''); ph='in'; tm.push(setTimeout(open,70*K())); tm.push(setTimeout(end,1100*K())); return; } /* 여는 중에 바뀌면 다시 덮고 엶 */
    held=from; from.classList.add('sc-hold'); from.style.setProperty('display',disp||'flex','important'); /* [hidden]은 그대로 둔 채 보이게만 — 게임은 hidden 값을 읽음 */ w.style.setProperty('--sck',K()); w.className='on'+(back?' back':''); void w.offsetWidth; w.classList.add('in'); ph='in';
    tm.push(setTimeout(open,IN*K()+10)); tm.push(setTimeout(end,1100*K())); /* 어떤 일이 있어도 1.1초 뒤에는 걷힘 */ }
  try{ const show0=show; show=function(id){ let from=null, disp=''; try{ from=[...document.querySelectorAll('.screen')].find(s=>!s.hidden)||null; if(from&&from.id!==id&&can()) disp=getComputedStyle(from).display; }catch(e){}
      const r=show0.apply(this,arguments);
      try{ const to=document.getElementById(id); if(from&&to&&from!==to&&!to.hidden&&disp&&disp!=='none') wipe(from,to,disp); }catch(e){ end(); }
      return r; }; window.__scEnd=end; }catch(e){}
})();
