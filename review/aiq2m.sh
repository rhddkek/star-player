#!/bin/bash
# aiq2m.sh <html> <tag> [N] : 4개 병렬 (두 대진 × 홈/원정) → 평균
F=$1; T=$2; N=${3:-6}; K=${4:-'{}'}; export NODE_PATH=$(npm root -g); mkdir -p aiq
nice -n 19 timeout 1500 node aiq2.js $F $N kr-1-2 kr-1-3 "$K" > aiq/$T.1.txt 2>&1 &
nice -n 19 timeout 1500 node aiq2.js $F $N kr-1-3 kr-1-2 "$K" > aiq/$T.2.txt 2>&1 &
nice -n 19 timeout 1500 node aiq2.js $F $N kr-1-5 kr-1-6 "$K" > aiq/$T.3.txt 2>&1 &
nice -n 19 timeout 1500 node aiq2.js $F $N kr-1-6 kr-1-5 "$K" > aiq/$T.4.txt 2>&1 &
wait
python3 - "$T" <<'P'
import json,sys
T=sys.argv[1]; R=[]
for i in (1,2,3,4):
    try: R.append(json.loads(open(f'aiq/{T}.{i}.txt').read().split('\n')[0]))
    except Exception as e: print('fail',i,e, open(f'aiq/{T}.{i}.txt').read()[:300])
if not R: sys.exit()
avg=lambda f: round(sum(f(r) for r in R)/len(R),2)
out={'goals/team':avg(lambda r:sum(r['goals'])/2),'shots/team':avg(lambda r:sum(r['shotsT'])/2),'onT/team':avg(lambda r:sum(r['onT'])/2),'conv%':avg(lambda r:r['conv']),'near8':avg(lambda r:r['near8']),'n6%':avg(lambda r:r['n6']),'n8%':avg(lambda r:r['n8']),'loose%':avg(lambda r:r['loose']),'oppIn8':avg(lambda r:r['oppIn8']),'mateIn8':avg(lambda r:r['mateIn8']),'shotD':avg(lambda r:r['shotD'] or 0)}
for k in ['<12','12-18','18-25','25+']: out['sd'+k]=avg(lambda r:r['sd'][k])
for k in ['zEnt','zS']: out[k]=avg(lambda r:r['z'][k])
out['Yatt%']=avg(lambda r:r['Y'][0]+r['Y'][1])
for k in ['<12','12-18','18-25','25+']: out['g'+k]=avg(lambda r:r['gd'][k])
for k in ['thruPct','passOk','chainMed','chainAvg','chain0','chain2','inBox']: out[k]=avg(lambda r:r.get(k,0))
out['zz']=sum(r.get('zz',0) for r in R); out['pass/team']=avg(lambda r:sum(r.get('pass',[0,0]))/2)
out['box%']=avg(lambda r:(r['sd']['<12']+r['sd']['12-18'])/max(0.1,sum(r['sd'].values()))*100)
xs={}
for r in R:
    for k,v in r.get('dbg',{}).items():
        if k.startswith('x_'): xs[k]=xs.get(k,0)+v/len(R)
out['xcnt']={k:round(v,1) for k,v in sorted(xs.items())}
print(T,json.dumps(out,ensure_ascii=False))
P
