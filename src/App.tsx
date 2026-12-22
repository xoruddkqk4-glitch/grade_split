import { useMemo, useRef, useState } from 'react';
import { AlertCircle, ExternalLink, Printer, StickyNote } from 'lucide-react';
import { InputPanel, type TieGroupDraft } from './components/InputPanel';
import { SmallClassNotice } from './components/SmallClassNotice';
import { TieResultCard } from './components/TieResultCard';
import { DistributionChart } from './components/DistributionChart';
import { GradeTable, type AssignedTieGroupInfo } from './components/GradeTable';
import { PrintModal } from './components/PrintModal';
import { PrintHandoutSheet } from './components/PrintHandoutSheet';
import {
  calculateEffectiveGradeDistribution,
  calculateGradeDistribution,
  calculateMultipleTieGrades,
  getSmallClassNotice,
  validateTotalStudents,
  type GradeNumber,
} from './utils/gradeCalculator';
import type { PrintHandoutPayload } from './utils/printHandout';

const DEFAULT_TOTAL_STUDENTS = '';

export function App() {
  const [totalStudentsRaw, setTotalStudentsRaw] = useState(DEFAULT_TOTAL_STUDENTS);
  const [tieGroups, setTieGroups] = useState<TieGroupDraft[]>([]);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printPayload, setPrintPayload] = useState<PrintHandoutPayload | null>(null);
  const nextGroupIdRef = useRef(1);

  const totalValidation = useMemo(
    () => validateTotalStudents(totalStudentsRaw),
    [totalStudentsRaw],
  );

  const distribution = useMemo(() => {
    if (totalValidation.totalStudents === null) {
      return null;
    }
    return calculateGradeDistribution(totalValidation.totalStudents);
  }, [totalValidation.totalStudents]);

  const smallClassNotice = useMemo(() => {
    if (totalValidation.totalStudents === null) {
      return null;
    }
    return getSmallClassNotice(totalValidation.totalStudents);
  }, [totalValidation.totalStudents]);

  const tieEvaluations = useMemo(() => {
    if (totalValidation.totalStudents === null || distribution === null) {
      return [];
    }
    return calculateMultipleTieGrades(
      totalValidation.totalStudents,
      tieGroups.map((group) => ({
        id: group.id,
        tieStartRank: group.tieStartRankRaw,
        tieCount: group.tieCountRaw,
      })),
      distribution,
    );
  }, [totalValidation.totalStudents, distribution, tieGroups]);

  const assignedGroupsByGrade = useMemo(() => {
    const map: Partial<Record<GradeNumber, AssignedTieGroupInfo[]>> = {};
    for (const item of tieEvaluations) {
      if (item.status === 'valid' && item.result !== null) {
        const grade = item.result.assignedGrade;
        const list = map[grade] ?? [];
        list.push({
          groupNumber: item.groupNumber,
          tieStartRank: item.result.tieStartRank,
          tieCount: item.result.tieCount,
        });
        map[grade] = list;
      }
    }
    return map;
  }, [tieEvaluations]);

  const effectiveDistribution = useMemo(() => {
    if (totalValidation.totalStudents === null || distribution === null) {
      return null;
    }
    return calculateEffectiveGradeDistribution(
      totalValidation.totalStudents,
      distribution,
      tieEvaluations,
    );
  }, [totalValidation.totalStudents, distribution, tieEvaluations]);

  const hasTieAdjustment = useMemo(
    () => effectiveDistribution?.some((item) => item.isAdjusted) ?? false,
    [effectiveDistribution],
  );

  const handleAddTieGroup = () => {
    const total = totalValidation.totalStudents;
    if (total === null) {
      return;
    }

    let maxEndRank = 0;
    for (const ev of tieEvaluations) {
      if (ev.tieEndRank !== null && ev.tieEndRank <= total && ev.tieEndRank > maxEndRank) {
        maxEndRank = ev.tieEndRank;
      }
    }

    const suggestedStart = maxEndRank > 0 && maxEndRank < total ? maxEndRank + 1 : 1;
    const suggestedCount = suggestedStart + 1 <= total ? 2 : 1;
    const newId = `tie-group-${nextGroupIdRef.current++}`;

    setTieGroups((prev) => [
      ...prev,
      {
        id: newId,
        tieStartRankRaw: String(suggestedStart),
        tieCountRaw: String(suggestedCount),
      },
    ]);
  };

  const handleRemoveTieGroup = (id: string) => {
    setTieGroups((prev) => prev.filter((group) => group.id !== id));
  };

  const handleChangeTieGroup = (
    id: string,
    field: 'tieStartRankRaw' | 'tieCountRaw',
    value: string,
  ) => {
    setTieGroups((prev) =>
      prev.map((group) => (group.id === id ? { ...group, [field]: value } : group)),
    );
  };

  const handleReset = () => {
    setTotalStudentsRaw(DEFAULT_TOTAL_STUDENTS);
    setTieGroups([]);
  };

  const handlePrint = (payload: PrintHandoutPayload) => {
    setPrintPayload(payload);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        window.print();
      });
    });
  };

  return (
    <>
      <div className="flex min-h-screen flex-col bg-[#f8fafc] text-[#1f2937] print:hidden">
      {/* 상단 헤더 */}
      <header className="border-b border-[#cbd5e1] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#006b67] text-white"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="18" height="4" rx="1.5" />
                <rect x="3" y="10" width="12" height="4" rx="1.5" />
                <rect x="3" y="16" width="7" height="4" rx="1.5" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-[#006b67] sm:text-xl">
                Grade_Split
              </h1>
              <p className="text-xs text-slate-600 sm:text-sm">
                2022 개정 교육과정 · 5등급 상대평가 등급 및 동점자 계산기
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-stretch gap-2.5">
            <aside
              aria-label="참고 출처"
              className="flex items-start gap-2 rounded-xl border border-[#fca5a5] bg-[#fef2f2] px-3.5 py-2 text-xs text-[#991b1b]"
            >
              <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-[#dc2626]" aria-hidden="true" />
              <div className="leading-snug">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span className="font-bold text-[#991b1b]">출처</span>
                  <a
                    href="https://www.hscredit.kr/about/grade?utm"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#b91c1c] underline decoration-[#ef4444]/60 underline-offset-2 transition-colors duration-150 hover:text-[#7f1d1d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dc2626]"
                  >
                    <span>고교학점제 홈페이지</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
                <p className="mt-0.5 font-semibold text-[#991b1b]">
                  본 계산 결과는 오류가 있을 수 있으니, 정확한 기준은 출처 페이지 내용을 꼭 확인하세요.
                </p>
              </div>
            </aside>

            <button
              type="button"
              onClick={() => setIsPrintModalOpen(true)}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#006b67] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#00524f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67] active:bg-[#004441] sm:text-sm"
            >
              <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>유인물 출력</span>
            </button>
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* 좌측 입력 영역 */}
          <div className="flex flex-col lg:col-span-4">
            <InputPanel
              totalStudentsRaw={totalStudentsRaw}
              totalStudentsError={totalValidation.error}
              tieGroups={tieGroups}
              tieEvaluations={tieEvaluations}
              onChangeTotalStudents={setTotalStudentsRaw}
              onAddTieGroup={handleAddTieGroup}
              onRemoveTieGroup={handleRemoveTieGroup}
              onChangeTieGroup={handleChangeTieGroup}
              onReset={handleReset}
            />
          </div>

          {/* 우측 결과 영역 */}
          <div className="flex flex-col gap-6 lg:col-span-8">
            {totalValidation.error || totalValidation.totalStudents === null || distribution === null ? (
              <section
                role="alert"
                className="rounded-2xl border border-[#fca5a5] bg-white p-6 sm:p-8"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#dc2626]"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      입력값을 확인해 주세요
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-[#dc2626]">
                      {totalValidation.error ?? '수강 인원수를 입력해 주세요.'}
                    </p>
                    <p className="mt-2 text-xs text-slate-600">
                      1 이상의 정수를 입력하면 등급별 인원 분포와 동점자 판정 결과가 즉시 표시됩니다.
                    </p>
                  </div>
                </div>
              </section>
            ) : (
              <>
                {effectiveDistribution && (
                  <DistributionChart
                    totalStudents={totalValidation.totalStudents}
                    distribution={effectiveDistribution}
                    hasTieAdjustment={hasTieAdjustment}
                    isSmallClass={smallClassNotice !== null && smallClassNotice.level !== 'none'}
                  />
                )}

                {effectiveDistribution && (
                  <GradeTable
                    totalStudents={totalValidation.totalStudents}
                    distribution={effectiveDistribution}
                    assignedGroupsByGrade={assignedGroupsByGrade}
                    hasTieAdjustment={hasTieAdjustment}
                  />
                )}

                {smallClassNotice?.level === 'warning' && (
                  <SmallClassNotice notice={smallClassNotice} />
                )}

                <TieResultCard evaluations={tieEvaluations} />
              </>
            )}
          </div>
        </div>
      </main>

      {/* 하단 참고 각주 */}
      <footer className="border-t border-[#cbd5e1] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 text-xs text-slate-600 sm:px-6 lg:px-8">
          계산 기준: 2022 개정 교육과정 5등급 상대평가제 누적 인원 반올림 및 중간석차백분율 기준.
        </div>
      </footer>
      </div>

      <PrintModal
        isOpen={isPrintModalOpen}
        initialTotalStudentsRaw={totalStudentsRaw}
        onClose={() => setIsPrintModalOpen(false)}
        onPrint={handlePrint}
      />

      <PrintHandoutSheet payload={printPayload} />
    </>
  );
}

export default App;
