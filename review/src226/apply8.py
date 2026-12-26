# v226: 큰 경기 분위기 — 입장 때 본부석 카드섹션 · 걸어 나오는 길 위 종이 꽃가루
W='/home/claude/star-player/.work/'; F='/home/claude/star-player.html'; s=open(F,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:170]); s=s.replace(a,b)

# ① 한 스탠드의 관중을 다 그린 뒤 그 위에 카드를 얹음(큰 경기가 아니면 C.bg가 없어 건너뜀)
R("""if(u) g.drawImage(u,p.x-14+_fx,p.y-(_fp>=2&&_fp<=4?35:40)+_fy); } }
  J.n+=k; if(J.i<P.length) return; if(L.shade){""","""if(u) g.drawImage(u,p.x-14+_fx,p.y-(_fp>=2&&_fp<=4?35:40)+_fy); } }
  J.n+=k; if(J.i<P.length) return; if(C.bg&&L.SL&&L.SL.length) bigCards(g,L,J,C); /* v226: 카드섹션 */ if(L.shade){""")
# 본부석의 모든 자리(빈 자리 포함)를 적어 둠 — 카드섹션은 빈 자리 없이 채움
R("""  if(seat||bench) for(let r=0;r<NR;r++) for(let m=s0+0.6;m<s1-0.4;m+=PIT*FS){ if(inAisle(m)||(cloth&&m>cloth[0]-0.7&&m<cloth[1]+0.7&&r>=cloth[2]&&r<cloth[3])) continue;""","""  const SL=[]; /* v226 */
  if(seat||bench) for(let r=0;r<NR;r++) for(let m=s0+0.6;m<s1-0.4;m+=PIT*FS){ if(inAisle(m)||(cloth&&m>cloth[0]-0.7&&m<cloth[1]+0.7&&r>=cloth[2]&&r<cloth[3])) continue; if(seat&&o.side==='W'){ const g9=ground(r,m); SL.push(g9[0],g9[1],r,o.LD?-m:m); }""")
R("""mir:V==='L',c,g:cg,b,gb:bgx,bg,P,w,h,fl,""","""mir:V==='L',c,g:cg,b,gb:bgx,bg,P,SL,NR,w,h,fl,""")
# ② 카드가 올라오고 내려가는 동안은 관중 판을 1초 12장으로(입장·경기장 소개 중에는 원래 5장)
R("""const hot=C.on||w-C.gat<2.4||w-C.off<3.6||C.tens>0.25||!!chantBeat(w), fps=liveLite()||M.introT>0?5:hot?12:8,""","""const tf9=!!(C.bg&&w<C.bg.hot), hot=tf9||C.on||w-C.gat<2.4||w-C.off<3.6||C.tens>0.25||!!chantBeat(w), fps=liveLite()||(M.introT>0&&!tf9)?5:hot?12:8,""")
# ③ 입장 장면: 앞에 카드섹션 구간(1.7초)을 붙이고 본부석에서 선수 쪽으로 내려옴
R("""M.freeze=Math.max(M.freeze||0,T+0.6); M.introT=2.6; woPlace(w); M.cam.x=w.cx; M.cam.y=w.cy;""","""try{ bigWalk(w); }catch(e9){} /* v226 */ M.freeze=Math.max(M.freeze||0,w.T+0.6); M.introT=2.6; woPlace(w); M.cam.x=w.cx; M.cam.y=w.cy; if(w.pre) M.cam.z=w.z;""")
R("""function woPlace(w){ const t=w.t; for(const o of w.L){""","""function woPlace(w){ const t=Math.max(0,w.t-(w.pre||0)); for(const o of w.L){""")
R("""vx:w.v,vy:0,fx:1,fy:0}; } w.cx=4.6+w.v*t*0.56; }""","""vx:w.v,vy:0,fx:1,fy:0}; } w.cx=4.6+w.v*t*0.56; if(w.pre){ const k=Math.min(1,Math.max(0,(w.t-w.pre*0.7)/1.2)), e=k*k*(3-2*k); w.cx=w.sx+(w.cx-w.sx)*e; w.z=w.sz+(w.z1-w.sz)*e; if(w.t<w.pre) for(const o of w.L){ if(o.w) o.w.vx=0; } /* 카드섹션 동안은 터치라인에 서서 기다림(제자리걸음 아님) */ const c9=document.getElementById('wo-cap'), dn=w.t<w.pre+0.3; if(c9&&c9._dn!==dn){ c9._dn=dn; const pt=dn&&!isLand(); c9.style.transition='transform .3s, background-color .3s, box-shadow .3s'; c9.style.transform=dn?'translateY(24px)':''; c9.style.backgroundColor=pt?'rgba(4,6,11,.64)':''; c9.style.boxShadow=pt?'0 0 0 8px rgba(4,6,11,.64)':''; } /* 본부석을 비추는 동안은 이름 띠를 조금 내림 — 터치라인에 선 선수와 겹침. 세로 화면은 이름 띠가 본부석(흰 카드 · 노란 걸개) 위에 놓여 글자가 묻힘 → 그동안만 어두운 띠를 깖 */ } /* v226 */ }""")
R("""function woEnd(quiet){ const w=M.wo; if(!w) return; M.wo=null;""","""function woEnd(quiet){ const w=M.wo; if(!w) return; M.wo=null; try{ bigWalkEnd(w,quiet); }catch(e9){} /* v226 */""")

# ④ 화면이 터치라인 밖 7m(기울인 가로 화면은 15m)까지만 나가게 묶여 있음 → 카드섹션을 비추는 입장 장면 동안만 22m(27m)까지
R("""let camx=cc(M.cam.x,vw/M.cam.ppm/2-(TL?15:7),""","""let camx=cc(M.cam.x,vw/M.cam.ppm/2-(M.wo&&M.wo.pre?(TL?27:22):TL?15:7),""")

js=open(W+'patch/v226_big.js',encoding='utf-8').read()
# ⑤ 입장 때 내린 종이 꽃가루는 바닥에 12초만 남김(골 꽃가루는 26초 그대로) — 킥오프 뒤 몇 초 동안만 잔디 위에 보이고 사라짐
R("""if(p.z<=0&&p.vz<0){ p.z=0; p.g=1; p.t=0; }""","""if(p.z<=0&&p.vz<0){ p.z=0; p.g=1; p.t=p.wk?14:0; /* v226 */ }""")
R("""<script>/* v171: 홈 화면이 한가할 때""","""<script>\n"""+js+"""</script>\n<script>/* v171: 홈 화면이 한가할 때""")
open(F,'w',encoding='utf-8').write(s); print('ok8',len(s))
