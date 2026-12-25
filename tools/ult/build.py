# v218 새 환호 동작 · 껴안기 · 오버헤드 킥 · 필살기 소품(벽·얼음) → ult.webp + ult_ix.js, 컷인 그림 두 장(용·오버헤드)
#   자리표 읽는 법은 tools/side/README.md 와 같음: [x,y,폭,높이,ox,oy] · ox,oy = 사람 중심(발은 45칸 아래)에서 그림 왼쪽 위까지
import json,os,colorsys
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/'; S=open(D+'../side/build.py',encoding='utf-8').read(); H=S[:S.index('# --- 주심')].replace("os.path.dirname(os.path.abspath(__file__))+'/'",repr(D)); exec(H)
exec(S[S.index('def quant(frames,k):'):S.index('G={}')])
def only(im,keep=0.3): # 몸에서 떨어진 공·선·부스러기 지우기(가장 큰 덩어리와 그 30% 넘는 덩어리만)
    C=comps(im); px=im.load(); m=len(C[0])
    for L in C[1:]:
        if len(L)<m*keep:
            for p in L: px[p]=(0,0,0,0)
    return im
def noNum(im): # 등에 그려진 번호·이름(흰 글자)을 옷 색으로
    px=im.load(); wh=lambda c:c[3]>0 and min(c[:3])>175
    for L in comps(im,wh):
        if len(L)>70: continue
        nb=[]
        for a,b in L:
            for i in (-2,-1,0,1,2):
                for j in (-2,-1,0,1,2):
                    n=(a+i,b+j)
                    if 0<=n[0]<im.width and 0<=n[1]<im.height and px[n][3] and not wh(px[n]): nb.append(px[n])
        bl=[c for c in nb if c[2]>c[0]+25 and max(c[:3])>90]
        if nb and len(bl)>len(nb)*0.8:
            c=Counter(bl).most_common(1)[0][0]
            for p in L: px[p]=c
    return im
def rub(im,x0,y0,x1,y1): # 발에 붙은 공(회색 원)과 그 테두리 지우기
    px=im.load()
    for y in range(y0,y1+1):
        for x in range(x0,x1+1):
            c=px[x,y]
            if c[3] and max(c[:3])-min(c[:3])<46: px[x,y]=(0,0,0,0)
# --- 동료와 껴안기(두 사람 한 장): 0 다가섬 · 1~5 안고 토닥임 ---
for t,n,cs,ids,cy in (('p0','hugAB',132,[5,6,7,8,9,10],66),('p1','hugAB',132,[16,17,18,19,20,21],66),('p2','hugCD',124,[6,6,7,8,9,10],64),('p3','hugCD',124,[16,17,18,19,20,21],64)): add(t+'.hug.e',t,take(n,cs,7,ids,None,cy))
# --- 두 주먹 불끈 · 펄쩍 ---
for t,n,cs,cols,ids,cy in (('p0','fistAB',128,7,[2,3,4,5,6,7],64),('p1','fistAB',128,7,[11,12,13,14,15,16],64),('p2','fistCD',124,8,[2,3,4,5,6,7],64),('p3','fistCD',124,8,[11,12,13,14,15,16],62)): add(t+'.cel_fist.s',t,take(n,cs,cols,ids,None,cy))
for t,n,cs,cols,ids,cy in (('p0','jumpAB',128,7,[2,3,4,5,6,7],64),('p1','jumpAB',128,7,[10,11,12,14,15,16],64),('p2','jumpCD',124,8,[1,2,3,4,5,6],64),('p3','jumpCD',124,8,[10,11,12,14,15,16],62)): add(t+'.cel_jump.s',t,take(n,cs,cols,ids,None,cy))
# --- 오버헤드 킥: 5번째 장(0부터)이 차는 순간. 공은 게임이 따로 그림 ---
for t,n,cs,ids,cy in (('p0','bikeAB',132,[2,5,6,7,8,9,10,12],66),('p1','bikeAB',132,[15,18,19,21,22,23,24,25],66),('p2','bikeCD',124,[2,4,5,6,8,9,10,12],64),('p3','bikeCD',124,[15,17,18,19,21,22,23,25],64)):
    fr=take(n,cs,7,ids,None,cy)
    if t=='p3':
        rub(fr[4][0],86,31,104,42); rub(fr[5][0],58,33,75,49); boot=fr[6][0].crop((50,36,63,48)); fr[5][0].paste(boot,(55,38),boot); rub(fr[6][0],44,53,56,67) # 공에 가려진 발은 다음 장의 신발로
    for f in fr: only(f[0]); noNum(f[0])
    add(t+'.bicycle.e',t,fr)
# --- v220: 박수(남, 손 벌림·모음 네 장) · 등 두드리기(동, 팔 내밂 네 장) ---
for t,n,cs,ids,cy in (('p0','clapA',128,[3,4,6,7],64),('p1','clapB',128,[3,4,6,8],64),('p2','clapC',124,[5,4,7,6],64),('p3','clapD',124,[3,4,6,8],62)): add(t+'.clap.s','q'+t[1],take(n,cs,9,ids,None,cy)) # 색 묶음을 따로 둠(예전 동작의 색이 바뀌지 않게)
for t,n,cs,ids,cy in (('p0','patA',132,[3,6,3,2],66),('p1','patB',132,[3,6,7,6],66),('p2','patC',124,[2,7,2,7],64),('p3','patD',124,[2,5,2,5],62)): add(t+'.pat.e','q'+t[1],take(n,cs,9,ids,None,cy))
# --- v220: 골대 뒤 사진기자(무릎 꿇고 찍기 8방향 · 서 있기 4방향) · 볼보이(4방향). 발은 중심에서 45칸 아래 ---
def press(n,cs,i,cols):
    im=Image.open(D+'../press/'+n+'.png').convert('RGBA').crop(((i%cols)*cs,(i//cols)*cs,(i%cols)*cs+cs,(i//cols)*cs+cs)); im=dust(im); return [[im,cs/2,im.getbbox()[3]-45]]
for i,d in enumerate(('s','e','n','w','se','sw','ne','nw')): add('ph.kneel.'+d,'ph',press('kneel',108,i,4))
for i,d in enumerate(('s','e','n','w')): add('ph.stand.'+d,'ph',press('stand',96,i,4)); add('bb.idle.'+d,'bb',press('stand',96,4+i,4))
G={}
for n,p,fr in F: G.setdefault(p,[]).extend(fr)
for p,fr in G.items(): print(p,'장',len(fr),'색',quant(fr,56),end=' · ')
print()
def prop(n,k): im=Image.open(D+n+'.png').convert('RGBA'); px=im.load(); [px.__setitem__((x,y),(0,0,0,0)) for x in range(im.width) for y in range(im.height) if px[x,y][3]<128]; im=dust(im,6); im=im.crop(im.getbbox()); quant([[im,0,0]],k); return im
for n in ('wall0','wall1','wall2','ice0','ice1','ice2','ice3'): im=prop(n,40); F.append([n,'x',[[im,im.width/2,im.height-45]]])
for n in ('icebox','icebox2'): # 얼음 덩어리: 가운데는 비치게(경기에서 반투명으로 그림)
    im=prop(n,24); px=im.load()
    for y in range(im.height):
        for x in range(im.width):
            c=px[x,y]
            if c[3] and max(c[:3])-min(c[:3])<34 and min(c[:3])>195: px[x,y]=(216,240,250,90)
    F.append([n,'x',[[im,im.width/2,im.height-45]]])
exec(S[S.index('cells=[]; uniq={}'):S.index("AT.save(D+'side_atlas.png')")].replace('AW=1024','AW=768'))
AT.save(D+'ult_atlas.png'); AT.save(D+'ult.webp','WEBP',lossless=True,quality=100,method=6)
IX={}
for n,i,u,ox,oy in cells: IX.setdefault(n,[]).append([u['x'],u['y'],u['im'].width,u['im'].height,ox,oy])
open(D+'ult_ix.js','w').write('const ULT_IX='+json.dumps(IX,separators=(',',':'))+';')
# 컷인 그림은 v220부터 tools/cut/ 의 792x336 열세 장을 씀(용·오버헤드 두 장을 여기서 만들던 것은 뺌)
print('칸',len(cells),'그림',len(U),'크기',AT.size,'webp',os.path.getsize(D+'ult.webp')//1024,'KB')
