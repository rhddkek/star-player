# 관중 그림 (v215)

픽셀랩 캐릭터 13명 + 북 치는 사람. 유니폼은 자홍, 목도리는 초록으로 뽑고 `build.py`가 열쇠색으로 통일해 한 장으로 묶는다.

| 기호 | 사람 | 픽셀랩 id |
|---|---|---|
| A | 짧은 검은 머리 남자, 목도리 | 83067f9a-19cf-49c8-9059-0685bd42588a |
| B | 말총머리 여자, 목도리 | d0427e34-35fe-4298-abd7-1a28c23beb21 |
| C | 대머리에 수염 | 255739c9-fd52-4a82-bdf0-f7a3163bef29 |
| D | 모자 쓴 아이 | 5edd434e-faa9-4b33-ae6b-b55bee315a24 |
| E | 젊은 남자, 목도리 | f8836aca-327d-4e40-b5e3-080a4030978f |
| F | 할아버지, 갈색 재킷 | eb02bc63-1bdf-44ad-abd3-3de319093574 |
| G | 단발 여자, 후드티 | 9f8115c0-2cc3-4ede-bb1b-271189c9bd64 |
| H | 비니, 남색 점퍼 | 0cbb74e9-5b31-48df-b162-78e1968bed13 |
| I | 짙은 피부, 목도리 | bae50dc9-1599-4655-9643-dc17b5189f97 |
| J | 짧은 머리 청년 | d5f8d1fc-d050-4f09-ba28-57d7dff6da0d |
| L | 회색 재킷 | 4487e7d7-e01b-4115-b49b-c89e196cdb74 |
| N | 긴 생머리 여자 | 11de11ac-c8e6-4208-b46e-c0c5c3a61211 |
| M | 안경 쓴 중년 | b5ac2f77-826c-442a-9e94-2468eb580765 |
| R | 북 치는 사람(36칸) | 3900641c-555e-4e3c-b93a-e67a84e35501 |

- 크기 32칸, `create_character` v3, 시점 low top-down
- 동작은 `animate_character` mode v3: `cheer_v3`(만세, 8장), `sit_v3`(앉아서 손뼉, 8장, 옆·앞만), `ohno_v3`(머리 감싸기, 6장), 북은 `drum_v3`. 방향은 west · south · north
- 시트 받기: `pixelart_workbench join ... --as rows` 결과 그림에서 글자 줄과 배경(#1f252c)을 지움. 줄 순서는 `build.py`의 `SH`
- 다시 묶기: `python3 tools/fan/build.py` → `atlas.png`(그림), `fan_ix.js`(자리표). 게임에는 `FAN_SRC`, `FAN_IX`로 들어감
- 사람을 늘릴 때는 `FANS`에 기호를 더하고 게임 코드의 `%13`(사람 고르기)과 북 치는 사람 번호 13을 함께 고칠 것
