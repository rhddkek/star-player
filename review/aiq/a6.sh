#!/bin/bash
# a6.sh <html> <tag> [N] [knobs] : 평가자 저장 2개(노팅엄·지로나) 실경기 근사 — v200: proSkipAll 버그 고친 aiq5x
SP=/tmp/claude-0/-home-claude/99dc0c2a-f95d-5557-84c3-47562decaedf/scratchpad
F=$1; T=$2; N=${3:-6}; K=${4:-'{}'}; export NODE_PATH=$(npm root -g); cd /home/claude/star-player/review
LS=$SP/eval195/car2/ls_div_s8_r1.json nice -n 19 timeout 3000 node aiq/aiq5x.js $F $N save save "$K" > $SP/v200/$T.1.txt 2>&1 &
LS=$SP/eval195/car/ls_div_s9_r1.json nice -n 19 timeout 3000 node aiq/aiq5x.js $F $N save save "$K" > $SP/v200/$T.2.txt 2>&1 &
wait
python3 - "$T" <<'P'
import json,sys
SP='/tmp/claude-0/-home-claude/99dc0c2a-f95d-5557-84c3-47562decaedf/scratchpad/v200/'
T=sys.argv[1]; R=[]
for i in (1,2):
    try: R.append(json.loads(open(f'{SP}{T}.{i}.txt').read().split('\n')[0]))
    except Exception as e: print('fail',i,open(f'{SP}{T}.{i}.txt').read()[:300])
n=sum(r['N'] for r in R); w=lambda f: round(sum(f(r)*r['N'] for r in R)/n,2)
sh=w(lambda r:r['shots'][0]+r['shots'][1]); on=w(lambda r:r['onT'][0]+r['onT'][1]); g=w(lambda r:r['goals'][0]+r['goals'][1])
print(T,json.dumps({'N':n,'goals':[w(lambda r:r['goals'][0]),w(lambda r:r['goals'][1])],'tot':g,'0-0':sum(r['zz'] for r in R),'shots':[w(lambda r:r['shots'][0]),w(lambda r:r['shots'][1])],'onT%':round(on/max(.01,sh)*100),'conv%':round(g/max(.01,sh)*100,1),'myShots':w(lambda r:r['myShots']),'myTouch':w(lambda r:r['myTouch']),'myG':w(lambda r:r['myG']),'chain2':w(lambda r:r.get('chain2',0)),'hot':w(lambda r:r.get('hot',0)),'simSec':w(lambda r:r.get('simSec',0)),'rt':w(lambda r:r.get('rt',0)),'per':[[r['goals'],r['shots'],r['zz']] for r in R]},ensure_ascii=False))
P
