# 빌드: python3 tools/build_gh.py (원본 /home/claude/star-player.html)
# v153: star-player.html(단일 파일 원본) → GitHub Pages용 index.html + assets/*.js (그림·소리 묶음)
# 스크립트 안의 data: 그림·소리를 꺼내 __D["해시"] 로 바꾸고, 종류별 묶음 파일(이름에 내용 해시)로 저장. PNG는 무손실 WebP로.
import re,os,hashlib,base64,io,shutil,json
from PIL import Image
SRC=os.environ.get('SP_SRC','/home/claude/star-player.html'); OUT=os.environ.get('SP_OUT','/home/claude/star-player'); AD=OUT+'/assets' # 실험용: SP_SRC·SP_OUT으로 다른 곳에 빌드
CACHE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'webpcache'); os.makedirs(CACHE,exist_ok=True)
src=open(SRC,encoding='utf-8').read()
assert not src.lstrip().lower().startswith('<!doctype')
def to_webp(d):
    m=re.match(r'data:image/png;base64,(.*)$',d)
    if not m: return d
    h=hashlib.sha1(d.encode()).hexdigest(); cp=os.path.join(CACHE,h+'.txt')
    if os.path.exists(cp): return open(cp).read()
    raw=base64.b64decode(m.group(1)); out=d
    try:
        im=Image.open(io.BytesIO(raw)); im.load(); b=io.BytesIO()
        im.save(b,'WEBP',lossless=True,quality=100,method=6)
        if len(b.getvalue())<len(raw)*0.97: out='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    except Exception: pass
    open(cp,'w').write(out); return out
def cat_of(line):
    if 'SPRITE_DATA' in line or '/*CEL152*/' in line: return 'spr'
    if 'UI2_LOOK' in line or 'UI2_IMG' in line: return 'ui'
    if 'SFX_DATA' in line or 'BGM_SRC' in line or 'CM_DATA' in line: return 'snd'
    if 'CUT2_SRC' in line: return 'cut' # v220: 필살기 컷인 그림 열세 장(792x336)
    if 'VFX_DATA' in line or 'CUT_ART' in line: return 'fx'
    if 'SIDE_SRC' in line: return 'side' # v217: 터치라인 사람들·우비 관중
    if 'ULT2_SRC' in line: return 'ult' # v218: 새 환호 동작·오버헤드 킥·필살기 소품과 컷인 두 장
    if 'FAN_SRC' in line: return 'fan' # v215: 관중 그림은 따로 — 다른 묶음 파일 이름이 안 바뀌어 다시 받지 않아도 됨
    return 'misc'
# 인라인 스크립트 구간
ranges=[]; i=0
while True:
    a=src.find('<script',i)
    if a<0: break
    gt=src.find('>',a); tag=src[a:gt+1]; b=src.find('</script>',gt)
    if 'src=' not in tag: ranges.append((gt+1,b))
    i=b+9
RX=re.compile(r'(["\'])(data:(?:image|audio)/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]{800,})\1')
D={}; B={}; out=[]; pos=0; first=None
for (a,b) in ranges:
    out.append(src[pos:a]); seg=src[a:b]; res=[]; p=0
    for m in RX.finditer(seg):
        ls=seg.rfind('\n',0,m.start())+1; le=seg.find('\n',m.end()); line=seg[ls:le if le>=0 else len(seg)]
        val=to_webp(m.group(2)); h=hashlib.sha1(val.encode()).hexdigest()[:12]
        D[h]=val; B.setdefault(cat_of(line[:400]),{})[h]=val
        res.append(seg[p:m.start()]); res.append('__D["%s"]'%h); p=m.end()
        if first is None: first=a
    res.append(seg[p:]); out.append(''.join(res)); pos=b
out.append(src[pos:]); body=''.join(out)
# 묶음 파일 (종류별, 이름에 내용 해시) — 바뀐 묶음만 다시 받음
shutil.rmtree(AD,ignore_errors=True); os.makedirs(AD)
tags=[]; sizes={}
for c in ['misc','ui','spr','fx','snd','fan','side','ult','cut']:
    if c not in B: continue
    js='(window.__D=window.__D||{});'+''.join('__D["%s"]="%s";\n'%(k,v) for k,v in sorted(B[c].items()))
    fn='%s-%s.js'%(c,hashlib.sha1(js.encode()).hexdigest()[:10]); open(os.path.join(AD,fn),'w').write(js)
    tags.append('<script src="assets/%s"></script>'%fn); sizes[fn]=len(js)
# 데이터를 쓰는 첫 스크립트 바로 앞에 묶음 스크립트를 넣음 (PC 틀 모드는 이 뒤 문서를 iframe에 그대로 넘기므로 거기서도 읽힘)
k=body.rfind('<script',0,first+len(''.join([]))) if False else None
# first는 원본 기준 위치 → 본문에서 해당 스크립트 시작 찾기: 처음 __D[ 가 나오는 곳 앞의 <script
fi=body.find('__D["'); st=body.rfind('<script',0,fi)
body=body[:st]+'\n'.join(tags)+'\n'+body[st:]
head='''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#0e1830">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="스타 플레이어">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-192.png">
<link rel="icon" href="icon-192.png">
'''
reg='''<script>/* v150: 홈 화면 설치·오프라인 (깃허브 페이지에서만) */ if('serviceWorker' in navigator&&/github\\.io$/.test(location.hostname)){ addEventListener('load',()=>{ navigator.serviceWorker.register('sw.js').catch(()=>{}); }); } try{ navigator.storage&&navigator.storage.persist&&navigator.storage.persist(); }catch(e){} try{ if(matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches&&screen.orientation&&screen.orientation.lock) screen.orientation.lock('landscape').catch(()=>{}); }catch(e){}</script>\n'''
html=head+body+reg+'\n</html>\n'
# v172·v173: 글꼴을 assets에 함께 (jsdelivr·Google Fonts 요청 제거 — 아티팩트·오프라인에서 막히던 것)
import sys; sys.path.insert(0,os.path.dirname(os.path.abspath('/home/claude/star-player/tools/mkfont.py'))); import mkfont
fcss=mkfont.build(html,AD)
for LNK in ['<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&family=Black+Han+Sans&family=Noto+Serif+KR:wght@500;900&family=Noto+Sans+KR:wght@400;500;700&family=Barlow+Condensed:wght@600;800&display=swap">']:
    assert LNK in html, LNK[:60]
html=html.replace('<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">',fcss).replace('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&family=Black+Han+Sans&family=Noto+Serif+KR:wght@500;900&family=Noto+Sans+KR:wght@400;500;700&family=Barlow+Condensed:wght@600;800&display=swap">','')
for f in os.listdir(AD):
    if f.endswith('.woff2'): sizes[f]=os.path.getsize(os.path.join(AD,f))
open(OUT+'/index.html','w',encoding='utf-8').write(html)
json.dump(sorted(sizes),open(OUT+'/assets/files.json','w'))
print('index',len(html.encode()),'assets',len(D),sizes,'total',sum(sizes.values()))
