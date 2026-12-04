#!/bin/bash
# pro.sh <html> <tag> [N per proc]
SP=/tmp/claude-0/-home-claude/99dc0c2a-f95d-5557-84c3-47562decaedf/scratchpad; F=$1; T=$2; N=${3:-16}; cd /home/claude/star-player/review; export NODE_PATH=$(npm root -g)
(timeout 2000 node aiq/pro5.js $F $N > $SP/v200/$T.1.txt 2>&1) & (timeout 2000 node aiq/pro5.js $F $N > $SP/v200/$T.2.txt 2>&1) & wait
python3 - "$T" <<'P'
import json,sys
SP='/tmp/claude-0/-home-claude/99dc0c2a-f95d-5557-84c3-47562decaedf/scratchpad/v200/'; T=sys.argv[1]
P=[]; D={}
for i in (1,2):
  r=json.loads(open(SP+f'{T}.{i}.txt').read().split('\n')[0]); P+=r['PRO']
n=len(P); zz=sum(1 for p in P if p[0]==0 and p[1]==0); nomy=sum(1 for p in P if p[2]==0); loss=sum(1 for p in P if p[0]<p[1]); fired=[p for p in P if p[5]>0]
print(T,'N',n,'0-0',zz,'noMyGoal',nomy,'loss',loss,'fired',len(fired),'fired&myG',sum(1 for p in fired if p[2]>0),'fired&win',sum(1 for p in fired if p[0]>p[1]),'myShots',round(sum(p[4] for p in P)/n,2))
P
