# Grade_Split 구현 정리 및 설계 계획서

- **작성 일시**: 2026-12-18 10:39 (KST)
- **프로젝트명**: **Grade_Split** (고등학교 2022 개정 교육과정 5등급 상대평가 등급 및 동점자 계산기)
- **작업 디렉터리**: `c:\Users\user\Desktop\web app\13-grade_split`

---

## 1. 개요 및 기술 스택

### 목적
- 고등학교 2022 개정 교육과정 **5등급 상대평가제** 기준 등급별 인원수, 누적 인원, 석차 구간을 산출한다.
- 동점자 발생 시 **중간석차 및 중간석차백분율**로 최종 부여 등급과 등급 경계 걸침 여부(`isCrossingBoundary`)를 판정한다.
- 소규모 과목(14명 이하 / 5명 이하)에 대한 예외 안내 및 **다중 동점자 그룹** 동시 입력·구간 겹침 검증을 실시간으로 지원한다.

### 기술 스택
| 구분 | 사용 기술 | 비고 |
| --- | --- | --- |
| Build / Dev | Vite `^6.3.2` | ESM 기반 빠른 개발 서버 및 번들링 |
| UI Framework | React `^19.1.0`, React DOM `^19.1.0` | 함수형 컴포넌트, `useMemo` 실시간 파생 상태 |
| Language | TypeScript `^5.8.3` | `strict: true`, UI와 순수 계산 로직 분리 |
| Styling | Tailwind CSS `^4.1.4` (`@tailwindcss/vite`) | 반응형 레이아웃, `tabular-nums`, Pretendard 웹폰트 |
| Icons | Lucide React `^0.511.0` | 일관된 스트로크 아이콘 |

---

## 2. 디렉터리 및 파일 구조

```text
13-grade_split/
├── index.html                                  # 한국어 문서 설정 및 Pretendard Variable 폰트 로드
├── package.json                                # 스크립트(dev, build, type-check, verify) 및 의존성
├── tsconfig.json                               # Solution-style TypeScript 루트 설정
├── tsconfig.app.json                           # 앱 소스(src) 엄격 타입 검사 설정
├── tsconfig.node.json                          # Vite 설정 파일 타입 검사 설정
├── vite.config.ts                              # React 및 Tailwind CSS v4 플러그인 설정
└── src/
    ├── index.css                               # Tailwind v4 엔트리 및 기본 타이포그래피/배경 설정
    ├── main.tsx                                # React 루트 마운트
    ├── vite-env.d.ts                           # Vite 클라이언트 타입 선언
    ├── App.tsx                                 # 전체 상태 관리, 실시간 계산 연동 및 12컬럼 반응형 레이아웃
    ├── utils/
    │   ├── gradeCalculator.ts                  # 순수 계산·유효성 검사·소규모 안내·다중 동점자 엔진
    │   ├── gradeCalculator.verify.ts           # 공식 사례 및 확장 시나리오 자가 검증 스크립트
    │   └── gradeTheme.ts                       # 1~5등급 시맨틱 컬러 토큰 맵
    └── components/
        ├── InputPanel.tsx                      # 수강 인원수 및 동적 다중 동점자 그룹 입력/삭제/오류 표시
        ├── SmallClassNotice.tsx                # 5명 이하 경고 배너 및 6~14명 정보 안내 배지
        ├── TieResultCard.tsx                   # 유효 동점자 그룹별 중간석차·등급 판정 결과 카드
        ├── DistributionChart.tsx               # 1~5등급 비율·인원 가로 누적 막대 및 범례
        └── GradeTable.tsx                      # 등급별 상세 산출표(0명 행 비활성화, 다중 그룹 배지)
```

---

## 3. 핵심 계산 로직 명세 (`src/utils/gradeCalculator.ts`)

### ① 기본 등급별 인원수 계산 (`calculateGradeDistribution`)
- **누적 비율 정의 (`GRADE_DEFINITIONS`)**:
  - 1등급: `0.10` (10%) / 2등급: `0.34` (34%, 구간 24%) / 3등급: `0.66` (66%, 구간 32%) / 4등급: `0.90` (90%, 구간 24%) / 5등급: `1.00` (100%, 구간 10%)
- **누적 인원 반올림 방식 (부동소수점 오차 방지)**:
  ```ts
  const cumulativeCount = Math.round(Number((totalStudents * def.cumulativeRate).toFixed(10)));
  const count = cumulativeCount - prevCumulative;
  ```
- **석차 구간 산출**:
  - `count > 0`이면 `startRank = prevCumulative + 1`, `endRank = cumulativeCount` (`1 ~ 18등` 또는 단일 인원 시 `1등` 형식)
  - `count === 0`이면 `startRank = null`, `endRank = null`, `rankRangeText = '-'`

### ② 단일 동점자 중간석차 및 등급 판정 (`calculateTieGrade`)
- **중간석차**: `middleRank = tieStartRank + (tieCount - 1) / 2`
- **중간석차백분율 (판정용 원시값)**:
  ```ts
  const rawMiddlePercentage = Number(((middleRank / totalStudents) * 100).toFixed(10));
  ```
- **등급 판정 (`getGradeByMiddlePercentage`, 반올림 전 `rawMiddlePercentage` 기준)**:
  - `<= 10`: 1등급 / `<= 34`: 2등급 / `<= 66`: 3등급 / `<= 90`: 4등급 / 그 외: 5등급
- **화면 표시용 백분율**: `displayMiddlePercentage = rawMiddlePercentage.toFixed(2)`
- **경계 걸침 여부 (`isCrossingBoundary`)**:
  - `startGrade = getRankGrade(tieStartRank, dist)`와 `endGrade = getRankGrade(tieStartRank + tieCount - 1, dist)`가 다르면 `true`, 같으면 `false`
  - `true` 안내 문구: `"등급 경계에 걸쳐 있어 중간석차백분율을 적용해 동점자 전원에게 동일 등급을 부여합니다."`
  - `false` 안내 문구: `"등급 경계에 걸치지 않는 구간 내부 동점자이므로 기존 등급이 그대로 유지됩니다."`

### ③ 소규모 과목 예외 안내 (`getSmallClassNotice`)
- **`totalStudents <= 5` (`level: 'warning'`)**:
  - `"수강 인원수가 5명 이하인 소규모 과목입니다. 일부 등급의 인원수가 0명으로 산출되며, 실제 성적 산출 시 소속 시·도교육청의 소규모 과목 지침(등급 미산출 등)을 확인하세요."`
- **`6 <= totalStudents <= 14` (`level: 'info'`)**:
  - `"소규모 과목 안내: 누적 반올림 특성상 특정 등급이 0명이 되거나 백분율 경계와 미세한 차이가 발생할 수 있습니다."`
- **공통 참고 각주 (`SMALL_CLASS_FOOTNOTE`)**:
  - `"※ 실제 학교생활기록부 성적 산출 시 소인수 과목 기준은 소속 시·도교육청 학업성적관리 시행지침을 따릅니다."`

### ④ 다중 동점자 그룹 일괄 검증 및 판정 (`calculateMultipleTieGrades`)
- **Pass 1 (개별 입력 파싱 및 범위 검증)**:
  - `동점자 수`가 `0` 또는 빈 값인 그룹은 `status: 'inactive'`(미적용)로 분류해 겹침 검사 및 결과 카드에서 제외한다.
  - 활성 그룹(`tieCount >= 1`)은 `tieStartRank >= 1`, `tieStartRank <= totalStudents`, `tieStartRank + tieCount - 1 <= totalStudents`를 검증한다.
- **Pass 2 (그룹 간 석차 구간 겹침 검사)**:
  - 활성 그룹 쌍 `(a, b)`에 대해 폐구간 겹침(`a.tieStartRank <= b.tieEndRank && b.tieStartRank <= a.tieEndRank`)을 검사한다.
  - 겹침 발생 시 양쪽 그룹 모두 `overlapError = "다른 동점자 그룹과 석차 구간이 겹칩니다."`를 설정하고 `overlappingGroupNumbers`를 기록한다.
- **Pass 3 (판정 실행 및 오류 격리)**:
  - 개별 오류 또는 구간 겹침 오류가 있는 그룹은 `status: 'error'`, `result: null`로 판정을 중단한다.
  - 유효한 그룹만 `calculateTieGrade`를 실행해 `status: 'valid'`와 `TieGradeResult`를 반환한다.

---

## 4. UI/UX 구성 및 설계 원칙

- **실시간 자동 계산**: 별도의 계산 버튼 없이 입력값 변경 즉시 `useMemo`를 통해 분포표, 누적 막대, 안내 배너, 동점자 판정 결과가 갱신된다.
- **반응형 12컬럼 레이아웃 (`App.tsx`)**:
  - 데스크톱(`lg` 이상)에서는 좌측 `4`컬럼 고정 입력 패널 + 우측 `8`컬럼 결과 영역, 모바일에서는 단일 컬럼 수직 스택으로 동작한다.
- **입력 경험 (`InputPanel.tsx`)**:
  - `동점자 구간 추가` 버튼으로 여러 그룹을 자유롭게 생성하고 `×` 버튼으로 개별 삭제할 수 있다.
  - 새 그룹 추가 시 기존 활성 그룹의 마지막 석차 다음 순번을 기본 제안해 빠른 입력을 돕는다.
  - 구간 겹침이나 범위 초과 시 그룹 카드 테두리를 붉은색(`border-rose-400`)으로 강조하고 즉시 오류 사유를 표시한다.
- **시각화 및 산출표 (`DistributionChart.tsx`, `GradeTable.tsx`)**:
  - 1~5등급을 구분하는 시맨틱 컬러(Indigo / Sky / Teal / Amber / Slate)와 `tabular-nums` 고정폭 숫자를 적용해 가독성을 높였다.
  - `0명`인 등급 행은 석차 구간을 `-`로 표기하고 행 전체를 비활성화(muted) 톤으로 렌더링한다.
  - 유효 동점자 그룹이 부여된 등급 행에는 `1번 그룹 부여` 또는 `1번·2번 그룹 부여` 배지를 함께 표시한다.
- **하단 참고 각주**: `"계산 기준: 2022 개정 교육과정 5등급 상대평가제 누적 인원 반올림 및 중간석차백분율 기준."`

---

## 5. 검증 내역 및 결과

### 정적 타입 검사
- `npx tsc --noEmit` / `npx tsc -p tsconfig.app.json --noEmit` / `npx tsc -p tsconfig.node.json --noEmit` 실행 결과 오류 없이 통과 (`exit code 0`).

### 시나리오 검증 (`node src/utils/gradeCalculator.verify.ts`)
모든 공식 사례 및 확장 시나리오 검증 통과 (`Grade_Split verification passed: all official cases, small-class notices, and multi-group tie scenarios matched.`):

| 검증 항목 | 입력 조건 | 검증 결과 |
| --- | --- | --- |
| 공식 사례 1 (기본 분포) | 수강 인원수 `178`, 동점자 `0` | 1~5등급 인원 `[18, 43, 56, 43, 18]`, 누적 `[18, 61, 117, 160, 178]` |
| 공식 사례 2 (단일 동점자) | 수강 인원수 `96`, 석차 `1`, 동점자 `19` | 중간석차 `10`, 백분율 `10.42%`, `2등급`, `isCrossingBoundary: true` |
| 소규모 과목 안내 (`10명`) | 수강 인원수 `10` | 1~5등급 인원 `[1, 2, 4, 2, 1]`, `info` 안내 배지 및 시행지침 각주 확인 |
| 소규모 과목 경고 (`5명`) | 수강 인원수 `5` | 1~5등급 인원 `[1, 1, 1, 2, 0]`, 5등급 구간 `-`, `warning` 경고 배너 확인 |
| 다중 동점자 동시 판정 | 수강 인원수 `96`, 그룹1(`1등, 19명`), 그룹2(`30등, 5명`) | 그룹1 `2등급(10.42%, 경계 걸침)`, 그룹2 `2등급(33.33%, 경계 걸침)` 정상 판정 |
| 동점자 구간 중복 오류 | 수강 인원수 `96`, 그룹1(`1등, 10명`), 그룹2(`8등, 5명`) | 두 그룹 모두 `status: 'error'`, `"다른 동점자 그룹과 석차 구간이 겹칩니다."`, 판정 중단(`result: null`) |
| 0명 그룹 및 부분 겹침 | 4개 그룹 중 1·2번 겹침, 3번 `0명`, 4번(`40등, 3명`) | 1·2번 오류, 3번 `inactive`, 4번 `3등급` 정상 판정 |
