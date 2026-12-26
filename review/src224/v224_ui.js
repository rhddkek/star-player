/* v224: 창 머리줄 표시 — 닫기 버튼(.mx) · 그 줄(.mh) · 제목(.mt)에 표시를 달아 한 모양으로 그림 */
(function(){
  /* 경기 중(경기 화면이 보이고 덮개·창이 없을 때)에는 v224의 감시가 아무 일도 하지 않게 하는 표시. 경기 화면 글자는 프레임마다 바뀌므로 그때마다 문서를 뒤지지 않음 */
  const Q=window.__v224q={q:false};
  const upd=()=>{ const sm=document.getElementById('screen-match'), ov=document.getElementById('m-overlay'); const was=Q.q; Q.q=!!(sm&&!sm.hidden&&(!ov||ov.hidden)&&!document.body.querySelector(':scope>.hub-modal')); if(was&&!Q.q&&window.typeSnapNow){ try{ window.typeSnapNow(); }catch(e){} } /* 쉬는 동안 만들어진 화면(결과 등)을 한 번 훑음 */ };
  const X=/^(닫기|✕|×)$/;
  function mark(m){ try{ if(!m.isConnected) return; const c=m.querySelector('.card'); if(!c) return;
      const x=[...c.querySelectorAll('button')].find(b=>X.test(b.textContent.trim())&&!b.classList.contains('block')); if(!x||x.classList.contains('mx')) return;
      const hd=x.parentElement; if(!hd||hd===c||hd.children.length>4) return; x.classList.add('mx'); hd.classList.add('mh');
      const t=[...hd.children].find(k=>k!==x&&/^(H2|H3|H4|B|SPAN)$/.test(k.tagName)&&!k.querySelector('button')&&k.textContent.trim()); if(t) t.classList.add('mt'); }catch(e){} }
  /* 스태프·생활: '돈 쓸 곳' 줄을 누르면 오른쪽 칸이 그 항목으로(세로 화면은 그 카드로 스크롤) · 지금 보이는 항목 표시 */
  function lifeSync(){ try{ const rows=document.querySelectorAll('#tab-shop .mny-r[data-mk]'); if(!rows.length) return; const vis=[...document.querySelectorAll('#tab-shop [data-sk]')].find(c=>{ const col=c.closest('.fl-col'); return c.dataset.sk!=='mny'&&col&&col.querySelector(':scope>.fl-tabs')&&!c.classList.contains('fl-off'); }); rows.forEach(r=>r.classList.toggle('on',!!vis&&r.dataset.mk===vis.dataset.sk)); }catch(e){} }
  let lq=0; const lifeSoon=()=>{ if(!lq) lq=requestAnimationFrame(()=>{ lq=0; lifeSync(); }); };
  document.addEventListener('click',e=>{ const t=e.target; if(t.closest&&t.closest('#tab-shop')) setTimeout(lifeSync,0); },true); /* 칸 안 탭은 누름을 위로 안 올려 보내므로 내려가는 길에서 잡음 */
  document.addEventListener('click',e=>{ const t=e.target; if(!t.closest||!t.closest('#tab-shop')) return; const r=t.closest('.mny-r[data-mk]'); if(r){ const card=document.querySelector('#tab-shop [data-sk="'+r.dataset.mk+'"]'); if(card){ const col=card.closest('.fl-col'), bar=col&&col.querySelector(':scope>.fl-tabs'); if(bar){ const kids=[...col.children].filter(x=>x!==bar&&!x.classList.contains('hero')&&!x.hasAttribute('data-pin')); const i=kids.indexOf(card); if(i>=0&&bar.children[i]) bar.children[i].click(); } else if(card.scrollIntoView) card.scrollIntoView({block:'start',behavior:'smooth'}); } } setTimeout(lifeSync,0); });
  function onMut(ms){ if(Q.q) return; /* 경기 중엔 쉼 */ const set=new Set(); for(const r of ms){ const t=r.target.nodeType===1?r.target:r.target.parentElement; if(t&&t.closest&&t.closest('#tab-shop')) lifeSoon(); const hm=t&&t.closest&&t.closest('.hub-modal'); if(hm) set.add(hm); for(const n of r.addedNodes){ if(n.nodeType===1&&n.classList.contains('hub-modal')) set.add(n); } } set.forEach(mark); }
  const start=()=>{ try{ const mq=new MutationObserver(upd); ['screen-match','m-overlay'].forEach(id=>{ const e=document.getElementById(id); if(e) mq.observe(e,{attributes:true,attributeFilter:['hidden']}); }); mq.observe(document.body,{childList:true}); upd(); }catch(e){}
    new MutationObserver(onMut).observe(document.body,{childList:true,subtree:true}); document.querySelectorAll('.hub-modal').forEach(mark); };
  if(document.body) start(); else document.addEventListener('DOMContentLoaded',start);
})();
