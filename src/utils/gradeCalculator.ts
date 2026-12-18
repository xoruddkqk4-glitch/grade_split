export type GradeNumber = 1 | 2 | 3 | 4 | 5;

export interface GradeDefinition {
  readonly grade: GradeNumber;
  readonly label: string;
  readonly ratePercent: number;
  readonly cumulativeRate: number;
  readonly cumulativePercent: number;
}

export const GRADE_DEFINITIONS: readonly GradeDefinition[] = [
  { grade: 1, label: '1등급', ratePercent: 10, cumulativeRate: 0.1, cumulativePercent: 10 },
  { grade: 2, label: '2등급', ratePercent: 24, cumulativeRate: 0.34, cumulativePercent: 34 },
  { grade: 3, label: '3등급', ratePercent: 32, cumulativeRate: 0.66, cumulativePercent: 66 },
  { grade: 4, label: '4등급', ratePercent: 24, cumulativeRate: 0.9, cumulativePercent: 90 },
  { grade: 5, label: '5등급', ratePercent: 10, cumulativeRate: 1.0, cumulativePercent: 100 },
] as const;

export interface GradeDistributionItem {
  grade: GradeNumber;
  label: string;
  ratePercent: number;
  cumulativeRate: number;
  cumulativePercent: number;
  count: number;
  actualPercent: number;
  cumulativeCount: number;
  startRank: number | null;
  endRank: number | null;
  rankRangeText: string;
}

export interface TieGradeResult {
  tieStartRank: number;
  tieEndRank: number;
  tieCount: number;
  rankRangeText: string;
  middleRank: number;
  rawMiddlePercentage: number;
  displayMiddlePercentage: string;
  assignedGrade: GradeNumber;
  startGrade: GradeNumber;
  endGrade: GradeNumber;
  isCrossingBoundary: boolean;
  guidanceMessage: string;
}

export interface InputValidationResult {
  isValidTotal: boolean;
  isTieActive: boolean;
  isValidAll: boolean;
  totalStudents: number | null;
  tieCount: number | null;
  tieStartRank: number | null;
  totalStudentsError: string | null;
  tieCountError: string | null;
  tieStartRankError: string | null;
  tieRangeError: string | null;
}

function formatRankRange(startRank: number, endRank: number): string {
  return startRank === endRank ? `${startRank}등` : `${startRank} ~ ${endRank}등`;
}

/**
 * 2022 개정 교육과정 5등급 상대평가제 기준 누적 인원 반올림 방식으로 등급별 인원수를 계산한다.
 */
export function calculateGradeDistribution(totalStudents: number): GradeDistributionItem[] {
  if (!Number.isInteger(totalStudents) || totalStudents < 1) {
    throw new RangeError('수강 인원수는 1 이상의 정수여야 합니다.');
  }

  let prevCumulative = 0;

  return GRADE_DEFINITIONS.map((def) => {
    const cumulativeCount = Math.round(Number((totalStudents * def.cumulativeRate).toFixed(10)));
    const count = cumulativeCount - prevCumulative;

    let startRank: number | null = null;
    let endRank: number | null = null;
    let rankRangeText = '-';

    if (count > 0) {
      startRank = prevCumulative + 1;
      endRank = cumulativeCount;
      rankRangeText = formatRankRange(startRank, endRank);
    }

    prevCumulative = cumulativeCount;

    return {
      grade: def.grade,
      label: def.label,
      ratePercent: def.ratePercent,
      cumulativeRate: def.cumulativeRate,
      cumulativePercent: def.cumulativePercent,
      count,
      actualPercent: Number(((count / totalStudents) * 100).toFixed(2)),
      cumulativeCount,
      startRank,
      endRank,
      rankRangeText,
    };
  });
}

/**
 * 특정 석차가 속한 등급을 분포표에서 조회한다.
 */
export function getRankGrade(rank: number, distribution: GradeDistributionItem[]): GradeNumber {
  if (!Number.isInteger(rank) || rank < 1) {
    throw new RangeError('석차는 1 이상의 정수여야 합니다.');
  }

  const found = distribution.find(
    (item) =>
      item.count > 0 &&
      item.startRank !== null &&
      item.endRank !== null &&
      rank >= item.startRank &&
      rank <= item.endRank,
  );

  if (!found) {
    throw new RangeError(`석차 ${rank}등에 해당하는 등급 구간을 찾을 수 없습니다.`);
  }

  return found.grade;
}

/**
 * 반올림 전 중간석차백분율(rawMiddlePercentage) 기준으로 5등급을 판정한다.
 */
export function getGradeByMiddlePercentage(rawMiddlePercentage: number): GradeNumber {
  if (rawMiddlePercentage <= 10) return 1;
  if (rawMiddlePercentage <= 34) return 2;
  if (rawMiddlePercentage <= 66) return 3;
  if (rawMiddlePercentage <= 90) return 4;
  return 5;
}

/**
 * 동점자 중간석차 및 중간석차백분율을 계산해 최종 부여 등급과 경계 걸침 여부를 판정한다.
 */
export function calculateTieGrade(
  totalStudents: number,
  tieStartRank: number,
  tieCount: number,
  distribution?: GradeDistributionItem[],
): TieGradeResult {
  if (!Number.isInteger(totalStudents) || totalStudents < 1) {
    throw new RangeError('수강 인원수는 1 이상의 정수여야 합니다.');
  }
  if (!Number.isInteger(tieCount) || tieCount < 1) {
    throw new RangeError('동점자 수는 1 이상의 정수여야 합니다.');
  }
  if (!Number.isInteger(tieStartRank) || tieStartRank < 1 || tieStartRank > totalStudents) {
    throw new RangeError('동점자 발생 석차는 1 이상 수강 인원수 이하의 정수여야 합니다.');
  }

  const tieEndRank = tieStartRank + tieCount - 1;
  if (tieEndRank > totalStudents) {
    throw new RangeError(
      `동점자 석차 범위(${tieStartRank} ~ ${tieEndRank}등)가 수강 인원수(${totalStudents}명)를 초과합니다.`,
    );
  }

  const dist = distribution ?? calculateGradeDistribution(totalStudents);
  const middleRank = tieStartRank + (tieCount - 1) / 2;
  const rawMiddlePercentage = Number(((middleRank / totalStudents) * 100).toFixed(10));
  const displayMiddlePercentage = rawMiddlePercentage.toFixed(2);
  const assignedGrade = getGradeByMiddlePercentage(rawMiddlePercentage);

  const startGrade = getRankGrade(tieStartRank, dist);
  const endGrade = getRankGrade(tieEndRank, dist);
  const isCrossingBoundary = startGrade !== endGrade;

  const guidanceMessage = isCrossingBoundary
    ? '등급 경계에 걸쳐 있어 중간석차백분율을 적용해 동점자 전원에게 동일 등급을 부여합니다.'
    : '등급 경계에 걸치지 않는 구간 내부 동점자이므로 기존 등급이 그대로 유지됩니다.';

  return {
    tieStartRank,
    tieEndRank,
    tieCount,
    rankRangeText: formatRankRange(tieStartRank, tieEndRank),
    middleRank,
    rawMiddlePercentage,
    displayMiddlePercentage,
    assignedGrade,
    startGrade,
    endGrade,
    isCrossingBoundary,
    guidanceMessage,
  };
}

function parseStrictInteger(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed)) {
    return null;
  }
  return parsed;
}

/**
 * 실시간 입력 문자열에 대한 유효성 검사를 수행한다.
 */
export function validateInputs(
  totalStudentsRaw: string,
  tieCountRaw: string,
  tieStartRankRaw: string,
): InputValidationResult {
  const parsedTotal = parseStrictInteger(totalStudentsRaw);
  let totalStudentsError: string | null = null;
  let totalStudents: number | null = null;

  if (totalStudentsRaw.trim() === '') {
    totalStudentsError = '수강 인원수를 입력해 주세요.';
  } else if (parsedTotal === null || parsedTotal < 1) {
    totalStudentsError = '수강 인원수는 1 이상의 정수로 입력해 주세요.';
  } else {
    totalStudents = parsedTotal;
  }

  const parsedTieCount = parseStrictInteger(tieCountRaw === '' ? '0' : tieCountRaw);
  let tieCountError: string | null = null;
  let tieCount: number | null = null;

  if (parsedTieCount === null || parsedTieCount < 0) {
    tieCountError = '동점자 수는 0 이상의 정수로 입력해 주세요.';
  } else {
    tieCount = parsedTieCount;
  }

  const isTieActive = tieCount !== null && tieCount >= 1;
  let tieStartRankError: string | null = null;
  let tieRangeError: string | null = null;
  let tieStartRank: number | null = null;

  if (isTieActive) {
    const parsedRank = parseStrictInteger(tieStartRankRaw);
    if (tieStartRankRaw.trim() === '') {
      tieStartRankError = '동점자 발생 석차를 입력해 주세요.';
    } else if (parsedRank === null || parsedRank < 1) {
      tieStartRankError = '동점자 발생 석차는 1 이상의 정수로 입력해 주세요.';
    } else if (totalStudents !== null && parsedRank > totalStudents) {
      tieStartRankError = `동점자 석차(${parsedRank}등)는 수강 인원수(${totalStudents}명)를 넘을 수 없습니다.`;
    } else {
      tieStartRank = parsedRank;
    }

    if (totalStudents !== null && tieCount !== null && tieStartRank !== null) {
      const endRank = tieStartRank + tieCount - 1;
      if (endRank > totalStudents) {
        tieRangeError = `동점자 마지막 석차(${tieStartRank} + ${tieCount} - 1 = ${endRank}등)가 수강 인원수(${totalStudents}명)를 초과했습니다.`;
      }
    }
  }

  const isValidTotal = totalStudents !== null && totalStudentsError === null;
  const isValidAll =
    isValidTotal &&
    tieCount !== null &&
    tieCountError === null &&
    (!isTieActive || (tieStartRank !== null && tieStartRankError === null && tieRangeError === null));

  return {
    isValidTotal,
    isTieActive,
    isValidAll,
    totalStudents,
    tieCount,
    tieStartRank,
    totalStudentsError,
    tieCountError,
    tieStartRankError,
    tieRangeError,
  };
}

export const SMALL_CLASS_FOOTNOTE =
  '※ 실제 학교생활기록부 성적 산출 시 소인수 과목 기준은 소속 시·도교육청 학업성적관리 시행지침을 따릅니다.';

export type SmallClassNoticeLevel = 'none' | 'info' | 'warning';

export interface SmallClassNoticeInfo {
  level: SmallClassNoticeLevel;
  message: string | null;
  footnote: string | null;
}

/**
 * 수강 인원수에 따른 소규모 과목 예외 안내 배지/배너 정보를 반환한다.
 */
export function getSmallClassNotice(totalStudents: number): SmallClassNoticeInfo {
  if (!Number.isInteger(totalStudents) || totalStudents < 1) {
    return { level: 'none', message: null, footnote: null };
  }

  if (totalStudents <= 5) {
    return {
      level: 'warning',
      message:
        '수강 인원수가 5명 이하인 소규모 과목입니다. 일부 등급의 인원수가 0명으로 산출되며, 실제 성적 산출 시 소속 시·도교육청의 소규모 과목 지침(등급 미산출 등)을 확인하세요.',
      footnote: SMALL_CLASS_FOOTNOTE,
    };
  }

  if (totalStudents <= 14) {
    return {
      level: 'info',
      message:
        '소규모 과목 안내: 누적 반올림 특성상 특정 등급이 0명이 되거나 백분율 경계와 미세한 차이가 발생할 수 있습니다.',
      footnote: SMALL_CLASS_FOOTNOTE,
    };
  }

  return { level: 'none', message: null, footnote: null };
}

export const MAX_TOTAL_STUDENTS = 100_000;

/**
 * 수강 인원수 단일 입력값의 유효성을 검사한다.
 */
export function validateTotalStudents(raw: string): {
  totalStudents: number | null;
  error: string | null;
} {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return { totalStudents: null, error: '수강 인원수를 입력해 주세요.' };
  }
  const parsed = parseStrictInteger(trimmed);
  if (parsed === null || parsed < 1) {
    return { totalStudents: null, error: '수강 인원수는 1 이상의 정수로 입력해 주세요.' };
  }
  if (parsed > MAX_TOTAL_STUDENTS) {
    return {
      totalStudents: null,
      error: '수강 인원수는 100,000명 이하의 정수로 입력해 주세요.',
    };
  }
  return { totalStudents: parsed, error: null };
}

export const OVERLAP_ERROR_MESSAGE = '다른 동점자 그룹과 석차 구간이 겹칩니다.';

export interface TieGroupInput {
  id: string;
  tieStartRank: number | string;
  tieCount: number | string;
}

export interface TieGroupEvaluation {
  id: string;
  groupNumber: number;
  status: 'inactive' | 'valid' | 'error';
  tieStartRank: number | null;
  tieCount: number | null;
  tieEndRank: number | null;
  startRankError: string | null;
  tieCountError: string | null;
  rangeError: string | null;
  overlapError: string | null;
  overlappingGroupNumbers: number[];
  result: TieGradeResult | null;
}

function parseIntegerInput(value: number | string): number | null {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) ? value : null;
  }
  return parseStrictInteger(value);
}

/**
 * 여러 동점자 그룹의 개별 범위, 그룹 간 석차 겹침, 중간석차 등급 판정 결과를 일괄 산출한다.
 */
export function calculateMultipleTieGrades(
  totalStudents: number,
  tieGroups: readonly TieGroupInput[],
  distribution?: GradeDistributionItem[],
): TieGroupEvaluation[] {
  if (!Number.isInteger(totalStudents) || totalStudents < 1) {
    throw new RangeError('수강 인원수는 1 이상의 정수여야 합니다.');
  }

  const dist = distribution ?? calculateGradeDistribution(totalStudents);

  // Pass 1: 개별 그룹 파싱 및 범위 유효성 검사
  const drafts: TieGroupEvaluation[] = tieGroups.map((group, index) => {
    const groupNumber = index + 1;
    const rawCountStr =
      typeof group.tieCount === 'string' ? group.tieCount.trim() : String(group.tieCount);
    const parsedCount =
      rawCountStr === '' ? 0 : parseIntegerInput(group.tieCount);

    let tieCountError: string | null = null;
    let tieCount: number | null = null;

    if (parsedCount === null || parsedCount < 0) {
      tieCountError = '동점자 수는 0 이상의 정수로 입력해 주세요.';
    } else {
      tieCount = parsedCount;
    }

    if (tieCount === 0 && tieCountError === null) {
      return {
        id: group.id,
        groupNumber,
        status: 'inactive',
        tieStartRank: null,
        tieCount: 0,
        tieEndRank: null,
        startRankError: null,
        tieCountError: null,
        rangeError: null,
        overlapError: null,
        overlappingGroupNumbers: [],
        result: null,
      };
    }

    const rawRankStr =
      typeof group.tieStartRank === 'string'
        ? group.tieStartRank.trim()
        : String(group.tieStartRank);
    const parsedRank = rawRankStr === '' ? null : parseIntegerInput(group.tieStartRank);

    let startRankError: string | null = null;
    let tieStartRank: number | null = null;

    if (rawRankStr === '') {
      startRankError = '동점자 발생 석차를 입력해 주세요.';
    } else if (parsedRank === null || parsedRank < 1) {
      startRankError = '동점자 발생 석차는 1 이상의 정수로 입력해 주세요.';
    } else if (parsedRank > totalStudents) {
      startRankError = `동점자 석차(${parsedRank}등)는 수강 인원수(${totalStudents}명)를 넘을 수 없습니다.`;
    } else {
      tieStartRank = parsedRank;
    }

    let tieEndRank: number | null = null;
    let rangeError: string | null = null;

    if (tieStartRank !== null && tieCount !== null && tieStartRank >= 1 && tieCount >= 1) {
      tieEndRank = tieStartRank + tieCount - 1;
      if (startRankError === null && tieEndRank > totalStudents) {
        rangeError = `동점자 마지막 석차(${tieStartRank} + ${tieCount} - 1 = ${tieEndRank}등)가 수강 인원수(${totalStudents}명)를 초과했습니다.`;
      }
    }

    return {
      id: group.id,
      groupNumber,
      status: 'error',
      tieStartRank,
      tieCount,
      tieEndRank,
      startRankError,
      tieCountError,
      rangeError,
      overlapError: null,
      overlappingGroupNumbers: [],
      result: null,
    };
  });

  // Pass 2: 활성 그룹 간 석차 구간 겹침 검사
  for (let i = 0; i < drafts.length; i++) {
    const a = drafts[i];
    if (
      a.status === 'inactive' ||
      a.tieCount === null ||
      a.tieCount < 1 ||
      a.tieStartRank === null ||
      a.tieEndRank === null
    ) {
      continue;
    }

    for (let j = i + 1; j < drafts.length; j++) {
      const b = drafts[j];
      if (
        b.status === 'inactive' ||
        b.tieCount === null ||
        b.tieCount < 1 ||
        b.tieStartRank === null ||
        b.tieEndRank === null
      ) {
        continue;
      }

      if (a.tieStartRank <= b.tieEndRank && b.tieStartRank <= a.tieEndRank) {
        a.overlappingGroupNumbers.push(b.groupNumber);
        b.overlappingGroupNumbers.push(a.groupNumber);
        a.overlapError = OVERLAP_ERROR_MESSAGE;
        b.overlapError = OVERLAP_ERROR_MESSAGE;
      }
    }
  }

  // Pass 3: 최종 상태 결정 및 등급 계산
  return drafts.map((draft) => {
    if (draft.status === 'inactive') {
      return draft;
    }

    const hasError =
      draft.tieCountError !== null ||
      draft.startRankError !== null ||
      draft.rangeError !== null ||
      draft.overlapError !== null;

    if (hasError || draft.tieStartRank === null || draft.tieCount === null) {
      return {
        ...draft,
        status: 'error',
        result: null,
      };
    }

    return {
      ...draft,
      status: 'valid',
      result: calculateTieGrade(totalStudents, draft.tieStartRank, draft.tieCount, dist),
    };
  });
}

export interface EffectiveGradeDistributionItem extends GradeDistributionItem {
  baseCount: number;
  countDelta: number;
  isAdjusted: boolean;
}

/**
 * 동점자 중간석차 판정 결과(경계 걸침 재할당)를 반영한 실제 등급별 인원수와 석차 구간을 계산한다.
 */
export function calculateEffectiveGradeDistribution(
  totalStudents: number,
  baseDistribution: readonly GradeDistributionItem[],
  tieEvaluations: readonly TieGroupEvaluation[],
): EffectiveGradeDistributionItem[] {
  if (!Number.isInteger(totalStudents) || totalStudents < 1) {
    throw new RangeError('수강 인원수는 1 이상의 정수여야 합니다.');
  }

  const rankGrades = new Uint8Array(totalStudents);

  for (const item of baseDistribution) {
    if (item.count > 0 && item.startRank !== null && item.endRank !== null) {
      for (let rank = item.startRank; rank <= item.endRank; rank++) {
        rankGrades[rank - 1] = item.grade;
      }
    }
  }

  for (const ev of tieEvaluations) {
    if (ev.status === 'valid' && ev.result !== null && ev.result.isCrossingBoundary) {
      for (let rank = ev.result.tieStartRank; rank <= ev.result.tieEndRank; rank++) {
        rankGrades[rank - 1] = ev.result.assignedGrade;
      }
    }
  }

  const counts: Record<GradeNumber, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const minRanks: Record<GradeNumber, number | null> = {
    1: null,
    2: null,
    3: null,
    4: null,
    5: null,
  };
  const maxRanks: Record<GradeNumber, number | null> = {
    1: null,
    2: null,
    3: null,
    4: null,
    5: null,
  };

  for (let i = 0; i < totalStudents; i++) {
    const grade = rankGrades[i] as GradeNumber;
    const rank = i + 1;
    counts[grade] += 1;
    if (minRanks[grade] === null) {
      minRanks[grade] = rank;
    }
    maxRanks[grade] = rank;
  }

  let runningCumulative = 0;

  return baseDistribution.map((baseItem) => {
    const count = counts[baseItem.grade];
    runningCumulative += count;
    const startRank = count > 0 ? minRanks[baseItem.grade] : null;
    const endRank = count > 0 ? maxRanks[baseItem.grade] : null;
    const rankRangeText =
      count === 0 || startRank === null || endRank === null
        ? '-'
        : formatRankRange(startRank, endRank);
    const countDelta = count - baseItem.count;
    const isAdjusted =
      count !== baseItem.count ||
      startRank !== baseItem.startRank ||
      endRank !== baseItem.endRank;

    return {
      ...baseItem,
      count,
      actualPercent: Number(((count / totalStudents) * 100).toFixed(2)),
      cumulativeCount: runningCumulative,
      startRank,
      endRank,
      rankRangeText,
      baseCount: baseItem.count,
      countDelta,
      isAdjusted,
    };
  });
}
