import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { GRADE_DEFINITIONS, type TieGroupEvaluation } from '../utils/gradeCalculator';
import { GRADE_STYLE_MAP } from '../utils/gradeTheme';

interface TieResultCardProps {
  evaluations: TieGroupEvaluation[];
}

export function TieResultCard({ evaluations }: TieResultCardProps) {
  const validEvaluations = evaluations.filter(
    (item): item is TieGroupEvaluation & { result: NonNullable<TieGroupEvaluation['result']> } =>
      item.status === 'valid' && item.result !== null,
  );
  const errorEvaluations = evaluations.filter((item) => item.status === 'error');

  if (validEvaluations.length === 0 && errorEvaluations.length === 0) {
    return null;
  }

  if (validEvaluations.length === 0 && errorEvaluations.length > 0) {
    const errorGroupLabels = errorEvaluations.map((item) => `${item.groupNumber}번`).join(', ');
    return (
      <section
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-[#fca5a5] bg-[#fef2f2] p-4 sm:px-5"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#dc2626]" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-[#991b1b]">
              동점자 구간 입력값을 확인하면 판정 결과가 표시됩니다.
            </p>
            <p className="mt-1 text-xs text-[#b91c1c] tabular-nums">
              확인 필요 그룹: {errorGroupLabels} 그룹
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="tie-result-heading"
      className="overflow-hidden rounded-2xl border border-[#cbd5e1] bg-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e8f0] bg-[#f1f5f9] px-5 py-3.5 sm:px-6">
        <h2
          id="tie-result-heading"
          className="text-base font-semibold tracking-tight text-slate-900"
        >
          동점자 중간석차 판정 결과
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-[#b2dfdb] bg-[#e6f4f1] px-2.5 py-0.5 text-xs font-semibold text-[#00524f] tabular-nums">
            {validEvaluations.length}개 그룹 적용
          </span>
          {errorEvaluations.length > 0 && (
            <span className="inline-flex items-center rounded-full border border-[#fca5a5] bg-[#fef2f2] px-2.5 py-0.5 text-xs font-semibold text-[#dc2626] tabular-nums">
              {errorEvaluations.length}개 그룹 확인 필요
            </span>
          )}
        </div>
      </div>

      <div className="divide-y divide-[#e2e8f0]">
        {validEvaluations.map((item) => {
          const res = item.result;
          const gradeStyle = GRADE_STYLE_MAP[res.assignedGrade];
          const gradeThreshold = GRADE_DEFINITIONS.find(
            (def) => def.grade === res.assignedGrade,
          )?.cumulativePercent;

          return (
            <div key={item.id} className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-lg border border-[#cbd5e1] bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-semibold text-slate-800 tabular-nums">
                  {item.groupNumber}번 그룹
                </span>
                <span className="text-xs font-medium text-slate-600 tabular-nums">
                  {res.rankRangeText} · {res.tieCount}명
                </span>
              </div>

              {/* 핵심 지표 요약 그리드 */}
              <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-3">
                  <dt className="text-xs font-medium text-slate-600">공동 석차 구간</dt>
                  <dd className="mt-1 text-lg font-bold tracking-tight text-slate-900 tabular-nums">
                    {res.rankRangeText}
                  </dd>
                  <dd className="mt-0.5 text-xs text-slate-600 tabular-nums">
                    동점자 {res.tieCount}명
                  </dd>
                </div>

                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-3">
                  <dt className="text-xs font-medium text-slate-600">중간석차</dt>
                  <dd className="mt-1 text-lg font-bold tracking-tight text-slate-900 tabular-nums">
                    {res.middleRank}등
                  </dd>
                  <dd className="mt-0.5 text-xs text-slate-600 tabular-nums">
                    {res.tieStartRank} + ({res.tieCount}-1)/2
                  </dd>
                </div>

                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-3">
                  <dt className="text-xs font-medium text-slate-600">중간석차백분율</dt>
                  <dd className="mt-1 text-lg font-bold tracking-tight text-slate-900 tabular-nums">
                    {res.displayMiddlePercentage}%
                  </dd>
                  <dd className="mt-0.5 text-xs text-slate-600 tabular-nums">
                    {gradeThreshold !== undefined ? `기준 ≤ ${gradeThreshold}%` : '판정 기준 적용'}
                  </dd>
                </div>

                <div
                  className={`rounded-xl border px-3.5 py-3 ${gradeStyle.badgeBg} ${gradeStyle.badgeBorder}`}
                >
                  <dt className={`text-xs font-medium ${gradeStyle.badgeText}`}>최종 부여 등급</dt>
                  <dd
                    className={`mt-1 text-xl font-bold tracking-tight tabular-nums ${gradeStyle.badgeText}`}
                  >
                    {res.assignedGrade}등급
                  </dd>
                  <dd className={`mt-0.5 text-xs tabular-nums ${gradeStyle.badgeText}`}>
                    동점자 전원 동일 적용
                  </dd>
                </div>
              </dl>

              {/* 경계 걸침 판별 안내 */}
              <div
                className={`mt-3.5 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm leading-relaxed ${
                  res.isCrossingBoundary
                    ? 'border-[#fde68a] bg-[#fef3c7] text-[#92400e]'
                    : 'border-[#a7f3d0] bg-[#ecfdf5] text-[#065f46]'
                }`}
              >
                {res.isCrossingBoundary ? (
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#b45309]"
                    aria-hidden="true"
                  />
                ) : (
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]"
                    aria-hidden="true"
                  />
                )}
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-medium">{res.guidanceMessage}</span>
                  {res.isCrossingBoundary ? (
                    <span className="inline-flex items-center rounded-lg border border-[#fde68a] bg-white/85 px-2 py-0.5 text-xs font-semibold text-[#92400e] tabular-nums">
                      {res.startGrade}등급 ~ {res.endGrade}등급 경계
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-lg border border-[#a7f3d0] bg-white/85 px-2 py-0.5 text-xs font-semibold text-[#065f46]">
                      경계 걸침 없음 (구간 내부)
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
