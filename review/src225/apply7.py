# v225: 통산 기록 순간 연출(경기 중 골 카드 2단계 · 경기 전 예고 · 기록 화면) + 장면 전환(허브 · 경기 · 결과)
W='/home/claude/star-player/.work/'; F='/home/claude/star-player.html'; s=open(F,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:170]); s=s.replace(a,b)

# --- ① 경기 중: 기록이 걸린 골·도움이면 골 카드에 기록을 얹음 ---
R(""":(aName?`도움 ${aName}`:''),pl:scorer}; } }catch(e){} /* v184:""",""":(aName?`도움 ${aName}`:''),pl:scorer}; try{ mileCard(ast); }catch(e9){} /* v225 */ } }catch(e){} /* v184:""")
R("""  M.freeze=2.6; M.restart=()=>kickoff(1-team); try{ sideEvt(team,'joy',3.6);""","""  M.freeze=2.6; M.restart=()=>kickoff(1-team); try{ mileHold(scorer); }catch(e9){} /* v225: 기록 카드는 길어서 멈춤·다시보기를 그만큼 뒤로 */ try{ sideEvt(team,'joy',3.6);""")
# 멈춤이 끝나면(눌러서 넘긴 경우 포함) 기록 카드도 바로 걷음
R("""M.freeze-=dtReal; if(M.freeze<=0){ if(M.trans) transFinish();""","""M.freeze-=dtReal; if(M.freeze<=0){ if(M.gcard&&M.gcard.mile) M.gcard.t=Math.min(M.gcard.t,0.25); /* v225 */ if(M.trans) transFinish();""")

# --- ② 골 카드 그리기: 큰 글자를 따로 떼어 두 번 쓸 수 있게(GOAL! → 기록 이름), 기록이면 머리표 + 색종이 ---
i0=s.index("function drawGoalCard(ctx,cw,ch,g){"); i1=s.index("\nfunction drawSkCut(",i0); old=s[i0:i1]
a0=old.index("  ctx.save(); const ch2=[...g.word], fs="); a1=old.index("  if(tt>0.25){ const k=Math.min(1,(tt-0.25)/0.18)")
wordblk=old[a0:a1]; panel=old[a1:]
assert "cy=Math.round(LDs?ch*0.2:ch*0.61), x0=cw/2-tw/2;" in wordblk and wordblk.count("g.col")==2 and wordblk.count("g.word")==1, 'word block changed'
wb=wordblk.replace("  ctx.save(); const ch2=[...g.word], fs=Math.round(Math.min(LDs?ch*0.17:cw*0.15,70)); ctx.font=`${fs}px \"Black Han Sans\",\"Noto Sans KR\",sans-serif`; ctx.textBaseline='middle'; ctx.textAlign='left';\n  const gap=fs*0.03, ws=ch2.map(c=>ctx.measureText(c).width), tw=ws.reduce((a,b)=>a+b,0)+gap*(ch2.length-1), cy=Math.round(LDs?ch*0.2:ch*0.61), x0=cw/2-tw/2;",
 "  const word=(wd,tt,oK,col,rec)=>{ const ch2=[...wd]; let fs=Math.round(Math.min(LDs?ch*0.17:cw*0.15,70)); const FF='\"Black Han Sans\",\"Noto Sans KR\",sans-serif'; ctx.font=`${fs}px ${FF}`; ctx.textBaseline='middle'; ctx.textAlign='left';\n  let gap=fs*0.03, ws=ch2.map(c=>ctx.measureText(c).width), tw=ws.reduce((a,b)=>a+b,0)+gap*(ch2.length-1); if(tw>cw*0.84){ fs=Math.floor(fs*cw*0.84/tw); ctx.font=`${fs}px ${FF}`; gap=fs*0.03; ws=ch2.map(c=>ctx.measureText(c).width); tw=ws.reduce((a,b)=>a+b,0)+gap*(ch2.length-1); } const x0=cw/2-tw/2;")
assert wb!=wordblk,'word head not replaced'
wb=wb.replace("g.col","col")
assert "gr.addColorStop(0,'#fffbe0'); gr.addColorStop(0.5,col); gr.addColorStop(1,'#a85f00');" in wb
wb=wb.replace("gr.addColorStop(0,'#fffbe0'); gr.addColorStop(0.5,col); gr.addColorStop(1,'#a85f00');","gr.addColorStop(0,rec?'#ffffff':'#fffbe0'); gr.addColorStop(0.5,col); gr.addColorStop(1,rec?'#c98a00':'#a85f00');")
head=old[:a0]
assert head.rstrip().endswith("oK=tt>T-0.25?(tt-(T-0.25))/0.25:0;"), head[-120:]
new=head+"""  const ML=g.mile||null, S1=1.25, cy=Math.round(LDs?ch*0.2:ch*0.61); /* v225: 기록이 걸린 골은 1.25초 뒤 큰 글자가 기록 이름으로 바뀜 */
  ctx.save();
"""+wb+"""    if(rec){ const k=Math.max(0,Math.min(1,tt/0.2)), e=1-Math.pow(1-k,3), lb='기록 달성', f2=Math.max(12,Math.round(fs*0.26)); ctx.save(); ctx.globalAlpha=(1-oK)*e; ctx.font=`${f2}px ${FF}`; ctx.textAlign='center'; const lw=ctx.measureText(lb).width+f2*1.5, lh=Math.round(f2*1.7), lx=Math.round(Math.min(cw-lw-6,cw/2+Math.max(tw+fs*1.6,cw*0.5)*0.4-lw)+(1-e)*16), ly=Math.round(cy+fs*0.62-lh/2); /* 띠 아랫줄 오른쪽 끝에 걸침 — 위쪽은 점수판, 가운데 아래는 내 선수 이름표 자리 */ ctx.fillStyle='#ffd84d'; ctx.beginPath(); ctx.moveTo(lx+lh*0.3,ly); ctx.lineTo(lx+lw,ly); ctx.lineTo(lx+lw-lh*0.3,ly+lh); ctx.lineTo(lx,ly+lh); ctx.closePath(); ctx.fill(); ctx.fillStyle='#241800'; ctx.fillText(lb,lx+lw/2,ly+lh/2+1); ctx.restore(); } };
  if(!ML) word(g.word,tt,oK,g.col,false);
  else if(tt<S1) word(g.word,tt,tt>S1-0.16?(tt-(S1-0.16))/0.16:0,g.col,false);
  else { if(!ML.f){ ML.f=1; try{ mileFx(); }catch(e){} } word(ML.w,tt-S1,oK,'#ffd84d',true); }
"""+panel.rstrip()
# 색종이: 판 뒤, 글자 뒤가 아니라 맨 위에 얇게
assert new.rstrip().endswith("ctx.restore(); }\n  ctx.restore(); }"), new[-160:]
new=new.rstrip()[:-len("  ctx.restore(); }")]+"""  if(ML&&tt>=S1){ const t2=tt-S1, N=LDs?44:32, fr=v=>v-Math.floor(v), CL=['#ffd84d','#ffffff','#7fe0c2','#ffe9a0']; for(let i=0;i<N;i++){ const r1=fr(Math.sin(i*12.9898)*43758.5453), r2=fr(Math.sin(i*78.233)*12543.21), r3=fr(Math.sin(i*39.425)*9431.7), tl=t2-r3*0.55; if(tl<=0) continue; const x=cw*(0.06+0.88*r1)+Math.sin(tl*3+i)*12, y=-8+tl*ch*(0.3+0.26*r2)+tl*tl*ch*0.07; if(y>ch+8) continue; ctx.save(); ctx.globalAlpha=Math.min(1,tl*5)*(1-oK)*0.92; ctx.fillStyle=CL[i%4]; ctx.translate(x,y); ctx.rotate(tl*(2.5+r2*5)+i); const w=6+r1*5, h=1.5+(2.5+r2*3)*Math.abs(Math.cos(tl*5+i)); ctx.fillRect(-w/2,-h/2,w,h); ctx.restore(); } }
  ctx.restore(); }"""
s=s[:i0]+new+s[i1:]

# --- ③ 경기 준비 창: 기록 예고 줄 ---
R("""<b>${DS(1).atk}</b></div>`:''}
          <button type="button" class="btn lu-oppbtn" id="lu-opp">""","""<b>${DS(1).atk}</b></div>`:''}${mileRow()}
          <button type="button" class="btn lu-oppbtn" id="lu-opp">""")

# --- ④ 커리어 › 기록 › 연대기: 통산 기록을 경기 중 카드와 같은 기준으로(대표팀 골 포함 · 10·25호 골과 도움 기록 추가) + 맨 위에 다음 기록 ---
R("""    GM.forEach(k=>{ if(g0<k&&g>=k) E.push({...at,ic:'goal',t:`통산 ${k}호 골`,d:`vs ${nm(m.opp)}`,big:k>=100}); });\n""","""""")
R("""    if(AM.includes(apps)) E.push({...at,ic:'calendar',t:`통산 ${apps}경기 출전`,d:nm(m.club)}); });""","""  });
  try{ mileLog().forEach(x=>E.push({s:x.s,r:x.r,ic:x.k==='g'?'goal':x.k==='a'?'handshake':'calendar',t:MILE_LB[x.k](x.m),d:x.k==='p'?nm(x.club):`vs ${nm(x.opp)}`,big:x.k==='g'&&x.m>=100})); }catch(e9){} /* v225: 통산 기록은 경기 중 기록 카드·결과 소식과 같은 계산(통산 수치에서 거슬러 올라감) */""")
R("""function chronHTML(){ const E=chronicle(); if(!E.length) return '<p class="muted">프로 데뷔부터 쌓임.</p>';""","""function chronHTML(){ const E=chronicle(); if(!E.length) return '<p class="muted">프로 데뷔부터 쌓임.</p>'; const nx9=mileSoon(2,true); /* v225 */""")
R("""  return `<div class="chr">${Object.keys(by).sort((a,b)=>b-a).map(s=>`<div class="chr-s">""","""  return `<div class="chr">${nx9?`<div class="ml-n">${luc('medal',16)}<span>다음 기록</span><b>${esc(nx9)}</b></div>`:''}${Object.keys(by).sort((a,b)=>b-a).map(s=>`<div class="chr-s">""")
# 가로 화면 자동 탭: 숨겨 둔 칸(커리어 상세 묶음)을 탭으로 세지 않음 — 커리어 기록 오른쪽에 빈 '발자취' 탭이 생기고 시즌 요약 칸이 눌리던 것
R("""const kids=[...col.children].filter(k=>!k.classList.contains('hero')&&!k.hasAttribute('data-pin')); if(kids.length<2||""","""const kids=[...col.children].filter(k=>!k.classList.contains('hero')&&!k.hasAttribute('data-pin')&&!k.hidden); if(kids.length<2||""")

# --- ⑤ 결과 화면 소식: 기준·말을 경기 중 카드와 같게 + 도움 기록 ---
R("""  [10,25,50,100,150,200,300,400].forEach(m=>{ if(pre.cg<m&&(c.goals||0)>=m&&m>1) add(90,'🏅',`${nm}, 커리어 ${m}골 돌파`,`${p.age}세 · 통산 ${c.goals}골`,'"숫자가 증명하는 선수."','해설'); });""","""  MILE.g.forEach(m=>{ if(pre.cg<m&&(c.goals||0)>=m&&m>1) add(90,'🏅',`${nm}, 통산 ${m}호 골`,`${p.age}세 · 통산 ${c.goals}골`,'"숫자가 증명하는 선수."','해설'); });
  MILE.a.forEach(m=>{ if(pre.ca!=null&&pre.ca<m&&(c.assists||0)>=m) add(88,'🎯',`${nm}, 통산 ${m}도움`,`${p.age}세 · 통산 ${c.assists}도움`,'"골만큼 값진 패스."','감독'); }); /* v225 */""")
R("""  [50,100,200,300,500].forEach(m=>{ if(pre.apps<m&&(c.apps||0)>=m) add(78,'🏟️',`프로 ${m}경기 출전`,""","""  MILE.p.forEach(m=>{ if(pre.apps<m&&(c.apps||0)>=m) add(78,'🏟️',`통산 ${m}경기 출전`,""")
R("""return {xp:p.xp||0,lv:p.level,cg:c.goals||0,apps:c.apps||0,""","""return {xp:p.xp||0,lv:p.level,cg:c.goals||0,ca:c.assists||0,apps:c.apps||0,""")

# --- ⑥ 이어하기 화면 예고에도 가까운 통산 기록 ---
R("""  const need=xpNeed(p.level), left=need-Math.max(0,Math.round(p.xp||0)); if(left>0&&left<=need*0.12) L.push([1.5,`Lv.${p.level+1}까지 XP ${left.toLocaleString()}`]);""","""  try{ const mt=mileSoon(2); if(mt&&!L.some(x=>/통산 \\d+골까지/.test(x[1]))) L.push([/^1|오늘/.test(mt)?1.1:2.1,mt]); }catch(e9){} /* v225 */
  const need=xpNeed(p.level), left=need-Math.max(0,Math.round(p.xp||0)); if(left>0&&left<=need*0.12) L.push([1.5,`Lv.${p.level+1}까지 XP ${left.toLocaleString()}`]);""")

# --- ⑦ 장면 전환: 붙들어 둔 허브 화면도 가로 배치를 유지(그 규칙이 :not([hidden])에만 걸려 있음) ---
R("""#screen-hub:not([hidden]){display:grid;""","""#screen-hub:not([hidden]),#screen-hub.sc-hold{display:grid;""")

# --- 끝: 스타일 · 스크립트 ---
css=open(W+'patch/v225.css',encoding='utf-8').read()
js=''.join(open(W+'patch/'+f,encoding='utf-8').read()+'\n' for f in ['v225_mile.js','v225_scene.js'])
R("""<script>/* v171: 홈 화면이 한가할 때""","""<style>\n"""+css+"""</style>\n<script>\n"""+js+"""</script>\n<script>/* v171: 홈 화면이 한가할 때""")
open(F,'w',encoding='utf-8').write(s); print('ok7',len(s))
