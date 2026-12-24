# v217 비 오는 날 관중: 우비 입은 세 사람 + 우산 → rain_atlas(가로 256) + rain_ix.js   (자세 번호·자리표 모양은 tools/fan 과 같음)
# 우비 = 자홍 단계(경기에서 흰·노랑·하늘·팀 색으로 칠함), 목도리 = 초록 단계
import json,os,colorsys
from collections import Counter,deque
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/'; CS=44; raw={}
def rows(fn,cols,R):
    im=Image.open(D+fn).convert('RGBA')
    for r,(p,d,an) in enumerate(R):
        for c in range(cols): raw.setdefault((p,d,an),[]).append(im.crop((c*CS,r*CS,c*CS+CS,r*CS+CS)))
P3='PQS'
rows('rain_cheer.png',9,[(p,d,'cheer') for p in P3 for d in 'wsn']); rows('rain_sit.png',9,[(p,d,'sit') for p in P3 for d in 'ws']); rows('rain_ohno.png',7,[(p,d,'ohno') for p in P3 for d in 'wsn'])
def fam(c,p):
    h,s,v=colorsys.rgb_to_hsv(*(k/255 for k in c[:3])); h*=360
    if v<0.17: return None
    if p in 'PS' and s>0.45 and (h>=285 or h<=14): return 'S'
    if p=='Q' and s>0.4 and 280<=h<=356: return 'S'
    if p=='S' and s>0.38 and 74<=h<=166: return 'C'
    return None
lum=lambda c:0.3*c[0]+0.59*c[1]+0.11*c[2]
def clean(im):
    px=im.load(); seen=set(); comps=[]
    for y in range(CS):
        for x in range(CS):
            if px[x,y][3] and (x,y) not in seen:
                q=deque([(x,y)]); seen.add((x,y)); L=[]
                while q:
                    a,b=q.popleft(); L.append((a,b))
                    for i in (-1,0,1):
                        for j in (-1,0,1):
                            n=(a+i,b+j)
                            if 0<=n[0]<CS and 0<=n[1]<CS and n not in seen and px[n][3]: seen.add(n); q.append(n)
                comps.append(L)
    comps.sort(key=len,reverse=True)
    for L in comps[1:]:
        for a in L: px[a]=(0,0,0,0)
    return im
Q8=[0.36,0.5,0.62,0.74,0.87,1.0,1.18,1.4]
def quant(p,fr):
    cnt=Counter(c[:3] for im in fr for c in im.get_flattened_data() if c[3]); mp={}
    for F in 'SC':
        cs={c:n for c,n in cnt.items() if fam(c,p)==F}
        if not cs: continue
        base=max(cs,key=lambda c:cs[c]*(1 if lum(c)>40 else 0.3)); bl=lum(base)
        for c in cs: v=round(min(Q8,key=lambda z:abs(z-min(1.45,max(0.34,lum(c)/bl))))*170); mp[c]=(v,0,v) if F=='S' else (0,v,0)
    reps=[]
    for c,n in cnt.most_common():
        if c in mp: continue
        if lum(c)<13: mp[c]=(8,9,14); continue
        dd=lambda r:((c[0]-r[0])*0.6)**2+(c[1]-r[1])**2+((c[2]-r[2])*0.5)**2
        b=min(reps,key=dd,default=None); T=15 if len(reps)<12 else 28 if len(reps)<18 else 90
        if b and dd(b)<T*T: mp[c]=b
        else:
            m=c
            if (m[1]<9 and abs(m[0]-m[2])<9) or (m[0]<9 and m[2]<9): m=(m[0]+10,m[1]+12,m[2]+4)
            reps.append(m); mp[c]=m
    for im in fr: im.putdata([mp[c[:3]]+(255,) if c[3] else (0,0,0,0) for c in im.get_flattened_data()])
def diffpx(a,b):
    A=a.load(); B=b.load(); bb=a.getbbox(); m=bb[1]+(bb[3]-bb[1])*0.68; u=d=0
    for y in range(CS):
        for x in range(CS):
            if A[x,y]!=B[x,y]:
                if y<m: u+=1
                else: d+=1
    return u-1.4*d
BASE={'st0':('cheer',0),'st1':('cheer',1),'k0':('ohno',1),'k1':('ohno',2),'ri':('cheer',3),'c0':('cheer',4),'c1':('cheer',5),'c2':('cheer',6),'c3':('cheer',7),'c4':('cheer',8),'o0':('ohno',4),'o1':('ohno',6)}
NM=['st0','st1','sit','cl0','cl1','k0','k1','ri','c0','c1','c2','c3','c4','o0','o1']; cells=[]
for p in P3:
    fr=[im for (q,d,an),L in raw.items() if q==p for im in L]; [clean(im) for im in fr]; quant(p,fr)
    for d in 'wsn':
        pk=dict(BASE)
        if d in 'ws':
            L=raw[(p,d,'sit')]; _,i,j=max((diffpx(L[i],L[j]),i,j) for i in range(4,9) for j in range(i+1,9)); pk['cl0']=('sit',i); pk['cl1']=('sit',j); pk['sit']=('sit',max((3,4,5),key=lambda k:L[k].getbbox()[1]))
        else: pk['sit']=('cheer',0); pk['cl0']=('ohno',1); pk['cl1']=('ohno',2)
        rb=raw[(p,d,'cheer')][0].getbbox(); gx=(rb[0]+rb[2])/2; gy=rb[3]
        for n in NM:
            im=raw[(p,d,pk[n][0])][pk[n][1]]; bb=im.getbbox(); cells.append((d,p,n,im.crop(bb),bb[0]-round(gx),bb[1]-gy))
AW=256; Y=0; BK={}; allu=[]; pos={}
for d in 'wsn':
    uq={}
    for c in cells:
        if c[0]==d: uq.setdefault((c[3].size,c[3].tobytes()),dict(im=c[3]))
    x=0; y=Y; rh=0; used=[c for c in cells if c[0]==d and not (d=='n' and c[1]!='P')]; uq={k:v for k,v in uq.items() if any((c[3].size,c[3].tobytes())==k for c in used)}
    for u in sorted(uq.values(),key=lambda u:(-u['im'].height,-u['im'].width)):
        w,h=u['im'].size
        if x+w>AW: x=0; y+=rh; rh=0
        u['x'],u['y']=x,y; x+=w; rh=max(rh,h); allu.append(u)
    for c in used:
        if 1: u=uq[(c[3].size,c[3].tobytes())]; pos[(d,c[1],c[2])]=[u['x'],u['y'],*c[3].size,c[4],c[5]]
    BK[d]=[Y,y+rh-Y]; Y=y+rh
# 우산(맨 아래): 자홍 단계로 통일
um=Image.open(D+'umb.png').convert('RGBA').crop((0,0,32,32)); um=um.crop(um.getbbox()); px=um.load()
cs=Counter(px[x,y][:3] for y in range(um.height) for x in range(um.width) if px[x,y][3] and max(px[x,y][:3])>70 and colorsys.rgb_to_hsv(*(k/255 for k in px[x,y][:3]))[1]>0.4); bl=lum(cs.most_common(1)[0][0])
for y in range(um.height):
    for x in range(um.width):
        c=px[x,y]
        if not c[3]: continue
        if c[:3] in cs and y<um.height*0.6: v=round(min(Q8,key=lambda z:abs(z-min(1.45,max(0.34,lum(c)/bl))))*170); px[x,y]=(v,0,v,255)
        elif c[:3] in cs: px[x,y]=(150,104,66,255)
        else: px[x,y]=(8,9,14,255)
A=Image.new('RGBA',(AW,Y+um.height)); [A.paste(u['im'],(u['x'],u['y'])) for u in allu]; A.paste(um,(0,Y)); A.save(D+'rain_atlas.png'); A.save(D+'rain.webp','WEBP',lossless=True,quality=100,method=6)
IX={'b':BK,'u':[0,Y,um.width,um.height]}
for d in 'wsn': IX[d]=[[pos[(d,'P' if d=='n' else p,n)] for n in NM] for p in P3] # 뒷모습은 P만 제대로 뒤를 봐서 셋 다 P
open(D+'rain_ix.js','w').write('const RAIN_IX='+json.dumps(IX,separators=(',',':'))+';')
print('그림',len(allu),A.size,'webp',os.path.getsize(D+'rain.webp')/1024,'KB','색',len(set(A.get_flattened_data())),'우산',um.size)
