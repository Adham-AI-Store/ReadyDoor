import { AlertTriangle, ShieldCheck } from 'lucide-react';
import type { ReviewStatus } from '../lib/types';

/**
 * The only statuses ReadyDoor may output \u2014 never eligibility decisions.
 * READY_TO_REVIEW: the packet has no open preparation items.
 * NEEDS_REVIEW: items remain for a professional (or renter) to resolve.
 */
export default function StatusBadge({ status }: { status: ReviewStatus }) {
  const ready = status === 'READY_TO_REVIEW';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-badge px-3 py-1.5 text-[12px] font-semibold uppercase tracking-wide ${
        ready ? 'bg-[#D1FAE5] text-[#065F46]' : 'bg-[#FEF3C7] text-[#92400E]'
      }`}
      aria-label={`Packet review status: ${ready ? 'Ready to review' : 'Needs review'}`}
    >
      {ready ? (
        <ShieldCheck size={13} aria-hidden="true" />
      ) : (
        <AlertTriangle size={13} aria-hidden="true" />
      )}
      {ready ? 'READY_TO_REVIEW' : 'NEEDS_REVIEW'}
    </span>
  );
}
