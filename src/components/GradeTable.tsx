import { Fragment, useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { EffectiveGradeDistributionItem, GradeNumber } from '../utils/gradeCalculator';
import { GRADE_STYLE_MAP } from '../utils/gradeTheme';

export interface AssignedTieGroupInfo {
  groupNumber: number;
  tieStartRank: number;
  tieCount: number;
}

interface GradeTableProps {
  totalStudents: number;
  distribution: EffectiveGradeDistributionItem[];
  assignedGroupsByGrade?: Partial<Record<GradeNumber, AssignedTieGroupInfo[]>>;
  hasTieAdjustment?: boolean;
}

function formatAssignedGroupLabel(group: AssignedTieGroupInfo): string {
  return `${group.groupNumber}번 동점자(${group.tieStartRank}등 동점자 ${group.tieCount}명)`;
}

function buildClipboardSummary(
  totalStudents: number,
  distribution: EffectiveGradeDistributionItem[],
  assignedGroupsByGrade: Partial<Record<GradeNumber, AssignedTieGroupInfo[]>>,
  hasTieAdjustment: boolean,
): string {
  const modeLabel = hasTieAdjustment ? ' · 동점자 중간석차 반영' : '';
  const lines = [
    `[Grade_Split] 5등급 상대평가 산출 결과 (총 ${totalStudents}명${modeLabel})`,
    '----------------------------------------',
  ];

  for (const item of distribution) {
    const groups = assignedGroupsByGrade[item.grade] ?? [];
    const groupNote =
      groups.length > 0 ? ` [${groups.map(formatAssignedGroupLabel).join(', ')}]` : '';
    const deltaNote =
      item.countDelta !== 0
        ? ` (${item.countDelta > 0 ? `+${item.countDelta}` : item.countDelta})`
        : '';
    lines.push(
      `${item.label} (${item.ratePercent}% / 누적 ${item.cumulativePercent}%): ${item.count}명${deltaNote} (누적 ${item.cumulativeCount}명) | 석차 ${item.rankRangeText}${groupNote}`,
    );
  }

  return lines.join('\n');
}

export function GradeTable({
  totalStudents,
  distribution,
  assignedGroupsByGrade = {},
  hasTieAdjustment = false,
}: GradeTableProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyTable = async () => {
    const summaryText = buildClipboardSummary(
      totalStudents,
      distribution,
      assignedGroupsByGrade,
      hasTieAdjustment,
    );
    let succeeded = false;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(summaryText);
        succeeded = true;
      } catch {
        succeeded = false;
      }
    }

    if (!succeeded) {
      const textarea = document.createElement('textarea');
      textarea.value = summaryText;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        succeeded = document.execCommand('copy');
      } catch {
        succeeded = false;
      }
      document.body.removeChild(textarea);
    }

    if (succeeded) {
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    }
  };

  return (
    <section
      aria-labelledby="grade-table-heading"
      className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-[#cbd5e1] bg-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e8f0] bg-[#f1f5f9] px-5 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2
            id="grade-table-heading"
            className="text-base font-semibold tracking-tight text-slate-900"
          >
            등급별 상세 산출표
          </h2>
          <span className="text-xs font-medium text-slate-600">
            {hasTieAdjustment ? '누적 비율 반올림 · 동점자 중간석차 반영' : '누적 비율 반올림 기준'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopyTable}
          className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006b67] ${
            copied
              ? 'border-[#a7f3d0] bg-[#ecfdf5] text-[#047857]'
              : 'border-[#cbd5e1] bg-white text-slate-700 hover:border-[#b2dfdb] hover:bg-[#e6f4f1] hover:text-[#006b67]'
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>복사됨</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>결과 복사</span>
            </>
          )}
        </button>
      </div>

      <p className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-2 text-xs text-slate-600 sm:hidden">
        좌우로 스크롤하여 전체 열을 확인할 수 있습니다.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] table-fixed border-collapse text-center text-sm">
          <colgroup>
            <col className="w-[16%]" />
            <col className="w-[22%]" />
            <col className="w-[22%]" />
            <col className="w-[18%]" />
            <col className="w-[22%]" />
          </colgroup>
          <thead>
            <tr className="bg-[#006b67] text-xs font-semibold text-white">
              <th
                scope="col"
                className="border-r border-[#005753] px-3 py-3 text-center whitespace-nowrap"
              >
                등급
              </th>
              <th
                scope="col"
                className="border-r border-[#005753] px-3 py-3 text-center whitespace-nowrap"
              >
                기준 비율 (누적)
              </th>
              <th
                scope="col"
                className="border-r border-[#005753] px-3 py-3 text-center whitespace-nowrap"
              >
                등급 인원
              </th>
              <th
                scope="col"
                className="border-r border-[#005753] px-3 py-3 text-center whitespace-nowrap"
              >
                누적 인원
              </th>
              <th scope="col" className="px-3 py-3 text-center whitespace-nowrap">
                석차 구간
              </th>
            </tr>
          </thead>
          <tbody>
            {distribution.map((item, index) => {
              const style = GRADE_STYLE_MAP[item.grade];
              const assignedGroups = assignedGroupsByGrade[item.grade] ?? [];
              const isHighlighted = assignedGroups.length > 0;
              const isEmpty = item.count === 0;
              const isEvenGrade = item.grade % 2 === 0;

              return (
                <Fragment key={item.grade}>
                  <tr
                    className={`transition-colors duration-150 ${
                      index > 0 ? 'border-t border-[#e2e8f0]' : ''
                    } ${
                      isEmpty
                        ? isHighlighted
                          ? 'bg-[#e6f4f1]/60 text-slate-500'
                          : 'bg-slate-50 text-slate-500'
                        : isHighlighted
                          ? 'bg-[#e6f4f1]/80 hover:bg-[#d1ebe5]/70'
                          : isEvenGrade
                            ? 'bg-[#e6f4f1]/45 hover:bg-[#d1ebe5]/55'
                            : 'bg-white hover:bg-[#d1ebe5]/55'
                    }`}
                  >
                    <td className="px-3 py-3.5 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-lg border px-3 py-1 text-sm font-bold tabular-nums ${
                          isEmpty
                            ? 'border-slate-300 bg-slate-100 text-slate-600'
                            : `border-transparent ${style.barBg} ${style.barText}`
                        }`}
                      >
                        {item.label}
                      </span>
                    </td>

                    <td
                      className={`px-3 py-3.5 text-center whitespace-nowrap tabular-nums ${
                        isEmpty ? 'text-slate-500' : 'text-slate-700'
                      }`}
                    >
                      <span>{item.ratePercent}%</span>
                      <span className="ml-1 text-xs text-slate-500">
                        ({item.cumulativePercent}%)
                      </span>
                    </td>

                    <td
                      className={`px-3 py-3.5 text-center font-semibold whitespace-nowrap tabular-nums ${
                        isEmpty ? 'text-slate-500' : 'text-slate-900'
                      }`}
                    >
                      <span>{item.count}명</span>
                      {item.countDelta !== 0 && (
                        <span
                          className={`ml-1.5 text-xs font-semibold ${
                            item.countDelta > 0 ? 'text-[#006b67]' : 'text-[#92400e]'
                          }`}
                        >
                          ({item.countDelta > 0 ? `+${item.countDelta}` : item.countDelta})
                        </span>
                      )}
                    </td>

                    <td
                      className={`px-3 py-3.5 text-center whitespace-nowrap tabular-nums ${
                        isEmpty ? 'text-slate-500' : 'text-slate-700'
                      }`}
                    >
                      {item.cumulativeCount}명
                    </td>

                    <td
                      className={`px-3 py-3.5 text-center font-medium whitespace-nowrap tabular-nums ${
                        isEmpty ? 'text-slate-500' : 'text-slate-900'
                      }`}
                    >
                      {item.rankRangeText}
                    </td>
                  </tr>

                  {isHighlighted && (
                    <tr className="border-t border-dashed border-[#b2dfdb] bg-[#e6f4f1]/60">
                      <td colSpan={5} className="px-4 py-2.5 text-center">
                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                          <span className="text-xs font-semibold whitespace-nowrap text-[#00524f]">
                            동점자 반영
                          </span>
                          {assignedGroups.map((group) => (
                            <span
                              key={group.groupNumber}
                              className="inline-flex items-center rounded-full bg-[#006b67] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-white tabular-nums"
                            >
                              {formatAssignedGroupLabel(group)}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
