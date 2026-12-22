import { useEffect, useRef } from 'react';
import { AlertCircle, Equal, ExternalLink, Plus, RotateCcw, StickyNote, Users, X } from 'lucide-react';
import type { TieGroupEvaluation } from '../utils/gradeCalculator';

export interface TieGroupDraft {
  id: string;
  tieStartRankRaw: string;
  tieCountRaw: string;
}

interface InputPanelProps {
  totalStudentsRaw: string;
  totalStudentsError: string | null;
  tieGroups: TieGroupDraft[];
  tieEvaluations: TieGroupEvaluation[];
  onChangeTotalStudents: (value: string) => void;
  onAddTieGroup: () => void;
  onRemoveTieGroup: (id: string) => void;
  onChangeTieGroup: (
    id: string,
    field: 'tieStartRankRaw' | 'tieCountRaw',
    value: string,
  ) => void;
  onReset: () => void;
}

export function InputPanel({
  totalStudentsRaw,
  totalStudentsError,
  tieGroups,
  tieEvaluations,
  onChangeTotalStudents,
  onAddTieGroup,
  onRemoveTieGroup,
  onChangeTieGroup,
  onReset,
}: InputPanelProps) {
  const isDefaultState = totalStudentsRaw === '' && tieGroups.length === 0;
  const prevGroupCountRef = useRef(tieGroups.length);
  const rankInputRefs = useRef<Map<string, HTMLInputElement>>(new Map());

  useEffect(() => {
    if (tieGroups.length > prevGroupCountRef.current) {
      const latestGroup = tieGroups[tieGroups.length - 1];
      const targetInput = latestGroup ? rankInputRefs.current.get(latestGroup.id) : undefined;
      targetInput?.focus();
    }
    prevGroupCountRef.current = tieGroups.length;
  }, [tieGroups]);

  return (
    <section
      aria-labelledby="input-panel-heading"
      className="flex h-full flex-col rounded-2xl border border-[#cbd5e1] bg-white p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#e2e8f0] pb-4">
        <h2
          id="input-panel-heading"
          className="text-base font-semibold tracking-tight text-slate-900"
        >
          평가 조건 입력
        </h2>
        <button
          type="button"
          onClick={onReset}
          disabled={isDefaultState}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-[#f1f5f9] hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67] active:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>초기화</span>
        </button>
      </div>

      <div className="mt-5 flex flex-1 flex-col gap-5">
        <div className="space-y-3">
          {/* 상시 고정 참고 출처 안내 */}
          <aside
            aria-label="참고 출처"
            className="overflow-hidden rounded-xl border border-[#fca5a5] bg-[#fef2f2]"
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-[#fecaca] bg-[#fee2e2] px-3.5 py-2">
              <div className="flex items-center gap-1.5">
                <StickyNote className="h-4 w-4 shrink-0 text-[#dc2626]" aria-hidden="true" />
                <span className="text-xs font-bold tracking-tight text-[#991b1b]">
                  참고 출처
                </span>
              </div>
              <a
                href="https://www.hscredit.kr/about/grade?utm"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#b91c1c] underline decoration-[#ef4444]/60 underline-offset-2 transition-colors duration-150 hover:text-[#7f1d1d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dc2626]"
              >
                <span>고교학점제 홈페이지</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
            <div className="px-3.5 py-2.5">
              <p className="text-xs font-semibold leading-relaxed text-[#991b1b]">
                본 계산 결과는 오류가 있을 수 있으니, 정확한 기준은 출처 페이지 내용을 꼭 확인하세요.
              </p>
            </div>
          </aside>

          {/* 상시 고정 메모장 주의사항 */}
          <aside
            role="note"
            aria-label="소규모 과목 주의사항"
            className="overflow-hidden rounded-xl border border-[#f59e0b]/50 bg-[#fffbeb]"
          >
            <div className="flex items-center gap-1.5 border-b border-[#fde68a] bg-[#fef3c7] px-3.5 py-2">
              <StickyNote className="h-4 w-4 shrink-0 text-[#b45309]" aria-hidden="true" />
              <span className="text-xs font-bold tracking-tight text-[#92400e]">
                주의사항 · 소규모 과목 안내
              </span>
            </div>
            <div className="space-y-1.5 px-3.5 py-3">
              <p className="text-xs font-semibold leading-relaxed text-[#78350f]">
                소규모 과목 안내: 누적 반올림 특성상 특정 등급이 0명이 되거나 백분율 경계와 미세한
                차이가 발생할 수 있습니다.
              </p>
              <p className="text-xs leading-relaxed text-[#92400e]">
                ※ 실제 학교생활기록부 성적 산출 시 소인수 과목 기준은 소속 시·도교육청 학업성적관리
                시행지침을 따릅니다.
              </p>
            </div>
          </aside>
        </div>

        {/* 수강 인원수 */}
        <div>
          <label
            htmlFor="total-students-input"
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"
          >
            <Users className="h-4 w-4 text-[#006b67]" aria-hidden="true" />
            <span>수강 인원수</span>
          </label>
          <div className="relative mt-2">
            <input
              id="total-students-input"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              autoFocus
              value={totalStudentsRaw}
              onChange={(e) => onChangeTotalStudents(e.target.value)}
              aria-invalid={totalStudentsError !== null}
              aria-describedby={totalStudentsError ? 'total-students-error' : 'total-students-help'}
              placeholder="예: 178"
              className={`w-full rounded-xl border-2 px-11 py-3 text-center text-xl font-bold text-slate-900 tabular-nums transition-colors duration-150 placeholder:font-normal placeholder:text-slate-500 focus:outline-none ${
                totalStudentsError
                  ? 'border-[#dc2626] bg-[#fef2f2]/60 focus:border-[#dc2626] focus:bg-white focus:ring-4 focus:ring-[#dc2626]/20'
                  : 'border-[#006b67] bg-[#e6f4f1]/45 shadow-xs hover:bg-[#e6f4f1]/75 focus:border-[#00524f] focus:bg-white focus:ring-4 focus:ring-[#006b67]/20'
              }`}
            />
            <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm font-semibold text-[#006b67]">
              명
            </span>
          </div>
          {totalStudentsError ? (
            <p
              id="total-students-error"
              role="alert"
              className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-[#dc2626]"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{totalStudentsError}</span>
            </p>
          ) : (
            <p id="total-students-help" className="mt-1.5 text-xs text-slate-600">
              1 이상의 정수를 입력하면 등급별 인원이 실시간으로 계산됩니다.
            </p>
          )}
        </div>

        {/* 다중 동점자 그룹 입력 영역 */}
        <div className="flex flex-1 flex-col border-t border-[#e2e8f0] pt-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Equal className="h-4 w-4 text-[#006b67]" aria-hidden="true" />
              <span className="text-sm font-medium text-slate-800">동점자 구간</span>
              {tieGroups.length > 0 && (
                <span className="inline-flex items-center rounded-full border border-[#b2dfdb] bg-[#e6f4f1] px-2 py-0.5 text-xs font-semibold text-[#00524f] tabular-nums">
                  {tieGroups.length}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onAddTieGroup}
              disabled={totalStudentsError !== null}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#b2dfdb] bg-[#e6f4f1] px-3 py-2 text-xs font-semibold text-[#006b67] transition-colors duration-150 hover:border-[#006b67] hover:bg-[#d1ebe5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67] active:bg-[#b2dfdb]/60 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>동점자 구간 추가</span>
            </button>
          </div>

          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            동점자가 발생한 시작 석차와 인원수를 입력하면 중간석차백분율로 최종 등급을 판정합니다.
          </p>

          {tieGroups.length === 0 ? (
            <div className="mt-3 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fafc] px-4 py-5 text-center">
              <p className="text-xs font-medium text-slate-700">
                등록된 동점자 구간이 없습니다 (동점자 0명 기준).
              </p>
              <p className="mt-1 text-xs text-slate-600">
                여러 석차 구간에 동점자가 발생하면 그룹을 추가해 즉시 판정할 수 있습니다.
              </p>
              <button
                type="button"
                onClick={onAddTieGroup}
                disabled={totalStudentsError !== null}
                className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#b2dfdb] bg-white px-3.5 py-2 text-xs font-semibold text-[#006b67] transition-colors duration-150 hover:border-[#006b67] hover:bg-[#e6f4f1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>첫 동점자 구간 추가</span>
              </button>
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              {tieGroups.map((group, index) => {
                const evaluation = tieEvaluations[index];
                const groupNumber = evaluation?.groupNumber ?? index + 1;
                const status = evaluation?.status ?? 'inactive';
                const isError = status === 'error';
                const isInactive = status === 'inactive';

                const rankInputId = `tie-start-rank-${group.id}`;
                const countInputId = `tie-count-${group.id}`;
                const errorId = `tie-error-${group.id}`;

                const hasStartRankIssue = Boolean(
                  evaluation?.startRankError || evaluation?.rangeError || evaluation?.overlapError,
                );
                const hasCountIssue = Boolean(
                  evaluation?.tieCountError || evaluation?.rangeError || evaluation?.overlapError,
                );

                const errorMessages: string[] = [];
                if (evaluation?.tieCountError) errorMessages.push(evaluation.tieCountError);
                if (evaluation?.startRankError) errorMessages.push(evaluation.startRankError);
                if (evaluation?.rangeError) errorMessages.push(evaluation.rangeError);
                if (evaluation?.overlapError) {
                  const overlapNote =
                    evaluation.overlappingGroupNumbers.length > 0
                      ? ` (${evaluation.overlappingGroupNumbers.map((n) => `${n}번`).join(', ')} 그룹과 중복)`
                      : '';
                  errorMessages.push(`${evaluation.overlapError}${overlapNote}`);
                }

                return (
                  <div
                    key={group.id}
                    className={`rounded-xl border p-3.5 transition-colors duration-150 ${
                      isError
                        ? 'border-[#ef4444] bg-[#fef2f2]/60'
                        : isInactive
                          ? 'border-[#e2e8f0] bg-[#f8fafc]'
                          : 'border-[#cbd5e1] bg-[#f8fafc]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-900 tabular-nums">
                          {groupNumber}번 그룹
                        </span>
                        {isInactive && (
                          <span className="inline-flex items-center rounded-full border border-[#cbd5e1] bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600">
                            미적용
                          </span>
                        )}
                        {status === 'valid' && evaluation?.result && (
                          <span className="inline-flex items-center rounded-full border border-[#b2dfdb] bg-[#e6f4f1] px-2.5 py-0.5 text-xs font-semibold text-[#00524f] tabular-nums">
                            {evaluation.result.rankRangeText}
                          </span>
                        )}
                        {isError && (
                          <span className="inline-flex items-center rounded-full border border-[#fca5a5] bg-[#fee2e2] px-2.5 py-0.5 text-xs font-semibold text-[#dc2626]">
                            확인 필요
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveTieGroup(group.id)}
                        aria-label={`${groupNumber}번 동점자 그룹 삭제`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition-colors duration-150 hover:bg-slate-200/80 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#006b67] sm:h-9 sm:w-9"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                      <div>
                        <label
                          htmlFor={rankInputId}
                          className="block text-xs font-medium text-slate-700"
                        >
                          공동 석차(시작)
                        </label>
                        <div className="relative mt-1">
                          <input
                            ref={(el) => {
                              if (el) {
                                rankInputRefs.current.set(group.id, el);
                              } else {
                                rankInputRefs.current.delete(group.id);
                              }
                            }}
                            id={rankInputId}
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            value={group.tieStartRankRaw}
                            onChange={(e) =>
                              onChangeTieGroup(group.id, 'tieStartRankRaw', e.target.value)
                            }
                            aria-invalid={hasStartRankIssue}
                            aria-describedby={errorMessages.length > 0 ? errorId : undefined}
                            placeholder="예: 1"
                            className={`w-full rounded-lg border bg-white px-8 py-2 text-center text-sm font-semibold text-slate-900 tabular-nums transition-colors duration-150 placeholder:font-normal placeholder:text-slate-500 focus:outline-none ${
                              hasStartRankIssue
                                ? 'border-[#dc2626] focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626]/15'
                                : 'border-[#cbd5e1] hover:border-slate-400 focus:border-[#006b67] focus:ring-2 focus:ring-[#006b67]/15'
                            }`}
                          />
                          <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-xs font-medium text-slate-600">
                            등
                          </span>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor={countInputId}
                          className="block text-xs font-medium text-slate-700"
                        >
                          동점자 수
                        </label>
                        <div className="relative mt-1">
                          <input
                            id={countInputId}
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            value={group.tieCountRaw}
                            onChange={(e) =>
                              onChangeTieGroup(group.id, 'tieCountRaw', e.target.value)
                            }
                            aria-invalid={hasCountIssue}
                            aria-describedby={errorMessages.length > 0 ? errorId : undefined}
                            placeholder="0"
                            className={`w-full rounded-lg border bg-white px-8 py-2 text-center text-sm font-semibold text-slate-900 tabular-nums transition-colors duration-150 placeholder:font-normal placeholder:text-slate-500 focus:outline-none ${
                              hasCountIssue
                                ? 'border-[#dc2626] focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626]/15'
                                : 'border-[#cbd5e1] hover:border-slate-400 focus:border-[#006b67] focus:ring-2 focus:ring-[#006b67]/15'
                            }`}
                          />
                          <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-xs font-medium text-slate-600">
                            명
                          </span>
                        </div>
                      </div>
                    </div>

                    {errorMessages.length > 0 && (
                      <div
                        id={errorId}
                        role="alert"
                        className="mt-2.5 space-y-1 rounded-lg border border-[#fca5a5] bg-[#fef2f2] px-2.5 py-2 text-xs font-medium leading-relaxed text-[#b91c1c]"
                      >
                        {errorMessages.map((msg) => (
                          <p key={msg} className="flex items-start gap-1.5">
                            <AlertCircle
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#dc2626]"
                              aria-hidden="true"
                            />
                            <span>{msg}</span>
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
