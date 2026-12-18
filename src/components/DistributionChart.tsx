import type { GradeDistributionItem } from '../utils/gradeCalculator';
import { GRADE_STYLE_MAP } from '../utils/gradeTheme';

interface DistributionChartProps {
  totalStudents: number;
  distribution: GradeDistributionItem[];
}

export function DistributionChart({ totalStudents, distribution }: DistributionChartProps) {
  const firstGrade = distribution[0];
  const firstGradeCut =
    firstGrade && firstGrade.endRank !== null ? `${firstGrade.endRank}등` : '해당 없음';

  const chartSummaryLabel = `총 ${totalStudents}명 등급 분포: ${distribution
    .map((item) => `${item.label} ${item.count}명(${item.actualPercent.toFixed(1)}%)`)
    .join(', ')}`;

  return (
    <section
      aria-labelledby="distribution-chart-heading"
      className="rounded-2xl border border-[#cbd5e1] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="distribution-chart-heading"
          className="text-base font-semibold tracking-tight text-slate-900"
        >
          등급별 인원 분포
        </h2>
        <div className="flex items-center gap-3 text-xs text-slate-600 tabular-nums">
          <span>
            총 수강 인원 <strong className="font-semibold text-slate-900">{totalStudents}명</strong>
          </span>
          <span className="text-slate-400" aria-hidden="true">
            |
          </span>
          <span>
            1등급 컷 <strong className="font-semibold text-[#006b67]">{firstGradeCut}</strong>
          </span>
        </div>
      </div>

      {/* 가로 누적 막대 */}
      <div
        role="img"
        aria-label={chartSummaryLabel}
        className="mt-4 flex h-11 w-full overflow-hidden rounded-xl border border-[#cbd5e1] bg-[#f1f5f9]"
      >
        {distribution.map((item) => {
          if (item.count === 0) {
            return null;
          }
          const widthPercent = (item.count / totalStudents) * 100;
          const style = GRADE_STYLE_MAP[item.grade];
          const showLabel = widthPercent >= 9.5;

          return (
            <div
              key={item.grade}
              style={{ width: `${widthPercent}%` }}
              title={`${item.label}: ${item.count}명 (${item.actualPercent.toFixed(2)}%, ${item.rankRangeText})`}
              className={`flex items-center justify-center overflow-hidden border-r border-white/35 px-1 text-xs font-semibold tabular-nums transition-[width] duration-200 ease-out last:border-r-0 ${style.barBg} ${style.barText}`}
            >
              {showLabel && (
                <span className="truncate">
                  {item.label} · {item.count}명
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* 5등급 범례 */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {distribution.map((item) => {
          const style = GRADE_STYLE_MAP[item.grade];
          const isFifthGrade = item.grade === 5;
          return (
            <div
              key={item.grade}
              className={`flex flex-col gap-1 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2.5 ${
                isFifthGrade ? 'col-span-2 sm:col-span-1' : ''
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${style.dotBg}`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-slate-700">{item.label}</span>
              </div>
              <div className="flex items-baseline justify-between gap-1 tabular-nums">
                <span className="text-sm font-bold text-slate-900">{item.count}명</span>
                <span className="text-xs text-slate-600">({item.actualPercent.toFixed(1)}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
