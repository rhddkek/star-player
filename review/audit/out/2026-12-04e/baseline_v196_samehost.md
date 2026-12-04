# 같은 호스트 기준선 · 지난 빌드(v196, snap196) 감사 봇 단독 실행 (v197 감사 직후, 같은 옵션)

- 목적: fps·긴 작업이 게임 변화인지 호스트 변화인지 구분. 지난 평가 때 기준선(2026-12-04d/baseline_v195_samehost.md, fps 53~56)보다 지금 호스트가 느림
- 지난 빌드 같은 시각 단독: 고교 결승 fps 44 · 긴 작업 23회 1672ms, 한국 2부 1R fps 48 · 23회 1823ms, 로딩 2375ms
- 이번 빌드(report.md): 고교 결승 fps 43 · 31회 1881ms, 한국 2부 1R fps 50 · 15회 1170ms, 로딩 2395ms

## 지난 빌드 감사 보고 원문

# 플레이 감사 보고 · 2026-12-04 09:36

대상: /tmp/claude-0/-home-claude/99dc0c2a-f95d-5557-84c3-47562decaedf/scratchpad/snap196/index.html · 실행 5.6분 · 시즌 2 + 후반 있음 · 실경기 목표 2

## 핵심 수치
- 총 탭 58 · 진행한 경기 111 · 경기당 탭 0.4
- 처음 킥오프까지: 5탭 · 0.11분
- 로딩 2375ms · 탭 실패 1 · 막힘 0 · 페이지 오류 0 · 콘솔 오류 0

## 시즌별
- [시즌 끝] 시즌 1 · 용인 물결 FC(kr-2) 9/17위 · OVR 51 · 19세 · 출전 33(명단 제외 0) · 골 리그 14/컵 0/대표 0 (리그 득점표 14) · 도움 5 · 평점 6.91 · 돈 3,261만 · 신뢰 100 · 누적 탭 21 · 4.1분
- [시즌 끝] 시즌 2 · 용인 물결 FC(kr-2) 4/17위 · OVR 53 · 20세 · 출전 34(명단 제외 0) · 골 리그 12/컵 1/대표 0 (리그 득점표 12) · 도움 7 · 평점 6.97 · 돈 11,355만 · 신뢰 100 · 누적 탭 36 · 4.2분
- [시즌 끝] 시즌 12 · 발리 레드(id-1) 5/18위 · OVR 55 · 30세 · 출전 44(명단 제외 0) · 골 리그 8/컵 1/대표 0 (리그 득점표 8) · 도움 3 · 평점 6.77 · 돈 834,529만 · 신뢰 36 · 누적 탭 54 · 5.6분
- [마지막] 시즌 13 · 잉골슈타트 아들러(de-3) 1/20위 · OVR 55 · 30세 · 출전 0(명단 제외 0) · 골 리그 0/컵 0/대표 0 (리그 득점표 0) · 도움 0 · 평점 0 · 돈 836,233만 · 신뢰 60 · 누적 탭 58 · 5.6분

## 실경기 (키보드 봇이 직접 뜀)
- 전국 고교대회 결승: 실제 102초 · 95′까지 · 스코어 2-0 · fps 44 · 긴 작업 23회 1672ms · 스킬 1번 · 공 소유 비율(나 24.9% / 동료 13.3% / 상대 23.8% / 주인 없음 37.9% — 그중 패스·슛 비행 27.4%) · 플레이 아닌 시간 3.5% · 공과 평균 거리 7.6m · 내 기록 {"shots":3,"passes":5,"passOk":4,"tackles":0,"goals":1,"assists":1,"fouls":0,"cards":0,"touches":10,"recv":10,"firstTouch":47,"heavy":2,"recvAct":8,"lifts":1,"fwdPass":1,"keyPass":1,"quickLoss":1,"longTouch":1,"beats":1,"onT":3,"recvPress":2,"after":2,"walls":1,"runs":1,"crosses":1,"oneTouch":1,"perfect":1} · 막힘 0
- 한국 2부 1라운드: 실제 125초 · 95′까지 · 스코어 1-2 · fps 48 · 긴 작업 23회 1823ms · 스킬 4번 · 공 소유 비율(나 37% / 동료 5.7% / 상대 25.7% / 주인 없음 31.6% — 그중 패스·슛 비행 21.1%) · 플레이 아닌 시간 1.7% · 공과 평균 거리 7.9m · 내 기록 {"shots":4,"passes":2,"passOk":1,"tackles":0,"goals":1,"assists":0,"fouls":0,"cards":0,"touches":5,"recv":5,"firstTouch":11,"recvAct":5,"longTouch":3,"recvPress":2,"beats":5,"moves":4,"pressWins":2,"walls":0,"thru":1,"after":3,"escape":1,"lifts":1,"fwdPass":1,"onT":2} · 막힘 0

## 반복해서 뜬 창 (횟수)
- 19× ab-m «5경기 완료»
- 3× DIV «주전 경쟁 시작»
- 2× overlay «경기 준비»
- 1× ab-m «1경기 진행 · 라이벌전 대기»
- 1× ab-m «2경기 완료»
- 1× neg-m «용인 물결 FC»
- 1× sv-m «용인 물결 FC»
- 1× ab-m «2경기 진행 · 라이벌전 대기»
- 1× ab-m «3경기 진행 · 플레이오프 대기»
- 1× ab-m «4경기 완료»
- 1× neg-m «발리 레드»
- 1× ab-m «5경기 완료 · 다음 라이벌전»
- 1× ab-m «6경기 완료»
- 1× ab-m «2경기 진행 · 선두권 맞대결 대기»
- 1× ab-m «1경기 진행 · 컵 결승 대기»

## 화면 방문 (횟수)
- 19× screen-hub {ab-m} «5경기 완료»
- 5× screen-hub «커리어 홈»
- 4× screen-cer «김광우»
- 3× screen-hub {DIV} «주전 경쟁 시작»
- 3× screen-hub «이적 시장»
- 2× screen-match «100»
- 2× screen-match {overlay} «경기 준비»
- 1× screen-title
- 1× screen-cut
- 1× screen-match «⚡»
- 1× screen-result «김포»
- 1× screen-hub {ab-m} «1경기 진행 · 라이벌전 대기»
- 1× screen-hub {ab-m} «2경기 완료»
- 1× screen-cer «김광우 18세 · FW»
- 1× screen-hub {neg-m} «용인 물결 FC»
- 1× screen-hub {sv-m} «용인 물결 FC»
- 1× screen-hub {ab-m} «2경기 진행 · 라이벌전 대기»
- 1× screen-hub {ab-m} «3경기 진행 · 플레이오프 대기»
- 1× screen-hub {ab-m} «4경기 완료»
- 1× screen-hub {neg-m} «발리 레드»

## 버튼 → 실제 행선지
- 5경기 더 ▶▶ ⇒ screen-hub {ab-m} (20)
- 자동 진행 ▶▶ ⇒ screen-hub {ab-m} (6)
- 5경기 진행 ▶▶ ⇒ screen-hub {ab-m} (3)
- 시즌 결산 › ⇒ screen-cer (3)
- 건너뛰기 ⇒ screen-cer (3)
- 이적시장으로 › ⇒ screen-hub (3)
- 조건 검토 › ⇒ screen-hub {neg-m} (3)
- 킥오프 ▶ ⇒ screen-match (2)
- 이 이야기로 시즌 시작 › ⇒ screen-hub (2)
- 출전 우선 조건으로 계약 ⇒ screen-hub {DIV} (2)
- 새 커리어 ⇒ screen-title (1)
- 커리어 시작 ▶ ⇒ screen-cut (1)
- 건너뛰기 ▶▶ ⇒ screen-match (1)
- 건너뛰기 ⇒ screen-match {overlay} (1)
- 용인 입단 ⇒ screen-hub {DIV} (1)
- 준비 완료 ⇒ screen-hub (1)
- 경기 시작 ▶ ⇒ screen-match {overlay} (1)
- 이제 시작이에요 명성 +20 ⇒ screen-result (1)
- 다음 경기 준비 ▶ ⇒ screen-hub (1)
- 5경기 ⇒ screen-hub (1)
- 균형 조건으로 재계약 ⇒ screen-hub {sv-m} (1)

## 탭 실패
- '5경기 진행 ▶▶' @ screen-hub «커리어 홈» — elementHandle.tap: Timeout 1500ms exceeded.

## 막힘
- 없음

## 화면 점검 (글자 잘림·작은 글씨·작은 터치 영역·겹침·화면 밖)

## 남은 해요체·합니다체 (따옴표 대사 제외)
- 없음

## 화면에 나온 골 수 (실제 값은 시즌별 표와 대조)
- 1골 @ screen-result «김포» [005_result_김포.png]
- 5선발 · 1골 1도움 @ screen-hub {ab-m} «5경기 완료» [006_ab-m_5경기완료.png]
- 1골 @ screen-hub {ab-m} «5경기 완료» [006_ab-m_5경기완료.png]
- 1선발 · 1골 0도움 @ screen-hub {ab-m} «1경기 진행 · 라이벌전 대기» [007_ab-m_1경기진행라이벌전대기.png]
- 1골 @ screen-hub {ab-m} «1경기 진행 · 라이벌전 대기» [007_ab-m_1경기진행라이벌전대기.png]
- 2선발 · 1골 0도움 @ screen-hub {ab-m} «2경기 완료» [008_ab-m_2경기완료.png]
- 1골 @ screen-hub {ab-m} «2경기 완료» [008_ab-m_2경기완료.png]
- · 원주전 3골 @ screen-cer «김광우 18세 · FW» [009_cer_김광우18세FW.png]
- 33
골 (전 대회) @ screen-cer «김광우 18세 · FW» [009_cer_김광우18세FW.png]
- 14
골 @ screen-cer «김광우» [010_cer_김광우.png]
- 2선발 · 1골 1도움 @ screen-hub {ab-m} «2경기 진행 · 라이벌전 대기» [014_ab-m_2경기진행라이벌전대기.png]
- 1골 @ screen-hub {ab-m} «2경기 진행 · 라이벌전 대기» [014_ab-m_2경기진행라이벌전대기.png]
- 3선발 · 0골 1도움 @ screen-hub {ab-m} «3경기 진행 · 플레이오프 대기» [015_ab-m_3경기진행플레이오프대기.png]
- 4선발 · 1골 1도움 @ screen-hub {ab-m} «4경기 완료» [016_ab-m_4경기완료.png]
- 1골 @ screen-hub {ab-m} «4경기 완료» [016_ab-m_4경기완료.png]
- 5교체 · 0골 0도움 @ screen-hub {ab-m} «5경기 완료 · 다음 라이벌전» [018_ab-m_5경기완료다음라이벌전.png]
- 6교체 · 0골 0도움 @ screen-hub {ab-m} «6경기 완료» [019_ab-m_6경기완료.png]
- 2교체 · 0골 0도움 @ screen-hub {ab-m} «2경기 진행 · 선두권 맞대결 대기» [020_ab-m_2경기진행선두권맞대결대.png]
- 1교체 · 0골 0도움 @ screen-hub {ab-m} «1경기 진행 · 컵 결승 대기» [021_ab-m_1경기진행컵결승대기.png]
- 시즌 목표 득점까지 1골 @ screen-hub {ab-m} «1경기 진행 · 컵 결승 대기» [021_ab-m_1경기진행컵결승대기.png]
- 1선발 2교체 · 1골 0도움 @ screen-hub {ab-m} «3경기 완료» [022_ab-m_3경기완료.png]
- 1골 @ screen-hub {ab-m} «3경기 완료» [022_ab-m_3경기완료.png]
- 28골 @ screen-cer «아스나위 시레가르» [023_cer_아스나위시레가르.png]
- 24골 3도움 · 22세 · @ screen-cer «아스나위 시레가르» [023_cer_아스나위시레가르.png]
- 27골 6도움 · 28세 · @ screen-cer «아스나위 시레가르» [023_cer_아스나위시레가르.png]
- 잉글랜드 1부 · 26골 10도움 · 맨스카이 @ screen-cer «아스나위 시레가르» [023_cer_아스나위시레가르.png]

## 오류
- 없음

## 메모
- 후반 커리어: 시즌 11까지 내부 빨리 감기 뒤 시즌 12를 화면으로 진행
- 빨리 감기 시즌 1: 힙 98MB
- 빨리 감기 시즌 2: 힙 153MB
- 빨리 감기 시즌 3: 힙 79MB
- 빨리 감기 시즌 4: 힙 87MB
- 빨리 감기 시즌 5: 힙 92MB
- 빨리 감기 시즌 6: 힙 104MB
- 빨리 감기 시즌 7: 힙 160MB
- 빨리 감기 시즌 8: 힙 175MB
- 빨리 감기 시즌 9: 힙 92MB

## 흐름 (마지막 120탭)
- 0.06분 screen-title → [새 커리어] → screen-title
- 0.07분 screen-title → [커리어 시작 ▶] → screen-cut
- 0.09분 screen-cut → [건너뛰기 ▶▶] → screen-match «100»
- 0.11분 screen-match «100» → [건너뛰기] → screen-match {overlay} «경기 준비»
- 0.12분 screen-match {overlay} «경기 준비» → [킥오프 ▶] → screen-match «100»
- 1.84분 screen-pro «고교 마지막 경기» → [용인 입단] → screen-hub {DIV} «주전 경쟁 시작»
- 1.86분 screen-hub {DIV} «주전 경쟁 시작» → [준비 완료] → screen-hub «커리어 홈»
- 1.88분 screen-hub «커리어 홈» → [경기 시작 ▶] → screen-match {overlay} «경기 준비»
- 1.89분 screen-match {overlay} «경기 준비» → [킥오프 ▶] → screen-match «⚡»
- 3.99분 screen-result {keep prs-m} → [이제 시작이에요 명성 +20] → screen-result «김포»
- 4분 screen-result «김포» → [다음 경기 준비 ▶] → screen-hub «커리어 홈»
- 4.01분 screen-hub «커리어 홈» → [5경기] → screen-hub «커리어 홈»
- 4.02분 screen-hub «커리어 홈» → [5경기 진행 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 4.02분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «1경기 진행 · 라이벌전 대기»
- 4.03분 screen-hub {ab-m} «1경기 진행 · 라이벌전 대기» → [자동 진행 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 4.04분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 4.05분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 4.06분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 4.07분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 4.08분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «2경기 완료»
- 4.09분 screen-hub {ab-m} «2경기 완료» → [시즌 결산 ›] → screen-cer «김광우 18세 · FW»
- 4.1분 screen-cer «김광우 18세 · FW» → [건너뛰기] → screen-cer «김광우»
- 4.11분 screen-cer «김광우» → [이적시장으로 ›] → screen-hub «이적 시장»
- 4.12분 screen-hub «이적 시장» → [조건 검토 ›] → screen-hub {neg-m} «용인 물결 FC»
- 4.13분 screen-hub {neg-m} «용인 물결 FC» → [균형 조건으로 재계약] → screen-hub {sv-m} «용인 물결 FC»
- 4.14분 screen-hub {sv-m} «용인 물결 FC» → [이 이야기로 시즌 시작 ›] → screen-hub «커리어 홈»
- 4.15분 screen-hub «커리어 홈» → [5경기 진행 ▶▶] → screen-hub {ab-m} «2경기 진행 · 라이벌전 대기»
- 4.16분 screen-hub {ab-m} «2경기 진행 · 라이벌전 대기» → [자동 진행 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 4.17분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 4.18분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 4.18분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 4.19분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 4.2분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 4.21분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «3경기 진행 · 플레이오프 대기»
- 4.22분 screen-hub {ab-m} «3경기 진행 · 플레이오프 대기» → [자동 진행 ▶▶] → screen-hub {ab-m} «4경기 완료»
- 4.23분 screen-hub {ab-m} «4경기 완료» → [시즌 결산 ›] → screen-cer «김광우»
- 4.24분 screen-cer «김광우» → [건너뛰기] → screen-cer «김광우»
- 4.25분 screen-cer «김광우» → [이적시장으로 ›] → screen-hub «이적 시장»
- 4.25분 screen-hub «이적 시장» → [조건 검토 ›] → screen-hub {neg-m} «발리 레드»
- 4.27분 screen-hub {neg-m} «발리 레드» → [출전 우선 조건으로 계약] → screen-hub {DIV} «주전 경쟁 시작»
- 5.44분 screen-hub {sv-m} «발리 레드» → [이 이야기로 시즌 시작 ›] → screen-hub «커리어 홈»
- 5.45분 screen-hub «커리어 홈» → [5경기 진행 ▶▶] → screen-hub {ab-m} «5경기 완료 · 다음 라이벌전»
- 5.47분 screen-hub {ab-m} «5경기 완료 · 다음 라이벌전» → [자동 진행 ▶▶] → screen-hub {ab-m} «6경기 완료»
- 5.48분 screen-hub {ab-m} «6경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 5.48분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «2경기 진행 · 선두권 맞대결 대기»
- 5.49분 screen-hub {ab-m} «2경기 진행 · 선두권 맞대결 대기» → [자동 진행 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 5.5분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 5.51분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 5.52분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 5.53분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 5.54분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «1경기 진행 · 컵 결승 대기»
- 5.54분 screen-hub {ab-m} «1경기 진행 · 컵 결승 대기» → [자동 진행 ▶▶] → screen-hub {ab-m} «5경기 완료»
- 5.55분 screen-hub {ab-m} «5경기 완료» → [5경기 더 ▶▶] → screen-hub {ab-m} «3경기 완료»
- 5.56분 screen-hub {ab-m} «3경기 완료» → [시즌 결산 ›] → screen-cer «아스나위 시레가르»
- 5.57분 screen-cer «아스나위 시레가르» → [건너뛰기] → screen-cer «김광우»
- 5.58분 screen-cer «김광우» → [이적시장으로 ›] → screen-hub «이적 시장»
- 5.59분 screen-hub «이적 시장» → [조건 검토 ›] → screen-hub {neg-m} «잉골슈타트 아들러»
- 5.6분 screen-hub {neg-m} «잉골슈타트 아들러» → [출전 우선 조건으로 계약] → screen-hub {DIV} «주전 경쟁 시작»