/**
 * ReadyDoor \u2014 frozen 2026 RealDoor challenge rule corpus.
 *
 * Single source of truth for the rule values used across the app. In a
 * production deployment this module would be backed by the versioned,
 * frozen rules service; the shapes here map 1:1 to it.
 */

export const PROGRAM = {
  name: 'LIHTC 60% AMI',
  location: 'Cambridge, MA',
  year: '2026',
  badge: 'LIHTC 60% AMI \u00b7 Cambridge, MA \u00b7 2026',
} as const;

/** The session narrative date (matches the 2026 program year of the corpus). */
export const SESSION_DATE_LABEL = 'July 18, 2026';
export const SESSION_DATE = new Date(2026, 6, 18);

/** Frozen 2026 published 60% AMI threshold for a 4-person household. */
export const BASE_LIMIT_4P_ANNUAL = 102840;

/** Household-size adjustment factors relative to the 4-person base. */
export const SIZE_FACTORS: Record<number, number> = {
  1: 0.7,
  2: 0.8,
  3: 0.9,
  4: 1.0,
  5: 1.08,
  6: 1.16,
  7: 1.24,
  8: 1.32,
};

const clampSize = (size: number): number => Math.min(8, Math.max(1, Math.round(size)));

export const annualLimitFor = (size: number): number =>
  Math.round(BASE_LIMIT_4P_ANNUAL * (SIZE_FACTORS[clampSize(size)] ?? 1));

export const monthlyLimitFor = (size: number): number =>
  Math.round(annualLimitFor(size) / 12);

export const sizeFactorPercent = (size: number): number =>
  Math.round((SIZE_FACTORS[clampSize(size)] ?? 1) * 100);

export const FORMULA_INCOME =
  'Deterministic annualization \u2014 per-period gross \u00d7 frequency factor (weekly \u00d7 52 \u00b7 biweekly \u00d7 26 \u00b7 monthly \u00d7 12). No AI estimation.';

export const PAY_STUB_VALIDITY_DAYS = 120;

/** Document-dating convention from the challenge rules. */
export const BENEFIT_LETTER_VALIDITY_DAYS = 60;

export const CITATIONS = {
  income: {
    name: 'HUD MTSP Income Limits \u2014 Cambridge\u2013Newton\u2013Framingham, MA (2026 frozen corpus)',
    date: 'Effective April 1, 2026',
  },
  validity: {
    name: 'RealDoor 2026 Challenge Rules \u2014 Document Dating Convention',
    date: 'Effective January 1, 2026',
  },
  household: {
    name: 'HUD Handbook 4350.3 REV-1, Chapter 3 \u2014 Household Composition',
    date: 'Effective March 1, 2026',
  },
  calculation: {
    name: 'RealDoor 2026 Calculation Convention \u2014 deterministic annualization',
    date: 'Effective January 1, 2026',
  },
  attestation: {
    name: 'Renter attestation \u2014 this ReadyDoor session',
    date: SESSION_DATE_LABEL,
  },
} as const;

/* ------------------------------------------------------------- formatting */

export const fmtUSD = (n: number): string =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

/** Parses "$2,166", "2166", "$2166.00" \u2192 2166. Returns null when invalid. */
export function parseMoney(input: string): number | null {
  const cleaned = input.replace(/[$,\s]/g, '');
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

/** Parses a household-size string into an integer 1\u20138, else null. */
export function parseHouseholdSize(input: string): number | null {
  const n = Number(input.trim());
  if (!Number.isInteger(n) || n < 1 || n > 8) return null;
  return n;
}

export const daysBetween = (a: Date, b: Date): number =>
  Math.round(Math.abs(b.getTime() - a.getTime()) / 86_400_000);
