import {
  HANDOUT_ATTRIBUTION,
  HANDOUT_TIE_DISCLAIMER,
  SCHOOL_GRADE_LEVELS,
  SCHOOL_SEMESTERS,
  SUBJECTS_PER_PAGE_OPTIONS,
  estimateCompactEmWidth,
  formatAcademicTermLabel,
  formatClassDisplayTitle,
  formatCompactRankRange,
  getClassGridLayout,
  getDefaultSubjectsPerPage,
  getGradeStripGridTemplate,
  getResponsiveCardFontSize,
  paginateItems,
  parsePastedSubjectRows,
  validateClassSubjectRows,
} from './printHandout.ts';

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

// 1. 페이지당 교과목 수 옵션 및 기본값
assertDeepEqual(
  SUBJECTS_PER_PAGE_OPTIONS,
  [1, 2, 3, 4, 6, 8, 10],
  'Subjects per page options',
);
assertEqual(getDefaultSubjectsPerPage('portrait'), 6, 'Default portrait perPage');
assertEqual(getDefaultSubjectsPerPage('landscape'), 6, 'Default landscape perPage');

// 2. 세로/가로 격자 매핑 전 조합
assertDeepEqual(
  SUBJECTS_PER_PAGE_OPTIONS.map((n) => getClassGridLayout('portrait', n)),
  [
    { cols: 1, rows: 1, density: 'spacious' },
    { cols: 1, rows: 2, density: 'spacious' },
    { cols: 1, rows: 3, density: 'spacious' },
    { cols: 1, rows: 4, density: 'regular' },
    { cols: 1, rows: 6, density: 'regular' },
    { cols: 1, rows: 8, density: 'compact' },
    { cols: 1, rows: 10, density: 'compact' },
  ],
  'Portrait grid layouts',
);

assertDeepEqual(
  SUBJECTS_PER_PAGE_OPTIONS.map((n) => getClassGridLayout('landscape', n)),
  [
    { cols: 1, rows: 1, density: 'spacious' },
    { cols: 1, rows: 2, density: 'spacious' },
    { cols: 1, rows: 3, density: 'regular' },
    { cols: 2, rows: 2, density: 'spacious' },
    { cols: 2, rows: 3, density: 'regular' },
    { cols: 2, rows: 4, density: 'compact' },
    { cols: 2, rows: 5, density: 'compact' },
  ],
  'Landscape grid layouts',
);

// 3. 비례 5등급 카드 스트립 템플릿
assertEqual(
  getGradeStripGridTemplate(1),
  '10fr 24fr 32fr 24fr 10fr',
  '1-col proportional grade strip template',
);
assertEqual(
  getGradeStripGridTemplate(2),
  'minmax(17mm, 10fr) 24fr 32fr 24fr minmax(17mm, 10fr)',
  '2-col proportional grade strip template with min width guard',
);

// 4. 컴팩트 석차 범위 포맷
assertEqual(formatCompactRankRange(1, 18), '1~18등', 'Compact range multi');
assertEqual(formatCompactRankRange(1, 1), '1등', 'Compact range single');
assertEqual(formatCompactRankRange(null, null), '-', 'Compact range empty');

// 5. 페이지네이션 경계값
assertDeepEqual(paginateItems([], 4), [], 'Paginate empty array');
assertDeepEqual(
  paginateItems([1, 2, 3, 4, 5, 6], 3),
  [
    [1, 2, 3],
    [4, 5, 6],
  ],
  'Paginate exact multiple',
);
assertDeepEqual(
  paginateItems([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 6),
  [
    [1, 2, 3, 4, 5, 6],
    [7, 8, 9, 10],
  ],
  'Paginate with remainder',
);
assertThrowsRangeError(() => paginateItems([1, 2], 0), 'Paginate zero throws');
assertThrowsRangeError(() => paginateItems([1, 2], -2), 'Paginate negative throws');

// 6. 학급용 n×2 행 유효성 검사
{
  const summary = validateClassSubjectRows([
    { id: 'r1', subjectName: '공통국어1', totalStudentsRaw: '178' },
    { id: 'r2', subjectName: '   ', totalStudentsRaw: '  ' },
    { id: 'r3', subjectName: '', totalStudentsRaw: '150' },
    { id: 'r4', subjectName: '영어', totalStudentsRaw: '0' },
    { id: 'r5', subjectName: '물리학', totalStudentsRaw: '100001' },
    { id: 'r6', subjectName: '통합사회', totalStudentsRaw: 'abc' },
    { id: 'r7', subjectName: '한국사', totalStudentsRaw: '96' },
  ]);

  assertEqual(summary.hasError, true, 'Validation detects errors');
  assertDeepEqual(
    summary.validItems,
    [
      { id: 'r1', subjectName: '공통국어1', totalStudents: 178 },
      { id: 'r7', subjectName: '한국사', totalStudents: 96 },
    ],
    'Validation collects only valid items',
  );
  assertEqual(summary.rowResults[1].isEmpty, true, 'Fully empty row ignored');
  assertEqual(
    summary.rowResults[2].subjectNameError,
    '교과명을 입력해 주세요.',
    'Missing subject name error',
  );
  assertEqual(
    summary.rowResults[3].totalStudentsError,
    '수강 인원수는 1 이상의 정수로 입력해 주세요.',
    'Zero students error',
  );
  assertEqual(
    summary.rowResults[4].totalStudentsError,
    '수강 인원수는 100,000명 이하의 정수로 입력해 주세요.',
    'Over 100000 students error',
  );
  assertEqual(
    summary.rowResults[5].totalStudentsError,
    '수강 인원수는 1 이상의 정수로 입력해 주세요.',
    'Non-numeric students error',
  );
}

// 7. 엑셀/쉼표 붙여넣기 파싱
{
  const pastedExcel = '공통수학1\t178\r\n\r\n통합과학\t1,200명\r\n정보\t32';
  assertDeepEqual(
    parsePastedSubjectRows(pastedExcel),
    [
      { subjectName: '공통수학1', totalStudentsRaw: '178' },
      { subjectName: '통합과학', totalStudentsRaw: '1200' },
      { subjectName: '정보', totalStudentsRaw: '32' },
    ],
    'Parse Excel tab-separated rows',
  );

  const pastedCsv = '국어, 120명\n영어, 95\n단독교과명';
  assertDeepEqual(
    parsePastedSubjectRows(pastedCsv),
    [
      { subjectName: '국어', totalStudentsRaw: '120' },
      { subjectName: '영어', totalStudentsRaw: '95' },
      { subjectName: '단독교과명', totalStudentsRaw: '' },
    ],
    'Parse comma-separated and single-column rows',
  );
}

// 8. 학년도·학년·학기 및 학급 표기 포맷
assertDeepEqual(SCHOOL_GRADE_LEVELS, [1, 2, 3], 'School grade levels');
assertDeepEqual(SCHOOL_SEMESTERS, [1, 2], 'School semesters');
assertEqual(
  formatAcademicTermLabel('2026', 1, 2),
  '2026학년도 1학년 2학기',
  'Format academic term with numeric year',
);
assertEqual(
  formatAcademicTermLabel('2026학년도', 3, 1),
  '2026학년도 3학년 1학기',
  'Format academic term with suffix already present',
);
assertEqual(
  formatAcademicTermLabel('', 2, 1),
  '2학년 1학기',
  'Format academic term with blank year',
);
assertEqual(formatClassDisplayTitle(1, '3'), '1학년 3반', 'Class title numeric');
assertEqual(formatClassDisplayTitle(2, '5반'), '2학년 5반', 'Class title with 반');
assertEqual(
  formatClassDisplayTitle(1, '1학년 3반'),
  '1학년 3반',
  'Class title full already',
);
assertEqual(formatClassDisplayTitle(2, '2-4'), '2-4', 'Class title hyphen format');

// 9. 카드 내부 텍스트 동적 피팅(em 폭 추정 및 clamp cqi 크기)
{
  const w1 = estimateCompactEmWidth('1~8등');
  const w2 = estimateCompactEmWidth('74~81등');
  const w3 = estimateCompactEmWidth('211~233등');
  assertEqual(w3 > w2 && w2 > w1, true, 'Estimated em width increases with rank digits');

  const shortSize = getResponsiveCardFontSize('1~8등', 14);
  assertEqual(
    shortSize.startsWith('clamp(6.5px, ') && shortSize.endsWith('cqi, 14px)'),
    true,
    'Short rank clamp format',
  );
  assertEqual(
    getResponsiveCardFontSize('211~233등', 14),
    'clamp(6.5px, 14.46cqi, 14px)',
    'Wide 3-digit rank dynamic cqi font size',
  );
}

// 10. 유인물 필수 안내 문구 및 출처 표기
assertEqual(
  HANDOUT_TIE_DISCLAIMER,
  '동점자 미반영이고, 동점자 정보를 포함한 정확한 정보는 학기말에 교과 담당 선생님께 문의하세요.',
  'Handout tie disclaimer text exact match',
);
assertEqual(
  HANDOUT_ATTRIBUTION,
  'Made with Grade_Split (Hongik DJT)',
  'Handout attribution text exact match',
);

console.log(
  'Print handout verification passed: grid layouts, proportional strip, rank formatting, pagination, row validation, paste parsing, academic term formatting, responsive font sizing, and disclaimer text matched.',
);
