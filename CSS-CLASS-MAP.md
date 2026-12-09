# 공통 클래스 통합 안내 (12-08 전달본 → 12-09)

12-08에 전달한 HTML(커밋 `bbb720d`)을 **그대로 쓰셔도 됩니다.** 이전 클래스명은 CSS 별칭으로 계속 동작하며, 12-09 CSS를 적용한 상태에서 전달본 167개 화면(PC 1600 · 모바일 360)의 계산 스타일을 비교해 동일함을 확인했습니다.
신규 화면(12-09~)부터는 아래 **새 클래스**로 작성합니다. 전달본 화면을 수정할 때도 새 클래스로 바꾸는 것을 권장하나, 필수는 아닙니다.

## 1. 빈 상태(검색 결과 없음 · 데이터 없음)

| 이전 | 새 클래스 | 비고 |
|---|---|---|
| `.mypg-empty` | `.comm-empty.is-lines` | 위·아래 선, 패딩 80/104 |
| `.help-empty` | `.comm-empty.is-box` | 회색 박스 |
| `.find-adv-empty` · `.find-empty` · `.fpkg-empty` | `.comm-empty` + 해당 화면 보조 클래스 유지 | 간격·선은 화면 보조 클래스가 담당 |
| `.mypg-empty.inq-empty` | `.comm-empty.inq-empty` | |
| 안내 문구 `.help` / `.sub` | `.desc` | |

구성: `.comm-empty > .msg` (아이콘은 `::before`), 보조 문구는 `.comm-empty > .desc`.
변형: `is-lines` · `is-box` · `is-plain`(선 없음, 버튼 포함 가능) · `is-under-head`(검색 폼 바로 아래).

## 2. 토스트

| 이전 | 새 |
|---|---|
| `.aihub-toast.dc-toast` · `.aihub-toast.inq-toast` | `.aihub-toast.is-info` (정보 토스트 공통) |

## 3. 목록 공통 (검색 폼 · 표 · 카드)

이전 클래스는 그대로 두었고, 신규 화면에서 아래를 추가로 사용합니다.

| 클래스 | 용도 |
|---|---|
| `.comm-contents` | 본문 영역 폭·여백 |
| `.comm-search` (`-row` `-field` `-lbl` `-ctl` `-btns`) | 조회 조건 박스 (모바일 라벨 `.pc-lbl` / `.mo-lbl`) |
| `.mypg-table.is-fit` | 표 폭 맞춤 |
| `.mypg-cards.is-lbl-fixed` | 모바일 카드 항목명 열 100px 고정 |
| `.mypg-cards.is-roomy` | 모바일 카드 정보 간격 넓힘형 (제목과 정보 16, 항목명 진하게) |
| `.help-title.is-desc-sm` | 페이지 타이틀 설명 문구 작은 크기 |
| `.page-link.is-wide` | 5자리 이상 페이지 번호 |
| `.krds-table-wrap` | 표 래퍼 — 상단선은 래퍼가 담당 (`.ds-tbl` `.di-tbl` `.df-pq-table` `.find-adv-table .tbl`의 개별 상단선은 제거됨, 겉모양 동일) |

## 4. 전달본 대비 마크업이 달라진 부분 (선택 반영)

- 상단 메뉴: 현재 메뉴 `class="gnb-main-trigger active"` / `aria-current` 추가, 개발지원 > 저작권 조회 링크 연결
- 하단 버튼: `krds-btn large` → `krds-btn xlarge` (페이지 하단 목록·제출 버튼, 여러 화면)
- 데이터 상세 하단 `목록으로 돌아가기` 버튼 추가

## 5. 알려진 차이 (시각 영향 없음)

- 빈 상태 컨테이너가 `display:flex; flex-direction:column; align-items:center`로 통일되어 계산 스타일 값만 다릅니다.
- `FIND-001-01` 표 상단선이 표 → 래퍼로 이동했습니다(1px 위치 이동 없음).
