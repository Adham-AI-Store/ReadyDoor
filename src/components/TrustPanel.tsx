import { Check } from 'lucide-react';

const TRUST_ITEMS = [
  'You confirm every extracted value',
  'AI does not decide eligibility',
  'Rules include sources and dates',
  'Documents are never sent automatically',
  'You can delete your session anytime',
];

/**
 * Fixed bottom strip: Trust & Transparency panel + the always-visible
 * disclaimer bar. Rendered on every stage.
 */
export default function TrustPanel() {
  return (
    <div className="fixed bottom-0 inset-x-0 z-40">
      {/* Trust and Transparency Panel */}
      <div className="bg-[#F3F4F6] border-t border-line">
        <ul className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5">
          {TRUST_ITEMS.map((item) => (
            <li key={item} className="flex items-center gap-1.5">
              <Check size={14} className="text-confirm shrink-0" strokeWidth={3} aria-hidden="true" />
              <span className="text-[12px] text-mute whitespace-nowrap">{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Disclaimer bar */}
      <div className="bg-[#FEF3C7] border-t border-[#F59E0B]">
        <p className="max-w-7xl mx-auto px-4 sm:px-6 py-2 text-center text-[12px] sm:text-[13px] text-[#92400E]">
          ReadyDoor does not determine eligibility. All final decisions must be made by a qualified
          housing professional.
        </p>
      </div>
    </div>
  );
}
