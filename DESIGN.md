# DESIGN.md — Grade_Split (온라인 교무실 통일 디자인 규격)

## Surface Mode
- **Operate**: 교육·교무 행정 실무 도구. 절제된 시각 위계, `tabular-nums` 고정폭 수치 정렬, 즉각적 상태 피드백(hover, focus, error, empty)이 핵심이다.

## Colors
("보강 알리미 | 온라인 교무실" 통일 팔레트)
### Brand & Deep Teal
- `--primary-color`: `#006b67` (브랜드 마크, 테이블 헤더, Primary 버튼, 활성 배지, 입력 포커스 링/캐럿, `1등급 컷` 강조)
- `--primary-hover`: `#00524f` (Primary/헤더 호버)
- `--primary-header-border`: `#005753` (테이블 헤더 구분선)
- `--primary-light`: `#e6f4f1` (연한 민트: 테이블 짝수행, 활성 그룹 배지, 상태 필, 선택 영역)
- `--primary-border`: `#b2dfdb` (민트 테두리)
- `--primary-hover-row`: `#d1ebe5` (테이블 데이터 행 호버 배경)
- `--accent-color`: `#0d9488` (보조 청록 포인트)

### Neutral Surfaces & Text
- Canvas: `#f8fafc`
- Card Surface: `#ffffff`
- Toolbar / Filter Row: `#f1f5f9`
- Outer Card Border: `#cbd5e1`
- Inner Divider / Cell Border: `#e2e8f0`
- Body Text: `#1f2937`
- Secondary / Muted Text: `#475569` / `#64748b` (WCAG 2.1 AA 4.5:1 이상 준수)

### 5-Grade Semantic Palette (막대 전 구간 `#ffffff` 대비 5.0:1+ 충족)
- **1등급 (Deep Teal)**: 막대 `#006b67` (6.45:1) · 배지 `#e6f4f1` / `#00524f` / `#b2dfdb`
- **2등급 (Ocean Sky)**: 막대 `#0369a1` (5.93:1) · 배지 `#e0f2fe` / `#0369a1` / `#bae6fd`
- **3등급 (Academic Indigo)**: 막대 `#4338ca` (7.73:1) · 배지 `#eef2ff` / `#4338ca` / `#c7d2fe`
- **4등급 (Warm Amber)**: 막대 `#b45309` (5.02:1) · 배지 `#fef3c7` / `#92400e` / `#fde68a`
- **5등급 (Cool Slate)**: 막대 `#475569` (7.58:1) · 배지 `#f1f5f9` / `#334155` / `#cbd5e1`

### Status Semantics
- **Info (`6~14명` 소규모 안내)**: 배경 `#f0f9ff` · 텍스트 `#0369a1` · 보더 `#bae6fd`
- **Success (내부 동점자 / 복사 완료)**: 배경 `#ecfdf5` · 텍스트 `#065f46` · 보더 `#a7f3d0`
- **Warning (`<= 5명` 경고 / 경계 걸침)**: 배경 `#fef3c7` · 텍스트 `#92400e` · 보더 `#fde68a`
- **Error (유효성 / 구간 중복)**: 배경 `#fef2f2` · 텍스트 `#dc2626` · 보더 `#fca5a5`

## Typography, Radii, Touch & Motion
- **Font**: `"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans KR", sans-serif`
- **Minimum Type Scale**: 본문·배지·보조 문구 최소 `12px` (`text-xs`), 수치 데이터 `tabular-nums`, 헤딩 `text-wrap: balance`.
- **3-Tier Radii**: `8px` (`rounded-lg`, 버튼/인풋/태그) · `12px` (`rounded-xl`, 내부 패널/막대) · `16px` (`rounded-2xl`, 최상위 섹션 카드), 상태 배지는 `rounded-full`.
- **Touch Targets**: 모바일 액션·삭제 버튼 최소 `40px~44px` (`min-h-10 min-w-10` 이상).
- **Motion**: `150ms ~ 200ms` 상태 전환, `@media (prefers-reduced-motion: reduce)` 전역 가드 적용.

## Components
### Input & Calculation Cards
- **`InputPanel`**: 좌측 4컬럼 입력 패널(`rounded-2xl border border-[#cbd5e1] bg-white`). 상시 고정 소규모 과목 주의사항 메모 박스, 가운데 정렬·2px Deep Teal 강조 `수강 인원수` 입력란(`autoFocus`), 다중 동점자 그룹 카드(자동 포커스, 모바일 `h-10 w-10` 삭제 버튼).
- **`DistributionChart`**: 우측 상단 5등급 가로 누적 막대 및 범례 카드(`rounded-2xl`). `14명 이하` 소규모 과목 시 파스텔 레드(`#fff1f2`) 표면과 `소규모 과목` 배지로 강조.
- **`GradeTable`**: `table-fixed` 고정 6열(`등급 · 기준 비율(누적) · 등급 인원 · 누적 인원 · 석차 구간 · 동점자`), Deep Teal 헤더(`#006b67`), 연한 민트 짝수행·호버, 원클릭 `결과 복사` 버튼, 모바일 가로 스크롤 안내.
- **`TieResultCard` & `SmallClassNotice`**: 상태 시맨틱(Amber/Emerald/Sky/Red) 배너 및 동점자 중간석차 판정 카드.

### Print Modal (`PrintModal`)
- `role="dialog"`, `aria-modal="true"`, `ESC`/오버레이 닫기, 열림 시 `document.body` 배경 스크롤 잠금, `role="tab"`/`role="tabpanel"` 접근성 연결.
- **교과용 / 학급용 2탭**: 공통 `AcademicTermFields`(학년도 텍스트 입력 + 인라인 `role="alert"` 오류, 학년 `1·2·3` 및 학기 `1·2` 단수 선택 `min-h-11` 버튼).
- **학급용 `n×2` 테이블**: `table-fixed` + `<colgroup>`(`8% / 42% / 42% / 8%`)으로 `교과명`·`수강 인원수 (명)` 동일 너비, `placeholder:text-slate-500` 대비 준수, `Enter` 자동 행 추가, 엑셀 2열 붙여넣기, 행 삭제 `h-10 w-10 sm:h-9 sm:w-9`.
- **출력 설정**: 용지 방향·페이지당 교과 수(`1, 2, 3, 4, 6, 8, 10개`) `aria-pressed` 버튼(`min-h-10`), 최종 제목·공통 막대·페이지 분할 미리보기.

### A4 Print Sheet (`PrintHandoutSheet`)
- 메인 UI(`print:hidden`)의 최상위 형제 요소(`hidden print:block`)로 분리 렌더링해 다중 페이지 끊김 방지.
- 동적 `@page { size: A4 portrait|landscape; margin: 10mm; }` 주입 및 `print-color-adjust: exact` + 흑백 프린터 겸용 테두리 폴백.
- **동점자 미반영**: 순수 `calculateGradeDistribution` 결과만 출력.
- **학급용**: 페이지 최상단 공통 5등급 누적 막대(`10fr 24fr 32fr 24fr 10fr`) + 과목별 비율 비례 5등급 등수 카드 스트립(`1열: 10fr 24fr 32fr 24fr 10fr`, `2열: minmax(17mm, 10fr) 24fr 32fr 24fr minmax(17mm, 10fr)`).
- **교과용**: A4 세로 1장 1교과, 실제 비율 누적 막대 + 비율 비례 등수 카드 + 5열 상세 기준표 + 소규모 과목 안내(해당 시).
