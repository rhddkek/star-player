/* v224: 화면 전환 — 왼쪽(세로는 아래) 메뉴와 하위 탭은 내용만 짧게 밀리며 바뀌고, 창은 아래에서 올라오고 내려감.
   방식은 누름을 가로채 document.startViewTransition 안에서 같은 누름을 다시 실행(화면을 바꾸는 기존 코드는 그대로 돎).
   꺼짐: 설정 '화면 전환' 끔 · 움직임 줄이기 · 경기 화면 · 진행 표시 중 · 자동 시험(navigator.webdriver, window.__vtTest로 켬) · 지원 안 하는 브라우저 */
(function(){ const H=document.documentElement; const RM=window.matchMedia('(prefers-reduced-motion:reduce)');
  const can=()=>{ try{ if(!document.startViewTransition||RM.matches) return false; if(navigator.webdriver&&!window.__vtTest) return false; if(typeof S!=='undefined'&&S&&S.noVT) return false; return true; }catch(e){ return false; } };
  const sync=()=>H.classList.toggle('vt-ok',can()); sync(); document.addEventListener('pointerdown',sync,true); if(RM.addEventListener) RM.addEventListener('change',sync);
  let busy=false, replay=false;
  /* 새 창은 아래에서 올라옴. 같은 종류의 창을 지우고 다시 만드는 경우(창 안 탭)는 제외 */
  const mw=()=>{ new MutationObserver(ms=>{ if(!H.classList.contains('vt-ok')) return; const sm=document.getElementById('screen-match'); if(sm&&!sm.hidden) return; const rem=[], add=[]; for(const r of ms){ r.removedNodes.forEach(n=>{ if(n.nodeType===1&&n.classList.contains('hub-modal')) rem.push(n.className.replace(/\s*vt-in/,'').trim()); }); r.addedNodes.forEach(n=>{ if(n.nodeType===1&&n.classList.contains('hub-modal')) add.push(n); }); }
      add.forEach(n=>{ if(rem.includes(n.className.trim())) return; n.classList.add('vt-in'); setTimeout(()=>n.classList.remove('vt-in'),360); }); }).observe(document.body,{childList:true}); };
  if(document.body) mw(); else document.addEventListener('DOMContentLoaded',mw);
  const sib=b=>[...b.parentElement.children].filter(x=>x.tagName==='BUTTON'&&x.offsetParent);
  const dir=b=>{ const L=sib(b), on=L.find(x=>x.classList.contains('on')); return on?L.indexOf(b)-L.indexOf(on):1; };
  const XB=/^(닫기|✕|×)$/;
  function plan(t){ if(!can()||!t.closest) return null; const hub=document.getElementById('screen-hub'); if(!hub||hub.hidden||document.querySelector('.busy.on')) return null; const sm=document.getElementById('screen-match'); if(sm&&!sm.hidden) return null;
    const b=t.closest('button'), m=t.closest('.hub-modal');
    if(m){ if(t===m||(b&&!b.disabled&&(b.classList.contains('mx')||XB.test(b.textContent.trim())))) return {c:['vt-mc'],m}; return null; }
    if(!b||!b.parentElement||b.disabled) return null;
    if(b.matches('#tabs button[data-tab]')){ if(b.classList.contains('on')) return null; const d=dir(b), land=innerWidth>innerHeight; return {c:[land?(d>0?'vt-d':'vt-u'):(d>0?'vt-l':'vt-r')]}; }
    if(b.parentElement.matches('.hub-seg')){ if(b.classList.contains('on')) return null; return {c:[dir(b)>0?'vt-l':'vt-r','vt-sub']}; }
    if(b.parentElement.matches('#screen-hub :is(.fl-tabs,.segs,.seg,.ftabs,.gslots,.cos2-t)')){ if(b.classList.contains('on')) return null; return {c:['vt-f','vt-sub']}; }
    return null; }
  let cur=null, pend=null;
  const fire=t=>{ replay=true; try{ t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window})); }catch(e){} finally{ replay=false; } };
  function run(t,p){ busy=true; H.classList.add('vt-on',...p.c);
    const nm=v=>{ if(!p.m) return; p.m.style.viewTransitionName=v?'sp-mbg':''; const c=p.m.querySelector('.card'); if(c) c.style.viewTransitionName=v?'sp-card':''; }; nm(true);
    let vt=null, fin=false; const done=()=>{ if(fin) return; fin=true; H.classList.remove('vt-on',...p.c); busy=false; cur=null; if(p.m&&p.m.isConnected) nm(false);
      const pq=pend; pend=null; if(pq){ let q=null; try{ q=document.elementFromPoint(pq.x,pq.y); }catch(e5){} if(q&&q.closest&&q.closest('#tabs')){ const p2=plan(q); if(p2) run(q,p2); else fire(q); } } /* 전환 중에는 누름이 화면 전체로 잡혀 대상이 사라짐 → 자리를 기억했다가, 늘 같은 자리에 있는 메뉴 버튼이면 이어서 실행(내용 쪽 누름은 바뀐 화면의 다른 버튼을 누를 수 있어 버림) */ };
    const go=()=>{ fire(t); if(p.m&&p.m.isConnected){ nm(false); try{ if(vt) vt.skipTransition(); }catch(e3){} } /* 창이 안 닫혔으면 전환 없이 */ };
    try{ vt=document.startViewTransition(go); }catch(err){ try{ go(); }catch(e2){} done(); return; }
    cur=vt; window.__vt=vt; try{ vt.ready.catch(()=>{}); vt.updateCallbackDone.catch(()=>{}); }catch(e6){} vt.finished.then(done,done); setTimeout(done,900); /* 전환이 끝나지 않는 일이 있어도 누름이 막힌 채 남지 않게 */ }
  document.addEventListener('click',e=>{ if(replay||e.defaultPrevented) return; /* 밀다가 뗀 자리의 누름처럼 앞에서 이미 막은 것은 건드리지 않음 */
    if(busy){ if(e.isTrusted){ e.preventDefault(); e.stopImmediatePropagation(); pend={x:e.clientX,y:e.clientY}; try{ if(cur) cur.skipTransition(); }catch(e4){} } return; }
    if(!e.isTrusted) return; const p=plan(e.target); if(!p) return; e.preventDefault(); e.stopImmediatePropagation(); run(e.target,p); },true);
})();
