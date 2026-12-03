# 빌드본(index.html + assets/*.js)에서 원본 star-player.html을 되살림 (작업 환경이 바뀌어 원본이 없어졌을 때)
# 사용: python3 tools/unbuild.py [출력 경로=/home/claude/star-player.html]
# 확인: 되살린 원본을 SP_OUT=임시폴더로 다시 빌드해 index.html이 같은지 비교할 것
import re,os,sys,json
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
html=open(R+'/index.html',encoding='utf-8').read()
D={}
for f in os.listdir(R+'/assets'):
    if f.endswith('.js'):
        for k,v in re.findall(r'__D\["([0-9a-f]{12})"\]="([^"]*)";',open(R+'/assets/'+f,encoding='utf-8').read()): D[k]=v
a=html.find('<title>'); assert a>0; body=html[a:]
tail='</html>\n'; assert body.endswith(tail); body=body[:-len(tail)]
reg=body.rfind('<script>/* v150: 홈 화면 설치'); assert reg>0; body=body[:reg]
m=re.search(r'<style>(@font-face\{[^}]*\})+</style>',body); assert m
LNK='<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&family=Black+Han+Sans&family=Noto+Serif+KR:wght@500;900&family=Noto+Sans+KR:wght@400;500;700&family=Barlow+Condensed:wght@600;800&display=swap">'
body=body[:m.start()]+LNK+body[m.end():]
body=re.sub(r'(<script src="assets/[a-z]+-[0-9a-f]{10}\.js"></script>\n)+','',body,count=1)
n=[0]
def rep(mm):
    n[0]+=1; return '"'+D[mm.group(1)]+'"'
body=re.sub(r'__D\["([0-9a-f]{12})"\]',rep,body)
out=sys.argv[1] if len(sys.argv)>1 else '/home/claude/star-player.html'
open(out,'w',encoding='utf-8').write(body); print('restored',out,len(body.encode()),'data',n[0],'of',len(D))
