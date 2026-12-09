# AI Hub Publishing

정적 HTML 퍼블리싱 (KRDS HTML Component Kit v1.1.0 기반).

화면 목록은 루트의 `index.html`에서 확인합니다. 화면 ID, 화면명, 케이스별로 링크가 정리되어 있습니다.
빌드나 서버 없이 폴더째 내려받아 `index.html`을 열면 됩니다.

공통 클래스를 통합하면서 이름이 바뀐 부분은 [CSS-CLASS-MAP.md](CSS-CLASS-MAP.md)에 이전 → 새 클래스 대응표로 정리했습니다. 이전 클래스명도 CSS 별칭으로 계속 동작하므로 이전에 전달한 화면은 그대로 사용할 수 있고, 신규 화면부터 새 클래스를 사용합니다.

## 구조
- `index.html` 전체 화면 목록 (화면 ID · 화면명 · 케이스 · 수정일)
- `CSS-CLASS-MAP.md` 공통 클래스 통합에 따른 이전 → 새 클래스 대응표
- `html/<섹션>/` 화면 ID의 구분 단위로 폴더 정리 (`ATD-USER-MEMB-001.html` → `html/memb/`, 케이스는 `_caseN`)
  - `html/main/` 메인
  - `html/memb/` 로그인·회원가입, `_states-member.html` 컴포넌트 상태 확인
  - `html/mypg/` 마이페이지 (로그인 상태 헤더)
  - `html/find/` 데이터 찾기 (FIND-001 목록·`_search` 검색 상태·`_sheet` 모바일 시트, FIND-001-01 상세데이터 검색 레이어, FIND-002 데이터 패키지 목록)
  - `html/data/` 데이터셋 상세·데이터 패키지 상세 (DATA-001 · DATA-002, 이용신청 레이어·Parquet 미리보기 포함)
  - `html/help/` 고객지원 (HELP-001 FAQ · 002·003 문의하기 목록·상세 · 004 문의 등록 · 005 민원접수 · 006 데이터 후보 등록신청 · 007 성과조사, 007-01 모바일 데이터 검색)
  - `html/devs/` 개발지원 (DEVS-003 저작권 조회 · 목록과 `_case1` 결과 없음)
  - `html/comm/` 공통 (COMM, 헤더·GNB 펼침·통합검색 레이어, 메인 공지 팝업 COMM-008 등)
  - 폴더 안에서 공통 파일은 `../../resources/`, 다른 섹션 화면은 `../섹션/파일.html`
- `resources/css/` 화면 단위 CSS는 만들지 않고 아래 파일에 영역별로 나눠 관리
  - `krds/` KRDS 키트 원본 (수정 최소: 경로만 보정)
  - `aihub-tokens.css` Figma 변수 중 키트와 다른 값 덮어쓰기
  - `aihub-icons.css` 아이콘 마스크 정의
  - `components.css` 여러 영역에서 함께 쓰는 컴포넌트 (패키지 링크·배지·토스트·이용 패널·공지 팝업, 목록 공통(건수·표→카드·빈 상태 `.comm-empty`)·검색 조건 `.comm-search` 등)
  - `aihub.css` 공통 레이아웃 (헤더·푸터·관련 누리집·알림)
  - `member.css` 로그인·회원가입
  - `mypage.css` 마이페이지 (제목 + 탭 링크, 건수·표→모바일 카드·페이지·빈 상태, 탭별 화면)
  - `find.css` 데이터 찾기 (검색 밴드·필터·카드·모바일 필터 시트, 검색 상태·상세검색 레이어·패키지 목록)
  - `data.css` 데이터셋·데이터 패키지 상세 (이용 패널, 탭, 활용 사례, 이용신청·미리보기 레이어)
  - `help.css` 고객지원 (제목·검색 줄·결과 없음, FAQ·문의하기·민원접수·후보 등록신청·성과조사, 클래스 접두사 help-·hq-·hb-·hc-·hd-)
  - `main.css` 메인 (ATD-USER-MAIN-001)
  - `motion.css` 모션 공통
- `resources/js/` `motion.js` 모션 공통, `aihub-common.js` 키트에 없는 공통 동작, `krds/` KRDS 키트 스크립트
- `resources/img/` `brand/` 로고, `comm/` 공지 팝업 자리표시 이미지, `component/` 컴포넌트 이미지, `main/` 메인, `mypg/` 마이페이지

## 브레이크포인트
360 / 768 / 1024 / 1280 (KRDS 기준)

## 작성 기준
- 웹 접근성: KWCAG 2.2 (한국형 웹 콘텐츠 접근성 지침) 기준
- 문구: 기획서 원문 그대로 사용하고 어투만 ㅂ니다/십시오체로 통일
