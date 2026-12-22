# Grade_Split Impeccable 25대 전수 검증 및 개선 구현 계획서

- **대상 프로젝트**: `Grade_Split` (`c:\Users\user\Desktop\web app\13-grade_split`)
- **진단 일시**: 2026-12-22 23:52 (KST)
- **정적 스캔 결과**:
  - `impeccable detect --json src index.html`: **0건** (`[]`)
  - `impeccable doctor`: **2건 탐지**
    - `needs a command (1)`: `product-schema-legacy` (`PRODUCT.md` 최신 스키마 섹션 미포함 → `init` 권장)
    - `worth saying (1)`: `design-md-coverage` (`DESIGN.md` 내 표준 `Colors`, `Components` 섹션 보강 권장)
- **25대 항목 종합 분포**: `✅ PASS` **13개** / `⚠️ WARN` **10개** / `❌ FAIL` **2개**

> [!IMPORTANT]
> 본 문서는 `/impeccable-all` 전수 진단 결과에 따른 구현 계획서입니다. **소스 코드는 일절 수정되지 않았으며**, 사용자가 `/apply` 명령어를 입력하면 아래 단계별 리팩토링을 순서대로 반영합니다.

---

## 1. 6대 도메인 25대 전수 검사 스코어카드

| # | 도메인 | 세부 항목 | 판정 | 주요 발견 사항 |
| :---: | :--- | :--- | :---: | :--- |
| 1 | 1. 시스템 & 컨텍스트 | `detect` | ✅ PASS | `impeccable detect --json src index.html` 정적 안티패턴 0건(`[]`). |
| 2 | 1. 시스템 & 컨텍스트 | `doctor` | ⚠️ WARN | `PRODUCT.md`(`product-schema-legacy`) 및 `DESIGN.md`(`design-md-coverage`: `Colors`/`Components` 섹션 부재) 2건 탐지. |
| 3 | 1. 시스템 & 컨텍스트 | `init` | ⚠️ WARN | `PRODUCT.md`에 신규 추가된 유인물 출력(교과용·학급용, 학년도·학년·학기, 동점자 미반영) 기능이 미반영되었으며 구 스키마 형식임(`init`으로 보강 권장). |
| 4 | 1. 시스템 & 컨텍스트 | `document` | ⚠️ WARN | `DESIGN.md`에 `## Colors`, `## Components` 표준 섹션 및 유인물 모달·A4 인쇄 규격 문서화 보강 필요. |
| 5 | 1. 시스템 & 컨텍스트 | `extract` | ✅ PASS | `src/index.css` `@theme`·`:root` 변수, `src/utils/gradeTheme.ts`, `src/utils/printHandout.ts`로 토큰과 유틸이 잘 분리됨(`PrintModal.tsx` `min-h-[42px]`만 표준 스케일 `min-h-11`로 정리 권장). |
| 6 | 2. 사용성 & 접근성 | `critique` | ❌ FAIL | **P1 버그**: `PrintModal.tsx:820-828` 학급용 유인물 4단계(`용지 방향 및 페이지당 교과목 수`) 내부에 `<AcademicTermFields idPrefix="subject" ... />`가 중복 렌더링되어 1단계와 동일한 학년도·학년·학기 입력 UI가 두 번 표시되고 DOM ID(`subject-school-year`)가 충돌함. |
| 7 | 2. 사용성 & 접근성 | `audit` | ❌ FAIL | **P1 접근성 결함**: ① `PrintModal.tsx:744,775` `n×2` 테이블 인풋의 `placeholder:text-slate-400`(대비 2.56:1)이 WCAG 2.1 AA 4.5:1 미달. ② `PrintModal.tsx:796` 행 삭제 버튼 `h-8 w-8`(32px) 및 `:676,874` `min-h-9`(36px)이 모바일 터치 타깃(40~44px) 미달. ③ 모달 열림 시 `document.body` 배경 스크롤 잠금, `role="tabpanel"`·`aria-controls` 연결, 용지 방향·페이지당 교과 수 버튼 `aria-pressed`, `학년도` 비어 있을 때 인라인 `role="alert"` 누락. |
| 8 | 2. 사용성 & 접근성 | `clarify` | ⚠️ WARN | `PrintModal.tsx:642` 인풋 placeholder(`예: 3반 (또는 1학년 3반)`)와 `:653` 빈 상태 안내(`예: 1학년 3반, 2-5`) 예시 불일치. |
| 9 | 3. 시각 & 타이포그래피 | `typeset` | ⚠️ WARN | 화면 UI(`PrintModal.tsx:589,686,881,915,939`)에 `DESIGN.md` 최소 12px(`text-xs`) 하한 미만인 `text-[11px]`, `text-[10px]`가 5곳 사용됨. |
| 10 | 3. 시각 & 타이포그래피 | `colorize` | ✅ PASS | Deep Teal(`#006b67`) + 민트(`#e6f4f1`) 브랜드 팔레트 및 5등급 시맨틱 컬러(전 구간 흰 글자 5.0:1+ 대비)가 메인 화면·모달·인쇄 시트 전반에 일관 적용됨. |
| 11 | 3. 시각 & 타이포그래피 | `layout` | ⚠️ WARN | `PrintModal.tsx` 4단계 중복 `AcademicTermFields` 제거 시 레이아웃 흐름 복구 필요. `n×2` 테이블 42%/42% 동일 열 너비는 정상 적용됨. `min-h-[42px]` → `min-h-11` 8pt/4pt 리듬 정렬 권장. |
| 12 | 3. 시각 & 타이포그래피 | `bolder` | ✅ PASS | `유인물 출력` Deep Teal Primary 버튼, 비례 5등급 등수 카드 스트립, `tabular-nums` 위계가 교무 실무 도구(Operate 모드)에 적합하게 선명함. |
| 13 | 3. 시각 & 타이포그래피 | `quieter` | ✅ PASS | 출력물에서 동점자·명수 노이즈를 제거하고 등수 중심으로 정돈해 시각 밀도가 쾌적함. |
| 14 | 4. 디테일 & 인터랙션 | `polish` | ⚠️ WARN | ① `PrintModal.tsx:906,930,936`, `PrintHandoutSheet.tsx:118,316`에 `rounded-md`(6px), `:370`에 `rounded`(4px)가 혼용되어 `DESIGN.md` 3단계 곡률(`rounded-lg / rounded-xl / rounded-2xl`) 위반. ② `PrintHandoutSheet.tsx:370`에 비표준 패딩 `py-0.2` 사용. |
| 15 | 4. 디테일 & 인터랙션 | `animate` | ✅ PASS | `src/index.css` `@media (prefers-reduced-motion: reduce)` 전역 가드 및 150~200ms 마이크로 트랜지션 일관 적용. |
| 16 | 4. 디테일 & 인터랙션 | `delight` | ⚠️ WARN | 학급용 출력 미리보기 헤더에 최종 조합 제목(`2026학년도 1학년 3반`)을 직접 표시하면 인쇄 전 결과 확신도가 높아짐. |
| 17 | 4. 디테일 & 인터랙션 | `overdrive` | ✅ PASS | 실무 도구 성격에 맞게 과장된 연출 없이 즉시 반응·인쇄 정확성에 집중함. |
| 18 | 5. 견고성 & 상태 처리 | `harden` | ⚠️ WARN | `PrintModal.tsx` 모달 열림 시 배경 스크롤 잠금 및 닫힘 시 포커스 복귀, 중복 `idPrefix="subject"` 제거, 비표준 `py-0.2` → `py-0.5` 교정 필요. |
| 19 | 5. 견고성 & 상태 처리 | `onboard` | ✅ PASS | 빈 수강 인원수 유도 화면, 학급 미입력 시 `n×2` 단계별 안내, 엑셀 붙여넣기·`Enter` 단축키 안내가 명확함. |
| 20 | 5. 견고성 & 상태 처리 | `distill` | ⚠️ WARN | `PrintModal.tsx:820-828` 중복 `AcademicTermFields` 블록 제거로 불필요한 중복 UI 정리 필요. |
| 21 | 5. 견고성 & 상태 처리 | `adapt` | ✅ PASS | 모바일 헤더 `유인물 출력` 버튼 상시 노출, `PrintModal` 반응형 그리드·가로 스크롤 테이블, A4 세로/가로 동적 `@page` 대응 양호(터치 타깃 보정만 추가). |
| 22 | 5. 견고성 & 상태 처리 | `optimize` | ✅ PASS | `useMemo` 파생 계산, 순수 유틸 분리, 경량 프로덕션 번들(gzip ~89 kB) 유지. |
| 23 | 6. 구조 & 대안 탐색 | `shape` | ✅ PASS | 메인 계산기(4:8) + 출력 전용 모달 + 최상위 분리 인쇄 시트(`print:hidden` / `hidden print:block`) IA가 다중 페이지 인쇄에 최적. |
| 24 | 6. 구조 & 대안 탐색 | `live` | ✅ PASS | Rule 1(터미널 전용 검증 정책)에 따라 자동 브라우저 구동을 생략하고 정적 스캔·코드·토큰 구조로 검증 완료. |
| 25 | 6. 구조 & 대안 탐색 | `generate` | ✅ PASS | `gradeCalculator.ts`, `printHandout.ts`, `gradeTheme.ts`가 UI와 완전히 분리되어 확장성과 단위 검증성이 높음. |

---

## 2. 우선순위별 핵심 개선 과제

### P1 (Critical — 기능 버그 · WCAG 2.1 AA 접근성 · 타이포그래피 하한)
1. **학급용 4단계 중복 `AcademicTermFields` 제거 (`PrintModal.tsx:820-828`)**
   - 4단계(`용지 방향 및 페이지당 교과목 수`) 내부에 잘못 삽입된 `<AcademicTermFields idPrefix="subject" ... />` 블록을 삭제해 중복 UI 및 중복 ID 결함을 즉시 해결합니다.
2. **WCAG 2.1 AA 명도 대비 보정 (`PrintModal.tsx:744,775`)**
   - `n×2` 테이블 교과명·인원수 인풋의 `placeholder:text-slate-400` → `placeholder:text-slate-500`으로 상향합니다(4.5:1+ 충족).
3. **모바일 최소 터치 타깃 확보 (`PrintModal.tsx:102,132,676,796,874`)**
   - 행 삭제(`Trash2`) 버튼: `h-8 w-8` → `h-10 w-10 sm:h-9 sm:w-9`
   - `교과 추가` 버튼 및 페이지당 교과 수 버튼: `min-h-9` → `min-h-10`
   - 학년·학기 단수 선택 버튼: `min-h-[42px]` → `min-h-11` (44px)
4. **모달 접근성 및 포커스/스크롤 제어 보강 (`PrintModal.tsx`)**
   - 모달 열림 시 `document.body.style.overflow = 'hidden'` 적용 및 언마운트/닫힘 시 원복.
   - `role="tab"` 버튼에 `id`, `aria-controls` 연결 및 본문에 `role="tabpanel"`, `aria-labelledby` 추가.
   - `용지 방향`·`한 페이지당 교과목 수` 선택 버튼에 `aria-pressed` 추가.
   - `AcademicTermFields`에서 `학년도`가 비어 있을 때 `role="alert"` 인라인 오류 문구(`학년도를 입력해 주세요.`)와 `aria-describedby` 연결.
5. **화면 UI 12px 미만 폰트 제거 (`PrintModal.tsx:589,686,881,915,939`)**
   - `text-[11px]`·`text-[10px]` 5곳을 모두 `text-xs`(12px)로 상향하고, 공통 막대 미니 미리보기 높이를 `h-5` → `h-6`으로 조정해 가독성을 확보합니다.

### P2 (Important — 곡률 통일 · 비표준 클래스 교정 · 문구/문서 정합성)
1. **3단계 곡률 체계 통일 (`PrintModal.tsx:906,930,936`, `PrintHandoutSheet.tsx:118,316,370`)**
   - `rounded-md`(6px) 및 `rounded`(4px)를 모두 `rounded-lg`(8px)로 통일해 `DESIGN.md` 3단계 규격(`8px / 12px / 16px`, 상태 배지 `rounded-full`)을 준수합니다.
2. **비표준 패딩 클래스 교정 (`PrintHandoutSheet.tsx:370`)**
   - 소규모 배지의 `py-0.2` → 표준 `py-0.5`로 교체합니다.
3. **학급 예시 문구 일관화 (`PrintModal.tsx:653`)**
   - 빈 상태 안내 예시를 `예: 3반, 1학년 3반, 2-5`로 상단 placeholder와 일치시킵니다.
4. **`DESIGN.md` 커버리지 보강 (`impeccable doctor` `design-md-coverage` 해소)**
   - `DESIGN.md`에 표준 `## Colors` 및 `## Components` 섹션을 추가해 유인물 출력 모달·A4 인쇄 시트 규격을 문서화합니다.
   - (참고: `PRODUCT.md`의 `product-schema-legacy`는 Impeccable 규칙상 추론으로 덮어쓰지 않고, 필요 시 사용자가 `init`으로 보강할 수 있도록 유지합니다.)

### P3 (Polish — 미리보기 완성도)
1. **학급용 미리보기 최종 제목 표시 (`PrintModal.tsx:892-902`)**
   - 학급용 출력 미리보기 상단에 `formatAcademicTermLabel` + `formatClassDisplayTitle`로 조합된 최종 인쇄 제목(예: `2026학년도 1학년 1학기 · 1학년 3반`)을 표시해 인쇄 전 결과를 직관적으로 확인하게 합니다.

---

## 3. 파일별 구체적 코드 리팩토링 지침 (`Step 1` ~ `Step 4`)

### Step 1: `src/components/PrintModal.tsx`
- **중복 블록 삭제**: 4단계(`용지 방향 및 페이지당 교과목 수`) 내부 `820~828행`의 중복 `<AcademicTermFields idPrefix="subject" ... />` 제거.
- **접근성 & 인라인 에러**:
  - `AcademicTermFields`: `isYearEmpty`일 때 `<p id={`${idPrefix}-school-year-error`} role="alert" className="mt-1 text-xs font-medium text-[#dc2626]">학년도를 입력해 주세요.</p>` 추가 및 `aria-describedby` 연결.
  - 학년/학기 버튼 `min-h-[42px]` → `min-h-11`.
  - 모달 열림 시 `useEffect`로 `document.body.style.overflow = 'hidden'` 잠금 및 cleanup 복원.
  - 상단 2개 `role="tab"` 버튼에 `id="tab-subject"`/`aria-controls="panel-subject"`, `id="tab-class"`/`aria-controls="panel-class"` 추가 및 본문 래퍼에 `role="tabpanel"` 연결.
  - `용지 방향` 버튼 및 `한 페이지당 교과목 수` 버튼에 `aria-pressed` 추가.
- **대비 · 터치 타깃 · 폰트 · 곡률**:
  - `n×2` 테이블 인풋 `placeholder:text-slate-400` → `placeholder:text-slate-500` (2곳).
  - 행 삭제 버튼 `h-8 w-8` → `h-10 w-10 sm:h-9 sm:w-9`.
  - `교과 추가` 및 페이지당 교과 수 버튼 `min-h-9` → `min-h-10`.
  - `text-[11px]` / `text-[10px]` 5곳 → `text-xs`, 공통 막대 미니 미리보기 `h-5 rounded-md` → `h-6 rounded-lg`.
  - 페이지 칩 `rounded-md` → `rounded-lg` (2곳).
  - 빈 상태 안내 예시 `예: 1학년 3반, 2-5` → `예: 3반, 1학년 3반, 2-5`.
  - 학급용 미리보기 헤더에 `{academicTermLabel} · {formatClassDisplayTitle(gradeLevel, className)}` 표시 (`formatClassDisplayTitle` import 추가).

### Step 2: `src/components/PrintHandoutSheet.tsx`
- `118행` 교과용 배지 `rounded-md` → `rounded-lg`.
- `316행` 페이지 번호 배지 `rounded-md` → `rounded-lg`.
- `370행` 소규모 배지 `rounded ... py-0.2` → `rounded-lg ... py-0.5`.

### Step 3: `DESIGN.md`
- `impeccable doctor`의 `design-md-coverage` 권고를 해소하기 위해 기존 `## Color System` 구조를 `## Colors`로 정규화하고, `## Components` 섹션을 추가해 입력 패널·산출표·유인물 출력 모달(`PrintModal`)·A4 인쇄 시트(`PrintHandoutSheet`)의 표면·곡률·터치 타깃·인쇄 규격을 명시합니다.

### Step 4: 최종 정적 검증 (`/apply` 적용 후 터미널 전용)
- `npm run type-check`
- `npm run verify`
- `npm run build`
- `.\.agents\skills\impeccable\scripts\impeccable.cmd detect --json src index.html`
- `.\.agents\skills\impeccable\scripts\impeccable.cmd doctor`

---

## 4. 진행 방법
- 위 개선 계획을 코드에 반영하려면 **`/apply`**를 입력해 주세요.
