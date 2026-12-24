# v217 터치라인 사람들 묶음: 픽셀랩 시트 → 다듬기 → 한 장(side.png) + 자리표(side_ix.js)
#   심판 카드·휘슬·손짓 / 부심 / 감독 / 벤치 / 벤치 지붕·천막 / 선수 주저앉기·악수 / 키퍼 기쁨·실망 / 우비 관중·우산
# 자리표 한 칸 = [x,y,w,h,ox,oy] · ox,oy = 그림 왼쪽 위가 사람 중심(발은 중심에서 45칸 아래)에서 떨어진 칸
import json,os,sys,colorsys
from collections import Counter,deque
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/'; CH={}
def sheet(n):
    if n not in CH: CH[n]=Image.open(D+n+'.png').convert('RGBA')
    return CH[n]
def cell(n,cs,cols,i,ch=None):
    ch=ch or cs; c,r=i%cols,i//cols; return sheet(n).crop((c*cs,r*ch,c*cs+cs,r*ch+ch))
hsv=lambda c:colorsys.rgb_to_hsv(c[0]/255,c[1]/255,c[2]/255)
def comps(im,ok=lambda c:c[3]>0):
    px=im.load(); w,h=im.size; seen=set(); out=[]
    for y in range(h):
        for x in range(w):
            if (x,y) in seen or not ok(px[x,y]): continue
            q=deque([(x,y)]); seen.add((x,y)); L=[]
            while q:
                a,b=q.popleft(); L.append((a,b))
                for i in (-1,0,1):
                    for j in (-1,0,1):
                        n=(a+i,b+j)
                        if 0<=n[0]<w and 0<=n[1]<h and n not in seen and ok(px[n]): seen.add(n); q.append(n)
            out.append(L)
    return sorted(out,key=len,reverse=True)
def dust(im,least=14): # 떨어져 나온 점 지우기
    px=im.load()
    for L in comps(im)[1:]:
        if len(L)<least:
            for p in L: px[p]=(0,0,0,0)
    return im
F=[] # (이름, 색 묶음, [그림, 중심x, 중심y])
def add(name,pal,frames): F.append([name,pal,frames])
def take(n,cs,cols,ids,ch=None,cy=None,fix=None):
    out=[]
    for k,i in enumerate(ids):
        im=dust(cell(n,cs,cols,i,ch)); out.append([im,cs/2,(cy if cy is not None else (ch or cs)/2)+(fix[k] if fix else 0)])
    return out
# --- 주심: 카드(남·남동·동·북동·북), 휘슬(팔 들기), 가리키기 ---
R='ref'
add('r.card.s',R,take('ref_card',132,7,[1,3,4,5,7]))
add('r.card.se',R,take('sub2',132,7,[25,26,28,29,31]))
add('r.card.e',R,take('ref_card',132,7,[17,18,19,20,23]))
add('r.card.ne',R,take('ref_card_n',132,7,[1,2,3,4,7]))
add('r.card.n',R,take('ref_card_n',132,7,[8,10,11,12,13]))
add('r.whistle.s',R,take('ar_run',132,7,[25,26,27,28,29]))
add('r.whistle.e',R,take('ar_run',132,7,[33,34,35,36,37]))
add('r.whistle.n',R,take('ar_run',132,7,[41,42,43,44,45]))
add('r.point.e',R,take('ref_point',132,7,[1,2,3,4]))
# --- 부심: 서기(8방향 중 5), 달리기, 기 들기, 기로 옆 가리키기 ---
A='ar'
for d,i in (('s',0),('se',1),('e',2),('ne',3),('n',4)): add('a.idle.'+d,A,take('ar_rot',96,8,[i]))
add('a.run.e',A,take('ar_run',132,7,range(0,8))); add('a.run.n',A,take('ar_run',132,7,range(8,16))); add('a.run.s',A,take('ar_run',132,7,range(16,24)))
up=take('ar_up2',132,4,[1,2,3,4,5,6,7],184,92+20)
for im,cx,cy in up: # 휘두른 자국(흰 붓질) 지우기: 몸통 밖의 흰 점
    px=im.load(); w,h=im.size; top=int(cy)-28
    for y in range(h):
        for x in range(w):
            r,g,b,a=px[x,y]
            if a and min(r,g,b)>150 and max(r,g,b)-min(r,g,b)<40 and (y<top or x<cx-20): px[x,y]=(0,0,0,0)
    dust(im,30)
add('a.up.s',A,up)
add('a.up.n',A,take('ar_flag',132,7,[9,10,11,12,13,14])); add('a.up.e',A,take('ar_flag',132,7,[17,18,19,20,21,23]))
add('a.side.s',A,take('ar_flag',132,7,[1,2,3],None,None,[1,3,5])); add('a.side.n',A,take('ar_flag',132,7,[33,34,35,36,37,39]))
# --- 감독 둘: m 코트 · k 운동복 ---
for t,row,wk,rot in (('m',0,0,16),('k',4,8,19)):
    add(t+'.watch.s',t,take('mgr',124,8,[row*8+i for i in (2,3,4,5,6,7)]))
    add(t+'.shout.s',t,take('mgr',124,8,[row*8+8+i for i in (1,2,3,4,5,6,7)]))
    add(t+'.joy.s',t,take('mgr',124,8,[row*8+16+i for i in (1,2,3,4,5,6,7)]))
    add(t+'.ohno.s',t,take('mgr',124,8,[row*8+24+i for i in (2,3,4,5,6,7)]))
    add(t+'.walk.e',t,take('mgr_walk',128,7,range(wk,wk+8),None,None,[0]*8 if t=='m' else [2]*8))
    for j,d in enumerate(('s','se','e')): add(t+'.idle.'+d,t,take('mgr_walk',128,7,[rot+j],None,80 if t=='m' else 80))
# --- 벤치 선수: c 롱패딩 · j 점퍼 · b 조끼 ---
for t,i in (('c',0),('j',2),('b',4)):
    add(t+'.seat.s',t,take('sub_seat',96,6,[i])); add(t+'.seat.se',t,take('sub_seat',96,6,[i+1]))
add('c.joy.s','c',take('sub1',124,8,range(9,16))); add('j.joy.s','j',take('sub1',124,8,range(25,32))); add('b.joy.s','b',take('sub2',132,7,range(9,16)))
add('c.ohno.s','c',take('sub_ohno',132,6,[1,2,3,5],None,70)); add('j.ohno.s','j',take('sub_ohno',132,6,[7,8,9,11],None,70)); add('b.ohno.s','b',take('sub_ohno',132,6,[13,14,15,17]))
add('b.run.e','b',take('sub2',132,7,range(16,24))); add('b.idle.s','b',take('sub2',132,7,[8]))
# --- 선수: 주저앉기(남) · 악수(동) ---
for t,r,ids,cy in (('p0',0,[1,2,3,4,5],64),('p1',1,[1,2,3,4,5,6],64),('p2',2,[1,2,3,4,5],66),('p3',3,[1,2,3,4,5,6],66)): add(t+'.slump.s',t,take('slump',128,8,[r*8+i for i in ids],None,cy))
for t,r,ids,cy in (('p0',0,[1,2,3,4,5],66),('p1',1,[1,2,3,4,5],66),('p2',2,[1,2,3,4,5],70),('p3',3,[1,2,2,1,2],70)): add(t+'.shake.e',t,take('shake',132,6,[r*6+i for i in ids],None,cy))
add('g.celebrate.s','g',take('gk_ft',128,8,[1,2,3,4,5,6,7])); add('g.dejected.s','g',take('gk_ft',128,8,[9,10,11,12,13]))
# --- 카드 자리: 손에 든 노란 카드의 가운데(경기에서는 그 자리에 노랑·빨강 카드를 또렷하게 그림) ---
CARD={}
for n,p,fr in F:
    if '.card.' not in n: continue
    L=[]
    for im,cx,cy in fr:
        def yel(c):
            if not c[3]: return False
            h,s,v=hsv(c); return 32<=h*360<=62 and s>0.78 and v>0.8
        C=[q for q in comps(im,yel) if len(q)>=4]
        if not C: L.append(0); continue
        q=C[0]; xs=[a for a,b in q]; ys=[b for a,b in q]; L.append([round((min(xs)+max(xs))/2-cx+0.5),round((min(ys)+max(ys))/2-cy+0.5)])
        px=im.load()
        for a,b in q: px[a,b]=(236,172,120,255) if len(q)<10 else (0,0,0,0)
    CARD[n.split('.')[2]]=L
print('카드 자리',CARD)
# --- 색 줄이기: 사람마다 색 묶음 하나(장마다 조금씩 다른 색 때문에 일렁이고 용량이 커지는 것) ---
def quant(frames,k):
    cnt=Counter(c[:3] for im,_,_ in frames for c in im.get_flattened_data() if c[3])
    reps=[]; mp={}; T0=11
    def dd(a,b): return ((a[0]-b[0])*0.6)**2+(a[1]-b[1])**2+((a[2]-b[2])*0.5)**2
    for c,n in cnt.most_common():
        if max(c)<20: mp[c]=(8,9,14); continue
        best=min(reps,key=lambda r:dd(c,r),default=None); bd=dd(c,best) if best else 1e9
        T=T0 if len(reps)<k*0.6 else T0*1.7 if len(reps)<k*0.85 else T0*2.6 if len(reps)<k else 1e9
        if bd<T*T or len(reps)>=k: mp[c]=best
        else: reps.append(c); mp[c]=c
    for im,_,_ in frames: im.putdata([mp[c[:3]]+(255,) if c[3] else (0,0,0,0) for c in im.get_flattened_data()])
    return len(reps)
G={}
for n,p,fr in F: G.setdefault(p,[]).extend(fr)
for p,fr in G.items(): print(p,'장',len(fr),'색',quant(fr,64 if p in('m','k','j','b','ar') else 52),end=' · ')
print()
# --- 벤치 지붕 · 천막 ---
def prop(n,k):
    im=sheet(n).copy(); im=im.crop(im.getbbox()); quant([[im,0,0]],k); return im
dug=prop('dugout',40)
tent=prop('tent',30); w,h=tent.size # 천막 다리를 늘림(사람이 지붕 밑에 서도록): 다리 구간의 한 줄을 되풀이
ln=tent.crop((0,74,w,75)); T=Image.new('RGBA',(w,h+30)); T.paste(tent.crop((0,0,w,74)),(0,0)); [T.paste(ln,(0,74+i)) for i in range(30)]; T.paste(tent.crop((0,74,w,h)),(0,104)); tent=T
F.append(['dugout','x',[[dug,dug.width/2,dug.height-45]]]); F.append(['tent','x',[[tent,tent.width/2,tent.height-45]]])
# --- 잘라서 한 장에 담기 (같은 그림은 한 번) ---
cells=[]; uniq={}
for n,p,fr in F:
    for i,(im,cx,cy) in enumerate(fr):
        bb=im.getbbox(); cut=im.crop(bb); k=(cut.size,cut.tobytes()); u=uniq.setdefault(k,dict(im=cut)); cells.append((n,i,u,round(bb[0]-cx),round(bb[1]-cy)))
AW=1024; x=y=rh=0; U=sorted(uniq.values(),key=lambda u:(-u['im'].height,-u['im'].width))
for u in U:
    w,h=u['im'].size
    if x+w>AW: x=0; y+=rh; rh=0
    u['x'],u['y']=x,y; x+=w; rh=max(rh,h)
AT=Image.new('RGBA',(AW,y+rh)); [AT.paste(u['im'],(u['x'],u['y'])) for u in U]
AT.save(D+'side_atlas.png'); AT.save(D+'side.webp','WEBP',lossless=True,quality=100,method=6)
IX={}
for n,i,u,ox,oy in cells: IX.setdefault(n,[]).append([u['x'],u['y'],u['im'].width,u['im'].height,ox,oy])
open(D+'side_ix.js','w').write('const SIDE_IX='+json.dumps(IX,separators=(',',':'))+', CARD_AT='+json.dumps(CARD,separators=(',',':'))+';')
print('칸',len(cells),'그림',len(U),'크기',AT.size,'webp',os.path.getsize(D+'side.webp')//1024,'KB','자리표',os.path.getsize(D+'side_ix.js')//1024,'KB')
