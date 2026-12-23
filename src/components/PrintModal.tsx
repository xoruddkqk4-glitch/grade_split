import { useEffect, useMemo, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import {
  AlertCircle,
  BookOpen,
  FileText,
  Plus,
  Printer,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  GRADE_DEFINITIONS,
  calculateGradeDistribution,
  validateTotalStudents,
} from '../utils/gradeCalculator';
import { GRADE_STYLE_MAP } from '../utils/gradeTheme';
import {
  HANDOUT_ATTRIBUTION,
  HANDOUT_TIE_DISCLAIMER,
  SCHOOL_GRADE_LEVELS,
  SCHOOL_SEMESTERS,
  SUBJECTS_PER_PAGE_OPTIONS,
  formatAcademicTermLabel,
  formatClassDisplayTitle,
  formatCompactRankRange,
  getClassGridLayout,
  getDefaultSubjectsPerPage,
  getResponsiveCardFontSize,
  paginateItems,
  parsePastedSubjectRows,
  validateClassSubjectRows,
  type ClassSubjectRowDraft,
  type PrintHandoutMode,
  type PrintHandoutPayload,
  type PrintOrientation,
  type SchoolGradeLevel,
  type SchoolSemester,
  type SubjectsPerPage,
} from '../utils/printHandout';

interface AcademicTermFieldsProps {
  idPrefix: string;
  schoolYear: string;
  gradeLevel: SchoolGradeLevel;
  semester: SchoolSemester;
  onChangeSchoolYear: (value: string) => void;
  onChangeGradeLevel: (value: SchoolGradeLevel) => void;
  onChangeSemester: (value: SchoolSemester) => void;
}

function AcademicTermFields({
  idPrefix,
  schoolYear,
  gradeLevel,
  semester,
  onChangeSchoolYear,
  onChangeGradeLevel,
  onChangeSemester,
}: AcademicTermFieldsProps) {
  const isYearEmpty = schoolYear.trim() === '';

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div>
        <label
          htmlFor={`${idPrefix}-school-year`}
          className="block text-sm font-semibold text-slate-800"
        >
          학년도 <span className="text-[#dc2626]">*</span>
        </label>
        <input
          id={`${idPrefix}-school-year`}
          type="text"
          autoComplete="off"
          value={schoolYear}
          onChange={(event) => onChangeSchoolYear(event.target.value)}
          aria-invalid={isYearEmpty}
          aria-describedby={isYearEmpty ? `${idPrefix}-school-year-error` : undefined}
          placeholder="예: 2026"
          className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-500 transition-colors duration-150 focus:outline-none ${
            isYearEmpty
              ? 'border-[#dc2626] focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626]/15'
              : 'border-[#cbd5e1] hover:border-slate-400 focus:border-[#006b67] focus:ring-2 focus:ring-[#006b67]/15'
          }`}
        />
        {isYearEmpty && (
          <p
            id={`${idPrefix}-school-year-error`}
            role="alert"
            className="mt-1 text-xs font-medium text-[#dc2626]"
          >
            학년도를 입력해 주세요.
          </p>
        )}
      </div>

      <div>
        <span className="block text-sm font-semibold text-slate-800">
          학년 <span className="text-[#dc2626]">*</span>
        </span>
        <div
          role="group"
          aria-label="학년 선택"
          className="mt-1.5 grid grid-cols-3 gap-1.5"
        >
          {SCHOOL_GRADE_LEVELS.map((level) => {
            const isSelected = gradeLevel === level;
            return (
              <button
                key={level}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onChangeGradeLevel(level)}
                className={`flex min-h-11 items-center justify-center rounded-xl border text-sm font-semibold tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67] ${
                  isSelected
                    ? 'border-[#006b67] bg-[#006b67] text-white'
                    : 'border-[#cbd5e1] bg-white text-slate-700 hover:bg-[#f1f5f9]'
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <span className="block text-sm font-semibold text-slate-800">
          학기 <span className="text-[#dc2626]">*</span>
        </span>
        <div
          role="group"
          aria-label="학기 선택"
          className="mt-1.5 grid grid-cols-2 gap-1.5"
        >
          {SCHOOL_SEMESTERS.map((term) => {
            const isSelected = semester === term;
            return (
              <button
                key={term}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onChangeSemester(term)}
                className={`flex min-h-11 items-center justify-center rounded-xl border text-sm font-semibold tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67] ${
                  isSelected
                    ? 'border-[#006b67] bg-[#006b67] text-white'
                    : 'border-[#cbd5e1] bg-white text-slate-700 hover:bg-[#f1f5f9]'
                }`}
              >
                {term}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface PrintModalProps {
  isOpen: boolean;
  initialTotalStudentsRaw: string;
  onClose: () => void;
  onPrint: (payload: PrintHandoutPayload) => void;
}

function createEmptyRows(nextId: () => string, count: number): ClassSubjectRowDraft[] {
  return Array.from({ length: count }, () => ({
    id: nextId(),
    subjectName: '',
    totalStudentsRaw: '',
  }));
}

export function PrintModal({
  isOpen,
  initialTotalStudentsRaw,
  onClose,
  onPrint,
}: PrintModalProps) {
  const nextRowIdRef = useRef(1);
  const getNextRowId = () => `class-row-${nextRowIdRef.current++}`;

  const [mode, setMode] = useState<PrintHandoutMode>('subject');

  // 공통 학년도·학년·학기 상태
  const [schoolYear, setSchoolYear] = useState(() => String(new Date().getFullYear()));
  const [gradeLevel, setGradeLevel] = useState<SchoolGradeLevel>(1);
  const [semester, setSemester] = useState<SchoolSemester>(1);

  // 교과용 유인물 상태
  const [subjectName, setSubjectName] = useState('');
  const [subjectTotalStudentsRaw, setSubjectTotalStudentsRaw] = useState(initialTotalStudentsRaw);

  // 학급용 유인물 상태
  const [className, setClassName] = useState('');
  const [classRows, setClassRows] = useState<ClassSubjectRowDraft[]>(() =>
    createEmptyRows(() => `class-row-${nextRowIdRef.current++}`, 3),
  );
  const [orientation, setOrientation] = useState<PrintOrientation>('portrait');
  const [subjectsPerPage, setSubjectsPerPage] = useState<SubjectsPerPage>(
    getDefaultSubjectsPerPage('portrait'),
  );
  const [previewPageIndex, setPreviewPageIndex] = useState(0);

  const pendingFocusRowIdRef = useRef<string | null>(null);
  const subjectInputRefs = useRef<Map<string, HTMLInputElement>>(new Map());
  const wasOpenRef = useRef(false);

  // 모달이 열릴 때 메인 화면 수강 인원수 동기화
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setSubjectTotalStudentsRaw(initialTotalStudentsRaw);
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, initialTotalStudentsRaw]);

  // ESC 키로 닫기
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // 모달 열림 시 배경 스크롤 잠금
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Enter로 추가된 행 포커스 이동
  useEffect(() => {
    if (pendingFocusRowIdRef.current !== null) {
      const target = subjectInputRefs.current.get(pendingFocusRowIdRef.current);
      if (target) {
        target.focus();
        pendingFocusRowIdRef.current = null;
      }
    }
  }, [classRows]);

  const subjectTotalValidation = useMemo(
    () => validateTotalStudents(subjectTotalStudentsRaw),
    [subjectTotalStudentsRaw],
  );

  const subjectDistributionPreview = useMemo(() => {
    if (subjectTotalValidation.totalStudents === null) {
      return null;
    }
    return calculateGradeDistribution(subjectTotalValidation.totalStudents);
  }, [subjectTotalValidation.totalStudents]);

  const classValidation = useMemo(() => validateClassSubjectRows(classRows), [classRows]);
  const isClassNameReady = className.trim().length > 0;

  const classGridLayout = useMemo(
    () => getClassGridLayout(orientation, subjectsPerPage),
    [orientation, subjectsPerPage],
  );

  const classPagesPreview = useMemo(
    () => paginateItems(classValidation.validItems, subjectsPerPage),
    [classValidation.validItems, subjectsPerPage],
  );
  const safePreviewPageIndex =
    classPagesPreview.length === 0
      ? 0
      : Math.min(previewPageIndex, classPagesPreview.length - 1);
  const currentPreviewSubjects = classPagesPreview[safePreviewPageIndex] ?? [];

  const isSchoolYearReady = schoolYear.trim().length > 0;
  const academicTermLabel = useMemo(
    () => formatAcademicTermLabel(schoolYear, gradeLevel, semester),
    [schoolYear, gradeLevel, semester],
  );

  const canPrintSubject =
    isSchoolYearReady &&
    subjectName.trim().length > 0 &&
    subjectTotalValidation.totalStudents !== null;
  const canPrintClass =
    isSchoolYearReady &&
    isClassNameReady &&
    classValidation.validItems.length > 0 &&
    !classValidation.hasError;
  const canPrint = mode === 'subject' ? canPrintSubject : canPrintClass;

  if (!isOpen) {
    return null;
  }

  const handleAddRow = (shouldFocus = false) => {
    const newId = getNextRowId();
    if (shouldFocus) {
      pendingFocusRowIdRef.current = newId;
    }
    setClassRows((prev) => [
      ...prev,
      { id: newId, subjectName: '', totalStudentsRaw: '' },
    ]);
  };

  const handleRemoveRow = (id: string) => {
    setClassRows((prev) => {
      if (prev.length <= 1) {
        return [{ id: prev[0].id, subjectName: '', totalStudentsRaw: '' }];
      }
      return prev.filter((row) => row.id !== id);
    });
  };

  const handleChangeRow = (
    id: string,
    field: 'subjectName' | 'totalStudentsRaw',
    value: string,
  ) => {
    setClassRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const handleStudentsKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
    rowIndex: number,
  ) => {
    if (event.key === 'Enter' && rowIndex === classRows.length - 1) {
      event.preventDefault();
      handleAddRow(true);
    }
  };

  const handleRowPaste = (
    event: ClipboardEvent<HTMLInputElement>,
    rowIndex: number,
  ) => {
    const rawText = event.clipboardData.getData('text');
    if (!rawText.includes('\t') && !rawText.includes('\n')) {
      return;
    }

    const parsed = parsePastedSubjectRows(rawText);
    if (parsed.length === 0) {
      return;
    }

    event.preventDefault();
    setClassRows((prev) => {
      const next = [...prev];
      parsed.forEach((entry, offset) => {
        const targetIndex = rowIndex + offset;
        if (targetIndex < next.length) {
          next[targetIndex] = {
            ...next[targetIndex],
            subjectName: entry.subjectName,
            totalStudentsRaw: entry.totalStudentsRaw,
          };
        } else {
          next.push({
            id: getNextRowId(),
            subjectName: entry.subjectName,
            totalStudentsRaw: entry.totalStudentsRaw,
          });
        }
      });
      return next;
    });
  };

  const handleOrientationChange = (nextOrientation: PrintOrientation) => {
    setOrientation(nextOrientation);
    setSubjectsPerPage(getDefaultSubjectsPerPage(nextOrientation));
    setPreviewPageIndex(0);
  };

  const handleSubmitPrint = () => {
    if (mode === 'subject') {
      if (!canPrintSubject || subjectTotalValidation.totalStudents === null) {
        return;
      }
      onPrint({
        mode: 'subject',
        orientation: 'portrait',
        schoolYear: schoolYear.trim(),
        gradeLevel,
        semester,
        subjectName: subjectName.trim(),
        totalStudents: subjectTotalValidation.totalStudents,
      });
      return;
    }

    if (!canPrintClass) {
      return;
    }
    onPrint({
      mode: 'class',
      orientation,
      schoolYear: schoolYear.trim(),
      gradeLevel,
      semester,
      className: className.trim(),
      subjectsPerPage,
      subjects: classValidation.validItems,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-[1px] sm:p-5 print:hidden"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="print-modal-title"
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#cbd5e1] bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* 모달 헤더 */}
        <div className="flex items-center justify-between gap-3 border-b border-[#e2e8f0] bg-[#f1f5f9] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#006b67] text-white"
              aria-hidden="true"
            >
              <Printer className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2
                id="print-modal-title"
                className="text-base font-bold tracking-tight text-slate-900"
              >
                유인물 출력 설정
              </h2>
              <p className="text-xs text-slate-600">
                모든 출력물은 표준 5등급 누적 반올림 기준(동점자 미반영)으로 생성됩니다.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="출력 설정 닫기"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition-colors duration-150 hover:bg-slate-200 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* 상단 모드 탭 */}
        <div className="border-b border-[#e2e8f0] bg-white px-5 pt-4 pb-3 sm:px-6">
          <div
            role="tablist"
            aria-label="유인물 종류 선택"
            className="grid grid-cols-2 gap-2.5"
          >
            <button
              id="print-tab-subject"
              type="button"
              role="tab"
              aria-selected={mode === 'subject'}
              aria-controls="print-panel-subject"
              onClick={() => setMode('subject')}
              className={`flex min-h-11 items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67] ${
                mode === 'subject'
                  ? 'border-[#006b67] bg-[#e6f4f1] text-[#00524f]'
                  : 'border-[#cbd5e1] bg-white text-slate-700 hover:bg-[#f8fafc]'
              }`}
            >
              <BookOpen className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-bold leading-tight">교과용 유인물</p>
                <p className="mt-0.5 truncate text-xs opacity-80">A4 세로 · 1장 1교과</p>
              </div>
            </button>

            <button
              id="print-tab-class"
              type="button"
              role="tab"
              aria-selected={mode === 'class'}
              aria-controls="print-panel-class"
              onClick={() => setMode('class')}
              className={`flex min-h-11 items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67] ${
                mode === 'class'
                  ? 'border-[#006b67] bg-[#e6f4f1] text-[#00524f]'
                  : 'border-[#cbd5e1] bg-white text-slate-700 hover:bg-[#f8fafc]'
              }`}
            >
              <Users className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-bold leading-tight">학급용 유인물</p>
                <p className="mt-0.5 truncate text-xs opacity-80">
                  A4 세로/가로 · 다과목 분할 출력
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* 모달 본문 (스크롤 영역) */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {mode === 'subject' ? (
            <div
              id="print-panel-subject"
              role="tabpanel"
              aria-labelledby="print-tab-subject"
              className="space-y-5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b2dfdb] bg-[#e6f4f1] px-3 py-1 text-xs font-semibold text-[#00524f]">
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  A4 세로 (Portrait) · 1장 1교과
                </span>
                <span className="inline-flex items-center rounded-full border border-[#cbd5e1] bg-[#f8fafc] px-3 py-1 text-xs font-medium text-slate-700">
                  표준 5등급 기준 · 동점자 미반영
                </span>
              </div>

              <AcademicTermFields
                idPrefix="subject"
                schoolYear={schoolYear}
                gradeLevel={gradeLevel}
                semester={semester}
                onChangeSchoolYear={setSchoolYear}
                onChangeGradeLevel={setGradeLevel}
                onChangeSemester={setSemester}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="print-subject-name"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    교과명 <span className="text-[#dc2626]">*</span>
                  </label>
                  <input
                    id="print-subject-name"
                    type="text"
                    autoComplete="off"
                    value={subjectName}
                    onChange={(event) => setSubjectName(event.target.value)}
                    placeholder="예: 공통수학1"
                    className="mt-1.5 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-500 transition-colors duration-150 hover:border-slate-400 focus:border-[#006b67] focus:ring-2 focus:ring-[#006b67]/15 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="print-subject-total"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    수강 인원수 <span className="text-[#dc2626]">*</span>
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="print-subject-total"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={subjectTotalStudentsRaw}
                      onChange={(event) => setSubjectTotalStudentsRaw(event.target.value)}
                      aria-invalid={subjectTotalValidation.error !== null}
                      placeholder="예: 178"
                      className={`w-full rounded-xl border bg-white py-2.5 pr-10 pl-3.5 text-sm font-semibold text-slate-900 tabular-nums placeholder:font-normal placeholder:text-slate-500 transition-colors duration-150 focus:outline-none ${
                        subjectTotalValidation.error
                          ? 'border-[#dc2626] focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626]/15'
                          : 'border-[#cbd5e1] hover:border-slate-400 focus:border-[#006b67] focus:ring-2 focus:ring-[#006b67]/15'
                      }`}
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-semibold text-slate-600">
                      명
                    </span>
                  </div>
                  {subjectTotalValidation.error && (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#dc2626]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{subjectTotalValidation.error}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* 실시간 비례 5등급 미리보기 */}
              {subjectDistributionPreview && (
                <div className="rounded-xl border border-[#cbd5e1] bg-[#f8fafc] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-800">
                      {academicTermLabel} · {subjectName.trim() || '교과명 미입력'} · 출력 미리보기
                    </p>
                    <span className="text-xs font-medium text-slate-600 tabular-nums">
                      총 {subjectTotalValidation.totalStudents}명
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {subjectDistributionPreview.map((item) => {
                      const style = GRADE_STYLE_MAP[item.grade];
                      const isEmpty = item.count === 0;
                      const isFifthGrade = item.grade === 5;
                      return (
                        <div
                          key={item.grade}
                          className={`flex flex-col gap-1 rounded-xl border border-black/10 px-3 py-2.5 ${style.barBg} ${style.barText} ${
                            isEmpty ? 'opacity-55' : ''
                          } ${isFifthGrade ? 'col-span-2 sm:col-span-1' : ''}`}
                        >
                          <span className="text-xs font-semibold text-white">{item.label}</span>
                          <div className="flex items-baseline justify-between gap-1 text-white tabular-nums">
                            <span className="text-sm font-bold">{item.count}명</span>
                            <span className="text-xs font-normal opacity-95">
                              ({item.actualPercent.toFixed(1)}%)
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <p className="mt-3 border-t border-slate-200 pt-2 text-xs leading-relaxed">
                    <mark className="box-decoration-clone rounded bg-[#fff23b] px-1.5 py-0.5 font-bold text-slate-950">
                      ※ {HANDOUT_TIE_DISCLAIMER}
                    </mark>
                  </p>
                  <p className="mt-1.5 text-right text-xs text-slate-500">
                    {HANDOUT_ATTRIBUTION}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div
              id="print-panel-class"
              role="tabpanel"
              aria-labelledby="print-tab-class"
              className="space-y-5"
            >
              {/* 1단계: 학년도 · 학년 · 학기 */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#006b67] text-xs font-bold text-white">
                    1
                  </span>
                  <span className="text-sm font-semibold text-slate-800">
                    학년도 · 학년 · 학기
                  </span>
                </div>
                <AcademicTermFields
                  idPrefix="class"
                  schoolYear={schoolYear}
                  gradeLevel={gradeLevel}
                  semester={semester}
                  onChangeSchoolYear={setSchoolYear}
                  onChangeGradeLevel={setGradeLevel}
                  onChangeSemester={setSemester}
                />
              </div>

              {/* 2단계: 학급명 입력 */}
              <div className="border-t border-[#e2e8f0] pt-4">
                <label
                  htmlFor="print-class-name"
                  className="flex items-center gap-2 text-sm font-semibold text-slate-800"
                >
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#006b67] text-xs font-bold text-white">
                    2
                  </span>
                  <span>
                    학급 입력 <span className="text-[#dc2626]">*</span>
                  </span>
                </label>
                <input
                  id="print-class-name"
                  type="text"
                  autoComplete="off"
                  value={className}
                  onChange={(event) => setClassName(event.target.value)}
                  placeholder="예: 3반 (또는 1학년 3반)"
                  className="mt-2 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-500 transition-colors duration-150 hover:border-slate-400 focus:border-[#006b67] focus:ring-2 focus:ring-[#006b67]/15 focus:outline-none sm:max-w-xs"
                />
              </div>

              {!isClassNameReady ? (
                <div className="rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fafc] px-4 py-8 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    학급명을 입력하면 교과명과 인원수를 입력하는 n×2 표가 열립니다.
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    예: 3반, 1학년 3반, 2-5
                  </p>
                </div>
              ) : (
                <>
                  {/* 3단계: n×2 교과명 · 인원수 테이블 */}
                  <div className="space-y-2.5 border-t border-[#e2e8f0] pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#006b67] text-xs font-bold text-white">
                          3
                        </span>
                        <span className="text-sm font-semibold text-slate-800">
                          교과명 · 인원수 입력 (n×2)
                        </span>
                        <span className="inline-flex items-center rounded-full border border-[#b2dfdb] bg-[#e6f4f1] px-2.5 py-0.5 text-xs font-semibold text-[#00524f] tabular-nums">
                          유효 교과 {classValidation.validItems.length}개
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddRow(true)}
                        className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[#b2dfdb] bg-[#e6f4f1] px-3 py-1.5 text-xs font-semibold text-[#006b67] transition-colors duration-150 hover:border-[#006b67] hover:bg-[#d1ebe5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>교과 추가</span>
                      </button>
                    </div>

                    <p className="text-xs text-slate-600">
                      엑셀에서 <strong className="font-semibold text-slate-800">교과명 · 인원수</strong>{' '}
                      두 열을 복사해 붙여넣거나, 마지막 인원수 칸에서{' '}
                      <kbd className="rounded border border-slate-300 bg-slate-100 px-1 py-0.5 text-xs font-semibold">
                        Enter
                      </kbd>
                      를 누르면 행이 자동 추가됩니다.
                    </p>

                    <div className="overflow-x-auto rounded-xl border border-[#cbd5e1]">
                      <table className="w-full min-w-[440px] table-fixed border-collapse text-sm">
                        <colgroup>
                          <col className="w-[8%]" />
                          <col className="w-[42%]" />
                          <col className="w-[42%]" />
                          <col className="w-[8%]" />
                        </colgroup>
                        <thead>
                          <tr className="bg-[#006b67] text-xs font-semibold text-white">
                            <th className="border-r border-[#005753] px-2 py-2.5 text-center">
                              #
                            </th>
                            <th className="border-r border-[#005753] px-3 py-2.5 text-left">
                              교과명
                            </th>
                            <th className="border-r border-[#005753] px-3 py-2.5 text-left">
                              수강 인원수 (명)
                            </th>
                            <th className="px-2 py-2.5 text-center">삭제</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e2e8f0] bg-white">
                          {classRows.map((row, index) => {
                            const rowRes = classValidation.rowResults[index];
                            const hasNameErr = Boolean(rowRes?.subjectNameError);
                            const hasCountErr = Boolean(rowRes?.totalStudentsError);

                            return (
                              <tr key={row.id} className="align-top">
                                <td className="px-2 py-2.5 text-center text-xs font-semibold text-slate-500 tabular-nums">
                                  {index + 1}
                                </td>
                                <td className="px-2 py-2">
                                  <input
                                    ref={(el) => {
                                      if (el) {
                                        subjectInputRefs.current.set(row.id, el);
                                      } else {
                                        subjectInputRefs.current.delete(row.id);
                                      }
                                    }}
                                    type="text"
                                    autoComplete="off"
                                    aria-label={`${index + 1}번 교과명`}
                                    aria-invalid={hasNameErr}
                                    value={row.subjectName}
                                    onChange={(event) =>
                                      handleChangeRow(row.id, 'subjectName', event.target.value)
                                    }
                                    onPaste={(event) => handleRowPaste(event, index)}
                                    placeholder="예: 공통국어1"
                                    className={`w-full rounded-lg border px-2.5 py-1.5 text-sm font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-500 focus:outline-none ${
                                      hasNameErr
                                        ? 'border-[#dc2626] bg-[#fef2f2]/60 focus:ring-2 focus:ring-[#dc2626]/15'
                                        : 'border-[#cbd5e1] bg-white focus:border-[#006b67] focus:ring-2 focus:ring-[#006b67]/15'
                                    }`}
                                  />
                                  {rowRes?.subjectNameError && (
                                    <p className="mt-1 text-xs font-medium text-[#dc2626]">
                                      {rowRes.subjectNameError}
                                    </p>
                                  )}
                                </td>
                                <td className="px-2 py-2">
                                  <div className="relative">
                                    <input
                                      type="text"
                                      inputMode="numeric"
                                      autoComplete="off"
                                      aria-label={`${index + 1}번 수강 인원수`}
                                      aria-invalid={hasCountErr}
                                      value={row.totalStudentsRaw}
                                      onChange={(event) =>
                                        handleChangeRow(
                                          row.id,
                                          'totalStudentsRaw',
                                          event.target.value,
                                        )
                                      }
                                      onKeyDown={(event) => handleStudentsKeyDown(event, index)}
                                      onPaste={(event) => handleRowPaste(event, index)}
                                      placeholder="예: 178"
                                      className={`w-full rounded-lg border py-1.5 pr-7 pl-2.5 text-sm font-semibold text-slate-900 tabular-nums placeholder:font-normal placeholder:text-slate-500 focus:outline-none ${
                                        hasCountErr
                                          ? 'border-[#dc2626] bg-[#fef2f2]/60 focus:ring-2 focus:ring-[#dc2626]/15'
                                          : 'border-[#cbd5e1] bg-white focus:border-[#006b67] focus:ring-2 focus:ring-[#006b67]/15'
                                      }`}
                                    />
                                    <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-xs text-slate-500">
                                      명
                                    </span>
                                  </div>
                                  {rowRes?.totalStudentsError && (
                                    <p className="mt-1 text-xs font-medium text-[#dc2626]">
                                      {rowRes.totalStudentsError}
                                    </p>
                                  )}
                                </td>
                                <td className="px-2 py-2 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveRow(row.id)}
                                    aria-label={`${index + 1}번 행 삭제`}
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors duration-150 hover:bg-slate-200 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#006b67] sm:h-9 sm:w-9"
                                  >
                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* 4단계: 용지 방향 및 페이지당 교과목 수 */}
                  <div className="space-y-4 border-t border-[#e2e8f0] pt-4">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#006b67] text-xs font-bold text-white">
                        4
                      </span>
                      <span className="text-sm font-semibold text-slate-800">
                        용지 방향 및 페이지당 교과목 수
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-[156px_minmax(0,1fr)] sm:items-start">
                      <div>
                        <span className="block text-xs font-semibold text-slate-700">
                          용지 방향
                        </span>
                        <div className="mt-1.5 flex flex-col gap-2">
                          <button
                            type="button"
                            aria-pressed={orientation === 'portrait'}
                            onClick={() => handleOrientationChange('portrait')}
                            className={`flex min-h-10 items-center justify-center rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67] ${
                              orientation === 'portrait'
                                ? 'border-[#006b67] bg-[#006b67] text-white'
                                : 'border-[#cbd5e1] bg-white text-slate-700 hover:bg-[#f1f5f9]'
                            }`}
                          >
                            세로 (Portrait)
                          </button>
                          <button
                            type="button"
                            aria-pressed={orientation === 'landscape'}
                            onClick={() => handleOrientationChange('landscape')}
                            className={`flex min-h-10 items-center justify-center rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67] ${
                              orientation === 'landscape'
                                ? 'border-[#006b67] bg-[#006b67] text-white'
                                : 'border-[#cbd5e1] bg-white text-slate-700 hover:bg-[#f1f5f9]'
                            }`}
                          >
                            가로 (Landscape)
                          </button>
                        </div>
                      </div>

                      <div className="min-w-0">
                        <span className="block text-xs font-semibold text-slate-700">
                          한 페이지당 교과목 수
                        </span>
                        <div className="mt-1.5 grid grid-cols-4 gap-1.5 sm:grid-cols-7">
                          {SUBJECTS_PER_PAGE_OPTIONS.map((count) => {
                            const grid = getClassGridLayout(orientation, count);
                            const isActive = subjectsPerPage === count;
                            return (
                              <button
                                key={count}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => {
                                  setSubjectsPerPage(count);
                                  setPreviewPageIndex(0);
                                }}
                                className={`inline-flex min-h-11 flex-col items-center justify-center rounded-lg border px-2 py-1.5 text-xs font-semibold whitespace-nowrap tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67] sm:min-h-[88px] ${
                                  isActive
                                    ? 'border-[#006b67] bg-[#e6f4f1] text-[#00524f]'
                                    : 'border-[#cbd5e1] bg-white text-slate-700 hover:bg-[#f1f5f9]'
                                }`}
                              >
                                <span>{count}개</span>
                                <span className="mt-0.5 text-xs font-medium opacity-75">
                                  {grid.cols}×{grid.rows}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* 실시간 A4 출력 미리보기 */}
                    <div className="rounded-xl border border-[#cbd5e1] bg-[#f8fafc] p-3.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-[#00524f] tabular-nums">
                            {academicTermLabel} · {formatClassDisplayTitle(gradeLevel, className)}
                          </p>
                          <p className="mt-0.5 text-xs font-bold text-slate-900 tabular-nums">
                            유효 교과 {classValidation.validItems.length}개 · 페이지당 {subjectsPerPage}개 ({classGridLayout.cols}열×{classGridLayout.rows}행) → A4{' '}
                            {orientation === 'portrait' ? '세로' : '가로'} 총{' '}
                            {classPagesPreview.length}장 출력
                          </p>
                        </div>

                        {classPagesPreview.length > 1 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {classPagesPreview.map((_, idx) => (
                              <button
                                key={`preview-page-tab-${idx}`}
                                type="button"
                                aria-pressed={safePreviewPageIndex === idx}
                                onClick={() => setPreviewPageIndex(idx)}
                                className={`inline-flex min-h-10 items-center justify-center rounded-lg border px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67] ${
                                  safePreviewPageIndex === idx
                                    ? 'border-[#006b67] bg-[#006b67] text-white'
                                    : 'border-[#cbd5e1] bg-white text-slate-700 hover:bg-[#f1f5f9]'
                                }`}
                              >
                                {idx + 1}페이지
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex justify-center">
                        <div
                          aria-label="학급용 유인물 출력 미리보기"
                          className={`flex w-full flex-col justify-between overflow-hidden rounded-xl border border-slate-300 bg-white p-3 shadow-sm ${
                            orientation === 'portrait'
                              ? 'aspect-[210/297] max-w-[380px]'
                              : 'aspect-[297/210] max-w-[540px]'
                          }`}
                        >
                          <div className="flex min-h-0 flex-1 flex-col">
                            {/* 미리보기 페이지 헤더 */}
                            <div className="flex items-end justify-between gap-2 border-b-2 border-[#006b67] pb-1.5">
                              <div className="min-w-0">
                                <p className="truncate text-[9px] font-bold text-[#006b67] tabular-nums">
                                  {academicTermLabel}
                                </p>
                                <p className="truncate text-xs font-extrabold tracking-tight text-slate-900">
                                  {formatClassDisplayTitle(gradeLevel, className)} 교과별 5등급 등수 안내
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-1 text-[8px] font-semibold text-slate-600 tabular-nums">
                                <span>2022 개정 · 5등급</span>
                                {classPagesPreview.length > 1 && (
                                  <span className="rounded border border-slate-300 bg-slate-100 px-1 py-0.5 font-bold text-slate-900">
                                    {safePreviewPageIndex + 1}/{classPagesPreview.length}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* 미리보기 공통 5등급 누적 막대 */}
                            <div
                              className="mt-2 grid h-5 w-full shrink-0 overflow-hidden rounded-md border border-slate-400"
                              style={{ gridTemplateColumns: '10fr 24fr 32fr 24fr 10fr' }}
                              aria-hidden="true"
                            >
                              {GRADE_DEFINITIONS.map((def) => {
                                const style = GRADE_STYLE_MAP[def.grade];
                                return (
                                  <div
                                    key={def.grade}
                                    className={`flex items-center justify-center border-r border-white/40 text-[8px] font-bold last:border-r-0 ${style.barBg} ${style.barText}`}
                                  >
                                    {def.label}
                                  </div>
                                );
                              })}
                            </div>

                            {/* 미리보기 실제 cols×rows 격자 */}
                            <div
                              className="mt-2 grid min-h-0 flex-1 gap-1.5"
                              style={{
                                gridTemplateColumns: `repeat(${classGridLayout.cols}, minmax(0, 1fr))`,
                                gridTemplateRows: `repeat(${classGridLayout.rows}, minmax(0, 1fr))`,
                              }}
                            >
                              {Array.from({ length: subjectsPerPage }).map((_, slotIndex) => {
                                const subject = currentPreviewSubjects[slotIndex];
                                if (!subject) {
                                  return (
                                    <div
                                      key={`preview-slot-${slotIndex}`}
                                      className="flex items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/70 text-[9px] font-medium text-slate-400"
                                    >
                                      빈 칸
                                    </div>
                                  );
                                }

                                const dist = calculateGradeDistribution(subject.totalStudents);
                                const titleSizeClass =
                                  classGridLayout.density === 'spacious'
                                    ? 'text-[11px]'
                                    : classGridLayout.density === 'regular'
                                      ? 'text-[10px]'
                                      : 'text-[9px]';
                                const gradeMaxPx =
                                  classGridLayout.density === 'spacious'
                                    ? 9
                                    : classGridLayout.density === 'regular'
                                      ? 8
                                      : 7;
                                const rankMaxPx =
                                  classGridLayout.density === 'spacious'
                                    ? 11
                                    : classGridLayout.density === 'regular'
                                      ? 9.5
                                      : 8;

                                return (
                                  <div
                                    key={subject.id}
                                    className="flex min-h-0 flex-col justify-center overflow-hidden rounded-lg border border-slate-300 bg-white px-1.5 py-1"
                                  >
                                    <div className="flex items-baseline justify-between gap-1">
                                      <span
                                        className={`truncate font-extrabold tracking-tight text-slate-950 ${titleSizeClass}`}
                                      >
                                        {subject.subjectName}
                                      </span>
                                      <span className="shrink-0 text-[8px] font-semibold text-slate-600 tabular-nums">
                                        총 {subject.totalStudents}명
                                      </span>
                                    </div>

                                    <div
                                      className="mt-1 grid w-full gap-0.5"
                                      style={{ gridTemplateColumns: '10fr 24fr 32fr 24fr 10fr' }}
                                    >
                                      {dist.map((item) => {
                                        const style = GRADE_STYLE_MAP[item.grade];
                                        const isEmpty = item.count === 0;
                                        const rankText = formatCompactRankRange(
                                          item.startRank,
                                          item.endRank,
                                        );
                                        return (
                                          <div
                                            key={item.grade}
                                            style={{ containerType: 'inline-size' }}
                                            className={`flex min-w-0 flex-col items-center justify-center overflow-hidden rounded border border-black/15 px-0.5 py-0.5 text-center ${style.barBg} ${style.barText} ${
                                              isEmpty ? 'opacity-55' : ''
                                            }`}
                                          >
                                            <span
                                              style={{
                                                fontSize: getResponsiveCardFontSize(
                                                  item.label,
                                                  gradeMaxPx,
                                                  5,
                                                ),
                                              }}
                                              className="max-w-full whitespace-nowrap font-semibold leading-none"
                                            >
                                              {item.label}
                                            </span>
                                            <span
                                              style={{
                                                fontSize: getResponsiveCardFontSize(
                                                  rankText,
                                                  rankMaxPx,
                                                  5,
                                                ),
                                              }}
                                              className="mt-0.5 max-w-full whitespace-nowrap font-extrabold leading-none tabular-nums"
                                            >
                                              {rankText}
                                            </span>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* 미리보기 푸터 */}
                          <div className="mt-1.5 shrink-0 border-t border-slate-300 pt-1 text-[7.5px] leading-tight text-slate-600">
                            <p>
                              <mark className="box-decoration-clone rounded-sm bg-[#fff23b] px-1 py-0.5 font-bold text-slate-950">
                                ※ {HANDOUT_TIE_DISCLAIMER}
                              </mark>
                            </p>
                            <div className="mt-0.5 flex items-baseline justify-between gap-2 text-[7px] text-slate-500">
                              <p>
                                ※ 2022 개정 교육과정 5등급 상대평가제 누적 인원 반올림 기준.
                              </p>
                              <span className="shrink-0">{HANDOUT_ATTRIBUTION}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* 모달 푸터 */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 sm:px-6">
          <div className="text-xs text-slate-600">
            {!isSchoolYearReady && (
              <span className="font-medium text-[#dc2626]">학년도를 입력해 주세요.</span>
            )}
            {isSchoolYearReady && mode === 'subject' && !canPrintSubject && (
              <span>교과명과 유효한 수강 인원수를 입력하면 출력할 수 있습니다.</span>
            )}
            {isSchoolYearReady && mode === 'class' && !isClassNameReady && (
              <span>학급명을 먼저 입력해 주세요.</span>
            )}
            {isSchoolYearReady && mode === 'class' && isClassNameReady && classValidation.hasError && (
              <span className="font-medium text-[#dc2626]">
                입력 오류가 있는 행을 수정해 주세요.
              </span>
            )}
            {isSchoolYearReady &&
              mode === 'class' &&
              isClassNameReady &&
              !classValidation.hasError &&
              classValidation.validItems.length === 0 && (
                <span>최소 1개 이상의 교과명과 인원수를 입력해 주세요.</span>
              )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#cbd5e1] bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors duration-150 hover:bg-[#f1f5f9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67]"
            >
              닫기
            </button>
            <button
              type="button"
              onClick={handleSubmitPrint}
              disabled={!canPrint}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#006b67] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#00524f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>인쇄 / PDF 저장</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
