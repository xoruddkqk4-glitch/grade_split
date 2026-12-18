# Grade_Split Impeccable 25대 전수 검증 및 개선 구현 계획서

- **대상 프로젝트**: `Grade_Split` (`c:\Users\user\Desktop\web app\13-grade_split`)
- **진단 일시**: 2026-12-18 10:40 (KST)
- **정적 스캔 결과**:
  - `impeccable detect --json src index.html`: **0건** (`[]`)
  - `impeccable doctor`: **드리프트 0건** (`No drift found. Every artifact matches what this version reads.`)
  - `impeccable context`: `NO_PRODUCT_MD`, `designPath: null` (디자인 시스템·제품 컨텍스트 문서 미생성)
- **25대 항목 종합 분포**: `✅ PASS` **8개** / `⚠️ WARN` **15개** / `❌ FAIL` **2개**

> [!IMPORTANT]
> 본 문서는 `/impeccable-all` 진단 결과에 따른 구현 계획서입니다. **소스 코드는 일절 수정되지 않았으며**, 사용자가 `/apply` 명령어를 입력하면 아래 단계별 리팩토링을 순서대로 반영합니다.

---

## 0. 레퍼런스 색감 시스템 분석 ("보강 알리미 | 온라인 교무실")

첨부된 레퍼런스 웹앱(`보강 알리미 | 온라인 교무실`)의 CSS 변수·배지·테이블 색감 체계를 추출하여 **Grade_Split**의 브랜드·표면·시맨틱 컬러 시스템에 반영한다.

### ① 브랜드 & 기본 청록(Deep Teal) 체계
| 토큰명 | HEX 값 | 레퍼런스 용도 | Grade_Split 반영 위치 |
| :--- | :--- | :--- | :--- |
| `--primary-color` | `#006b67` | 앱 타이틀, 테이블 헤더, Primary 버튼, 활성 탭 | 상단 브랜드 아이콘/타이틀 포인트, 테이블 헤더(`th`), Primary 버튼, 입력 포커스 링·캐럿, `1등급 컷` 강조 |
| `--primary-hover` | `#00524f` | Primary 버튼 및 정렬 헤더 호버 | Primary 버튼/정렬 헤더 호버 상태 |
| `--primary-header-border` | `#005753` | 테이블 헤더 경계선 | `GradeTable` 헤더 셀 보더 |
| `--primary-light` | `#e6f4f1` | 연한 민트(테이블 짝수행, 활성 배지, 스텝 번호) | 테이블 짝수행 은은한 배경, `1등급`·활성 그룹 소프트 배지, 상단 상태 필, 텍스트 선택 배경 |
| `--primary-border` | `#b2dfdb` | 민트 계열 배지/헤더 보더 | 소프트 민트 배지·추가 버튼·헤더 필 테두리 |
| `--primary-hover-row` | `#d1ebe5` | 테이블 행 호버 배경 | `GradeTable` 데이터 행 호버 배경 |
| `--accent-color` | `#0d9488` | 보조 청록 포인트 | 보조 액센트 및 인터랙션 상태 |

### ② 뉴트럴 표면 & 텍스트
- **배경/표면**: 캔버스 `--bg-canvas: #f8fafc` / 카드 `--card-bg: #ffffff` / 보조 툴바·테이블 필터행 `#f1f5f9`
- **경계선**: 카드 외곽선 `#cbd5e1`, 내부 셀·구분선 `#e2e8f0`
- **텍스트**: 기본 본문 `--text-main: #1f2937`, 보조/라벨 `#475569` / `#64748b` (4.5:1 이상 대비 준수)

### ③ 시맨틱 컬러 (온라인 교무실 통일 톤)
- **정보/안내 (Sky)**: 텍스트 `#0369a1` / `#0284c7`, 배경 `#f0f9ff` / `#e0f2fe`, 보더 `#bae6fd` → `SmallClassNotice` 정보 배너(`6~14명`)
- **정상/확인 (Emerald)**: 텍스트 `#047857` / `#059669` / `#065f46`, 배경 `#ecfdf5` / `#d1fae5`, 보더 `#a7f3d0` → `TieResultCard` 경계 걸침 없음(구간 내부) 안내, 복사 완료 피드백
- **주의/경고 (Amber)**: 텍스트 `#92400e`, 배경 `#fef3c7`, 보더 `#fde68a` → `SmallClassNotice` 소규모 경고 배너(`5명 이하`), `TieResultCard` 경계 걸침 경고 안내
- **오류/긴급 (Red)**: 텍스트 `#dc2626` / `#ef4444`, 배경 `#fef2f2` / `#fff1f2`, 보더 `#fca5a5` → 유효성·석차 구간 중복 오류 카드 및 경고 문구

### ④ Grade_Split 5등급 시맨틱 팔레트 재매핑
레퍼런스 배지 색감(`.badge-period`, `.badge-sub-class`, `.badge-subject`, `.badge-reason`)과 통일하면서, **가로 누적 막대 전 구간 흰 글자(`#ffffff`) WCAG AA 4.5:1 이상 대비**를 충족하도록 재매핑한다:

| 등급 | 계열명 | 누적 막대 배경 (`barBg` + `text-white`) | 흰 글자 대비 | 소프트 배지 (`badgeBg` / `badgeText` / `badgeBorder`) |
| :---: | :--- | :---: | :---: | :--- |
| **1등급** | Deep Teal | `#006b67` | **6.45 : 1** | `#e6f4f1` / `#00524f` / `#b2dfdb` |
| **2등급** | Ocean Sky | `#0369a1` | **5.93 : 1** | `#e0f2fe` / `#0369a1` / `#bae6fd` |
| **3등급** | Academic Indigo | `#4338ca` | **7.73 : 1** | `#eef2ff` / `#4338ca` / `#c7d2fe` |
| **4등급** | Warm Amber | `#b45309` | **5.02 : 1** | `#fef3c7` / `#92400e` / `#fde68a` |
| **5등급** | Cool Slate | `#475569` | **7.58 : 1** | `#f1f5f9` / `#334155` / `#cbd5e1` |

---

## 1. 6대 도메인 25대 전수 검사 스코어카드

| # | 도메인 | 세부 항목 | 판정 | 주요 발견 사항 |
| :---: | :--- | :--- | :---: | :--- |
| 1 | 1. 시스템 & 컨텍스트 | `detect` | ✅ PASS | `impeccable detect --json src index.html` 결과 정적 안티패턴 위반 0건 (12개 파일 스캔 완료; 런타임 DOM 대비·터치 타깃은 수동 코드 감사로 보완). |
| 2 | 1. 시스템 & 컨텍스트 | `doctor` | ✅ PASS | `impeccable doctor` 실행 결과 아티팩트 드리프트 없음(`No drift found`). |
| 3 | 1. 시스템 & 컨텍스트 | `init` | ❌ FAIL | 프로젝트 루트에 `PRODUCT.md` 미존재(`NO_PRODUCT_MD`). 제품 목적, 대상 사용자(교사/성적 담당자), 2022 개정 교육과정 도메인 제약 문서화 필요. |
| 4 | 1. 시스템 & 컨텍스트 | `document` | ❌ FAIL | 프로젝트 루트에 `DESIGN.md` 미존재(`designPath: null`). 타이포그래피, 시맨틱 컬러, 곡률, 간격, Operate 모드 규격 문서화 필요. |
| 5 | 1. 시스템 & 컨텍스트 | `extract` | ⚠️ WARN | 등급 컬러는 `src/utils/gradeTheme.ts`에 분리되어 있으나, 표면·보더·포커스 링·곡률 토큰이 컴포넌트 유틸리티 클래스에 분산되어 있어 `src/index.css` `@theme` 토큰화 필요. |
| 6 | 2. 사용성 & 접근성 | `critique` | ⚠️ WARN | 실시간 피드백·정보 구조는 우수(약 34/40)하나, 모든 동점자 그룹이 오류 상태일 때 우측 결과 영역에 오류 안내가 없어 모바일 스크롤 시 상태 인지 저하. 산출표 복사 등 업무 편의 기능 부재. |
| 7 | 2. 사용성 & 접근성 | `audit` | ⚠️ WARN | **P1 결함 포함**: ① `InputPanel.tsx:215` 그룹 삭제(`×`) 버튼(`h-6 w-6`, 24×24px)과 `초기화`/`동점자 구간 추가` 버튼(`py-1.5`)이 모바일 터치 타깃 44px 미달. ② `GradeTable.tsx:63,74,90,94,101,109,117`의 `text-slate-400`(2.56:1), `text-slate-300`(1.5:1) 및 `InputPanel.tsx:83,242,274`의 `placeholder:text-slate-400`(2.56:1)이 WCAG 2.1 AA 4.5:1 미달. ③ `DistributionChart.tsx:41,58` `role="img"` 내부 `aria-label`이 스크린리더에서 무시될 수 있어 컨테이너 `aria-label` 통합 필요. |
| 8 | 2. 사용성 & 접근성 | `clarify` | ⚠️ WARN | `InputPanel.tsx:227` 레이블 `"발생 석차"`를 `"공동 석차(시작)"` 등으로 구체화할 여지가 있으며, 빈 상태 안내(`text-[11px]`)를 12px(`text-xs`) 이상으로 상향 필요. |
| 9 | 3. 시각 & 타이포그래피 | `typeset` | ⚠️ WARN | 한글 가독성 하한(12px) 미만인 `text-[11px]` 클래스가 7곳(`DistributionChart.tsx:89`, `InputPanel.tsx:116,142,195,200,205`, `GradeTable.tsx:81`)에 사용됨. `src/index.css`에 헤딩 `text-wrap: balance`, `caret-color`, `scrollbar-gutter: stable` 미적용. |
| 10 | 3. 시각 & 타이포그래피 | `colorize` | ⚠️ WARN | ① `TieResultCard.tsx:114` 경계 걸침 안내(`indigo`)가 `1등급` 색상과 충돌 → `amber` 경고 톤으로 분리 필요. ② 레퍼런스("보강 알리미 \| 온라인 교무실")의 **Deep Teal(`#006b67`) + 연한 민트(`#e6f4f1`)** 브랜드 체계를 도입해 교무실 도구군과 색감을 통일할 필요가 있음. |
| 11 | 3. 시각 & 타이포그래피 | `layout` | ⚠️ WARN | `DistributionChart.tsx:72` 범례 `grid-cols-2 sm:grid-cols-5`가 모바일(2+2+1 고아 셀) 및 태블릿(`640~768px` 5열 좁은 폭에서 텍스트 2줄 줄바꿈) 불균형 유발. |
| 12 | 3. 시각 & 타이포그래피 | `bolder` | ✅ PASS | 업무용(Operate 모드)에 적합한 절제된 팔레트와 수치 위계(`tabular-nums`) 확보. 레퍼런스 기반 Deep Teal(`#006b67`) 테이블 헤더·민트 짝수행·전 등급 `>= 5.0:1` 막대 대비 적용으로 한층 선명한 교무실 정체성 부여 예정. |
| 13 | 3. 시각 & 타이포그래피 | `quieter` | ⚠️ WARN | `TieResultCard.tsx:57-60` 상단 헤더 `"최종 부여 N등급"` 배지와 `95-107` 4번째 강조 카드(`최종 부여 등급: N등급`)가 동일 정보를 근접 중복 표시해 시각 밀도 증가. |
| 14 | 4. 디테일 & 인터랙션 | `polish` | ⚠️ WARN | 곡률 체계가 `rounded-md`(6px), `rounded-lg`(8px), `rounded-xl`(12px), `rounded-2xl`(16px)로 4단계 혼용됨 → 3단계(`8px / 12px / 16px`, 상태 배지만 `rounded-full`)로 통일 필요. |
| 15 | 4. 디테일 & 인터랙션 | `animate` | ⚠️ WARN | `src/index.css`에 `@media (prefers-reduced-motion: reduce)` 전역 가드 미설정. 동점자 그룹 추가 시 부드러운 진입 피드백 부재. |
| 16 | 4. 디테일 & 인터랙션 | `delight` | ⚠️ WARN | `동점자 구간 추가` 클릭 시 새 그룹의 석차 입력란 자동 포커스 및 산출표 원클릭 복사(`복사됨` 상태 피드백) 도입 시 업무 흐름 개선 가능. |
| 17 | 4. 디테일 & 인터랙션 | `overdrive` | ✅ PASS | 업무용 계산기 성격에 맞춰 과도한 연출을 배제하고 계산 정확성과 즉시 응답성에 집중함. |
| 18 | 5. 견고성 & 상태 처리 | `harden` | ⚠️ WARN | ① `GradeTable.tsx:80`의 `{isHighlighted && !isEmpty && ...}` 조건 때문에 인원이 `0명`인 등급(예: 5명 과목 5등급)에 동점자 등급이 부여될 경우 부여 배지가 숨겨지는 엣지 케이스 존재. ② `totalStudents` 비정상 초대형 정수(예: 10억 이상) 상한 방어(`<= 100,000`) 미적용. |
| 19 | 5. 견고성 & 상태 처리 | `onboard` | ⚠️ WARN | 초기 빈 동점자 상태(`InputPanel.tsx:138-145`)가 안내 텍스트만 제공하고 인라인 액션 버튼이 없어 시선이 상단 추가 버튼으로 이동해야 함. |
| 20 | 5. 견고성 & 상태 처리 | `distill` | ⚠️ WARN | `TieResultCard.tsx` 내 등급 중복 배지 제거 및 그룹 헤더 간소화 여지 존재. |
| 21 | 5. 견고성 & 상태 처리 | `adapt` | ⚠️ WARN | 모바일 `375px` 기준 `GradeTable.tsx:26`(`min-w-[500px]`)의 가로 스크롤 힌트 부재 및 `DistributionChart.tsx:72` 태블릿 5열 범례 줄바꿈 대응 필요. |
| 22 | 5. 견고성 & 상태 처리 | `optimize` | ✅ PASS | `useMemo` 기반 파생 연산과 경량 번들 구성 양호(`index.html`에 `cdn.jsdelivr.net` `preconnect` 링크 추가 권장). |
| 23 | 6. 구조 & 대안 탐색 | `shape` | ✅ PASS | 좌측 고정 입력(4컬럼) + 우측 실시간 결과(8컬럼) 정보 아키텍처가 업무형 계산기에 최적. |
| 24 | 6. 구조 & 대안 탐색 | `live` | ✅ PASS | `.agents/rules/rules.md` Rule 1(터미널 전용 검증 정책)에 따라 자동 브라우저 구동을 생략하고 코드·토큰 구조로 검증 완료. |
| 25 | 6. 구조 & 대안 탐색 | `generate` | ✅ PASS | 순수 계산 유틸(`gradeCalculator.ts`)과 UI 컴포넌트가 완전히 분리되어 변형(Variant) 확장에 유리한 구조. |

---

## 2. 우선순위별 핵심 개선 과제

### P1 (Critical — 접근성 · 명도 대비 · 엣지 버그)
1. **WCAG 2.1 AA 명도 대비 보정 (4.5:1 이상 확보)**:
   - `GradeTable.tsx`: 비활성(`0명`) 행의 `text-slate-400`/`text-slate-300`을 `text-slate-500` 이상(`#64748b`, 흰 배경 대비 4.76:1)으로 상향.
   - `InputPanel.tsx`: `placeholder:text-slate-400`을 `placeholder:text-slate-500`으로 보정.
2. **모바일 최소 터치 타깃 확보 (44×44px)**:
   - `InputPanel.tsx`: 그룹 삭제(`×`) 버튼(`h-6 w-6`)을 최소 `h-10 w-10 sm:h-8 sm:w-8`(또는 `min-h-11 min-w-11` 터치 영역)으로 확대하고, `초기화`·`동점자 구간 추가` 버튼도 `min-h-10` 이상으로 확보.
3. **12px 미만 폰트 제거 (`text-[11px]` 전수 교체)**:
   - `DistributionChart.tsx`, `InputPanel.tsx`, `GradeTable.tsx` 내 7곳의 `text-[11px]`를 모두 `text-xs`(12px)로 상향.
4. **0명 등급 동점자 부여 배지 누락 엣지 버그 수정**:
   - `GradeTable.tsx:80`의 `{isHighlighted && !isEmpty && ...}`에서 `!isEmpty` 조건을 제거해 인원수가 0명인 등급으로 판정된 극단적 소규모 사례에서도 `N번 그룹 부여` 배지가 표시되도록 수정.
5. **차트 스크린리더 접근성 보완**:
   - `DistributionChart.tsx`의 `role="img"` 컨테이너 `aria-label`에 각 등급별 인원과 비율 요약 문자열을 통합 제공.

### P2 (Important — 시스템 문서 · 시맨틱 컬러 · 반응형 · 오류 피드백)
1. **제품·디자인 컨텍스트 문서화 및 `@theme` 토큰 추출**:
   - `PRODUCT.md`, `DESIGN.md` 신규 작성 및 `src/index.css`에 `@theme` 토큰, `caret-color`, `scrollbar-gutter: stable`, `prefers-reduced-motion` 가드 추가.
2. **온라인 교무실 색감 통합 · 시맨틱 컬러 역할 분리 · 중복 정보 정리**:
   - **전반적 브랜드 색감 전환 (`gradeTheme.ts`, `index.css`, 전 컴포넌트)**: 기존 Indigo 중심 기본색을 레퍼런스의 **Deep Teal(`#006b67`) + 연한 민트(`#e6f4f1`)** 체계로 통일하고, `GradeTable`에 Deep Teal 헤더(`#006b67`)·민트 짝수행(`#e6f4f1/45`)·민트 호버(`#d1ebe5/55`)를 적용.
   - **5등급 막대 전 구간 대비 상향**: 4등급(`#b45309`)·5등급(`#475569`) 포함 전 등급 막대가 흰 글자(`#ffffff`) 5.0:1 이상의 대비를 유지하도록 재매핑.
   - **`TieResultCard.tsx`**: 경계 걸침 안내 박스를 `amber`(`#fef3c7` / `#92400e` / `#fde68a`)로 분리하고, 내부 동점자는 `emerald`(`#ecfdf5` / `#065f46` / `#a7f3d0`)로 유지하며, 그룹 행 상단 중복 `"최종 부여 N등급"` 배지를 제거해 4번째 강조 카드에 시선 집중.
3. **오류 동점자 그룹 전용 우측 안내 피드백**:
   - `TieResultCard.tsx` 또는 `App.tsx`: 활성 그룹 중 유효한 결과가 없고 오류 그룹만 존재할 때 우측 결과 영역에 인라인 오류 안내 배너를 표시해 모바일에서도 즉시 인지 가능하게 개선.
4. **범례 반응형 그리드 및 테이블 스크롤 힌트 보완**:
   - `DistributionChart.tsx`: 범례 레이아웃을 모바일 `grid-cols-2`(5번째 항목 `col-span-2 sm:col-span-1`), 태블릿·데스크톱 세로 스택형(`sm:flex-col sm:items-start`)으로 정리해 줄바꿈 찌그러짐 해소.
   - `GradeTable.tsx`: 모바일(`sm:hidden`)에서 가로 스크롤 가능 안내 캡션 추가.
5. **수강 인원수 현실적 상한 방어**:
   - `gradeCalculator.ts`: `MAX_TOTAL_STUDENTS = 100000` 상한 검증을 `validateTotalStudents`에 추가해 비정상 초대형 숫자 입력 방어.

### P3 (Polish — 곡률 통일 · 마이크로 인터랙션 · 업무 편의)
1. **3단계 곡률 체계 통일 (`8px / 12px / 16px`)**:
   - `InputPanel.tsx`, `TieResultCard.tsx`, `GradeTable.tsx`에 혼용된 `rounded-md`(6px)를 `rounded-lg`(8px)로 통일(상태 배지는 `rounded-full` 유지).
2. **입력 흐름 및 업무 편의 개선**:
   - `InputPanel.tsx`: `동점자 구간 추가` 시 새로 생성된 그룹의 `공동 석차(시작)` 입력란에 자동 포커스 적용, 빈 상태 박스 내 직접 추가 버튼 제공, 레이블 `"발생 석차"` → `"공동 석차(시작)"` 명확화.
   - `GradeTable.tsx`: 우측 상단에 `결과 복사` 버튼 추가(표 데이터를 클립보드에 복사 후 `"복사됨"` 피드백).
   - `index.html`: `https://cdn.jsdelivr.net` `preconnect` 링크 추가로 웹폰트 초기 로드 지연 최소화.

---

## 3. 파일별 구체적 코드 리팩토링 지침 (`Step 1` ~ `Step 8`)

### Step 1: `PRODUCT.md` & `DESIGN.md` 신규 생성
- **`PRODUCT.md`**:
  - 제품명(`Grade_Split`), 핵심 사용자(고등학교 교과 담당 교사, 학업성적관리 담당자), 핵심 과업(2022 개정 5등급 상대평가 분포 산출, 다중 동점자 중간석차 등급 판정, 소규모 과목 교육청 지침 안내), 절대 불변 계산 규칙(`toFixed(10)` 누적 반올림, 반올림 전 중간석차백분율 등급 판정) 명문화.
- **`DESIGN.md`**:
  - 모드(`Operate`), **온라인 교무실 색감 토큰**(Canvas `#f8fafc`, Surface `#ffffff`, Toolbar `#f1f5f9`, Outer Border `#cbd5e1`, Inner Border `#e2e8f0`, Primary `#006b67`, Hover `#00524f`, Mint `#e6f4f1`, Mint Border `#b2dfdb`, Row Hover `#d1ebe5`, Accent `#0d9488`, 5등급 재매핑 팔레트, 경고 `#fef3c7/#92400e` · 정상 `#ecfdf5/#065f46` · 정보 `#f0f9ff/#0369a1` · 오류 `#fef2f2/#dc2626`), 타이포그래피(`Pretendard Variable`, 최소 12px 이상, `tabular-nums`), 3단계 곡률(`8px / 12px / 16px`), 터치 타깃 최소 `44px`, 트랜지션 `150~200ms` 규격 정리.

### Step 2: `index.html`, `src/index.css` 및 `src/utils/gradeTheme.ts`
- **`index.html`**:
  - `<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin />` 추가.
  - `body` 텍스트 선택 색상을 `selection:bg-[#e6f4f1] selection:text-[#00524f]`로 변경.
- **`src/index.css`**:
  - `@theme` 및 `:root` 블록으로 레퍼런스 CSS 변수(`--primary-color: #006b67`, `--primary-hover: #00524f`, `--primary-light: #e6f4f1`, `--primary-border: #b2dfdb`, `--primary-hover-row: #d1ebe5`, `--accent-color: #0d9488`, `--text-main: #1f2937`, `--bg-canvas: #f8fafc`) 정의.
  - `html`에 `scrollbar-gutter: stable;` 적용해 동점자 그룹 추가/삭제 시 레이아웃 수평 흔들림 방지.
  - `input`에 `caret-color: #006b67;` 적용.
  - `h1, h2, h3 { text-wrap: balance; }` 적용.
  - `@media (prefers-reduced-motion: reduce)` 블록으로 모션 민감 사용자 환경 대응.
- **`src/utils/gradeTheme.ts`**:
  - 5등급 스타일 맵을 레퍼런스 배지 색감과 통일된 Deep Teal(`#006b67`) / Ocean Sky(`#0369a1`) / Academic Indigo(`#4338ca`) / Warm Amber(`#b45309`) / Cool Slate(`#475569`) 체계로 교체하고 전 등급 `barText: 'text-white'` 적용.

### Step 3: `src/utils/gradeCalculator.ts` & `src/utils/gradeCalculator.verify.ts`
- **`src/utils/gradeCalculator.ts`**:
  - `export const MAX_TOTAL_STUDENTS = 100_000;` 추가.
  - `validateTotalStudents(raw)`에서 `parsed > MAX_TOTAL_STUDENTS`일 때 `'수강 인원수는 100,000명 이하의 정수로 입력해 주세요.'` 오류 반환.
- **`src/utils/gradeCalculator.verify.ts`**:
  - `validateTotalStudents('100001')` 상한 검증 테스트 케이스 추가.

### Step 4: `src/App.tsx` 및 `src/components/InputPanel.tsx`
- **`src/App.tsx`**:
  - 상단 헤더 브랜드 아이콘 박스를 `bg-[#006b67]`로 변경하고 앱 타이틀 색상을 `#006b67`(`text-[#006b67]`) 또는 `#0f172a` + 청록 포인트로 정리.
  - 우측 `"실시간 자동 계산"` 상태 필을 레퍼런스의 민트 배지 톤(`border-[#b2dfdb] bg-[#e6f4f1] text-[#006b67]`)으로 통일.
- **`src/components/InputPanel.tsx`**:
  - 외곽 보더를 `border-[#cbd5e1]`로 정리하고 입력 포커스 보더·링 및 포커스 아웃라인을 `#006b67` 계열(`focus:border-[#006b67] focus:ring-3 focus:ring-[#006b67]/15`)로 변경.
  - `동점자 구간 추가` 버튼을 레퍼런스 Primary/민트 톤(`border-[#b2dfdb] bg-[#e6f4f1] text-[#006b67] hover:bg-[#d1ebe5]`)으로 통일하고, 활성 그룹 석차 배지도 `#e6f4f1 / #00524f / #b2dfdb`로 맞춤.
  - `초기화` 및 `동점자 구간 추가` 버튼에 `min-h-10` 또는 `py-2` 적용으로 터치 영역 확대.
  - 그룹 삭제(`×`) 버튼 크기를 `h-9 w-9 sm:h-8 sm:w-8` 이상(모바일 `min-h-10 min-w-10`)으로 확대하고 아이콘 `h-4 w-4` 적용.
  - 모든 `placeholder:text-slate-400` → `placeholder:text-slate-500`.
  - 모든 `text-[11px]`(그룹 수 배지, 빈 상태 보조 문구, 그룹 상태 배지) → `text-xs`.
  - 그룹 입력 레이블 `"발생 석차"` → `"공동 석차(시작)"`.
  - 빈 상태 안내 박스 내부에 `첫 동점자 구간 추가` 인라인 버튼 배치(`onboard`).
  - 새 그룹이 추가될 때 `useEffect` + `ref`로 최신 그룹의 `공동 석차(시작)` 인풋에 자동 포커스(`delight`).

### Step 5: `src/components/SmallClassNotice.tsx` 및 `src/components/TieResultCard.tsx`
- **`src/components/SmallClassNotice.tsx`**:
  - 정보 배너(`6~14명`)를 레퍼런스 Sky 톤(`border-[#bae6fd] bg-[#f0f9ff] text-[#0369a1]`), 경고 배너(`5명 이하`)를 레퍼런스 Amber 톤(`border-[#fde68a] bg-[#fef3c7] text-[#92400e]`)으로 맞춤.
- **`src/components/TieResultCard.tsx`**:
  - 그룹 행 상단의 중복 `"최종 부여 N등급"` 배지를 제거(`quieter`/`distill`)해 우측 4번째 핵심 카드가 최종 등급의 단일 강조점이 되도록 정리.
  - 경계 걸침 안내(`res.isCrossingBoundary === true`) 박스의 색상을 레퍼런스 Amber 톤(`border-[#fde68a] bg-[#fef3c7] text-[#92400e]`)으로, 구간 내부 안내(`false`)를 Emerald 톤(`border-[#a7f3d0] bg-[#ecfdf5] text-[#065f46]`)으로 통일(`colorize`).
  - 활성 그룹 중 오류가 발생한 그룹 목록(`errorEvaluations`)이 있고 유효한 결과가 하나도 없을 때, 우측 결과 영역 상단에 `"동점자 구간 입력값을 확인하면 판정 결과가 표시됩니다."` 안내 배너를 렌더링(`critique`).

### Step 6: `src/components/DistributionChart.tsx`
- `1등급 컷` 강조 텍스트 색상을 `text-[#006b67]`로 변경하고, 재매핑된 5등급 막대 색상 적용.
- `role="img"` 컨테이너의 `aria-label`을 `distribution.map(d => \`${d.label} ${d.count}명(${d.actualPercent.toFixed(1)}%)\`).join(', ')`를 포함한 완전한 요약 문장으로 개선(`audit`).
- 범례 그리드를 `grid-cols-2 gap-2.5 sm:grid-cols-5`로 유지하되, 마지막 5번째 범례 카드에 `col-span-2 sm:col-span-1`을 적용해 모바일 고아 셀 불균형 해소.
- 각 범례 카드 내부 배치를 `flex-col items-start gap-1`로 구성해 태블릿 5열 폭에서도 찌그러지지 않게 정렬.
- `text-[11px]` → `text-xs` 및 `text-slate-500` → `text-slate-600`으로 대비 보정.

### Step 7: `src/components/GradeTable.tsx`
- **레퍼런스 테이블 색감 적용**: 카드 외곽선 `border-[#cbd5e1]`, 테이블 헤더(`thead tr`)에 Deep Teal 배경·보더(`bg-[#006b67] text-white border-[#005753]`), 데이터 행에 연한 민트 짝수행·호버(`even:bg-[#e6f4f1]/45 hover:bg-[#d1ebe5]/55`), 동점자 부여 배지에 `bg-[#006b67] text-white` 적용.
- 비활성(`isEmpty`) 행의 `text-slate-400`/`text-slate-300`을 모두 `text-slate-500` 이상으로 상향해 WCAG 2.1 AA 대비(4.5:1) 충족(`audit`).
- `{isHighlighted && !isEmpty && ...}`에서 `!isEmpty` 제거 → `0명` 등급에 동점자가 배정되는 엣지 케이스에서도 배지 정상 표시(`harden`).
- `text-[11px]` → `text-xs`, `rounded-md` → `rounded-lg` 통일.
- 카드 상단 툴바(`bg-[#f1f5f9] border-b border-[#e2e8f0]`) 우측에 산출표 텍스트 복사 버튼(`결과 복사` / `복사됨`) 추가 및 모바일(`sm:hidden`) 가로 스크롤 안내 문구(`좌우로 스크롤하여 전체 열을 확인할 수 있습니다.`) 추가(`adapt`/`delight`).

### Step 8: 최종 검증 (`터미널 전용`)
- `npx tsc --noEmit`
- `npx tsc -p tsconfig.app.json --noEmit`
- `npx tsc -p tsconfig.node.json --noEmit`
- `node src/utils/gradeCalculator.verify.ts`
- `.\.agents\skills\impeccable\scripts\impeccable.cmd detect --json src index.html`
- `.\.agents\skills\impeccable\scripts\impeccable.cmd doctor`
