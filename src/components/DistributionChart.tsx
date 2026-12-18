import type { EffectiveGradeDistributionItem } from '../utils/gradeCalculator';
import { GRADE_STYLE_MAP } from '../utils/gradeTheme';

interface DistributionChartProps {
  totalStudents: number;
  distribution: EffectiveGradeDistributionItem[];
  hasTieAdjustment?: boolean;
  isSmallClass?: boolean;
}

export function DistributionChart({
  totalStudents,
  distribution,
  hasTieAdjustment = false,
  isSmallClass = false,
}: DistributionChartProps) {
  const firstGrade = distribution[0];
  const firstGradeCut =
    firstGrade && firstGrade.endRank !== null ? `${firstGrade.endRank}등` : '해당 없음';

  const chartSummaryLabel = `총 ${totalStudents}명 등급 분포: ${distribution
    .map((item) => `${item.label} ${item.count}명(${item.actualPercent.toFixed(1)}%)`)
    .join(', ')}`;

  return (
    <section
      aria-labelledby="distribution-chart-heading"
      className={`rounded-2xl border p-5 transition-colors duration-200 sm:p-6 ${
        isSmallClass ? 'border-[#fecdd3] bg-[#fff1f2]' : 'border-[#cbd5e1] bg-white'
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2
            id="distribution-chart-heading"
            className="text-base font-semibold tracking-tight text-slate-900"
          >
            등급별 인원 분포
          </h2>
          {isSmallClass && (
            <span className="inline-flex items-center rounded-full border border-[#fda4af] bg-white/85 px-2.5 py-0.5 text-xs font-semibold text-[#be123c]">
              소규모 과목
            </span>
          )}
          {hasTieAdjustment && (
            <span className="inline-flex items-center rounded-full border border-[#b2dfdb] bg-[#e6f4f1] px-2.5 py-0.5 text-xs font-semibold text-[#00524f]">
              동점자 반영
            </span>
          )}
        </div>
        <div
          className={`flex items-center gap-3 text-xs tabular-nums ${
            isSmallClass ? 'text-slate-700' : 'text-slate-600'
          }`}
        >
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
          const showLabel = widthPercent >= 7.5;

          return (
            <div
              key={item.grade}
              style={{ width: `${widthPercent}%` }}
              title={`${item.label}: ${item.count}명 (${item.actualPercent.toFixed(2)}%, ${item.rankRangeText})`}
              className={`flex items-center justify-center overflow-hidden border-r border-white/35 px-1 text-xs font-semibold tabular-nums transition-[width] duration-200 ease-out last:border-r-0 ${style.barBg} ${style.barText}`}
            >
              {showLabel && <span className="whitespace-nowrap">{item.label}</span>}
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
              className={`flex flex-col gap-1 rounded-xl border px-3 py-2.5 ${style.badgeBg} ${style.badgeBorder} ${
                isFifthGrade ? 'col-span-2 sm:col-span-1' : ''
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${style.dotBg}`}
                  aria-hidden="true"
                />
                <span className={`text-xs font-semibold ${style.badgeText}`}>{item.label}</span>
              </div>
              <div className={`flex items-baseline justify-between gap-1 tabular-nums ${style.badgeText}`}>
                <span className="text-sm font-bold">{item.count}명</span>
                <span className="text-xs font-medium">({item.actualPercent.toFixed(1)}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
