import { useEffect } from 'react';
import {
  GRADE_DEFINITIONS,
  calculateGradeDistribution,
  getSmallClassNotice,
} from '../utils/gradeCalculator';
import { GRADE_STYLE_MAP } from '../utils/gradeTheme';
import {
  HANDOUT_ATTRIBUTION,
  HANDOUT_TIE_DISCLAIMER,
  formatAcademicTermLabel,
  formatClassDisplayTitle,
  formatCompactRankRange,
  getClassGridLayout,
  getGradeStripGridTemplate,
  getResponsiveCardFontSize,
  paginateItems,
  type CardDensity,
  type PrintHandoutPayload,
} from '../utils/printHandout';

const PRINT_PAGE_STYLE_ID = 'grade-split-print-page-style';

interface PrintHandoutSheetProps {
  payload: PrintHandoutPayload | null;
}

const DENSITY_STYLES: Record<
  CardDensity,
  {
    gridGap: string;
    blockPad: string;
    titleText: string;
    metaText: string;
    stripGap: string;
    cardPad: string;
    gradeMaxPx: number;
    rankMaxPx: number;
  }
> = {
  spacious: {
    gridGap: 'gap-3.5',
    blockPad: 'p-3',
    titleText: 'text-xl font-extrabold',
    metaText: 'text-xs',
    stripGap: 'gap-1.5',
    cardPad: 'px-2 py-3',
    gradeMaxPx: 12,
    rankMaxPx: 16,
  },
  regular: {
    gridGap: 'gap-2.5',
    blockPad: 'p-2.5',
    titleText: 'text-lg font-extrabold',
    metaText: 'text-[11px]',
    stripGap: 'gap-1',
    cardPad: 'px-1.5 py-2',
    gradeMaxPx: 11,
    rankMaxPx: 14,
  },
  compact: {
    gridGap: 'gap-1.5',
    blockPad: 'px-2 py-1',
    titleText: 'text-sm font-extrabold',
    metaText: 'text-[10px]',
    stripGap: 'gap-1',
    cardPad: 'px-1 py-1',
    gradeMaxPx: 10,
    rankMaxPx: 12,
  },
};

export function PrintHandoutSheet({ payload }: PrintHandoutSheetProps) {
  const orientation = payload?.orientation ?? 'portrait';

  useEffect(() => {
    let styleEl = document.getElementById(PRINT_PAGE_STYLE_ID) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = PRINT_PAGE_STYLE_ID;
      document.head.appendChild(styleEl);
    }

    styleEl.textContent = `@page { size: A4 ${orientation}; margin: 0; }`;

    return () => {
      const existing = document.getElementById(PRINT_PAGE_STYLE_ID);
      if (existing) {
        existing.remove();
      }
    };
  }, [orientation]);

  if (payload === null) {
    return null;
  }

  const academicTermLabel = formatAcademicTermLabel(
    payload.schoolYear,
    payload.gradeLevel,
    payload.semester,
  );

  if (payload.mode === 'subject') {
    const distribution = calculateGradeDistribution(payload.totalStudents);
    const smallNotice = getSmallClassNotice(payload.totalStudents);
    const firstGradeCut =
      distribution[0] && distribution[0].endRank !== null
        ? `${distribution[0].endRank}등`
        : '해당 없음';

    return (
      <div className="print-sheet hidden bg-white text-slate-900 print:block">
        <article className="print-page mx-auto flex min-h-[258mm] max-h-[270mm] w-full flex-col justify-between bg-white px-[17mm] py-[16mm]">
          <div className="space-y-5">
            {/* 상단 문서 헤더 */}
            <header className="flex items-end justify-between gap-4 border-b-2 border-[#006b67] pb-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="inline-flex items-center rounded-lg border border-[#b2dfdb] bg-[#e6f4f1] px-2.5 py-0.5 text-xs font-semibold text-[#00524f]">
                    교과용 유인물 · A4 세로
                  </p>
                  <span className="text-sm font-bold text-[#00524f] tabular-nums">
                    {academicTermLabel}
                  </span>
                </div>
                <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                  {payload.subjectName}
                </h1>
                <p className="mt-1 text-sm text-slate-700">
                  2022 개정 교육과정 · 5등급 상대평가 등급별 등수 안내
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3 rounded-xl border border-slate-400 bg-slate-50 px-3.5 py-2.5 text-right tabular-nums">
                <div>
                  <p className="text-xs font-medium text-slate-600">총 수강 인원</p>
                  <p className="text-xl font-bold text-slate-900">{payload.totalStudents}명</p>
                </div>
                <div className="h-9 w-px bg-slate-300" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-slate-600">1등급 컷</p>
                  <p className="text-xl font-bold text-[#006b67]">{firstGradeCut}</p>
                </div>
              </div>
            </header>

            {/* 5등급 가로 누적 막대 (실제 비율 반영) + 5등급 명수·비율 카드 */}
            <section>
              <h2 className="mb-2 text-sm font-bold text-slate-900">등급별 인원 비율 분포</h2>
              <div className="flex h-12 w-full overflow-hidden rounded-xl border border-slate-500 bg-slate-100">
                {distribution.map((item) => {
                  if (item.count === 0) {
                    return null;
                  }
                  const widthPercent = (item.count / payload.totalStudents) * 100;
                  const style = GRADE_STYLE_MAP[item.grade];
                  return (
                    <div
                      key={item.grade}
                      style={{ width: `${widthPercent}%` }}
                      className={`flex items-center justify-center border-r border-white/50 text-xs font-bold tabular-nums last:border-r-0 ${style.barBg} ${style.barText}`}
                    >
                      {widthPercent >= 8 && <span>{item.label}</span>}
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 grid grid-cols-5 gap-2">
                {distribution.map((item) => {
                  const style = GRADE_STYLE_MAP[item.grade];
                  const isEmpty = item.count === 0;
                  return (
                    <div
                      key={item.grade}
                      className={`flex min-w-0 flex-col gap-1.5 overflow-hidden rounded-xl border border-black/15 px-2.5 py-2.5 ${style.barBg} ${style.barText} ${
                        isEmpty ? 'opacity-55' : ''
                      }`}
                    >
                      <span className="text-xs font-semibold text-white">{item.label}</span>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-1 gap-y-0.5 text-white tabular-nums">
                        <span className="text-sm font-bold">{item.count}명</span>
                        <span className="text-[11px] font-normal opacity-95">
                          ({item.actualPercent.toFixed(1)}%)
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 5등급 상세 산출표 (5열, 동점자 열 없음) */}
            <section>
              <h2 className="mb-2 text-sm font-bold text-slate-900">등급별 상세 기준표</h2>
              <table className="w-full table-fixed border-collapse border border-slate-500 text-center text-sm">
                <colgroup>
                  <col className="w-[16%]" />
                  <col className="w-[22%]" />
                  <col className="w-[18%]" />
                  <col className="w-[18%]" />
                  <col className="w-[26%]" />
                </colgroup>
                <thead>
                  <tr className="bg-[#006b67] text-xs font-bold text-white">
                    <th className="border border-slate-700 px-2.5 py-2.5">등급</th>
                    <th className="border border-slate-700 px-2.5 py-2.5">기준 비율 (누적)</th>
                    <th className="border border-slate-700 px-2.5 py-2.5">등급 인원</th>
                    <th className="border border-slate-700 px-2.5 py-2.5">누적 인원</th>
                    <th className="border border-slate-700 px-2.5 py-2.5">등급별 등수</th>
                  </tr>
                </thead>
                <tbody>
                  {distribution.map((item) => {
                    const style = GRADE_STYLE_MAP[item.grade];
                    const isEmpty = item.count === 0;
                    return (
                      <tr
                        key={item.grade}
                        className={isEmpty ? 'bg-slate-100 text-slate-500' : 'even:bg-[#e6f4f1]/40'}
                      >
                        <td className="border border-slate-400 px-2.5 py-3">
                          <span
                            className={`inline-flex items-center rounded-lg border border-black/15 px-3 py-1 text-xs font-bold ${
                              isEmpty
                                ? 'bg-slate-200 text-slate-600'
                                : `${style.barBg} ${style.barText}`
                            }`}
                          >
                            {item.label}
                          </span>
                        </td>
                        <td className="border border-slate-400 px-2.5 py-3 tabular-nums">
                          {item.ratePercent}%{' '}
                          <span className="text-xs text-slate-600">({item.cumulativePercent}%)</span>
                        </td>
                        <td className="border border-slate-400 px-2.5 py-3 font-semibold text-slate-900 tabular-nums">
                          {item.count}명
                        </td>
                        <td className="border border-slate-400 px-2.5 py-3 tabular-nums">
                          {item.cumulativeCount}명
                        </td>
                        <td className="border border-slate-400 px-2.5 py-3 text-base font-bold text-slate-900 tabular-nums">
                          {item.rankRangeText}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>

            {/* 소규모 과목 안내 */}
            {smallNotice.level !== 'none' && smallNotice.message && (
              <aside className="rounded-xl border border-slate-500 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-800">
                <p className="font-bold text-slate-900">소규모 과목 안내</p>
                <p className="mt-1">{smallNotice.message}</p>
                {smallNotice.footnote && (
                  <p className="mt-1 text-slate-700">{smallNotice.footnote}</p>
                )}
              </aside>
            )}
          </div>

          <footer className="border-t border-slate-400 pt-3 text-xs text-slate-700">
            <p>
              ※ 2022 개정 교육과정 5등급 상대평가제 누적 인원 반올림 기준.
            </p>
            <p className="mt-1.5 leading-relaxed">
              <mark className="box-decoration-clone rounded bg-[#fff23b] px-1.5 py-0.5 font-bold text-slate-950">
                ※ {HANDOUT_TIE_DISCLAIMER}
              </mark>
            </p>
            <div className="mt-1 flex items-baseline justify-between gap-3 text-[11px] text-slate-600">
              <p>
                출처: 고교학점제 홈페이지 (https://www.hscredit.kr/about/grade) · 실제 학교생활기록부
                산출 결과와 차이가 있을 수 있습니다.
              </p>
              <span className="shrink-0 font-medium text-slate-500">
                {HANDOUT_ATTRIBUTION}
              </span>
            </div>
          </footer>
        </article>
      </div>
    );
  }

  // 학급용 유인물 (A4 세로 / 가로 다중 페이지)
  const pages = paginateItems(payload.subjects, payload.subjectsPerPage);
  const layout = getClassGridLayout(payload.orientation, payload.subjectsPerPage);
  const stripTemplate = getGradeStripGridTemplate(layout.cols);
  const densityStyle = DENSITY_STYLES[layout.density];
  const pageHeightClass =
    payload.orientation === 'portrait'
      ? 'h-[270mm] px-[16mm] py-[14mm]'
      : 'h-[186mm] px-[16mm] py-[13mm]';
  const classTitle = formatClassDisplayTitle(payload.gradeLevel, payload.className);

  return (
    <div className="print-sheet hidden bg-white text-slate-900 print:block">
      {pages.map((pageSubjects, pageIndex) => {
        const isLastPage = pageIndex === pages.length - 1;
        const hasSmallClass = pageSubjects.some((subject) => subject.totalStudents <= 14);

        return (
          <article
            key={`page-${pageIndex}`}
            className={`print-page mx-auto flex w-full flex-col justify-between bg-white ${pageHeightClass} ${
              !isLastPage ? 'print-page-break' : ''
            }`}
          >
            <div className="flex min-h-0 flex-1 flex-col gap-2.5">
              {/* 1. 페이지 최상단 헤더 */}
              <header className="flex items-end justify-between gap-4 border-b-2 border-[#006b67] pb-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#006b67] tabular-nums">
                    {academicTermLabel}
                  </p>
                  <h1 className="truncate text-xl font-extrabold tracking-tight text-slate-900">
                    {classTitle} 교과별 5등급 등수 안내
                  </h1>
                </div>
                <div className="flex shrink-0 items-center gap-2 text-xs font-medium text-slate-700 tabular-nums">
                  <span>2022 개정 교육과정 · 5등급 상대평가</span>
                  {pages.length > 1 && (
                    <span className="rounded-lg border border-slate-400 bg-slate-100 px-2 py-0.5 font-bold text-slate-900">
                      {pageIndex + 1} / {pages.length}
                    </span>
                  )}
                </div>
              </header>

              {/* 2. 공통 5등급 가로 누적 막대 (첫 번째 첨부 이미지 형식) */}
              <div
                className="grid h-8 w-full shrink-0 overflow-hidden rounded-xl border border-slate-500"
                style={{ gridTemplateColumns: '10fr 24fr 32fr 24fr 10fr' }}
              >
                {GRADE_DEFINITIONS.map((def) => {
                  const style = GRADE_STYLE_MAP[def.grade];
                  return (
                    <div
                      key={def.grade}
                      className={`flex items-center justify-center gap-1 border-r border-white/50 text-xs font-bold last:border-r-0 ${style.barBg} ${style.barText}`}
                    >
                      <span className="whitespace-nowrap">{def.label}</span>
                      <span className="whitespace-nowrap text-[10px] font-medium opacity-90">
                        ({def.ratePercent}%)
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* 3. 과목별 5등급 등수 카드 스트립 (두 번째 첨부 이미지 형식 · 등급 비율 비례 폭) */}
              <div
                className={`grid min-h-0 flex-1 content-start ${densityStyle.gridGap}`}
                style={{
                  gridTemplateColumns: `repeat(${layout.cols}, minmax(0, 1fr))`,
                }}
              >
                {pageSubjects.map((subject) => {
                  const dist = calculateGradeDistribution(subject.totalStudents);
                  const isSmall = subject.totalStudents <= 14;

                  return (
                    <section
                      key={subject.id}
                      className={`flex flex-col rounded-xl border border-slate-400 bg-white ${densityStyle.blockPad}`}
                    >
                      <div className="mb-1.5 flex items-baseline justify-between gap-2">
                        <h2
                          className={`truncate tracking-tight text-slate-950 ${densityStyle.titleText}`}
                        >
                          {subject.subjectName}
                        </h2>
                        <div
                          className={`flex shrink-0 items-center gap-1.5 font-semibold text-slate-700 tabular-nums ${densityStyle.metaText}`}
                        >
                          {isSmall && (
                            <span className="rounded-lg border border-slate-500 bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-900">
                              소규모
                            </span>
                          )}
                          <span>총 {subject.totalStudents}명</span>
                        </div>
                      </div>

                      <div
                        className={`grid w-full ${densityStyle.stripGap}`}
                        style={{ gridTemplateColumns: stripTemplate }}
                      >
                        {dist.map((item) => {
                          const style = GRADE_STYLE_MAP[item.grade];
                          const isEmpty = item.count === 0;
                          const rankText = formatCompactRankRange(item.startRank, item.endRank);
                          return (
                            <div
                              key={item.grade}
                              style={{ containerType: 'inline-size' }}
                              className={`flex min-w-0 flex-col items-center justify-center overflow-hidden rounded-lg border border-black/15 text-center ${style.barBg} ${style.barText} ${densityStyle.cardPad} ${
                                isEmpty ? 'opacity-55' : ''
                              }`}
                            >
                              <span
                                style={{
                                  fontSize: getResponsiveCardFontSize(
                                    item.label,
                                    densityStyle.gradeMaxPx,
                                    6.5,
                                  ),
                                }}
                                className="max-w-full whitespace-nowrap font-semibold leading-tight"
                              >
                                {item.label}
                              </span>
                              <span
                                style={{
                                  fontSize: getResponsiveCardFontSize(
                                    rankText,
                                    densityStyle.rankMaxPx,
                                    6.5,
                                  ),
                                }}
                                className={`mt-0.5 max-w-full whitespace-nowrap font-extrabold leading-tight tabular-nums ${
                                  rankText.length >= 7 ? 'tracking-tight' : ''
                                }`}
                              >
                                {rankText}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>

            {/* 4. 페이지 하단 각주 */}
            <footer className="mt-2 shrink-0 border-t border-slate-400 pt-1.5 text-[11px] leading-snug text-slate-700">
              <p className="leading-snug">
                <mark className="box-decoration-clone rounded bg-[#fff23b] px-1 py-0.5 font-bold text-slate-950">
                  ※ {HANDOUT_TIE_DISCLAIMER}
                </mark>
              </p>
              <div className="mt-0.5 flex items-baseline justify-between gap-3 text-[10px] text-slate-600">
                <p>
                  <span>
                    ※ 2022 개정 교육과정 5등급 상대평가제 누적 인원 반올림 기준.
                  </span>
                  {hasSmallClass && (
                    <span className="ml-2 font-semibold text-slate-800">
                      소규모 과목(14명 이하)은 소속 시·도교육청 학업성적관리 시행지침을 확인하세요.
                    </span>
                  )}
                </p>
                <span className="shrink-0 font-medium text-slate-500">
                  {HANDOUT_ATTRIBUTION}
                </span>
              </div>
            </footer>
          </article>
        );
      })}
    </div>
  );
}
