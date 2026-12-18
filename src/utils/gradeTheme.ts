import type { GradeNumber } from './gradeCalculator';

export interface GradeStyleToken {
  readonly barBg: string;
  readonly dotBg: string;
  readonly badgeBg: string;
  readonly badgeText: string;
  readonly badgeBorder: string;
  readonly barText: string;
}

export const GRADE_STYLE_MAP: Record<GradeNumber, GradeStyleToken> = {
  1: {
    barBg: 'bg-[#006b67]',
    dotBg: 'bg-[#006b67]',
    badgeBg: 'bg-[#e6f4f1]',
    badgeText: 'text-[#00524f]',
    badgeBorder: 'border-[#b2dfdb]',
    barText: 'text-white',
  },
  2: {
    barBg: 'bg-[#0369a1]',
    dotBg: 'bg-[#0369a1]',
    badgeBg: 'bg-[#e0f2fe]',
    badgeText: 'text-[#0369a1]',
    badgeBorder: 'border-[#bae6fd]',
    barText: 'text-white',
  },
  3: {
    barBg: 'bg-[#4338ca]',
    dotBg: 'bg-[#4338ca]',
    badgeBg: 'bg-[#eef2ff]',
    badgeText: 'text-[#4338ca]',
    badgeBorder: 'border-[#c7d2fe]',
    barText: 'text-white',
  },
  4: {
    barBg: 'bg-[#b45309]',
    dotBg: 'bg-[#b45309]',
    badgeBg: 'bg-[#fef3c7]',
    badgeText: 'text-[#92400e]',
    badgeBorder: 'border-[#fde68a]',
    barText: 'text-white',
  },
  5: {
    barBg: 'bg-[#475569]',
    dotBg: 'bg-[#475569]',
    badgeBg: 'bg-[#f1f5f9]',
    badgeText: 'text-[#334155]',
    badgeBorder: 'border-[#cbd5e1]',
    barText: 'text-white',
  },
};
