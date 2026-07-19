import type { Confidence } from '../lib/types';

const STYLES: Record<Confidence, { bg: string; text: string; dot: string; label: string }> = {
  high: { bg: 'bg-[#D1FAE5]', text: 'text-[#065F46]', dot: 'bg-confirm', label: 'High' },
  medium: { bg: 'bg-[#FEF3C7]', text: 'text-[#92400E]', dot: 'bg-review', label: 'Medium' },
  low: { bg: 'bg-[#FEE2E2]', text: 'text-[#991B1B]', dot: 'bg-missing', label: 'Low' },
};

/** Pill-shaped confidence badge: colored dot + label (color never alone). */
export default function ConfidenceBadge({ confidence }: { confidence: Confidence }) {
  const s = STYLES[confidence];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium ${s.bg} ${s.text}`}
      aria-label={`Extraction confidence: ${s.label}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label} confidence
    </span>
  );
}
