(function(){ if(!document.startViewTransition) return; const H=document.documentElement; H.classList.add('vt-ok');
  const RM=matchMedia('(prefers-reduced-motion:reduce)'); let busy=false, replay=false;
  const sib=b=>[...b.parentElement.children].filter(x=>x.tagName==='BUTTON'&&x.offsetParent);
  const dir=b=>{ const L=sib(b), on=L.find(x=>x.classList.contains('on')||x.classList.contains('active')); return on?L.indexOf(b)-L.indexOf(on):1; };
  function plan(t){ if(RM.matches||(navigator.webdriver&&!window.__vtTest)) return null; const hub=document.getElementById('screen-hub'); if(!hub||hub.hidden||document.querySelector('.busy.on')) return null;
    const b=t.closest('button'), m=t.closest('.hub-modal');
    if(m){ if(t===m||(b&&(/^(닫기|✕|×|X)$/.test(b.textContent.trim())||/(^|-)x$/.test(b.id||'')))) return {c:['vt-mc'],m}; H.classList.add('vt-noin'); clearTimeout(plan._t); plan._t=setTimeout(()=>H.classList.remove('vt-noin'),300); return null; }
    if(!b||!b.parentElement) return null;
    if(b.matches('#tabs button[data-tab]')){ if(b.classList.contains('on')) return null; const d=dir(b), land=innerWidth>innerHeight; return {c:[land?(d>0?'vt-d':'vt-u'):(d>0?'vt-l':'vt-r')]}; }
    if(b.parentElement.matches('.hub-seg')){ if(b.classList.contains('on')) return null; return {c:[dir(b)>0?'vt-l':'vt-r','vt-sub']}; }
    if(b.parentElement.matches('.fl-tabs,.segs,.seg,.ftabs')){ if(b.classList.contains('on')) return null; return {c:['vt-f','vt-sub']}; }
    return null; }
  document.addEventListener('click',e=>{ if(replay) return; if(busy){ if(e.isTrusted){ e.preventDefault(); e.stopImmediatePropagation(); } return; } if(!e.isTrusted) return; const p=plan(e.target); if(!p) return;
    e.preventDefault(); e.stopImmediatePropagation(); const t=e.target; busy=true; H.classList.add('vt-on',...p.c);
    if(p.m){ p.m.style.viewTransitionName='sp-mbg'; const c=p.m.querySelector('.card'); if(c) c.style.viewTransitionName='sp-card'; }
    let vt; try{ vt=document.startViewTransition(()=>{ replay=true; try{ t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window})); } finally{ replay=false; if(p.m&&p.m.isConnected){ p.m.style.viewTransitionName=''; const c=p.m.querySelector('.card'); if(c) c.style.viewTransitionName=''; } } }); }catch(err){ busy=false; H.classList.remove('vt-on',...p.c); return; }
    window.__vt=vt; const done=()=>{ H.classList.remove('vt-on',...p.c); busy=false; }; vt.finished.then(done,done); },true);
})();
