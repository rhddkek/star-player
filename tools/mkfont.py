# v172: 본문 글꼴(Pretendard Variable, SIL OFL 1.1)을 게임에 쓰는 글자 + KS X 1001 한글 2,350자로 줄여 assets에 넣음.
# OFL의 예약 글꼴 이름(Pretendard) 때문에 줄인 파일은 이름을 StarSans로 바꿔 배포함 (저작권 표기·라이선스는 그대로 유지, assets/OFL-StarSans.txt).
import os,re,hashlib,subprocess,tarfile,io,shutil
SRCDIR=os.environ.get('SP_FONT_CACHE',os.path.expanduser('~/.cache/sp-font')); os.makedirs(SRCDIR,exist_ok=True)
FULL=os.path.join(SRCDIR,'PretendardVariable.woff2'); LIC=os.path.join(SRCDIR,'LICENSE.txt')
def ensure_src():
    if os.path.exists(FULL) and os.path.exists(LIC): return
    subprocess.run(['npm','pack','pretendard@1.3.9','--silent'],cwd=SRCDIR,check=True,stdout=subprocess.DEVNULL)
    with tarfile.open(os.path.join(SRCDIR,'pretendard-1.3.9.tgz')) as t:
        open(FULL,'wb').write(t.extractfile('package/dist/web/variable/woff2/PretendardVariable.woff2').read())
        open(LIC,'wb').write(t.extractfile('package/dist/LICENSE.txt').read())
    os.remove(os.path.join(SRCDIR,'pretendard-1.3.9.tgz'))
def charset(html):
    s=re.sub(r'data:[a-z]+/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+','',html)
    cs=set(s)|set(chr(c) for c in range(0x20,0x7f))|set(chr(c) for c in range(0x3131,0x318f))
    for hi in range(0xB0,0xC9):
        for lo in range(0xA1,0xFF):
            try: cs.add(bytes([hi,lo]).decode('euc-kr'))
            except Exception: pass
    return ''.join(sorted(c for c in cs if ord(c)>=0x20))
def build(html,outdir):
    from fontTools import subset
    from fontTools.ttLib import TTFont
    ensure_src(); text=charset(html); key=hashlib.sha1((text+'|v1').encode()).hexdigest()[:10]
    fn='ss-%s.woff2'%key; cp=os.path.join(SRCDIR,fn)
    if not os.path.exists(cp):
        f=TTFont(FULL); o=subset.Options(); o.flavor='woff2'; o.layout_features=['*']; o.name_IDs=['*']; o.notdef_outline=True; o.hinting=False
        sb=subset.Subsetter(o); sb.populate(text=text); sb.subset(f)
        for rec in f['name'].names:
            if rec.nameID in (0,13,14): continue
            try: v=rec.toUnicode()
            except Exception: continue
            if 'Pretendard' in v: rec.string=v.replace('PretendardVariable','StarSansVariable').replace('Pretendard','StarSans')
        f.flavor='woff2'; f.save(cp)
    shutil.copy(cp,os.path.join(outdir,fn)); shutil.copy(LIC,os.path.join(outdir,'OFL-StarSans.txt'))
    return fn
