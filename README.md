# Grade_Split

고등학교 **2022 개정 교육과정(5등급 상대평가제)** 의 등급별 인원수와 다중 동점자 중간석차 등급을 실시간으로 계산하는 모던 웹앱입니다.

- **배포 사이트**: [https://xoruddkqk4-glitch.github.io/grade_split/](https://xoruddkqk4-glitch.github.io/grade_split/)

---

## 주요 기능

1. **실시간 5등급 상대평가 인원 산출**
   - 5등급 누적 비율(`0.10`, `0.34`, `0.66`, `0.90`, `1.00`) × 수강 인원수에 부동소수점 보정 반올림(`Math.round(Number((totalStudents * cumulativeRate).toFixed(10)))`)을 적용해 누적 인원·등급 인원·석차 구간을 계산합니다.
   - 1~5등급 비율 및 인원수를 가로 누적 막대와 범례, 상세 산출표로 실시간 시각화합니다.

2. **다중 동점자 그룹 입력 및 중간석차 등급 판정**
   - `동점자 구간 추가` 및 개별 삭제(`×`)로 여러 석차 구간의 동점자 그룹을 동시에 입력할 수 있습니다.
   - `middleRank = tieStartRank + (tieCount - 1) / 2`, `rawMiddlePercentage = Number(((middleRank / totalStudents) * 100).toFixed(10))`를 계산해 반올림 전 `rawMiddlePercentage` 기준으로 최종 등급을 판정합니다.
   - 그룹별 개별 범위 초과 및 **그룹 간 석차 구간 겹침**(`"다른 동점자 그룹과 석차 구간이 겹칩니다."`)을 실시간 검증해 오류 그룹의 판정을 중단합니다.
   - 등급 경계 걸침 여부(`isCrossingBoundary`)를 판별해 안내 문구를 표시합니다.

3. **소규모 과목 예외 안내 및 비활성 행 처리**
   - `수강 인원수 <= 5`: 경고 배너 및 시·도교육청 소규모 과목 지침 확인 안내.
   - `6 <= 수강 인원수 <= 14`: 누적 반올림 특성 안내 배지 표시.
   - 인원이 `0명`인 등급은 석차 구간을 `-`로 표기하고 행을 비활성화(muted) 톤으로 표시합니다.

4. **온라인 교무실 통일 색감 & 접근성(WCAG 2.1 AA) · 편의 기능**
   - Deep Teal(`#006b67`) · 연한 민트(`#e6f4f1`) 기반의 교무실 도구 통일 테마와 전 등급 흰 글자 5.0:1+ 대비 팔레트.
   - 모바일 40~44px 터치 타깃, 최소 12px(`text-xs`) 타이포그래피, `tabular-nums`, 새 동점자 그룹 자동 포커스, 상세 산출표 원클릭 복사(`결과 복사`) 지원.

5. **교과용 · 학급용 유인물 출력 (표준 5등급 기준 · 동점자 미반영)**
   - 상단 헤더의 `유인물 출력` 버튼을 통해 **교과용 유인물**(A4 세로 1장 1교과)과 **학급용 유인물**(A4 세로/가로 다중 페이지)에 학년도·학년·학기 정보를 포함해 출력/PDF 저장할 수 있습니다.
   - 학급용 유인물은 학급명 입력 시 활성화되는 `n×2` 교과·인원수 표(Enter 자동 행 추가, 엑셀 2열 붙여넣기 지원)와 방향·페이지당 교과목 수(`1, 2, 3, 4, 6, 8, 10개`) 설정을 제공합니다.
   - 학급용 페이지 최상단에 공통 5등급 가로 누적 막대(`10% · 24% · 32% · 24% · 10%`)를 배치하고, 과목별 정보는 등급 비율에 비례하는 가로 길이의 5등급 컬러 카드 스트립에 등수 중심으로 표시합니다.

---

## 기술 스택 및 프로젝트 구조

- **Frontend**: React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **주요 경로**:
  - `src/utils/gradeCalculator.ts`: 순수 계산·검증·소규모 안내·다중 동점자 엔진
  - `src/utils/gradeCalculator.verify.ts`: 공식 사례 및 엣지 케이스 자가 검증 스크립트
  - `src/utils/printHandout.ts`: 유인물 출력 격자·비례 스트립·페이지네이션·`n×2` 검증·붙여넣기 파싱 유틸
  - `src/utils/printHandout.verify.ts`: 유인물 출력 유틸 단위 검증 스크립트
  - `src/utils/gradeTheme.ts`: 1~5등급 시맨틱 컬러 토큰
  - `src/components/`: `InputPanel.tsx`, `SmallClassNotice.tsx`, `TieResultCard.tsx`, `DistributionChart.tsx`, `GradeTable.tsx`, `PrintModal.tsx`, `PrintHandoutSheet.tsx`
  - `PRODUCT.md`, `DESIGN.md`: 제품 규칙 및 디자인 시스템 규격

---

## 실행 및 검증

```bash
npm install
npm run dev         # 개발 서버 실행
npm run type-check  # TypeScript 정적 타입 검사
npm run verify      # 공식 사례 및 확장 시나리오 검증
```

> 계산 기준: 2022 개정 교육과정 5등급 상대평가제 누적 인원 반올림 및 중간석차백분율 기준.

---

## [2026-12-18 10:51] 업데이트 이력 (Commit ID: `910b0a8`)
- **수정 내용**:
  - Grade_Split 웹앱 초기 구축 (Vite 6 + React 19 + TypeScript 5.8 + Tailwind CSS v4)
  - 2022 개정 5등급 상대평가 누적 인원 반올림(`calculateGradeDistribution`) 및 동점자 중간석차 등급 판정(`calculateTieGrade`) 엔진 분리 구현
  - 소규모 과목 예외 안내(`<= 5명` 경고, `6~14명` 안내, `0명` 행 비활성화) 및 다중 동점자 그룹 입력·석차 구간 겹침 검증(`calculateMultipleTieGrades`) 추가
  - `/impeccable-all` 25대 전수 검증 및 "보강 알리미 | 온라인 교무실" Deep Teal(`#006b67`)·민트(`#e6f4f1`) 색감 리팩토링 반영, WCAG 2.1 AA 대비·터치 타깃·산출표 원클릭 복사 적용
  - 계획서(`.plans/2026-12-18_1039_grade_split_implementation_plan.md`, `.plans/2026-12-18_1040_impeccable_all_implementation_plan.md`) 및 `PRODUCT.md`, `DESIGN.md` 문서화
- **검증 결과**:
  - `npx tsc --noEmit`, `npx tsc -p tsconfig.app.json --noEmit`, `npx tsc -p tsconfig.node.json --noEmit` 모두 오류 없이 통과 (`exit code 0`)
  - `node src/utils/gradeCalculator.verify.ts` 공식 사례(`178명`, `96명/1등/19명`), 소규모 과목(`10명`, `5명`), 다중 동점자(`96명` 2그룹 동시 판정 및 `1~10등`/`8~12등` 중복 오류), 상한(`100,000명`) 검증 전원 통과
  - `impeccable detect --json src index.html` 정적 안티패턴 0건 (`[]`)

## [2026-12-18 10:58] 업데이트 이력 (Commit ID: `4968f09`)
- **수정 내용**:
  - `src/App.tsx`, `src/components/InputPanel.tsx`, `src/components/GradeTable.tsx`: 데스크톱(`lg` 이상) 메인 그리드에 `items-stretch` 및 양쪽 컬럼 `flex flex-col` / `h-full` / `flex-1`을 적용해 좌측 입력 패널과 우측 결과 패널의 세로 길이를 동일하게 정렬
  - `src/components/InputPanel.tsx`: `수강 인원수` 입력란 상단에 사라지지 않는 눈에 띄는 메모장 형식(`주의사항 · 소규모 과목 안내`)을 상시 표시하도록 추가
  - `src/App.tsx`: `6~14명` 안내 문구 중복을 방지하고 우측 영역에는 `5명 이하` 경고 배너만 표시하도록 정리
- **검증 결과**:
  - `npx tsc --noEmit`, `npx tsc -p tsconfig.app.json --noEmit`, `npx tsc -p tsconfig.node.json --noEmit` 오류 없이 통과 (`exit code 0`)
  - `node src/utils/gradeCalculator.verify.ts` 공식 사례 및 확장 시나리오 전원 통과
  - `impeccable detect --json src index.html` 정적 안티패턴 0건 (`[]`)

## [2026-12-18 11:18] 업데이트 이력 (Commit ID: `da27396`)
- **수정 내용**:
  - `src/utils/gradeCalculator.ts`, `src/utils/gradeCalculator.verify.ts`: 경계 걸침 동점자 판정 결과를 반영한 실제 등급별 인원·증감(`countDelta`)·석차 구간 산출 함수 `calculateEffectiveGradeDistribution` 추가 및 4개 시나리오 검증 보강
  - `src/App.tsx`, `src/components/DistributionChart.tsx`, `src/components/GradeTable.tsx`:
    - `등급별 인원 분포` 카드를 우측 최상단에 고정하고 `동점자 중간석차 판정 결과`를 그 아래로 재배치
    - 누적 막대 라벨을 `1등급`~`5등급`으로 간소화해 잘림을 방지하고, 하단 5등급 범례 박스 배경색을 등급 색상으로 매칭
    - `14명 이하` 소규모 과목일 때 `등급별 인원 분포` 카드 배경을 옅은 파스텔 레드(`#fff1f2`)와 `소규모 과목` 배지로 표시
    - 상세 산출표 및 클립보드 복사에 동점자 반영 실제 등수·인원 증감 및 `[1번 동점자(10등 동점자 20명)]` 구체 표기 적용
  - `vite.config.ts`, `package.json`, `.github/workflows/deploy.yml`: GitHub Pages 배포용 `base: '/grade_split/'`, CI 호환 `type-check`/`build` 스크립트 및 GitHub Actions 자동 배포 워크플로우 구성
- **검증 결과**:
  - `npx tsc --noEmit`, `npx tsc -p tsconfig.app.json --noEmit`, `npx tsc -p tsconfig.node.json --noEmit` 오류 없이 통과 (`exit code 0`)
  - `node src/utils/gradeCalculator.verify.ts` 공식 사례 및 동점자 반영 실제 인원·석차 구간 시나리오 전원 통과
  - `impeccable detect --json src index.html` 정적 안티패턴 0건 (`[]`)

## [2026-12-18 11:23] 업데이트 이력 (Commit ID: `30d65e5`)
- **수정 내용**:
  - `src/components/GradeTable.tsx`: 공통 포맷 함수 `formatAssignedGroupLabel`을 추가해 표 내부 `등급` 열의 동점자 배지를 기존 `1번 그룹 부여`에서 `1번 동점자(10등 동점자 20명)` 형식으로 구체화하고, 동일 등급에 복수 동점자 그룹 배정 시 그룹별 배지가 줄바꿈 표시되도록 개선
- **검증 결과**:
  - `npx tsc -p tsconfig.app.json --noEmit` 오류 없이 통과 (`exit code 0`)

## [2026-12-18 11:42] 업데이트 이력 (Commit ID: `cc6d2db`)
- **수정 내용**:
  - `src/components/DistributionChart.tsx`: 하단 5등급 범례 카드 배경색을 상단 누적 막대 그래프와 동일한 원색(`style.barBg`: `#006b67`, `#0369a1`, `#4338ca`, `#b45309`, `#475569`) 및 흰색 텍스트(`text-white`)로 일치시키고 중복 원형 점을 제거해 시각 매칭 강화
- **검증 결과**:
  - `npx tsc -p tsconfig.app.json --noEmit` 오류 없이 통과 (`exit code 0`)
  - `impeccable detect --json src index.html` 정적 안티패턴 0건 (`[]`)

## [2026-12-18 11:45] 업데이트 이력 (Commit ID: `f251e5a`)
- **수정 내용**:
  - `README.md`: 문서 상단에 GitHub Pages 배포 사이트 주소(`https://xoruddkqk4-glitch.github.io/grade_split/`) 링크 추가
- **검증 결과**:
  - 문서 마크다운 링크 형식 및 대상 배포 URL(`base: '/grade_split/'`) 일치 확인

## [2026-12-18 13:25] 업데이트 이력 (Commit ID: `5659c1e`)
- **수정 내용**:
  - `src/components/GradeTable.tsx`: 상세 산출표 `등급` 열 배지 배경색을 `등급별 인원 분포`와 동일한 원색(`style.barBg`) 및 흰색 텍스트로 일치시키고 크기를 `text-sm font-bold`로 확대했으며, 표 헤더와 모든 데이터 셀을 가운데 정렬(`text-center`)로 통일
- **검증 결과**:
  - `npx tsc -p tsconfig.app.json --noEmit` 오류 없이 통과 (`exit code 0`)
  - `impeccable detect --json src index.html` 정적 안티패턴 0건 (`[]`)

## [2026-12-18 13:36] 업데이트 이력 (Commit ID: `4eef886`)
- **수정 내용**:
  - `src/components/GradeTable.tsx`: `table-fixed` + `<colgroup>`(16% / 22% / 22% / 18% / 22%)과 `whitespace-nowrap`을 적용해 다중 동점자 추가 시에도 5열 표 틀과 헤더·수치 줄바꿈이 깨지지 않도록 고정하고, 동점자 배지를 해당 등급 바로 아래 전용 서브 행(`colSpan={5}`)으로 분리 배치 (`item.grade % 2 === 0` 기준 짝수 행 배경 유지)
  - `.plans/2026-12-18_1330_grade_table_tie_layout_plan.md`: `/ask` 분석 및 대안 비교 계획서 추가
- **검증 결과**:
  - `npx tsc -p tsconfig.app.json --noEmit` 오류 없이 통과 (`exit code 0`)
  - `impeccable detect --json src index.html` 정적 안티패턴 0건 (`[]`)

## [2026-12-18 13:41] 업데이트 이력 (Commit ID: `e895076`)
- **수정 내용**:
  - `src/components/GradeTable.tsx`: 기존 하단 서브 행(대안 1)에서 `5659c1e` 기준으로 복원 후 대안 3 적용 — 맨 좌측 1열에 `동점자` 전용 열을 배치한 고정 6열(`동점자 28% / 등급 13% / 기준 비율 17% / 등급 인원 15% / 누적 인원 12% / 석차 구간 15%`, `table-fixed` + `whitespace-nowrap`) 구조로 변경하고, 복수 동점자 배지를 세로 스택(`flex-col`)으로 표시해 표 틀이 변형되지 않도록 개선
- **검증 결과**:
  - `npx tsc -p tsconfig.app.json --noEmit` 오류 없이 통과 (`exit code 0`)
  - `impeccable detect --json src index.html` 정적 안티패턴 0건 (`[]`)

## [2026-12-18 13:48] 업데이트 이력 (Commit ID: `f56b4c0`)
- **수정 내용**:
  - `src/components/GradeTable.tsx`: 고정 6열(`table-fixed`) 구조를 유지하면서 맨 앞의 `동점자` 열을 `석차 구간` 오른쪽(맨 끝)으로 이동해 `등급 · 기준 비율(누적) · 등급 인원 · 누적 인원 · 석차 구간 · 동점자` 순서로 재배치
- **검증 결과**:
  - `npx tsc -p tsconfig.app.json --noEmit` 오류 없이 통과 (`exit code 0`)
  - `impeccable detect --json src index.html` 정적 안티패턴 0건 (`[]`)

## [2026-12-18 14:07] 업데이트 이력 (Commit ID: `fae2926`)
- **수정 내용**:
  - `src/App.tsx`: 동점자 그룹 수 증가 시 `등급별 상세 산출표`가 아래로 밀리지 않도록 우측 패널 순서를 `등급별 인원 분포` → `등급별 상세 산출표` → `소규모 경고 배너` → `동점자 중간석차 판정 결과`로 재배치
- **검증 결과**:
  - `npx tsc -p tsconfig.app.json --noEmit` 오류 없이 통과 (`exit code 0`)

## [2026-12-18 14:49] 업데이트 이력 (Commit ID: `e19125a`)
- **수정 내용**:
  - `src/App.tsx`: 상단 헤더(`실시간 자동 계산` 배지 좌측)에 붉은색 메모 형식의 출처 안내(`고교학점제 홈페이지` 외부 링크: `https://www.hscredit.kr/about/grade?utm`)와 계산 오류 가능성 및 출처 페이지 확인 주의 문구 추가
- **검증 결과**:
  - `npx tsc -p tsconfig.app.json --noEmit` 오류 없이 통과 (`exit code 0`)
  - `impeccable detect --json src index.html` 정적 안티패턴 0건 (`[]`)

## [2026-12-18 14:54] 업데이트 이력 (Commit ID: `7a42d18`)
- **수정 내용**:
  - `src/App.tsx`: 상단 헤더 우측 래퍼에 `items-stretch`를 적용하고 `실시간 자동 계산` 배지를 `rounded-xl` 및 중앙 정렬 패딩으로 통일해 인접한 출처 메모 박스와 세로 높이·곡률을 일치시킴
- **검증 결과**:
  - `npx tsc -p tsconfig.app.json --noEmit` 오류 없이 통과 (`exit code 0`)

## [2026-12-18 14:59] 업데이트 이력 (Commit ID: `7b09e8f`)
- **수정 내용**:
  - `src/App.tsx`, `src/components/InputPanel.tsx`: `isTotalStudentsDefault` 상태를 추가해 초기 기본값(`178`)을 회색(`text-slate-500`)과 `기본값` 배지로 구분하고 포커스 시 자동 전체 선택(`select()`) 지원, `수강 인원수` 및 동점자 숫자 입력창 가운데 정렬(`text-center`), 2px Deep Teal 테두리(`border-2 border-[#006b67]`)와 민트 틴트 배경으로 핵심 입력창 강조
- **검증 결과**:
  - `npx tsc -p tsconfig.app.json --noEmit` 오류 없이 통과 (`exit code 0`)
  - `impeccable detect --json src index.html` 정적 안티패턴 0건 (`[]`)

## [2026-12-18 15:06] 업데이트 이력 (Commit ID: `2e159c2`)
- **수정 내용**:
  - `src/App.tsx`, `src/components/InputPanel.tsx`: 초기 `DEFAULT_TOTAL_STUDENTS`를 `''`로 변경해 첫 화면 및 초기화 시 `예: 178` 회색 플레이스홀더와 입력 유도 안내 화면이 표시되도록 개선하고, 수강 인원수 입력창에 `autoFocus`를 적용해 진입 즉시 입력 가능하도록 처리
- **검증 결과**:
  - `npx tsc -p tsconfig.app.json --noEmit` 오류 없이 통과 (`exit code 0`)
  - `impeccable detect --json src index.html` 정적 안티패턴 0건 (`[]`)

## [2026-12-22 23:43] 업데이트 이력 (Commit ID: `ef1c7c0`)
- **수정 내용**:
  - `src/App.tsx`, `src/index.css`: 헤더 우측 `실시간 자동 계산` 배지 위치에 `유인물 출력` 버튼을 배치하고, 메인 UI에 `print:hidden` 적용 및 `@media print` 인쇄 전용 스타일(`print-color-adjust: exact`, 페이지 분할 규칙) 추가
  - `src/components/PrintModal.tsx`: **교과용 유인물**(교과명 1개 + 메인 인원수 자동 연동, A4 세로 1장)과 **학급용 유인물**(학급명 입력 시 활성화되는 `n×2` 교과·인원수 표, `Enter` 자동 행 추가, 엑셀 2열 붙여넣기, 세로/가로 방향 및 페이지당 `1·2·3·4·6·8·10개` 교과 수 선택·미리보기) 모달 구현
  - `src/components/PrintHandoutSheet.tsx`: 동적 `@page` 방향 제어 및 A4 인쇄 전용 시트 구현 — 학급용 페이지 최상단에 공통 5등급 가로 누적 막대(`10% · 24% · 32% · 24% · 10%`)를 두고, 과목별 정보는 등급 비율 비례 폭(`10fr 24fr 32fr 24fr 10fr` / 2열 시 `minmax(17mm, 10fr)` 가드)의 5등급 컬러 카드 스트립에 등수 중심으로 표시 (교과용·학급용 모두 동점자 미반영 표준 5등급 기준 적용)
  - `src/utils/printHandout.ts`, `src/utils/printHandout.verify.ts`, `package.json`: 출력 격자·비례 스트립·컴팩트 석차 포맷·페이지네이션·`n×2` 행 검증·붙여넣기 파싱 유틸 및 단위 검증 스크립트 추가
  - `.plans/2026-12-22_2324_print_handout_implementation_plan.md`: `/ask` 유인물 출력 기능 구현 계획서 작성
- **검증 결과**:
  - `npm run type-check` (`tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit`) 오류 없이 통과 (`exit code 0`)
  - `npm run verify` (`gradeCalculator.verify.ts` + `printHandout.verify.ts`) 전 항목 통과 (`exit code 0`)
  - `npm run build` (`vite build`) 프로덕션 번들링 성공 (`exit code 0`)

## [2026-12-22 23:55] 업데이트 이력 (Commit ID: `94994b8`)
- **수정 내용**:
  - `src/utils/printHandout.ts`, `src/utils/printHandout.verify.ts`: `SchoolGradeLevel`(`1|2|3`), `SchoolSemester`(`1|2`) 타입과 인쇄 헤더 포맷 헬퍼(`formatAcademicTermLabel`, `formatClassDisplayTitle`) 및 단위 검증 추가
  - `src/components/PrintModal.tsx`: 교과용·학급용 유인물 상단에 학년도(텍스트 입력)·학년(`1, 2, 3` 단수 버튼)·학기(`1, 2` 단수 버튼) 입력 추가, `n×2` 테이블 `table-fixed` + `8% / 42% / 42% / 8%`로 교과명·수강 인원수 열 너비 동일화
  - `/impeccable-all` 25대 전수 감사 반영(`src/components/PrintModal.tsx`, `src/components/PrintHandoutSheet.tsx`, `DESIGN.md`, `.plans/implementation_plan.md`): 학급용 4단계 중복 `AcademicTermFields` 버그 제거, `placeholder:text-slate-500` 명도 대비 보정, 터치 타깃 `min-h-10`~`min-h-11` 및 삭제 버튼 `h-10 w-10 sm:h-9 sm:w-9` 확대, 모달 배경 스크롤 잠금·`tabpanel`/`aria-pressed`·학년도 인라인 `role="alert"` 보강, 화면 UI `12px`(`text-xs`) 하한 및 3단계 곡률(`rounded-lg`)·표준 패딩(`py-0.5`) 통일, `DESIGN.md` `Colors`/`Components` 섹션 보강
- **검증 결과**:
  - `npm run type-check` 오류 없이 통과 (`exit code 0`)
  - `npm run verify` (`gradeCalculator.verify.ts` + `printHandout.verify.ts`) 전 항목 통과 (`exit code 0`)
  - `npm run build` (`vite build`) 프로덕션 번들링 성공 (`exit code 0`)
  - `impeccable detect --json src index.html` 정적 안티패턴 0건 (`[]`)
  - `impeccable doctor` `DESIGN.md` 커버리지 경고 해소 확인

## [2026-12-23 00:07] 업데이트 이력 (Commit ID: `5e8e0e1`)
- **수정 내용**:
  - `src/utils/printHandout.ts`, `src/utils/printHandout.verify.ts`: 카드 가로 길이에 맞춰 글자 크기를 동적으로 산출하는 `estimateCompactEmWidth`, `getResponsiveCardFontSize`(`clamp + cqi`) 헬퍼 및 단위 검증 추가
  - `src/components/PrintHandoutSheet.tsx`, `src/components/PrintModal.tsx`: 교과용 유인물 및 모달 미리보기의 5등급 카드를 균등 5칸 **명수 + `(실제%)`** 형식으로 전환(등수는 하단 상세 기준표에 표시)
  - `src/components/PrintHandoutSheet.tsx`: 학급용 유인물 교과명 글자 크기·굵기 강화(`text-xl/lg/sm font-extrabold`) 및 각 등급 카드에 `container-type: inline-size`·`overflow-hidden`·동적 폰트 크기 적용으로 `211~233등` 등 긴 석차 구간이 칸을 넘치지 않도록 개선
  - `.plans/`, `.agents/`: 타임스탬프 계획서(`2026-12-22_2352_impeccable_all_implementation_plan.md`) 정리 및 워크스페이스 규칙·스킬 변경 반영
- **검증 결과**:
  - `npm run type-check` 오류 없이 통과 (`exit code 0`)
  - `npm run verify` (`gradeCalculator.verify.ts` + `printHandout.verify.ts`) 전 항목 통과 (`exit code 0`)
  - `npm run build` (`vite build`) 프로덕션 번들링 성공 (`exit code 0`)
  - `impeccable detect --json src index.html` 정적 안티패턴 0건 (`[]`)

## [2026-12-23 00:18] 업데이트 이력 (Commit ID: `904ca77`)
- **수정 내용**:
  - `src/components/PrintModal.tsx`: 학급용 유인물 4단계의 용지 방향(세로·가로) 버튼을 아래위 수직 배열(`flex-col`)로 변경하고, `한 페이지당 교과목 수` 7개 옵션(`1·2·3·4·6·8·10개`)을 `sm:grid-cols-7` 1행으로 정렬
  - `src/components/PrintModal.tsx`: 용지 방향·교과목 수 선택 시 A4 비율(`210:297` 세로 / `297:210` 가로)의 실시간 축소 출력 미리보기(헤더, 공통 5등급 누적 막대, `열×행` 격자별 비례 등수 카드 및 빈 칸 슬롯, 다중 페이지 전환 탭)가 즉시 반영되도록 구현
- **검증 결과**:
  - `npm run type-check` 오류 없이 통과 (`exit code 0`)
  - `npm run verify` (`gradeCalculator.verify.ts` + `printHandout.verify.ts`) 전 항목 통과 (`exit code 0`)
  - `npm run build` (`vite build`) 프로덕션 번들링 성공 (`exit code 0`)
  - `impeccable detect --json src index.html` 정적 안티패턴 0건 (`[]`)

## [2026-12-23 00:29] 업데이트 이력 (Commit ID: `11dead4`)
- **수정 내용**:
  - `src/components/InputPanel.tsx`: 상단 헤더에 있던 붉은색 `참고 출처` 메모(`고교학점제 홈페이지` 링크 및 확인 안내)를 좌측 패널의 노란색 `주의사항 · 소규모 과목 안내` 메모 바로 위로 이동해 일관된 메모 카드 형식으로 배치
  - `src/App.tsx`: 헤더의 기존 출처 메모 자리를 파스텔톤 녹색(`bg-[#ecfdf5] border-[#86efac]`) 안내 박스로 변경하고, 오른쪽 `유인물 출력` 버튼으로 교과별·학급별 5등급 등수표를 A4 출력해 교실에 바로 게시할 수 있음을 강조
- **검증 결과**:
  - `npm run type-check` 오류 없이 통과 (`exit code 0`)
  - `npm run verify` (`gradeCalculator.verify.ts` + `printHandout.verify.ts`) 전 항목 통과 (`exit code 0`)
  - `npm run build` (`vite build`) 프로덕션 번들링 성공 (`exit code 0`)
  - `impeccable detect --json src index.html` 정적 안티패턴 0건 (`[]`)

## [2026-12-23 08:33] 업데이트 이력 (Commit ID: `31ecf15`)
- **수정 내용**:
  - `src/utils/printHandout.ts`, `src/utils/printHandout.verify.ts`: 유인물 공통 안내 상수 `HANDOUT_TIE_DISCLAIMER`(`"동점자 미반영이고, 동점자 정보를 포함한 정확한 정보는 학기말에 교과 담당 선생님께 문의하세요."`) 추가 및 문구 정확 일치 단위 검증 추가
  - `src/components/PrintHandoutSheet.tsx`: 교과용·학급용 A4 유인물 하단 각주에 필수 안내 문구(`※ {HANDOUT_TIE_DISCLAIMER}`)를 강조 표시하고 학급용 푸터에 `shrink-0` 적용
  - `src/components/PrintModal.tsx`: 교과용 출력 미리보기 및 학급용 A4 축소 미리보기 푸터에도 동일한 필수 안내 문구를 반영해 인쇄물과 일관성 유지
- **검증 결과**:
  - `npm run type-check` (`tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit`) 오류 없이 통과 (`exit code 0`)
  - `npm run verify` (`gradeCalculator.verify.ts` + `printHandout.verify.ts`) 전 항목 통과 (`exit code 0`)

## [2026-12-23 08:53] 업데이트 이력 (Commit ID: `67049bf`)
- **수정 내용**:
  - `src/components/PrintHandoutSheet.tsx`, `src/components/PrintModal.tsx`: 교과용·학급용 유인물 인쇄 시트 및 모달 미리보기의 필수 안내 문구(`HANDOUT_TIE_DISCLAIMER`)를 노란색 형광펜 스타일(`<mark>`, `bg-[#fff23b]`, `text-slate-950`, `box-decoration-clone`)로 강조
  - `src/index.css`: `@media print`에서 `html` 루트 글꼴 크기(`16px !important`) 및 `text-size-adjust: 100%` 고정, `html`/`body`/`#root`의 `overflow: visible !important`·`width: 100%` 리셋, `.print-page` `box-sizing: border-box`·`overflow: hidden` 적용으로 PC·브라우저별 글꼴 확대 및 모달 스크롤 잠금 간섭 차단
  - `src/components/PrintHandoutSheet.tsx`: 동적 `@page`를 `margin: 0`으로 통일하고 `.print-page` 내부 안전 여백(교과용 `px-[17mm] py-[16mm]`, 학급용 세로 `px-[16mm] py-[14mm]`·가로 `px-[16mm] py-[13mm]`)과 안전 높이(`min-h-[258mm] max-h-[270mm]` / `h-[270mm]` / `h-[186mm]`), `min-w-0`·`overflow-hidden`·패딩 정돈을 적용해 모든 PC·프린터에서 상단·좌우 잘림 방지
- **검증 결과**:
  - `npm run type-check` (`tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit`) 오류 없이 통과 (`exit code 0`)
  - `npm run verify` (`gradeCalculator.verify.ts` + `printHandout.verify.ts`) 전 항목 통과 (`exit code 0`)

## [2026-12-23 12:57] 업데이트 이력 (Commit ID: `ca98f5c`)
- **수정 내용**:
  - `index.html`: `<meta name="referrer" content="no-referrer">`, `<meta name="description">`, Open Graph(`og:*`), `<link rel="canonical">` 추가 및 Pretendard `v1.3.9` 웹폰트 CSS `<link>`에 SRI(`integrity`)·`crossorigin="anonymous"` 적용
  - `vite.config.ts`: 프로덕션 빌드(`ctx.bundle`) 시에만 `<meta http-equiv="Content-Security-Policy">`를 삽입하는 `injectProductionCsp` 플러그인 추가(개발 서버 HMR 간섭 방지 및 인라인 스타일·jsDelivr 폰트 허용)
  - `src/App.tsx`: 하단 푸터에 `"입력한 정보는 서버에 저장되지 않으며 브라우저 내에서만 계산됩니다."` 개인정보 미수집·로컬 계산 안내 문구 추가 및 반응형 좌우 배치 적용
  - `.gitignore`: 로컬 보안 점검 리포트 폴더(`.dorms-check/`) 무시 규칙 추가
- **검증 결과**:
  - `npm run type-check` (`tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit`) 오류 없이 통과 (`exit code 0`)
  - `npm run verify` (`gradeCalculator.verify.ts` + `printHandout.verify.ts`) 전 항목 통과 (`exit code 0`)
  - `dorms-check v0.8.3` 공개 주소 보안 최소 점검 완료 (`eligible`, 차단 실패 0건, `src/` 내 위험 패턴 0건)

## [2026-12-23 13:20] 업데이트 이력 (Commit ID: `3200dcf`)
- **수정 내용**:
  - `LICENSE`: `Hongik DJT (ghinokr@gmail.com)` 저작권 고지 및 교육·교무 업무 목적 무료 사용·무단 복제/재배포/상업적 이용 금지 안내 추가
  - `src/App.tsx`: 하단 푸터에 저작권·이용 안내 문구 및 이메일 문의 링크(`mailto:ghinokr@gmail.com`) 추가
  - `src/utils/printHandout.ts`, `src/utils/printHandout.verify.ts`: 유인물 공통 출처 상수 `HANDOUT_ATTRIBUTION`(`"Made with Grade_Split (Hongik DJT)"`) 추가 및 정확 일치 단위 검증 추가
  - `src/components/PrintHandoutSheet.tsx`, `src/components/PrintModal.tsx`: 교과용·학급용 A4 인쇄 시트 및 모달 미리보기 하단에 출처 표기(`HANDOUT_ATTRIBUTION`) 우측 정렬 배치
- **검증 결과**:
  - `npm run type-check` (`tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit`) 오류 없이 통과 (`exit code 0`)
  - `npm run verify` (`gradeCalculator.verify.ts` + `printHandout.verify.ts`) 전 항목 통과 (`exit code 0`)

## [2026-12-23 13:52] 업데이트 이력 (Commit ID: `5108ef0`)
- **수정 내용**:
  - `LICENSE`, `src/App.tsx`, `src/utils/printHandout.ts`, `src/utils/printHandout.verify.ts`: 제작자 표시 이름을 `홍익DJT`로 통일하고 라이선스를 `CC BY-NC-SA 4.0`(출처 표시·비상업적 코드 수정·개선·재배포 허용, 상업적 이용 금지) 기준으로 갱신
  - `index.html`, `public/`(`usage.html`, `llms.txt`, `robots.txt`, `dorms.json`, `.well-known/tdmrep.json`), `AGENTS.md`, `CLAUDE.md`, `dorms.json`: 고정 버전 `dorms-check (f47e65467a1f4321ea8b37609f1cd4fc0db768b6, v0.9.0)` `interview`·`protect plan`·`protect apply`로 도름스 이용·보호 안내(11개 허용 범위, AI 수집기 30종 차단·사용자 요청 AI 도우미 4종 허용) 적용
  - `src/index.css`: `@media print`에 `[data-dorms-check-source]`, `[data-dorms-check-notice]` 숨김 규칙을 추가해 A4 유인물 인쇄 시 `dorms-check` 바닥 출처 줄이 출력되지 않도록 처리
- **검증 결과**:
  - `npm run type-check` (`tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit`) 오류 없이 통과 (`exit code 0`)
  - `npm run verify` (`gradeCalculator.verify.ts` + `printHandout.verify.ts`) 전 항목 통과 (`exit code 0`)
  - `dorms-check (f47e65467a1f4321ea8b37609f1cd4fc0db768b6) verify` 정적 검증 통과 (`오류 0건`, 기준선 대비 변화 없음)

## [2026-12-23 14:03] 업데이트 이력 (Commit ID: `95c1b65`)
- **수정 내용**:
  - `src/utils/printHandout.ts`, `src/utils/printHandout.verify.ts`, `src/components/PrintHandoutSheet.tsx`, `src/components/PrintModal.tsx`: 교과용·학급용 A4 유인물 및 모달 미리보기 하단의 `Made with Grade_Split (홍익DJT)`(`HANDOUT_ATTRIBUTION`) 문구 삭제
  - `index.html`, `public/`(`usage.html`, `llms.txt`, `dorms.json`), `AGENTS.md`, `CLAUDE.md`, `dorms.json`: 도름스 앱 주소(`https://dorms.school/apps/72a8bc70-c782-4053-8b1a-bcda7e6e7971`)를 고정 버전 `dorms-check (f47e65467a1f4321ea8b37609f1cd4fc0db768b6)` `interview`·`protect plan`·`protect apply`로 재적용
- **검증 결과**:
  - `npm run type-check` (`tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit`) 오류 없이 통과 (`exit code 0`)
  - `npm run verify` (`gradeCalculator.verify.ts` + `printHandout.verify.ts`) 전 항목 통과 (`exit code 0`)
  - `npm run build` (`vite build`) 프로덕션 번들링 성공 (`exit code 0`)
  - `dorms-check (f47e65467a1f4321ea8b37609f1cd4fc0db768b6) verify` 정적 검증 통과 (`오류 0건`, 기준선 대비 변화 없음)
