import { validateTotalStudents } from './gradeCalculator.ts';

export type PrintHandoutMode = 'subject' | 'class';

export type PrintOrientation = 'portrait' | 'landscape';

export type SchoolGradeLevel = 1 | 2 | 3;

export type SchoolSemester = 1 | 2;

export const SCHOOL_GRADE_LEVELS: readonly SchoolGradeLevel[] = [1, 2, 3] as const;

export const SCHOOL_SEMESTERS: readonly SchoolSemester[] = [1, 2] as const;

export type SubjectsPerPage = 1 | 2 | 3 | 4 | 6 | 8 | 10;

export type CardDensity = 'spacious' | 'regular' | 'compact';

export const SUBJECTS_PER_PAGE_OPTIONS: readonly SubjectsPerPage[] = [
  1, 2, 3, 4, 6, 8, 10,
] as const;

export const HANDOUT_TIE_DISCLAIMER =
  '동점자 미반영이고, 동점자 정보를 포함한 정확한 정보는 학기말에 교과 담당 선생님께 문의하세요.';

export const HANDOUT_ATTRIBUTION = 'Made with Grade_Split (Hongik DJT)';

export interface ClassGridLayout {
  cols: 1 | 2;
  rows: number;
  density: CardDensity;
}

export interface ClassSubjectRowDraft {
  id: string;
  subjectName: string;
  totalStudentsRaw: string;
}

export interface ClassSubjectItem {
  id: string;
  subjectName: string;
  totalStudents: number;
}

export interface ClassSubjectRowValidation {
  id: string;
  isEmpty: boolean;
  subjectNameError: string | null;
  totalStudentsError: string | null;
  item: ClassSubjectItem | null;
}

export interface ClassSubjectValidationSummary {
  rowResults: ClassSubjectRowValidation[];
  validItems: ClassSubjectItem[];
  hasError: boolean;
}

export type PrintHandoutPayload =
  | {
      mode: 'subject';
      orientation: 'portrait';
      schoolYear: string;
      gradeLevel: SchoolGradeLevel;
      semester: SchoolSemester;
      subjectName: string;
      totalStudents: number;
    }
  | {
      mode: 'class';
      orientation: PrintOrientation;
      schoolYear: string;
      gradeLevel: SchoolGradeLevel;
      semester: SchoolSemester;
      className: string;
      subjectsPerPage: SubjectsPerPage;
      subjects: ClassSubjectItem[];
    };

/**
 * 학년도·학년·학기 정보를 유인물 헤더용 문구로 조합한다.
 */
export function formatAcademicTermLabel(
  schoolYear: string,
  gradeLevel: SchoolGradeLevel,
  semester: SchoolSemester,
): string {
  const trimmed = schoolYear.trim();
  if (trimmed === '') {
    return `${gradeLevel}학년 ${semester}학기`;
  }
  const yearPart = trimmed.endsWith('학년도') ? trimmed : `${trimmed}학년도`;
  return `${yearPart} ${gradeLevel}학년 ${semester}학기`;
}

/**
 * 선택한 학년과 입력된 학급명을 조합해 자연스러운 학급 표기를 반환한다.
 */
export function formatClassDisplayTitle(
  gradeLevel: SchoolGradeLevel,
  className: string,
): string {
  const trimmed = className.trim();
  if (trimmed === '') {
    return `${gradeLevel}학년`;
  }
  if (/^\d+$/.test(trimmed)) {
    return `${gradeLevel}학년 ${trimmed}반`;
  }
  if (trimmed.includes('학년') || trimmed.includes('-')) {
    return trimmed;
  }
  return `${gradeLevel}학년 ${trimmed}`;
}

/**
 * 용지 방향별 기본 페이지당 교과목 수를 반환한다.
 */
export function getDefaultSubjectsPerPage(orientation: PrintOrientation): SubjectsPerPage {
  return orientation === 'landscape' ? 6 : 6;
}

/**
 * 용지 방향과 페이지당 교과목 수에 따라 비례 5등급 카드 스트립에 최적화된 격자 구성을 반환한다.
 */
export function getClassGridLayout(
  orientation: PrintOrientation,
  perPage: SubjectsPerPage,
): ClassGridLayout {
  if (orientation === 'portrait') {
    const density: CardDensity =
      perPage <= 3 ? 'spacious' : perPage <= 6 ? 'regular' : 'compact';
    return {
      cols: 1,
      rows: perPage,
      density,
    };
  }

  switch (perPage) {
    case 1:
      return { cols: 1, rows: 1, density: 'spacious' };
    case 2:
      return { cols: 1, rows: 2, density: 'spacious' };
    case 3:
      return { cols: 1, rows: 3, density: 'regular' };
    case 4:
      return { cols: 2, rows: 2, density: 'spacious' };
    case 6:
      return { cols: 2, rows: 3, density: 'regular' };
    case 8:
      return { cols: 2, rows: 4, density: 'compact' };
    case 10:
      return { cols: 2, rows: 5, density: 'compact' };
  }
}

/**
 * 열 수에 따라 5등급 비율(10:24:32:24:10) 비례 카드 스트립의 CSS grid-template-columns 값을 반환한다.
 */
export function getGradeStripGridTemplate(cols: 1 | 2): string {
  if (cols === 1) {
    return '10fr 24fr 32fr 24fr 10fr';
  }
  return 'minmax(17mm, 10fr) 24fr 32fr 24fr minmax(17mm, 10fr)';
}

/**
 * 좁은 10% 등급 카드에서도 한 줄에 깔끔하게 들어가도록 컴팩트한 석차 범위를 포맷한다.
 */
export function formatCompactRankRange(
  startRank: number | null,
  endRank: number | null,
): string {
  if (startRank === null || endRank === null) {
    return '-';
  }
  if (startRank === endRank) {
    return `${startRank}등`;
  }
  return `${startRank}~${endRank}등`;
}

/**
 * 텍스트의 상대적 가로 폭(em 단위)을 추정한다.
 */
export function estimateCompactEmWidth(text: string): number {
  let width = 0;
  for (const ch of text) {
    width += /[\uAC00-\uD7A3]/.test(ch) ? 1.05 : 0.68;
  }
  return Math.max(width, 1);
}

/**
 * container-type: inline-size 카드 내부에서 텍스트가 칸을 넘치지 않도록 cqi 기반 clamp 폰트 크기를 반환한다.
 */
export function getResponsiveCardFontSize(
  text: string,
  maxPx: number,
  minPx = 6.5,
): string {
  const emWidth = estimateCompactEmWidth(text);
  const cqi = Number((84 / emWidth).toFixed(2));
  return `clamp(${minPx}px, ${cqi}cqi, ${maxPx}px)`;
}

/**
 * 배열을 페이지당 항목 수 기준으로 분할한다.
 */
export function paginateItems<T>(items: readonly T[], perPage: number): T[][] {
  if (!Number.isInteger(perPage) || perPage < 1) {
    throw new RangeError('페이지당 항목 수는 1 이상의 정수여야 합니다.');
  }
  if (items.length === 0) {
    return [];
  }

  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += perPage) {
    pages.push(items.slice(i, i + perPage));
  }
  return pages;
}

/**
 * 학급용 n×2 입력 행 목록의 유효성을 검사한다. 양쪽 모두 비어 있는 행은 무시한다.
 */
export function validateClassSubjectRows(
  rows: readonly ClassSubjectRowDraft[],
): ClassSubjectValidationSummary {
  const validItems: ClassSubjectItem[] = [];
  let hasError = false;

  const rowResults: ClassSubjectRowValidation[] = rows.map((row) => {
    const trimmedName = row.subjectName.trim();
    const trimmedStudents = row.totalStudentsRaw.trim();

    if (trimmedName === '' && trimmedStudents === '') {
      return {
        id: row.id,
        isEmpty: true,
        subjectNameError: null,
        totalStudentsError: null,
        item: null,
      };
    }

    const subjectNameError = trimmedName === '' ? '교과명을 입력해 주세요.' : null;
    const studentsResult = validateTotalStudents(row.totalStudentsRaw);
    const totalStudentsError = studentsResult.error;

    if (
      subjectNameError === null &&
      totalStudentsError === null &&
      studentsResult.totalStudents !== null
    ) {
      const item: ClassSubjectItem = {
        id: row.id,
        subjectName: trimmedName,
        totalStudents: studentsResult.totalStudents,
      };
      validItems.push(item);
      return {
        id: row.id,
        isEmpty: false,
        subjectNameError: null,
        totalStudentsError: null,
        item,
      };
    }

    hasError = true;
    return {
      id: row.id,
      isEmpty: false,
      subjectNameError,
      totalStudentsError,
      item: null,
    };
  });

  return {
    rowResults,
    validItems,
    hasError,
  };
}

/**
 * 엑셀/스프레드시트에서 복사한 다중 행 텍스트(탭 또는 쉼표 구분)를 교과명·인원수 행으로 파싱한다.
 */
export function parsePastedSubjectRows(
  rawText: string,
): Array<{ subjectName: string; totalStudentsRaw: string }> {
  const lines = rawText.split(/\r?\n/);
  const parsed: Array<{ subjectName: string; totalStudentsRaw: string }> = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line === '') {
      continue;
    }

    let delimiter: string | null = null;
    if (line.includes('\t')) {
      delimiter = '\t';
    } else if (line.includes(',')) {
      delimiter = ',';
    }

    if (delimiter === null) {
      parsed.push({
        subjectName: line,
        totalStudentsRaw: '',
      });
      continue;
    }

    const parts = line.split(delimiter);
    const subjectName = (parts[0] ?? '').trim();
    const rawStudents = (parts[1] ?? '').trim().replace(/명$/u, '').replace(/,/g, '');

    parsed.push({
      subjectName,
      totalStudentsRaw: rawStudents,
    });
  }

  return parsed;
}
