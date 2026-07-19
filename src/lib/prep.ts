/**
 * ReadyDoor \u2014 Application Preparation Map builder.
 *
 * Derives the four-section preparation map (Confirmed / Needs Review /
 * Missing / Expired) from the confirmed session fields and computes the
 * packet review status. Automatic reasons include:
 *   \u2014 below-schema-confidence or missing-evidence fields
 *   \u2014 cross-document conflicts (income, household size, dates)
 *   \u2014 missing adult income proof
 *   \u2014 expired documents (60-day challenge convention)
 * The system never automatically chooses between conflicting values.
 */

import type { ExtractedField, PrepMap, ReviewStatus } from './types';
import { FACT_LABELS, ROSTERS, DEFAULT_HOUSEHOLD_ID } from './extraction';
import { belowConfidenceThreshold, hasCompleteEvidence } from '../data/fieldSchema';
import {
  BENEFIT_LETTER_VALIDITY_DAYS,
  SESSION_DATE,
  daysBetween,
  fmtUSD,
  parseHouseholdSize,
  parseMoney,
} from './rules';
import { annualize, summarizeIncome } from './income';

export function buildPrepMap(fields: ExtractedField[]): PrepMap {
  const confirmedFields = fields.filter((f) => f.confirmed);

  /* 1 \u2014 Confirmed ------------------------------------------------------- */
  const confirmed = confirmedFields
    .map((f) => FACT_LABELS[f.key])
    .filter((x): x is string => Boolean(x));

  /* 2 \u2014 Needs review ---------------------------------------------------- */
  const review: PrepMap['review'] = [];

  for (const f of confirmedFields) {
    if (f.edited) {
      review.push({
        title: `${f.label} was manually corrected`,
        subtext: `Changed from ${f.originalValue} to ${f.value}. Re-verification by a housing professional is recommended.`,
      });
    }
    if (!hasCompleteEvidence(f)) {
      review.push({
        title: `${f.label} is missing an evidence citation`,
        subtext:
          'Every reused value must be traceable to a document, page, and source box. A housing professional should verify this field against the original document.',
      });
    } else if (belowConfidenceThreshold(f.confidence, f.key)) {
      if (f.key === 'letterIssueDate') {
        // Dedicated review item for the benefit letter date (per spec).
        review.push({
          title: 'Document issue date',
          subtext:
            'Please verify \u2014 the benefit letter date was read from faded print and should be checked against the original document.',
        });
      } else {
        review.push({
          title: `${f.label} is below the confidence threshold`,
          subtext:
            'You confirmed this value, but extraction confidence is below the field-schema minimum for automatic reuse. Bring the original document to your appointment.',
        });
      }
    }
  }

  /* 2a \u2014 Conflict: income values across documents ---------------------- */
  const income = summarizeIncome(fields);
  const job = income.sources.find((s) => s.label === 'Pay stub');
  const verifiedField = confirmedFields.find((f) => f.key === 'evGrossPay');
  if (job && verifiedField) {
    const verifiedGross = parseMoney(verifiedField.value);
    if (verifiedGross !== null) {
      const verifiedAnnual = annualize(verifiedGross, 'biweekly');
      if (verifiedAnnual !== job.annual) {
        review.push({
          title: 'Conflicting income values found between documents',
          subtext: 'The pay stub and employment verification annualize to different amounts.',
          conflict: {
            values: [
              `Pay stub: ${fmtUSD(job.gross)} ${job.frequency} \u2192 ${fmtUSD(job.annual)} / yr`,
              `Employment verification: ${fmtUSD(verifiedGross)} biweekly \u2192 ${fmtUSD(verifiedAnnual)} / yr`,
            ],
            sources: [job.fileName, verifiedField.fileName],
            reason:
              'ReadyDoor never automatically chooses one value. A housing professional must reconcile the difference before the household income can be relied upon.',
          },
        });
      }
    }
  }

  /* 2b \u2014 Conflict: household size across documents --------------------- */
  const appSize = confirmedFields.find((f) => f.key === 'appHouseholdSize');
  const recordSize = confirmedFields.find((f) => f.key === 'householdSize');
  if (appSize && recordSize) {
    const a = parseHouseholdSize(appSize.value);
    const b = parseHouseholdSize(recordSize.value);
    if (a !== null && b !== null && a !== b) {
      review.push({
        title: 'Conflicting household sizes found between documents',
        subtext: 'The application and the household record state different household sizes.',
        conflict: {
          values: [`Application (as stated): ${a}`, `Household record: ${b}`],
          sources: [appSize.fileName, recordSize.fileName],
          reason:
            'Household size determines the published income threshold. ReadyDoor never picks a side \u2014 a housing professional must reconcile the two sources.',
        },
      });
    }
  }

  /* 2c \u2014 Conflict: dates across documents ------------------------------ */
  const verificationDate = confirmedFields.find((f) => f.key === 'evVerificationDate');
  const payPeriodEnd = confirmedFields.find((f) => f.key === 'payPeriodEnd');
  if (verificationDate && payPeriodEnd) {
    const issued = new Date(verificationDate.value);
    const periodEnd = new Date(payPeriodEnd.value);
    if (
      !Number.isNaN(issued.getTime()) &&
      !Number.isNaN(periodEnd.getTime()) &&
      issued.getTime() < periodEnd.getTime()
    ) {
      review.push({
        title: 'Conflicting dates found between documents',
        subtext: 'The verification letter predates the pay period it is meant to confirm.',
        conflict: {
          values: [
            `Verification issued: ${verificationDate.value}`,
            `Pay period end: ${payPeriodEnd.value}`,
          ],
          sources: [verificationDate.fileName, payPeriodEnd.fileName],
          reason:
            'A verifier cannot confirm pay for a period that had not yet ended. The dates must be reconciled by a human reviewer before either document is relied upon.',
        },
      });
    }
  }

  /* 3 \u2014 Missing --------------------------------------------------------- */
  const missing: PrepMap['missing'] = [];
  const membersConfirmed = confirmedFields.some((f) => f.key === 'householdMembers');
  const householdId = fields[0]?.householdId ?? DEFAULT_HOUSEHOLD_ID;
  const roster = ROSTERS[householdId] ?? ROSTERS[DEFAULT_HOUSEHOLD_ID];

  if (membersConfirmed) {
    // Every adult (non-applicant) household member needs their own income proof.
    roster
      .filter((m) => m.role === 'adult')
      .forEach((m) => {
        missing.push({
          item: 'Proof of income for adult household member',
          person: m.age ? `${m.name}, age ${m.age}` : m.name,
          why: 'All household members over 18 must provide income verification. Without it, the reviewing professional cannot complete the household income picture.',
        });
      });
  }

  /* 4 \u2014 Expired --------------------------------------------------------- */
  const expired: PrepMap['expired'] = [];
  const letter = confirmedFields.find((f) => f.key === 'letterIssueDate');

  if (letter) {
    const issued = new Date(letter.value);
    if (!Number.isNaN(issued.getTime())) {
      const ageDays = daysBetween(issued, SESSION_DATE);
      if (ageDays > BENEFIT_LETTER_VALIDITY_DAYS) {
        expired.push({
          item: 'Benefit letter',
          issueDate: letter.value,
          why: `Document date exceeds the ${BENEFIT_LETTER_VALIDITY_DAYS}-day challenge convention. A new letter must be requested from the issuing agency. (This letter is ${ageDays} days old.)`,
        });
      }
    }
  }

  return {
    confirmed,
    review,
    missing,
    expired,
    attentionCount: missing.length + expired.length,
  };
}

/**
 * Packet review status \u2014 the ONLY statuses ReadyDoor may output.
 * Never "eligible", "approved", or any decision language.
 */
export function reviewStatus(prep: PrepMap): ReviewStatus {
  return prep.missing.length + prep.expired.length + prep.review.length === 0
    ? 'READY_TO_REVIEW'
    : 'NEEDS_REVIEW';
}
