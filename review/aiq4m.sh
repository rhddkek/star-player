#!/bin/bash
# aiq4m.sh <html> <tag> [N] [knobs] : 실경기 근사 4개 병렬 (두 대진 × 내 팀 바꿔서)
F=$1; T=$2; N=${3:-4}; K=${4:-'{}'}; export NODE_PATH=$(npm root -g); mkdir -p aiq
nice -n 19 timeout 1500 node aiq4.js $F $N kr-1-2 kr-1-3 "$K" FW > aiq/$T.1.txt 2>&1 &
nice -n 19 timeout 1500 node aiq4.js $F $N kr-1-3 kr-1-2 "$K" MF > aiq/$T.2.txt 2>&1 &
nice -n 19 timeout 1500 node aiq4.js $F $N kr-1-5 kr-1-6 "$K" FW > aiq/$T.3.txt 2>&1 &
nice -n 19 timeout 1500 node aiq4.js $F $N kr-1-6 kr-1-5 "$K" MF > aiq/$T.4.txt 2>&1 &
wait
python3 - "$T" <<'P'
import json,sys
T=sys.argv[1]; R=[]
for i in (1,2,3,4):
    try: R.append(json.loads(open(f'aiq/{T}.{i}.txt').read().split('\n')[0]))
    except Exception as e: print('fail',i,open(f'aiq/{T}.{i}.txt').read()[:300])
n=sum(r['N'] for r in R); w=lambda f: round(sum(f(r)*r['N'] for r in R)/n,2)
P={k:[sum(r['pass'][k][0] for r in R),0] for k in R[0]['pass']}
for k in P: P[k][1]=round(sum(r['pass'][k][0]*r['pass'][k][1] for r in R)/max(1,P[k][0]))
print(T,json.dumps({'N':n,'goals':[w(lambda r:r['goals'][0]),w(lambda r:r['goals'][1])],'tot':w(lambda r:r['goals'][0]+r['goals'][1]),'0-0':sum(r['zz'] for r in R),'shots':[w(lambda r:r['shots'][0]),w(lambda r:r['shots'][1])],'onT':[w(lambda r:r['onT'][0]),w(lambda r:r['onT'][1])],'myShots':w(lambda r:r['myShots']),'myTouch':w(lambda r:r['myTouch']),'myG':w(lambda r:r['myG']),'pass':P,'chainMed':w(lambda r:r['chainMed']),'chain2':w(lambda r:r['chain2'])},ensure_ascii=False))
P
