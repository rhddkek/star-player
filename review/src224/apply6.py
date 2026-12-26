# v224: 경기 밖 화면 정리 — 글자 단계·굵기 통일, 누름 영역, 탭·창 틀 통일, 스태프·생활/리그 컵 재배치, 화면 전환
W='/home/claude/star-player/.work/'; F='/home/claude/star-player.html'; s=open(F,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:170]); s=s.replace(a,b)

# --- ① 글자 단계: v116 칸 맞춤은 범위 안 요소를 새 맞춤에 넘김 ---
R("""'.na-b b','#item-list .item .tx b'].join(',');\n  const MIN=11;""","""'.na-b b','#item-list .item .tx b'].join(','); window.__fitSEL=SEL;\n  const MIN=11;""")
R("""function fitOne(e){ if(!e.isConnected||!e.offsetParent) return; const key=e.textContent+'|'""","""function fitOne(e){ if(window.__tsIn&&window.__tsIn(e)) return; /* v224: 경기 밖 화면은 단계 맞춤이 맡음 */ if(!e.isConnected||!e.offsetParent) return; const key=e.textContent+'|'""")

R("""  [...row.children].forEach(c=>{ if(!c.children.length) c.remove(); });\n  [...row.children].forEach((c,i)=>fitTabs(c,key+'#'+i));""","""  [...row.children].forEach(c=>{ if(!c.children.length) c.remove(); });\n  if(window.__tsWalk) __tsWalk(row); /* v224: 글자 단계를 먼저 맞춘 뒤 넘침을 잼 */\n  [...row.children].forEach((c,i)=>fitTabs(c,key+'#'+i));""")

# --- ② 리그 제목: 일정·기록·컵·PO·역대로 가도 '리그 순위'로 남던 것 ---
R("""function renderLeague(){ renderLeague0(); const box=el('tab-league');""","""function renderLeague(){ renderLeague0(); try{ const on9=document.querySelector('#div-sel .lg-kind .on'); const cmp9=renderLeague.view==='cc'&&renderLeague.comp&&COMPS[renderLeague.comp]; if(on9) el('hub-title').textContent=(cmp9?COMPS[renderLeague.comp].n+' · ':'리그 ')+on9.textContent.trim(); }catch(e){} /* v224 */ const box=el('tab-league');""")

# --- ③ 설정: 화면 전환 스위치 ---
R("""[['st-shake','화면 흔들림',!S.noShake],['st-tilt','경기 시점',!S.noTilt,S.noTilt?'탑뷰':'원근']]""","""[['st-shake','화면 흔들림',!S.noShake],['st-vt','화면 전환',!S.noVT],['st-tilt','경기 시점',!S.noTilt,S.noTilt?'탑뷰':'원근']]""")
R("""m.querySelector('#st-shake').onclick=()=>{ S.noShake=!S.noShake; save(); draw(); };""","""m.querySelector('#st-shake').onclick=()=>{ S.noShake=!S.noShake; save(); draw(); }; m.querySelector('#st-vt').onclick=()=>{ S.noVT=!S.noVT; save(); draw(); }; /* v224 */""")

# --- ④ 리그 컵: 작은 글자 목록 → 대진 칸(엠블럼 · 짧은 이름 · 점수), 다음 대진이 맨 위, 내 경기 강조 ---
i0=s.index("""    sel.querySelector('#div-table').innerHTML=tabsHtml+(c?`<p class="muted" style="margin:0 0 6px;font-size:.85rem">${nm} · """); i1=s.index(""":'<p class="muted">컵 정보 없음</p>');""",i0)
s=s[:i0]+"""    const tm9=(id,cls)=>{ const k=CLUBS[id]; return `<span class="cp-t ${cls}">${embHTML(k,18)}<b>${esc(tShort(k))}</b></span>`; }, mine9=(a,b)=>a===S.clubId||b===S.clubId;
    sel.querySelector('#div-table').innerHTML=tabsHtml+(c?`<div class="cp2"><div class="cp-h"><b>${nm}</b><span class="pill ${c.champion?'good':''}">${c.champion?'우승 · '+esc(tShort(CLUBS[c.champion])):'진행 중 · '+c.stages[c.stage]}</span></div>
      ${c.stage<c.stages.length&&c.pairs.length?(()=>{ const ps=c.pairs.filter(pr=>c.pairs.length<=8||pr.includes(S.clubId)).sort((x,y)=>(mine9(y[0],y[1])?1:0)-(mine9(x[0],x[1])?1:0)); return `<div class="cp-s"><h3>다음 ${c.stages[c.stage]}${ps.length<c.pairs.length?` <small>외 ${c.pairs.length-ps.length}경기</small>`:''}</h3><div class="cp-g">${ps.map(([a,b])=>`<div class="cp-r${mine9(a,b)?' me':''}">${tm9(a,'l w')}<i class="cp-v">vs</i>${tm9(b,'r w')}</div>`).join('')}</div></div>`; })():''}
      ${c.stages.map((nm,st)=>({nm,st})).reverse().map(({nm,st})=>{ const all=c.results.filter(r=>r.stage===st); if(!all.length) return ''; const rs=all.slice().sort((x,y)=>(mine9(y.a,y.b)?1:0)-(mine9(x.a,x.b)?1:0)).slice(0,st===0?8:16); return `<div class="cp-s"><h3>${nm}${rs.length<all.length?` <small>외 ${all.length-rs.length}경기</small>`:''}</h3><div class="cp-g">${rs.map(r=>{ const w=r.w!=null?r.w:(r.ga>r.gb?r.a:r.gb>r.ga?r.b:null); return `<div class="cp-r${mine9(r.a,r.b)?' me':''}">${tm9(r.a,'l'+(w===r.a?' w':''))}<b class="cp-sc num">${r.ga} - ${r.gb}${r.pk?'<small>PK</small>':''}</b>${tm9(r.b,'r'+(w===r.b?' w':''))}</div>`; }).join('')}</div></div>`; }).join('')}
      <small class="cp-n">${hasD2(cId)?'1·2부':'1부'} 전 구단 참가 · 하위 팀부터 1라운드</small></div>`"""+s[i1:]

# --- ⑤ 스태프·생활: 3단(칸마다 탭) → 왼쪽 '돈 쓸 곳'(목차) + 오른쪽 넓은 칸(탭 하나) ---
R("""<div class="mny-l">${R.map(r=>`<div class="mny-r"><span class="mny-i">""","""<div class="mny-l">${R.map(r=>`<div class="mny-r" data-mk="${r.k}"><span class="mny-i">""")
R("""  cl.addEventListener('click',e=>{ const b=e.target.closest('button[data-cs]'); if(!b||b.disabled) return; const c=CONS.find(x=>x.id===b.dataset.cs); const pr=c.price(); if(p.money<pr||c.can(p)) return; p.money-=pr; const msg=c.use(p); toast(`${c.icon} ${c.name} · ${msg} · −${fmtMoney(pr)}`); save(); renderHub(); });
  box.append(cl); }""","""  cl.addEventListener('click',e=>{ const b=e.target.closest('button[data-cs]'); if(!b||b.disabled) return; const c=CONS.find(x=>x.id===b.dataset.cs); const pr=c.price(); if(p.money<pr||c.can(p)) return; p.money-=pr; const msg=c.use(p); toast(`${c.icon} ${c.name} · ${msg} · −${fmtMoney(pr)}`); save(); renderHub(); });
  box.append(cl);
  { /* v224: 칸 배치 — 돈 쓸 곳이 있으면 왼쪽 목차로, 나머지는 오른쪽 한 칸에 */ const ks=[...box.children].filter(c=>!c.classList.contains('hub-seg')&&!c.hasAttribute('data-nofit')&&!c.classList.contains('fl-row')); const tg=(c,k)=>{ if(c){ c.dataset.sk=k; c.dataset.fl={staff:'스태프',acad:'축구교실',hc:'고향 구단',items:'생활',cons:'소모품'}[k]||''; if(!c.dataset.fl) delete c.dataset.fl; } };
    tg(ks.find(c=>c.querySelector('.st-list')),'staff'); tg(ks.find(c=>c.classList.contains('mny-c')),'mny'); tg(ks.find(c=>c.classList.contains('acad')),'acad'); tg(ks.find(c=>c.classList.contains('hc-c')),'hc'); tg(list,'items'); tg(cl,'cons');
    const mi=ks.findIndex(c=>c.dataset.sk==='mny'), rest=ks.map((c,i)=>i).filter(i=>i!==mi); FIT_SPEC['shop:life']=mi>=0?{g:[[mi],rest],w:[34,66]}:{g:[rest],w:[100]}; } }""")

# --- ⑥ 예전 11px 바닥 맞춤(minFont)은 새 단계 맞춤이 맡은 요소를 건너뜀 (같은 요소를 두 번 재지 않게) ---
R("""root.querySelectorAll('*').forEach(e=>{ if(e.closest('canvas,svg,.stars,.lg-me,.st-pip')) return; let own=false;""","""root.querySelectorAll('*').forEach(e=>{ if(e._tz!==undefined) return; /* v224 */ if(e.closest('canvas,svg,.stars,.lg-me,.st-pip')) return; let own=false;""")

# --- 끝: 스타일 · 스크립트 ---
import os
css=open(W+'patch/v224.css',encoding='utf-8').read() if os.path.exists(W+'patch/v224.css') else ''
js=''.join(open(W+'patch/'+f,encoding='utf-8').read()+'\n' for f in ['v224_ui.js','v224_type.js','v224_vt.js'] if os.path.exists(W+'patch/'+f))
R("""<script>/* v171: 홈 화면이 한가할 때""","""<style>\n"""+css+"""</style>\n<script>\n"""+js+"""</script>\n<script>/* v171: 홈 화면이 한가할 때""")
open(F,'w',encoding='utf-8').write(s); print('ok6',len(s))
