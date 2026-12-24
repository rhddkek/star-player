# 관중 그림 묶음: 픽셀랩 시트 → 열쇠색(유니폼=자홍 단계, 목도리=초록 단계)으로 통일 → 잘라서 한 장(atlas.png) + 자리표(atlas.json)
import json,sys,os,colorsys
from collections import Counter,deque
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/'
# 시트: 파일, 칸 크기, 열 수, 행 = (사람, 방향, 동작)
def rows5(a,b): return [(p,d,an) for p in (a,b) for d,an in (('w','cheer'),('s','cheer'),('n','cheer'),('w','sit'),('s','sit'))]
def rows3(*ps): return [(p,d,'ohno') for p in ps for d in ('w','s','n')]
SH=[('BC.png',44,9,rows5('B','C')),('DE.png',48,9,rows5('D','E')),('FG.png',44,9,rows5('F','G')),('HI.png',44,9,rows5('H','I')),('JK.png',48,9,rows5('J','K')),('LA.png',44,9,rows5('L','A')),
    ('ohAE.png',48,7,rows3('A','B','C','D','E')),('ohFI.png',44,7,rows3('F','G','H','I')),('ohJL.png',48,7,rows3('J','L')),
    ('NM.png',48,9,rows5('N','M')),('ohNM.png',48,7,rows3('N','M')),('DR.png',48,9,[('R','w','drum'),('R','s','drum'),('R','n','drum')])]
FANS=[f for f in 'ABCDEFGHIJLNM']
SHADOW={'A':[(69,69,81)]}
raw={}
for fn,cs,cols,rows in SH:
    if not os.path.exists(D+fn): print('없음',fn); continue
    im=Image.open(D+fn).convert('RGBA')
    for r,(p,d,an) in enumerate(rows):
        if p=='K': continue
        for c in range(cols):
            raw.setdefault((p,d,an),[]).append(im.crop((c*cs,r*cs,c*cs+cs,r*cs+cs)))
def near(a,b,t): return abs(a[0]-b[0])+abs(a[1]-b[1])+abs(a[2]-b[2])<=t
def clean(im,p):
    px=im.load(); w,h=im.size
    for y in range(h):
        for x in range(w):
            c=px[x,y]
            if c[3] and any(near(c,s,14) for s in SHADOW.get(p,[])): px[x,y]=(0,0,0,0)
    # 떨어진 점 제거: 가장 큰 덩어리 + 가까운 12칸 이상 덩어리만
    seen={}; comps=[]
    for y in range(h):
        for x in range(w):
            if px[x,y][3] and (x,y) not in seen:
                q=deque([(x,y)]); seen[(x,y)]=1; L=[]
                while q:
                    a,b=q.popleft(); L.append((a,b))
                    for i in (-1,0,1):
                        for j in (-1,0,1):
                            n=(a+i,b+j)
                            if 0<=n[0]<w and 0<=n[1]<h and n not in seen and px[n[0],n[1]][3]: seen[n]=1; q.append(n)
                comps.append(L)
    comps.sort(key=len,reverse=True)
    for L in comps[1:]:
        if len(L)<12:
            for a,b in L: px[a,b]=(0,0,0,0)
    return im
def fam(c,p):
    r,g,b=c[:3]; h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255); h*=360
    if v<0.17: return None
    if s>0.42 and 284<=h<=353: return 'S'
    if s>0.38 and 74<=h<=166 and p not in 'JRMGL': return 'C'
    return None
lum=lambda c:0.3*c[0]+0.59*c[1]+0.11*c[2]
def hsv(c): h,s0,v=colorsys.rgb_to_hsv(c[0]/255,c[1]/255,c[2]/255); return h*360,s0,v
def ishair(p,c):
    h,s0,v=hsv(c)
    if p=='E': return 38<=h<=52 and s0>0.4 and v>0.25
    if p=='J': return 2<=h<=17 and s0>0.8 and v>0.3
    if p=='B': return (h<=31 or h>=354) and s0>=0.63 and 0.25<v<0.86
    if p=='L': return (h<=23 or h>=354) and s0>=0.585 and 0.22<v<0.76
    return False
def hairkey(p,frames):
    # 머리카락 자리(파랑 단계) — 경기에서 검정·갈색 등으로 바꿔 칠함. E는 바지도 같은 색이라 옷(자홍)보다 위에 있는 것만
    cnt=Counter(c[:3] for im in frames for c in im.getdata() if c[3] and ishair(p,c[:3]))
    if not cnt: return
    base=max(cnt,key=lambda c:cnt[c]*(1 if lum(c)>30 else 0.3)); bl=lum(base)
    for im in frames:
        px=im.load(); ys=min([y for y in range(im.height) for x in range(im.width) if px[x,y][3] and fam(px[x,y],p)=='S'] or [99])
        for y in range(im.height):
            for x in range(im.width):
                c=px[x,y]
                if c[3] and ishair(p,c[:3]) and (p!='E' or y<ys+3):
                    f=min(1.45,max(0.34,lum(c)/bl)); q=min([0.36,0.5,0.62,0.74,0.87,1.0,1.18,1.4],key=lambda z:abs(z-f)); px[x,y]=(0,0,round(q*170),255)
iskey=lambda c:(c[1]==0 and c[0]==c[2] and c[0]>30) or (c[0]==0 and c[2]==0 and c[1]>30) or (c[0]==0 and c[1]==0 and c[2]>30)
def quant(p,frames):
    hairkey(p,frames)
    cnt=Counter()
    for im in frames:
        for c in im.getdata():
            if c[3]: cnt[c[:3]]+=1
    mp={}
    for F in 'SC':
        cs={c:n for c,n in cnt.items() if fam(c,p)==F}
        if not cs: continue
        # 기준 = 가장 많이 쓰인 밝은 색
        base=max(cs,key=lambda c:cs[c]*(1 if lum(c)>40 else 0.3)); bl=lum(base)
        for c in cs:
            f=lum(c)/bl; f=min(1.45,max(0.34,f)); q=min([0.36,0.5,0.62,0.74,0.87,1.0,1.18,1.4],key=lambda z:abs(z-f)); v=round(q*170); mp[c]=(v,0,v) if F=='S' else (0,v,0)
    for c in cnt:
        if iskey(c): mp[c]=c
    rest={c:n for c,n in cnt.items() if c not in mp}
    reps=[]
    for c,n in sorted(rest.items(),key=lambda t:-t[1]):
        best=None; bd=1e9
        for r in reps:
            d=((c[0]-r[0])*0.6)**2+(c[1]-r[1])**2*1.0+((c[2]-r[2])*0.5)**2
            if d<bd: bd=d; best=r
        T=15 if len(reps)<14 else 26 if len(reps)<20 else 60
        if lum(c)<13: mp[c]=(8,9,14); continue
        if best is not None and bd<T*T: mp[c]=best
        else: reps.append(c); mp[c]=c
    # 열쇠색과 헷갈리는 일반 색이 없게
    for c,m in list(mp.items()):
        if c in rest and ((m[1]==0 and m[0]==m[2] and m[0]>30) or (m[0]==0 and m[2]==0 and m[1]>30)): mp[c]=(m[0]+2,m[1]+3,m[2]+1)
    for im in frames:
        px=im.load()
        for y in range(im.height):
            for x in range(im.width):
                c=px[x,y]
                if c[3]: px[x,y]=mp[c[:3]]+(255,)
    return len(reps)
def bbox(im): return im.getbbox()
def getf(p,d,an,i): 
    L=raw.get((p,d,an)); return L[i] if L and i<len(L) else None
OV=json.load(open(D+'pick.json')) if os.path.exists(D+'pick.json') else {}
# 자세 이름 → (동작, 장)  — 방향마다 기본값, pick.json으로 사람별 바꿈
W={'st0':('cheer',0),'st1':('cheer',1),'sit':('sit',4),'cl0':('sit',5),'cl1':('sit',7),'ri':('cheer',3),'c0':('cheer',4),'c1':('cheer',5),'c2':('cheer',6),'c3':('cheer',7),'c4':('cheer',8),'o0':('ohno',4),'o1':('ohno',6),'k0':('ohno',1),'k1':('ohno',2)}
S={'st0':('cheer',0),'st1':('cheer',1),'sit':('sit',3),'cl0':('sit',6),'cl1':('sit',8),'ri':('cheer',3),'c0':('cheer',4),'c1':('cheer',5),'c2':('cheer',6),'c3':('cheer',7),'c4':('cheer',8),'o0':('ohno',4),'o1':('ohno',6)}
N={'st0':('cheer',0),'st1':('cheer',1),'ri':('cheer',3),'c0':('cheer',4),'c1':('cheer',5),'c2':('cheer',6),'c3':('cheer',7),'c4':('cheer',8),'o0':('ohno',4),'o1':('ohno',6)}
DR={'d%d'%i:('drum',i) for i in range(9)}
cells=[]
NAMES=['st0','st1','sit','cl0','cl1','k0','k1','ri','c0','c1','c2','c3','c4','o0','o1']
def diffpx(a,b,top):
    # 위쪽(팔) 차이에서 아래쪽(다리) 차이를 뺀 값: 손뼉 두 장 고르기
    A=a.load(); B=b.load(); h=a.height; bb=a.getbbox(); m=bb[1]+(bb[3]-bb[1])*0.68; u=d=0
    for y in range(h):
        for x in range(a.width):
            if A[x,y]!=B[x,y]:
                if y<m: u+=1
                else: d+=1
    return u-1.4*d
def clappair(p,d):
    L=raw.get((p,d,'sit')); best=None
    for i in range(4,9):
        for j in range(i+1,9):
            v=diffpx(L[i],L[j],0)
            if best is None or v>best[0]: best=(v,i,j)
    return best[1],best[2]
def headtop(im): return im.getbbox()[1]
for p in FANS+['R']:
    fr=[im for (q,d,an),L in raw.items() if q==p for im in L]
    if not fr: continue
    for im in fr: clean(im,p)
    n=quant(p,fr); print(p,'색',n,end=' ')
    for d,PK in (('w',W),('s',S),('n',N)):
        pk=dict(DR if p=='R' else PK)
        if p!='R' and d in 'ws': i,j=clappair(p,d); pk['cl0']=('sit',i); pk['cl1']=('sit',j); pk['sit']=('sit',max((3,4,5),key=lambda k:headtop(raw[(p,d,'sit')][k])))
        pk.update({k:tuple(v) for k,v in OV.get(p+d,{}).items()})
        for name,(an,i) in pk.items():
            im=getf(p,d,an,i); ref=getf(p,d,an,0)
            if im is None: continue
            rb=bbox(ref); gx=(rb[0]+rb[2])/2; gy=rb[3]; bb=bbox(im); cut=im.crop(bb)
            cells.append(dict(p=p,d=d,n=name,im=cut,ox=bb[0]-round(gx),oy=bb[1]-gy))
print()
# 방향마다 띠로 나눠 담음 (경기에서 쓰는 방향만 다시 칠하게) · 같은 그림은 한 번만
AW=512; Y=0; BK={}; allu=[]
for d in 'wsn':
    uniq={}; order=[]
    for c in cells:
        if c['d']!=d: continue
        k=(c['im'].size,c['im'].tobytes())
        if k not in uniq: uniq[k]=dict(im=c['im']); order.append(uniq[k])
        c['u']=uniq[k]
    order.sort(key=lambda u:(-u['im'].height,-u['im'].width)); x=0; y=Y; rh=0
    for u in order:
        w,h=u['im'].size
        if x+w>AW: x=0; y+=rh; rh=0
        u['x'],u['y']=x,y; x+=w; rh=max(rh,h)
    BK[d]=[Y,y+rh-Y]; Y=y+rh; allu+=order
A=Image.new('RGBA',(AW,Y),(0,0,0,0))
for u in allu: A.paste(u['im'],(u['x'],u['y']))
px=list(A.getdata()); cols=Counter(c for c in px if c[3]); print('칸',len(cells),'그림',len(allu),'크기',A.size,'색',len(cols),BK)
LIM=255
if len(cols)>LIM:
    key=[c for c in cols if iskey(c)]; keep=set(key)
    for c,n in cols.most_common():
        if len(keep)>=LIM: break
        keep.add(c)
    nk=[c for c in keep if not iskey(c)]
    m={c:(c if c in keep else min(nk,key=lambda r:(c[0]-r[0])**2*0.36+(c[1]-r[1])**2+(c[2]-r[2])**2*0.25)) for c in cols}
    A.putdata([m[c] if c[3] else (0,0,0,0) for c in px]); px=list(A.getdata())
def close(c): return (c[1]<9 and abs(c[0]-c[2])<9 and c[0]>26) or (c[0]<9 and c[2]<9 and c[1]>26) or (c[0]<9 and c[1]<9 and c[2]>26)
fix={c:((c[0]+10,c[1]+12,c[2],255) if c[0]<9 and c[1]<9 else (c[0],c[1]+12,max(0,c[2]-4),255) if c[1]<9 else (c[0]+12,c[1],c[2]+10,255)) for c in set(px) if c[3] and not iskey(c) and close(c)}
if fix: A.putdata([fix.get(c,c) for c in px]); px=list(A.getdata()); print('밀어낸 색',len(fix))
assert not [c for c in set(px) if c[3] and not iskey(c) and close(c)]
A.save(D+'atlas_rgba.png')
pal=[(0,0,0)]; ix={}
for c in px:
    if c[3] and c not in ix: ix[c]=len(pal); pal.append(c[:3])
P=Image.new('P',A.size,0); P.putpalette([v for c in pal for v in c]+[0]*(768-3*len(pal))); P.putdata([ix[c] if c[3] else 0 for c in px]); P.save(D+'atlas.png',transparency=0,optimize=True)
J={}
for c in cells: J.setdefault(c['p'],{}).setdefault(c['d'],{})[c['n']]=[c['u']['x'],c['u']['y'],c['im'].width,c['im'].height,c['ox'],c['oy']]
json.dump(J,open(D+'atlas.json','w'),separators=(',',':'))
# 게임에 넣을 자리표: 방향 → 사람 → 장 (북 치는 사람은 마지막, 0~8장)
IX={}
for d in 'wsn':
    IX[d]=[]
    for p in FANS:
        F=J[p][d]; g=lambda n,*alt: F.get(n) or next(F[a] for a in alt if a in F)
        IX[d].append([g('st0'),g('st1'),g('sit','st0'),g('cl0','st0'),g('cl1','st1'),g('k0','cl0','st0'),g('k1','cl1','st1'),g('ri'),g('c0'),g('c1'),g('c2'),g('c3'),g('c4'),g('o0'),g('o1')])
    IX[d].append([J['R'][d]['d%d'%i] for i in range(9)])
js='{b:%s,%s}'%(json.dumps(BK,separators=(',',':')).replace('"',''),','.join('%s:%s'%(d,json.dumps(IX[d],separators=(',',':'))) for d in 'wsn'))
open(D+'fan_ix.js','w').write(js)
print('PNG',os.path.getsize(D+'atlas.png'),'자리표',len(js),'팔레트',len(pal))
