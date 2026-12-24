# 터치라인 사람들 · 종료 장면 · 비 오는 날 관중 그림 (v217)

심판의 카드·휘슬, 부심 두 명, 감독, 벤치의 교체 선수, 벤치 지붕·천막, 경기가 끝난 뒤 선수 동작, 우비 관중과 우산. 모두 픽셀랩에서 뽑았고 `build.py`와 `rain.py`가 다듬어 한 장씩으로 묶는다.

## 다시 묶기

- `python3 tools/side/build.py` → `side.webp`(그림 한 장), `side_ix.js`(자리표 `SIDE_IX`, 카드 위치 `CARD_AT`), `side_atlas.png`(눈으로 볼 때)
- `python3 tools/side/rain.py` → `rain.webp`, `rain_ix.js`(`RAIN_IX`), `rain_atlas.png`
- 게임에는 `SIDE_SRC`, `RAIN_SRC`로 들어가고, 저장소 빌드에서는 `assets/side-*.js` 하나로 나뉜다(`tools/build_gh.py`의 `side` 묶음)

## 자리표 읽는 법

`SIDE_IX['누구.동작.방향'] = [[x, y, 폭, 높이, ox, oy], ...]`. `ox, oy`는 사람 중심에서 그림 왼쪽 위까지의 거리이고, 발은 중심에서 45칸 아래다.

| 기호 | 누구 | 동작 |
|---|---|---|
| r | 주심 | card(s·se·e·ne·n), whistle(s·e·n), point(e) |
| a | 부심 | idle, run, up(기 들기), side(기로 방향 가리키기) |
| m | 코트 입은 감독 | watch, idle, shout, joy, ohno, walk |
| k | 운동복 감독(팀 색으로 칠함) | 위와 같음 |
| c · j · b | 교체 선수(긴 점퍼 · 재킷 · 조끼) | seat, joy, ohno. 조끼(b)만 run, idle도 있음(후반에 몸 푸는 사람) |
| p0~p3 | 선수 몸 네 가지 | slump(주저앉기), shake(악수) |
| g | 골키퍼 | celebrate(기쁨), dejected(실망) |
| dugout · tent | 벤치 지붕 · 학교 운동장 천막 | 한 장씩 |

팀 색으로 칠하는 사람은 자홍색 옷으로 뽑아 두고 경기에서 바꾼다.

## 픽셀랩 원본

| 무엇 | id |
|---|---|
| 부심 | 96a55be1-3cf4-4895-8970-d8d31cd1a958 |
| 코트 감독 | b967a435-500b-4b8b-8e13-d0ef839530fe |
| 운동복 감독 | c2d39410-fdaf-4950-8d67-9371c31c82d4 |
| 교체 선수 긴 점퍼(앉은 모습) | 2daef9fd-6bfe-40f0-908f-3003ed567ff0 (884f44be-4abe-438d-b212-455b74264ffa) |
| 교체 선수 재킷(앉은 모습) | 5429ea6c-73ee-4420-ad9c-24cf90976dd8 (03179c8a-edf8-4f7e-b0e7-61d69cf23b5c) |
| 교체 선수 조끼(앉은 모습) | e036191e-655e-4a36-90de-2be3fdf1a9b4 (50f2f7b9-3c07-45b5-81ef-0c816f0c05bd) |
| 우비 관중 P · Q · S | b658bd69-7bf3-4642-b6c1-ae84922f89aa · 91ec1f64-3301-4a95-9cce-a22d756397b7 · a2602bac-d1e0-4a0b-9409-fff0c195aaa5 |
| 우산 | 9874e4e2-a464-4435-891b-eb12f87682db |
| 주심(동작 추가) | a15132ee-7062-4d81-8238-abb4b1c126dd |
| 선수 몸 A · B · C · D(동작 추가) | 836f940c-39ea-4975-8e88-94c776e4ca0a · 86d18220-c932-46b8-95a5-725833f468ec · f0b6dbb7-e9d7-4a69-83cb-cad4f711fa4c · fadd1189-95f4-4596-8fde-4cff128a827a |
| 골키퍼(동작 추가) | a0d9d11f-11f1-479f-b1cf-d85bb4398a7f |

## 다시 뽑을 때 주의

- 앉은 사람은 "앉는 동작"으로 뽑으면 거의 선 채로 나온다. 앉은 모습을 따로 한 상태(`create_character_state`)로 만든 뒤 거기서 동작을 뽑을 것
- 팔이나 기를 머리 위로 드는 동작은 위쪽 여백이 모자라면 몸이 작아진다. 시작 그림에 여백을 두고 뽑을 것(`ar_up2.png`가 그렇게 뽑은 것)
- 카드 위치(`CARD_AT`)는 색을 줄이기 전에 찾는다. 색을 줄이면 카드가 소매 색에 섞인다
- 우비 관중 가운데 둘은 뒷모습에 얼굴이 남아 있어, 뒷모습은 세 사람 모두 P의 것을 쓴다
