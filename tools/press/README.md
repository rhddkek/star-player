# 골대 뒤 사진기자 · 볼보이 원본 (v220)

- `kneel.png` 108칸 × (4열 2줄): 한쪽 무릎을 꿇고 카메라를 눈에 댄 사진기자. 순서는 남 · 동 · 북 · 서 · 남동 · 남서 · 북동 · 북서
- `stand.png` 96칸 × (4열 2줄): 윗줄은 서 있는 사진기자(남 · 동 · 북 · 서), 아랫줄은 볼보이(남 · 동 · 북 · 서)
- `tools/ult/build.py`가 `ult.webp`에 함께 묶는다(`ph.kneel.*`, `ph.stand.*`, `bb.idle.*`). 픽셀랩 id는 `tools/ult/README.md`에 있다
- 게임에서 놓는 자리와 방향, 플래시가 터지는 자리(카메라 몸통)는 `.work/patch/live.js`의 `pressInit`, `prDir`, `PR_LENS`에 있다
