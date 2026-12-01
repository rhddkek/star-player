# 글꼴 자체 제공 (v172 본문, v173 제목·숫자·신문 글꼴까지) — 외부 글꼴 서버 요청 없음.
# 게임에 쓰는 글자 + KS X 1001 한글 2,350자로 줄여 assets에 넣음. 모두 SIL OFL 1.1.
# Pretendard는 OFL 예약 글꼴 이름이 있어 줄인 파일 이름을 StarSans로 바꿈. 나머지(Jua·Black Han Sans·Noto Serif KR·Barlow Condensed)는 예약 이름 없음.
# 원본은 npm 패키지에서 받아 ~/.cache/sp-font 에 보관 (없으면 다시 받음).
import os,re,hashlib,subprocess,tarfile,shutil
SRCDIR=os.environ.get('SP_FONT_CACHE',os.path.expanduser('~/.cache/sp-font')); os.makedirs(SRCDIR,exist_ok=True)
# (CSS 이름, npm 패키지, 패키지 안 경로, font-weight, 형식, 예약 이름 바꿈)
FONTS=[
 ('StarSans','pretendard@1.3.9','package/dist/web/variable/woff2/PretendardVariable.woff2','45 920','woff2-variations',True),
 ('Jua','@expo-google-fonts/jua@0.4.1','package/400Regular/Jua_400Regular.ttf','400','woff2',False),
 ('Black Han Sans','@expo-google-fonts/black-han-sans@0.4.1','package/400Regular/BlackHanSans_400Regular.ttf','400','woff2',False),
 ('Noto Serif KR','@expo-google-fonts/noto-serif-kr@0.4.4','package/500Medium/NotoSerifKR_500Medium.ttf','500','woff2',False),
 ('Noto Serif KR','@expo-google-fonts/noto-serif-kr@0.4.4','package/900Black/NotoSerifKR_900Black.ttf','900','woff2',False),
 ('Barlow Condensed','@expo-google-fonts/barlow-condensed@0.4.1','package/600SemiBold/BarlowCondensed_600SemiBold.ttf','600','woff2',False),
 ('Barlow Condensed','@expo-google-fonts/barlow-condensed@0.4.1','package/800ExtraBold/BarlowCondensed_800ExtraBold.ttf','800','woff2',False),
]
OFL_SRC=('pretendard@1.3.9','package/dist/LICENSE.txt')
def _local(pkg,path):
    fn=os.path.join(SRCDIR,os.path.basename(path));
    if os.path.exists(fn): return fn
    need=[(pkg2,p2) for (_,pkg2,p2,*_) in FONTS if pkg2==pkg]+([OFL_SRC] if OFL_SRC[0]==pkg else [])
    out=subprocess.run(['npm','pack',pkg,'--silent'],cwd=SRCDIR,check=True,capture_output=True,text=True).stdout.strip().splitlines()[-1]
    tgz=os.path.join(SRCDIR,out)
    with tarfile.open(tgz) as t:
        for _,p2 in need:
            dst=os.path.join(SRCDIR,os.path.basename(p2))
            if not os.path.exists(dst): open(dst,'wb').write(t.extractfile(p2).read())
    os.remove(tgz); return fn
def charset(html):
    s=re.sub(r'data:[a-z]+/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+','',html)
    cs=set(s)|set(chr(c) for c in range(0x20,0x7f))|set(chr(c) for c in range(0x3131,0x318f))
    for hi in range(0xB0,0xC9):
        for lo in range(0xA1,0xFF):
            try: cs.add(bytes([hi,lo]).decode('euc-kr'))
            except Exception: pass
    return ''.join(sorted(c for c in cs if ord(c)>=0x20))
def _one(src,text,rename,key):
    from fontTools import subset
    from fontTools.ttLib import TTFont
    cp=os.path.join(SRCDIR,key+'.woff2')
    if not os.path.exists(cp):
        f=TTFont(src); o=subset.Options(); o.flavor='woff2'; o.layout_features=['*']; o.name_IDs=['*']; o.notdef_outline=True; o.hinting=False
        sb=subset.Subsetter(o); sb.populate(text=text); sb.subset(f)
        if rename:
            for rec in f['name'].names:
                if rec.nameID in (0,13,14): continue
                try: v=rec.toUnicode()
                except Exception: continue
                if 'Pretendard' in v: rec.string=v.replace('PretendardVariable','StarSansVariable').replace('Pretendard','StarSans')
        f.flavor='woff2'; f.save(cp)
    return cp
def build(html,outdir):
    """assets에 글꼴 파일·라이선스를 쓰고 @font-face CSS를 돌려줌"""
    from fontTools.ttLib import TTFont
    text=charset(html); css=[]; notes=[]
    for fam,pkg,path,wt,fmt,rename in FONTS:
        src=_local(pkg,path); key=('ss' if fam=='StarSans' else re.sub(r'[^a-z]','',fam.lower())[:6]+wt.split()[0])+'-'+hashlib.sha1((text+'|v2|'+path).encode()).hexdigest()[:10]
        cp=_one(src,text,rename,key); fn=key+'.woff2'; shutil.copy(cp,os.path.join(outdir,fn))
        src2=f'url(assets/{fn}) format("{fmt}")'+(f',url(assets/{fn}) format("woff2")' if fmt!='woff2' else '')
        css.append('@font-face{font-family:"%s";src:%s;font-weight:%s;font-style:normal;font-display:swap}'%(fam,src2,wt))
        try:
            cr=[r.toUnicode() for r in TTFont(src)['name'].names if r.nameID==0][0]
        except Exception: cr=''
        notes.append(f'- {fam} {wt}' + (' (Pretendard를 줄여 이름만 바꾼 파일)' if rename else '') + f': {cr}')
    lic=open(_local(*OFL_SRC),encoding='utf-8',errors='replace').read()
    body=lic[lic.find('This Font Software is licensed'):] if 'This Font Software is licensed' in lic else lic
    open(os.path.join(outdir,'OFL-fonts.txt'),'w',encoding='utf-8').write('스타 플레이어에 넣은 글꼴 (모두 SIL Open Font License 1.1, 게임에 쓰는 글자만 남긴 부분 집합)\n'+'\n'.join(notes)+'\n\n'+body)
    return '<style>'+''.join(css)+'</style>'
