/* v224: 경기 밖 화면(대기 화면의 다른 탭 · 창 · 결과 · 경기 준비 · 시상 · 프롤로그 · 첫 화면)의 글자를 메인 화면과 같은 단계로 맞춤.
   - 크기: 화면에 보이는 크기(확대 배율 반영)를 가장 가까운 단계로. 가로 폰 12·13.5·15·17·20·24·30px, 그 밖은 1.1배. 그보다 큰 글자는 그대로.
   - 굵기: 600 / 800 두 가지(본문 글꼴과 숫자 글꼴만. 한 굵기뿐인 제목 글꼴은 400으로).
   - 칸에 안 들어가는 이름·버튼(v116 목록)은 0.5px씩이 아니라 한 단계씩 줄임. 12px 아래로는 안 내려감.
   - 메인 화면(#tab-home)은 v223 CSS가 이미 맞춰 둬서 제외. 경기 화면은 범위 밖(경기 준비 창만 포함).
   - 가로 화면은 칸 배치(fitApply)가 넘침을 재기 전에 먼저 맞춤(__tsWalk). 읽기를 모아서 하고 쓰기를 모아서 함(스타일 재계산을 요소마다 일으키지 않게). */
(function(){
  const SCOPE='#screen-hub,#screen-result,#screen-cer,#screen-pro,#screen-title,.hub-modal,.wk-sheet,#m-overlay';
  const SKIP='svg,canvas,.dotn,.stars,.lg-me,.st-pip,#tab-home,[data-nots]';
  const STRONG='b,strong,h1,h2,h3,h4,button,th,.btn';
  const BASE=[12,13.5,15,17,20,24,30]; let steps=BASE, mode='', top=32;
  const curMode=()=>document.body.classList.contains('land-fit')?'L':'P';
  const setMode=()=>{ const m=curMode(); if(m===mode) return false; mode=m; steps=m==='L'?BASE:BASE.map(v=>Math.round(v*110)/100); top=steps[steps.length-1]+(m==='L'?2:2.2); return true; };
  const rootOf=e=>{ const r=e.closest(SCOPE); if(!r) return null; if(r.id==='m-overlay'&&!r.querySelector('.lu3')) return null; return r; };
  const inScope=e=>!!(e&&e.closest&&rootOf(e)&&!e.closest(SKIP));
  window.__tsIn=inScope;
  const hasText=e=>{ const t=e.tagName; if(t==='SELECT'||t==='INPUT'||t==='TEXTAREA') return true; for(let n=e.firstChild;n;n=n.nextSibling){ if(n.nodeType===3&&n.nodeValue.trim()) return true; } return false; };
  let zc=new Map();
  const cz=e=>{ if(!e||e===document.documentElement) return 1; let v=zc.get(e); if(v===undefined){ v=(parseFloat(getComputedStyle(e).zoom)||1)*cz(e.parentElement); zc.set(e,v); } return v; };
  const near=f=>{ let b=steps[0]; for(const s of steps){ if(Math.abs(s-f)<Math.abs(b-f)) b=s; } return b; };
  const pin=(e,prop,val)=>{ if(!e._ts0) e._ts0={}; if(!(prop in e._ts0)) e._ts0[prop]=[e.style.getPropertyValue(prop),e.style.getPropertyPriority(prop)]; e.style.setProperty(prop,val,'important'); };
  const unpin=e=>{ const o=e._ts0; if(o){ for(const k in o){ if(o[k][0]) e.style.setProperty(k,o[k][0],o[k][1]); else e.style.removeProperty(k); } e._ts0=null; } e._tk=null; e._tz=undefined; };
  /* 읽기: 이 요소에 무엇을 쓸지 계산 */
  function calc(e){ const cs=getComputedStyle(e), pz=cz(e.parentElement), z=pz*(parseFloat(cs.zoom)||1), f=parseFloat(cs.fontSize)*z; let fs=null, fw=null;
    if(f&&f<=top){ const t=f<steps[0]?steps[0]:near(f); if(Math.abs(t-f)>0.2) fs=(t/z).toFixed(2)+'px'; }
    const fam=cs.fontFamily.split(',')[0].replace(/["']/g,'').trim(), w=+cs.fontWeight||400;
    if(fam==='StarSans'||fam==='Barlow Condensed'||fam.startsWith('Pretendard')){ let w2=w<=600?600:800; if(w>600&&w<800&&fam!=='Barlow Condensed'&&!e.closest(STRONG)) w2=600; if(w2!==w) fw=String(w2); }
    else if(fam==='Jua'&&w!==400) fw='400'; /* 한 굵기뿐인 제목 글꼴을 억지로 굵게 그리던 곳 */
    return {e,pz,fs,fw}; }
  const apply=r=>{ if(r.fs) pin(r.e,'font-size',r.fs); if(r.fw) pin(r.e,'font-weight',r.fw); r.e._tz=r.pz; r.e._tm=mode; };
  const snapOne=e=>apply(calc(e));
  /* 칸에 맞추기 (v116 목록) — 한 단계씩 */
  const over=e=>{ e.classList.add('nohit'); const cs=getComputedStyle(e); const fs=parseFloat(cs.fontSize)||14; const o=e.scrollWidth>e.clientWidth+0.5||(e.matches('.btn,button')&&e.getClientRects().length&&e.offsetHeight>parseFloat(cs.lineHeight||fs*1.3)*1.6+12); e.classList.remove('nohit'); return o; };
  const pend=new Set(); const FIT=()=>window.__fitSEL||'';
  function down(e){ const z=cz(e); let f=parseFloat(getComputedStyle(e).fontSize)*z; let i=steps.findIndex(s=>Math.abs(s-f)<0.3);
      if(i<0&&f>steps[steps.length-1]){ let n=0; while(n++<60&&f>steps[steps.length-1]+0.5&&over(e)){ f-=1; pin(e,'font-size',(f/z).toFixed(2)+'px'); } if(over(e)) i=steps.length; }
      { let n=0; while(i>0&&n++<8&&over(e)){ i--; pin(e,'font-size',(steps[i]/z).toFixed(2)+'px'); } } }
  function fitOne(e,light){ if(!e.isConnected) return; if(!e.offsetParent){ pend.add(e); return; } pend.delete(e);
    const key=e.textContent+'|'+(e.parentElement?e.parentElement.clientWidth:0)+'|'+innerWidth+'|'+mode; if(e._tk===key){ if(light&&over(e)) down(e); return; }
    if(e._ts0&&e._ts0['font-size']){ const o=e._ts0['font-size']; if(o[0]) e.style.setProperty('font-size',o[0],o[1]); else e.style.removeProperty('font-size'); delete e._ts0['font-size']; }
    snapOne(e); if(over(e)) down(e);
    e._tk=key; }
  /* root 아래(자신 포함)의 글자 있는 요소를 맞춤. re=true면 전에 맞춘 것도 풀고 다시. fit=false면 칸 맞춤은 미룸 */
  function walk(root,re,fit){ const st=window.__tsStat; if(!st) return walk0(root,re,fit); const t0=performance.now(); try{ return walk0(root,re,fit); } finally{ st.ms+=performance.now()-t0; st.n++; } }
  function walk0(root,re,fit){ if(root.nodeType!==1||!root.isConnected) return; if(!rootOf(root)||root.closest(SKIP)){ if(root.querySelector) root.querySelectorAll(SCOPE).forEach(r=>{ if(r!==root) walk0(r,re,fit); }); return; }
    const sel=FIT(); const tw=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT,{acceptNode:n=>n.matches(SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
    const todo=[], fits=[]; let e=root;
    while(e){ if(re&&(e._ts0||e._tz!==undefined)) unpin(e);
      if(hasText(e)){ const isFit=sel&&e.matches(sel); if(isFit) fits.push(e); if(!(e._tz!==undefined&&e._tm===mode&&e._tz===cz(e.parentElement))) todo.push(e); }
      e=tw.nextNode(); }
    if(window.__tsStat){ window.__tsStat.el+=todo.length; window.__tsStat.fit+=fits.length; }
    if(todo.length){ const res=todo.map(calc); const dep=[]; /* 읽기 한 번에 */
      for(const r of res){ apply(r); if((r.fs||r.fw)&&r.e.firstElementChild) dep.push(r.e); } /* 쓰기 한 번에 */
      for(const p of dep){ const ks=p.querySelectorAll('*'); for(const k of ks){ if(k._tz!==undefined&&hasText(k)&&!k.closest(SKIP)) snapOne(k); } } /* 부모 크기를 따라가는 글자만 다시 확인 */ }
    if(fit!==false){ for(const f of fits) fitOne(f); } else if(fits.length) later(); }
  let mo=null, mo2=null; const seen=new WeakSet();
  const watch=r=>{ if(seen.has(r)) return; seen.add(r); try{ mo2.observe(r,{attributes:true,attributeFilter:['class'],attributeOldValue:true,subtree:true}); }catch(e){} };
  function full(re){ try{ zc=new Map(); document.querySelectorAll(SCOPE).forEach(r=>{ watch(r); walk(r,re); }); }catch(e){} later(); }
  const tok=s=>(s||'').split(/\s+/).filter(t=>t&&t!=='hit44'&&t!=='nohit'&&t.slice(0,3)!=='vt-'&&t.slice(0,3)!=='fl-').sort().join(' '); /* 누름 영역 · 화면 전환 · 칸 배치(fl-*)용 표시는 글자 크기와 무관 → 다시 재지 않음 */
  function onMut(ms){ if(window.__v224q&&window.__v224q.q) return; /* 경기 중(덮개·창 없음)에는 쉼 — 표시는 v224_ui가 관리 */
    const todo=new Set(), redo=new Set();
    for(const m of ms){ const t=m.target; if(m.type==='attributes'){ if(t.nodeType!==1||typeof t.className!=='string'||tok(m.oldValue)===tok(t.className)) continue; if(inScope(t)||(t.matches&&t.matches(SCOPE))) redo.add(t); continue; }
      for(const n of m.addedNodes){ if(n.nodeType===1){ if(n.matches(SCOPE)) watch(n); todo.add(n); } else if(n.nodeType===3&&n.nodeValue.trim()&&t.nodeType===1) todo.add(t); } }
    if(!todo.size&&!redo.size&&!pend.size) return;
    try{ zc=new Map(); if(setMode()){ full(true); return; }
      redo.forEach(e=>{ if(e.isConnected) walk(e,true); });
      todo.forEach(e=>{ if(!e.isConnected) return; for(let p=e.parentElement;p;p=p.parentElement){ if(todo.has(p)||redo.has(p)) return; } walk(e,false); });
      if(pend.size) [...pend].forEach(e=>{ if(!e.isConnected) pend.delete(e); else if(e.offsetParent) fitOne(e); });
    }catch(e){} if(todo.size||redo.size) later(); }
  function refit(reset){ try{ zc=new Map(); if(setMode()){ full(true); return; } const sel=FIT(); if(sel) document.querySelectorAll(sel).forEach(e=>{ if(inScope(e)){ if(reset==='all') e._tk=null; fitOne(e,!!reset); } }); }catch(e){} }
  let lt=0; function later(){ clearTimeout(lt); lt=setTimeout(()=>refit(true),450); } /* 다른 맞춤(칸 접기 등)이 끝난 뒤 한 번 더 */
  function start(){ setMode(); mo=new MutationObserver(onMut); mo2=new MutationObserver(onMut); mo.observe(document.body,{childList:true,subtree:true});
    new MutationObserver(()=>{ if(setMode()) full(true); }).observe(document.body,{attributes:true,attributeFilter:['class']});
    addEventListener('resize',()=>{ clearTimeout(refit._t); refit._t=setTimeout(()=>refit('all'),60); }); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>refit('all'));
    full(false); }
  window.typeSnapNow=()=>full(false); window.typeSnapReset=()=>full(true);
  window.__tsWalk=r=>{ try{ if(!mo) return; zc=new Map(); setMode(); walk(r,false,false); }catch(e){} }; /* 가로 칸 배치(fitApply)가 넘침을 재기 전에 먼저 맞춤 */
  if(document.body) start(); else document.addEventListener('DOMContentLoaded',start);
})();
