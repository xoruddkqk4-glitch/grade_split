import {
  MAX_TOTAL_STUDENTS,
  OVERLAP_ERROR_MESSAGE,
  SMALL_CLASS_FOOTNOTE,
  calculateEffectiveGradeDistribution,
  calculateGradeDistribution,
  calculateMultipleTieGrades,
  calculateTieGrade,
  getSmallClassNotice,
  validateInputs,
  validateTotalStudents,
} from './gradeCalculator.ts';

function assertEqual<T>(actual: T, expected: T, label: string): void {
  if (actual !== expected) {
    throw new Error(`[FAIL] ${label}: expected ${String(expected)}, got ${String(actual)}`);
  }
}

function assertDeepEqual<T>(actual: T, expected: T, label: string): void {
  const actualJson = JSON.stringify(actual);
  const expectedJson = JSON.stringify(expected);
  if (actualJson !== expectedJson) {
    throw new Error(`[FAIL] ${label}: expected ${expectedJson}, got ${actualJson}`);
  }
}

function assertThrowsRangeError(fn: () => unknown, label: string): void {
  let threw = false;
  try {
    fn();
  } catch (err) {
    if (err instanceof RangeError) {
      threw = true;
    } else {
      throw new Error(`[FAIL] ${label}: expected RangeError, got ${String(err)}`);
    }
  }
  if (!threw) {
    throw new Error(`[FAIL] ${label}: expected RangeError to be thrown`);
  }
}

// 1. 기존 공식 사례 1: 수강 인원수 178, 동점자 수 0 -> 1~5등급 인원: 18, 43, 56, 43, 18
{
  const dist = calculateGradeDistribution(178);
  assertDeepEqual(
    dist.map((item) => item.count),
    [18, 43, 56, 43, 18],
    'Official Case 1 counts',
  );
  assertDeepEqual(
    dist.map((item) => item.cumulativeCount),
    [18, 61, 117, 160, 178],
    'Official Case 1 cumulativeCounts',
  );
  assertDeepEqual(
    dist.map((item) => item.rankRangeText),
    ['1 ~ 18등', '19 ~ 61등', '62 ~ 117등', '118 ~ 160등', '161 ~ 178등'],
    'Official Case 1 rank ranges',
  );
  assertEqual(getSmallClassNotice(178).level, 'none', 'Official Case 1 no small-class notice');
}

// 2. 기존 공식 사례 2: 수강 인원수 96, 동점자 석차 1, 동점자 수 19
{
  const dist = calculateGradeDistribution(96);
  const tie = calculateTieGrade(96, 1, 19, dist);

  assertEqual(tie.middleRank, 10, 'Official Case 2 middleRank');
  assertEqual(tie.displayMiddlePercentage, '10.42', 'Official Case 2 displayMiddlePercentage');
  assertEqual(tie.assignedGrade, 2, 'Official Case 2 assignedGrade');
  assertEqual(tie.isCrossingBoundary, true, 'Official Case 2 isCrossingBoundary');
  assertEqual(tie.startGrade, 1, 'Official Case 2 startGrade');
  assertEqual(tie.endGrade, 2, 'Official Case 2 endGrade');
}

// 3. 신규 검증 1: 수강 인원수 10 -> 1, 2, 4, 2, 1 및 소규모 과목 안내 배지(info)
{
  const dist = calculateGradeDistribution(10);
  assertDeepEqual(
    dist.map((item) => item.count),
    [1, 2, 4, 2, 1],
    'Scenario 1 (10 students) counts',
  );
  const notice = getSmallClassNotice(10);
  assertEqual(notice.level, 'info', 'Scenario 1 notice level');
  assertEqual(
    notice.message,
    '소규모 과목 안내: 누적 반올림 특성상 특정 등급이 0명이 되거나 백분율 경계와 미세한 차이가 발생할 수 있습니다.',
    'Scenario 1 notice message',
  );
  assertEqual(notice.footnote, SMALL_CLASS_FOOTNOTE, 'Scenario 1 footnote');
}

// 4. 신규 검증 2: 수강 인원수 5 -> 일부 등급 0명('-' 표시) 및 경고 배너(warning)
{
  const dist = calculateGradeDistribution(5);
  assertDeepEqual(
    dist.map((item) => item.count),
    [1, 1, 1, 2, 0],
    'Scenario 2 (5 students) counts',
  );
  assertEqual(dist[4].rankRangeText, '-', 'Scenario 2 grade 5 muted rank range');
  assertEqual(dist[4].startRank, null, 'Scenario 2 grade 5 startRank null');
  assertEqual(dist[4].endRank, null, 'Scenario 2 grade 5 endRank null');

  const notice = getSmallClassNotice(5);
  assertEqual(notice.level, 'warning', 'Scenario 2 notice level');
  assertEqual(
    notice.message,
    '수강 인원수가 5명 이하인 소규모 과목입니다. 일부 등급의 인원수가 0명으로 산출되며, 실제 성적 산출 시 소속 시·도교육청의 소규모 과목 지침(등급 미산출 등)을 확인하세요.',
    'Scenario 2 notice message',
  );
  assertEqual(notice.footnote, SMALL_CLASS_FOOTNOTE, 'Scenario 2 footnote');
}

// 5. 신규 검증 3: 수강 인원수 96에서 그룹 1(1등, 19명)과 그룹 2(30등, 5명) 동시 입력
{
  const evals = calculateMultipleTieGrades(96, [
    { id: 'g1', tieStartRank: 1, tieCount: 19 },
    { id: 'g2', tieStartRank: 30, tieCount: 5 },
  ]);

  assertEqual(evals.length, 2, 'Scenario 3 group count');
  assertEqual(evals[0].status, 'valid', 'Scenario 3 group 1 status');
  assertEqual(evals[0].result?.assignedGrade, 2, 'Scenario 3 group 1 assignedGrade');
  assertEqual(evals[0].result?.isCrossingBoundary, true, 'Scenario 3 group 1 isCrossingBoundary');
  assertEqual(evals[0].result?.middleRank, 10, 'Scenario 3 group 1 middleRank');
  assertEqual(evals[0].result?.displayMiddlePercentage, '10.42', 'Scenario 3 group 1 pct');

  assertEqual(evals[1].status, 'valid', 'Scenario 3 group 2 status');
  assertEqual(evals[1].result?.rankRangeText, '30 ~ 34등', 'Scenario 3 group 2 range');
  assertEqual(evals[1].result?.middleRank, 32, 'Scenario 3 group 2 middleRank');
  assertEqual(evals[1].result?.displayMiddlePercentage, '33.33', 'Scenario 3 group 2 pct');
  assertEqual(evals[1].result?.assignedGrade, 2, 'Scenario 3 group 2 assignedGrade');
  assertEqual(evals[1].result?.isCrossingBoundary, true, 'Scenario 3 group 2 crossing');
}

// 6. 신규 검증 4: 그룹 1(1등, 10명)과 그룹 2(8등, 5명) -> 석차 구간 중복 에러
{
  const evals = calculateMultipleTieGrades(96, [
    { id: 'g1', tieStartRank: 1, tieCount: 10 },
    { id: 'g2', tieStartRank: 8, tieCount: 5 },
  ]);

  assertEqual(evals[0].status, 'error', 'Scenario 4 group 1 status');
  assertEqual(evals[1].status, 'error', 'Scenario 4 group 2 status');
  assertEqual(evals[0].overlapError, OVERLAP_ERROR_MESSAGE, 'Scenario 4 group 1 overlap error');
  assertEqual(evals[1].overlapError, OVERLAP_ERROR_MESSAGE, 'Scenario 4 group 2 overlap error');
  assertDeepEqual(evals[0].overlappingGroupNumbers, [2], 'Scenario 4 group 1 overlaps with 2');
  assertDeepEqual(evals[1].overlappingGroupNumbers, [1], 'Scenario 4 group 2 overlaps with 1');
  assertEqual(evals[0].result, null, 'Scenario 4 group 1 result halted');
  assertEqual(evals[1].result, null, 'Scenario 4 group 2 result halted');
}

// 7. 추가 엣지 케이스: 동점자 수 0명(미적용) 제외 및 3개 그룹 중 1·2번만 겹치는 경우
{
  const evals = calculateMultipleTieGrades(96, [
    { id: 'g1', tieStartRank: 5, tieCount: 4 },
    { id: 'g2', tieStartRank: 7, tieCount: 4 },
    { id: 'g3', tieStartRank: 1, tieCount: 0 },
    { id: 'g4', tieStartRank: 40, tieCount: 3 },
  ]);

  assertEqual(evals[0].status, 'error', 'Partial overlap group 1 error');
  assertEqual(evals[1].status, 'error', 'Partial overlap group 2 error');
  assertEqual(evals[2].status, 'inactive', 'Zero-count group 3 inactive');
  assertEqual(evals[2].result, null, 'Zero-count group 3 result null');
  assertEqual(evals[3].status, 'valid', 'Non-overlapping group 4 valid');
  assertEqual(evals[3].result?.assignedGrade, 3, 'Non-overlapping group 4 grade 3');
}

// 8. 기존 단일 입력 검증 및 범위 초과 예외 유지 확인
{
  assertThrowsRangeError(() => calculateTieGrade(96, 90, 10), 'Single tie range overflow');
  const validation = validateInputs('96', '10', '90');
  assertEqual(validation.isValidAll, false, 'Legacy validateInputs overflow');
}

// 9. 수강 인원수 상한(100,000명) 유효성 방어 확인
{
  const atLimit = validateTotalStudents(String(MAX_TOTAL_STUDENTS));
  assertEqual(atLimit.totalStudents, 100_000, 'Max total students accepted');
  assertEqual(atLimit.error, null, 'Max total students no error');

  const overLimit = validateTotalStudents('100001');
  assertEqual(overLimit.totalStudents, null, 'Over-limit total students rejected');
  assertEqual(
    overLimit.error,
    '수강 인원수는 100,000명 이하의 정수로 입력해 주세요.',
    'Over-limit error message',
  );
}

// 10. 동점자 반영 실제 인원 및 석차 구간 재계산 (calculateEffectiveGradeDistribution)
{
  // 10-A. 스크린샷 사례: 178명, 10~19등 동점(10명) -> 1등급 1~19등(19명), 2등급 20~61등(42명)
  const base178 = calculateGradeDistribution(178);
  const tie178 = calculateMultipleTieGrades(
    178,
    [{ id: 'g1', tieStartRank: 10, tieCount: 10 }],
    base178,
  );
  const effective178 = calculateEffectiveGradeDistribution(178, base178, tie178);

  assertDeepEqual(
    effective178.map((d) => d.count),
    [19, 42, 56, 43, 18],
    'Effective 178 (10~19 tie) counts',
  );
  assertDeepEqual(
    effective178.map((d) => d.cumulativeCount),
    [19, 61, 117, 160, 178],
    'Effective 178 (10~19 tie) cumulativeCounts',
  );
  assertDeepEqual(
    effective178.map((d) => d.rankRangeText),
    ['1 ~ 19등', '20 ~ 61등', '62 ~ 117등', '118 ~ 160등', '161 ~ 178등'],
    'Effective 178 (10~19 tie) rank ranges',
  );
  assertDeepEqual(
    effective178.map((d) => d.countDelta),
    [1, -1, 0, 0, 0],
    'Effective 178 (10~19 tie) countDelta',
  );

  // 10-B. 공식 사례 2: 96명, 1~19등 동점 -> 1등급 0명('-'), 2등급 1~33등(33명)
  const base96 = calculateGradeDistribution(96);
  const tie96Single = calculateMultipleTieGrades(
    96,
    [{ id: 'g1', tieStartRank: 1, tieCount: 19 }],
    base96,
  );
  const effective96Single = calculateEffectiveGradeDistribution(96, base96, tie96Single);

  assertDeepEqual(
    effective96Single.map((d) => d.count),
    [0, 33, 30, 23, 10],
    'Effective 96 (1~19 tie) counts',
  );
  assertDeepEqual(
    effective96Single.map((d) => d.rankRangeText),
    ['-', '1 ~ 33등', '34 ~ 63등', '64 ~ 86등', '87 ~ 96등'],
    'Effective 96 (1~19 tie) rank ranges',
  );

  // 10-C. 다중 그룹: 96명, 1~19등(19명) + 30~34등(5명) -> 2등급 1~34등(34명), 3등급 35~63등(29명)
  const tie96Multi = calculateMultipleTieGrades(
    96,
    [
      { id: 'g1', tieStartRank: 1, tieCount: 19 },
      { id: 'g2', tieStartRank: 30, tieCount: 5 },
    ],
    base96,
  );
  const effective96Multi = calculateEffectiveGradeDistribution(96, base96, tie96Multi);

  assertDeepEqual(
    effective96Multi.map((d) => d.count),
    [0, 34, 29, 23, 10],
    'Effective 96 multi-group counts',
  );
  assertDeepEqual(
    effective96Multi.map((d) => d.rankRangeText),
    ['-', '1 ~ 34등', '35 ~ 63등', '64 ~ 86등', '87 ~ 96등'],
    'Effective 96 multi-group rank ranges',
  );

  // 10-D. 구간 내부 동점자(178명, 20~24등, isCrossingBoundary: false) -> 변동 없음
  const tie178Internal = calculateMultipleTieGrades(
    178,
    [{ id: 'g1', tieStartRank: 20, tieCount: 5 }],
    base178,
  );
  const effective178Internal = calculateEffectiveGradeDistribution(178, base178, tie178Internal);

  assertDeepEqual(
    effective178Internal.map((d) => d.count),
    [18, 43, 56, 43, 18],
    'Effective 178 internal tie counts unchanged',
  );
  assertDeepEqual(
    effective178Internal.map((d) => d.isAdjusted),
    [false, false, false, false, false],
    'Effective 178 internal tie isAdjusted all false',
  );
}

console.log('Grade_Split verification passed: all official cases, small-class notices, and multi-group tie scenarios matched.');
