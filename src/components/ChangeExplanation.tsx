import { ArrowRight } from 'lucide-react';
import type { ChangeExplanationData } from '../lib/types';

/**
 * Change Explanation \u2014 appears inline below a field after a correction.
 * Shows what changed (old \u2192 new), which outputs are affected, why, and the
 * governing rule source + effective date.
 */
export default function ChangeExplanation({ data }: { data: ChangeExplanationData }) {
  return (
    <div
      className="mt-3 bg-[#EFF6FF] border-l-4 border-l-info rounded-lg p-4"
      role="note"
      aria-label={`Change explanation for ${data.fieldLabel}`}
    >
      {/* Field name + old → new */}
      <p className="text-[12px] font-medium uppercase tracking-wide text-mute">{data.fieldLabel}</p>
      <p className="mt-1 flex flex-wrap items-center gap-2 text-[15px]">
        <span className="text-mute line-through decoration-missing/60">{data.oldValue}</span>
        <ArrowRight size={15} className="text-mute" aria-hidden="true" />
        <span className="font-semibold text-ink">{data.newValue}</span>
      </p>

      {/* What changed */}
      <p className="mt-4 text-[12px] font-medium uppercase tracking-wide text-mute">What changed</p>
      <p className="mt-1 text-[14px] font-medium text-ink">{data.affectedOutput}</p>
      <div className="mt-2 grid sm:grid-cols-2 gap-2">
        <div className="bg-surface/80 border border-[#BFDBFE] rounded-md px-3 py-2">
          <p className="text-[11px] font-medium uppercase tracking-wide text-mute">
            {data.previousLabel}
          </p>
          <p className="text-[13px] text-mute mt-0.5">{data.previousOutput}</p>
        </div>
        <div className="bg-surface/80 border border-[#BFDBFE] rounded-md px-3 py-2">
          <p className="text-[11px] font-medium uppercase tracking-wide text-[#1D4ED8]">
            {data.updatedLabel}
          </p>
          <p className="text-[13px] font-semibold text-ink mt-0.5">{data.updatedOutput}</p>
        </div>
      </div>

      {/* Why */}
      <p className="mt-4 text-[12px] font-medium uppercase tracking-wide text-mute">Why</p>
      <p className="mt-1 text-[13px] text-body leading-relaxed">{data.why}</p>

      {/* Source + effective date */}
      <p className="mt-3 text-[13px]">
        <span className="font-semibold text-[#1D4ED8]">{data.source}</span>{' '}
        <span className="text-mute">· {data.effectiveDate}</span>
      </p>
    </div>
  );
}
