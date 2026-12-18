import { AlertTriangle, Info } from 'lucide-react';
import type { SmallClassNoticeInfo } from '../utils/gradeCalculator';

interface SmallClassNoticeProps {
  notice: SmallClassNoticeInfo;
}

export function SmallClassNotice({ notice }: SmallClassNoticeProps) {
  if (notice.level === 'none' || !notice.message) {
    return null;
  }

  const isWarning = notice.level === 'warning';

  return (
    <section
      role="status"
      aria-live="polite"
      className={`rounded-2xl border p-4 sm:px-5 ${
        isWarning
          ? 'border-[#fde68a] bg-[#fef3c7] text-[#92400e]'
          : 'border-[#bae6fd] bg-[#f0f9ff] text-[#0369a1]'
      }`}
    >
      <div className="flex items-start gap-3">
        {isWarning ? (
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#b45309]" aria-hidden="true" />
        ) : (
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#0284c7]" aria-hidden="true" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                isWarning
                  ? 'border-[#f59e0b]/40 bg-white/80 text-[#92400e]'
                  : 'border-[#bae6fd] bg-white/80 text-[#0369a1]'
              }`}
            >
              {isWarning ? '소규모 과목 경고' : '소규모 과목 안내'}
            </span>
          </div>
          <p className="mt-1.5 text-sm font-medium leading-relaxed">{notice.message}</p>
          {notice.footnote && (
            <p className="mt-1.5 text-xs leading-relaxed opacity-90">{notice.footnote}</p>
          )}
        </div>
      </div>
    </section>
  );
}
