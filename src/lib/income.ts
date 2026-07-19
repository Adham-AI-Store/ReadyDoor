/**
 * ReadyDoor \u2014 deterministic income calculation engine.
 *
 * Annualizes recurring gross income using fixed frequency factors:
 *   monthly  \u00d7 12
 *   weekly   \u00d7 52
 *   biweekly \u00d7 26
 *
 * Pure arithmetic only. No AI estimation is ever used for calculations.
 */

import type { ExtractedField, IncomeSource, IncomeSummary, PayFrequency } from './types';
import { parseMoney } from './rules';

export const FREQUENCY_FACTORS: Record<PayFrequency, number> = {
  weekly: 52,
  biweekly: 26,
  monthly: 12,
};

export const FREQUENCY_LABELS: Record<PayFrequency, string> = {
  weekly: 'Weekly',
  biweekly: 'Biweekly',
  monthly: 'Monthly',
};

export function annualize(gross: number, frequency: PayFrequency): number {
  return Math.round(gross * FREQUENCY_FACTORS[frequency]);
}

/** Accepts common spellings; returns null when unrecognized. */
export function parseFrequency(input: string): PayFrequency | null {
  const s = input.toLowerCase().replace(/[^a-z]/g, '');
  if (['weekly', 'week', 'wk'].includes(s)) return 'weekly';
  if (['biweekly', 'everytwoweeks', 'everyotherweek', 'fortnightly'].includes(s))
    return 'biweekly';
  if (['monthly', 'month', 'mo', 'permonth'].includes(s)) return 'monthly';
  return null;
}

/**
 * Builds the household income summary from CONFIRMED fields only.
 * Pay stub and employment verification describe the same job, so the pay stub
 * is the primary source (the verification letter feeds conflict detection).
 * Gig earnings are an additional, summed source.
 */
export function summarizeIncome(fields: ExtractedField[]): IncomeSummary {
  const sources: IncomeSource[] = [];
  const confirmed = (key: ExtractedField['key']) =>
    fields.find((f) => f.key === key && f.confirmed);

  const gross = confirmed('grossPay');
  if (gross) {
    const g = parseMoney(gross.value);
    const freqField = confirmed('payFrequency');
    const parsed = freqField ? parseFrequency(freqField.value) : null;
    const frequency: PayFrequency = parsed ?? 'biweekly';
    if (g !== null) {
      sources.push({
        label: 'Pay stub',
        gross: g,
        frequency,
        factor: FREQUENCY_FACTORS[frequency],
        annual: annualize(g, frequency),
        fileName: gross.fileName,
      });
    }
  }

  const gig = confirmed('gigMonthlyGross');
  if (gig) {
    const g = parseMoney(gig.value);
    if (g !== null) {
      sources.push({
        label: 'Gig statement',
        gross: g,
        frequency: 'monthly',
        factor: FREQUENCY_FACTORS.monthly,
        annual: annualize(g, 'monthly'),
        fileName: gig.fileName,
      });
    }
  }

  return {
    sources,
    total: sources.length > 0 ? sources.reduce((sum, s) => sum + s.annual, 0) : null,
  };
}
