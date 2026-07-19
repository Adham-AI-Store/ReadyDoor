import { fmtUSD } from '../lib/rules';
import { FREQUENCY_LABELS } from '../lib/income';
import type { IncomeSummary } from '../lib/types';

/**
 * Deterministic income calculation display:
 *   Confirmed income  +  frequency  =  Annualized gross income
 * Pure arithmetic shown to the renter \u2014 no AI estimation.
 */
export default function IncomeCalcCard({ income }: { income: IncomeSummary }) {
  if (income.total === null || income.sources.length === 0) return null;

  return (
    <div className="bg-surface rounded-card shadow-card border border-line p-5">
      <p className="text-[12px] font-medium uppercase tracking-wide text-mute">
        Income calculation — deterministic
      </p>

      <div className="mt-3 space-y-2">
        {income.sources.map((s) => (
          <div key={s.label} className="flex items-baseline justify-between gap-3 text-[14px]">
            <p className="text-body">
              {s.label}:{'} '}
              <span className="text-mute">
                confirmed income + frequency
              </span>
            </p>
            <p className="text-body whitespace-nowrap">
              {fmtUSD(s.gross)} × {s.factor}
              <span className="text-mute"> ({FREQUENCY_LABELS[s.frequency].toLowerCase()})</span>
            </p>
          </div>
        ))}
      </div>

      <div className="mt-3 pt-3 border-t border-line flex items-baseline justify-between gap-3">
        <p className="text-[14px] font-medium text-ink">Annualized gross income</p>
        <p className="text-[18px] font-semibold text-ink">{fmtUSD(income.total)} / yr</p>
      </div>

      <p className="mt-2 text-[12px] text-mute leading-relaxed">
        Computed from your confirmed values using fixed factors (26 biweekly · 52 weekly ·
        12 monthly). No AI estimation.
      </p>
    </div>
  );
}
