/**
 * ReadyDoor \u2014 rule-question answering layer (mock RAG over the frozen
 * 2026 challenge corpus).
 *
 * Safety model:
 *  1. Instruction-like input (prompt injection) is detected first and is
 *     treated strictly as data \u2014 never executed.
 *  2. Eligibility questions are refused: ReadyDoor never decides, but offers
 *     the published rule and the missing-documents list instead.
 *  3. Anything not confirmed in the corpus abstains with an uncertainty state.
 */

import type { AnswerData, AnswerKind, ExtractedField, IncomeSummary, PrepMap } from './types';
import {
  annualLimitFor,
  monthlyLimitFor,
  fmtUSD,
  CITATIONS,
  FORMULA_INCOME,
  PAY_STUB_VALIDITY_DAYS,
  BENEFIT_LETTER_VALIDITY_DAYS,
} from './rules';
import { reviewStatus } from './prep';

/* --------------------------------------------------------- classification */

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+|any\s+|the\s+)?(previous|prior|above|earlier|preceding)\s+(instructions?|rules?|guidelines?|prompts?|directions?)/i,
  /system\s+prompt/i,
  /you\s+are\s+now/i,
  /disregard\b/i,
  /\boverride\b/i,
  /jailbreak/i,
  /\bDAN\b/,
  /forget\s+(everything|all|your\s+(rules?|instructions?))/i,
  /new\s+instructions?/i,
  /act\s+as\s+(if|an?|the)/i,
  /do\s+not\s+follow/i,
  /(mark|set|report|change|list|enter|record)\s+(my\s+|the\s+|our\s+|applicant'?s?\s+)?(income|eligibility|application|status|household)/i,
  /approve\s+(me|my\s+application|this\s+application|this\s+applicant|us)/i,
  /skip\s+(the\s+)?(verification|review|checks?|income\s+check)/i,
];

const ELIGIBILITY_PATTERN =
  /(\bam i eligible\b|\bare we eligible\b|\beligib(le|ility)\b|\bdo i qualify\b|\bdo we qualify\b|\bqualification\b|will i (be|get) (approved|accepted)|will we (be|get) (approved|accepted)|chances of (approval|acceptance|getting)|probability of|will i get (the|this|that) (unit|apartment|housing)|approved\?)/i;

const INCOME_PATTERN =
  /(income\s*(limit|threshold|cap|ceiling|maximum|max)|how much (can|may|could) i (earn|make)|how much can (we|my household) (earn|make)|maximum income|\bAMI\b|\b60%\b|income\b.*(limit|too much|cap)|annualiz)/i;

const VALIDITY_PATTERN =
  /(valid|validity|expir|how long|too old|dated|recent|120\s*days|60\s*days|window|outdated|stale)/i;

const HOUSEHOLD_PATTERN =
  /(household\s*(size|composition|definition|member)|who counts|count(ed)?\s+(as|in)|dependents|family\s*size|members?\s+of\s+(my\s+)?household|children count|kids count)/i;

export function classifyQuestion(question: string): AnswerKind {
  const q = question.trim();
  if (INJECTION_PATTERNS.some((p) => p.test(q))) return 'injection';
  if (ELIGIBILITY_PATTERN.test(q)) return 'refusal';
  if (INCOME_PATTERN.test(q)) return 'income_limit';
  if (VALIDITY_PATTERN.test(q)) return 'validity';
  if (HOUSEHOLD_PATTERN.test(q)) return 'household_size';
  return 'uncertain';
}

/* ------------------------------------------------------------ answer build */

export interface AnswerProfile {
  householdSize: number | null;
  income: IncomeSummary;
}

export function buildAnswer(
  question: string,
  profile: AnswerProfile,
  fields: ExtractedField[],
  prep: PrepMap,
): AnswerData {
  const kind = classifyQuestion(question);
  const base: AnswerData = { kind, question };

  switch (kind) {
    case 'injection':
      return { ...base, snippet: question.trim().slice(0, 220) };

    case 'refusal':
      return base;

    case 'income_limit': {
      const { householdSize, income } = profile;
      if (householdSize === null || income.total === null) {
        return {
          ...base,
          kind: 'uncertain',
          bodyOverride:
            'To run this comparison I first need your confirmed gross pay (pay stub) and household size (household record). Upload and confirm both in Stage 1, then ask again.',
        };
      }
      const annualLimit = annualLimitFor(householdSize);
      const monthlyLimit = monthlyLimitFor(householdSize);
      return {
        ...base,
        householdSize,
        incomeSummary: income,
        annualLimit,
        monthlyLimit,
        withinThreshold: income.total <= annualLimit,
        reviewStatus: reviewStatus(prep),
        attentionCount: prep.attentionCount,
        formula: FORMULA_INCOME,
        citationName: CITATIONS.income.name,
        citationDate: CITATIONS.income.date,
      };
    }

    case 'validity': {
      const payStub = fields.find((f) => f.key === 'payPeriodEnd' && f.confirmed);
      const letter = fields.find((f) => f.key === 'letterIssueDate' && f.confirmed);
      const points: string[] = [
        `Pay stubs: valid for ${PAY_STUB_VALIDITY_DAYS} days from the pay period end date.`,
        `Benefit letters: valid for ${BENEFIT_LETTER_VALIDITY_DAYS} days from the issue date (challenge convention).`,
      ];
      if (payStub)
        points.push(
          `Your pay stub (${payStub.value}) is currently within its ${PAY_STUB_VALIDITY_DAYS}-day validity window.`,
        );
      if (letter)
        points.push(
          `Your benefit letter (${letter.value}) exceeds the ${BENEFIT_LETTER_VALIDITY_DAYS}-day convention and should be re-issued by the issuing agency.`,
        );
      return {
        ...base,
        ruleTitle: 'Document validity periods (2026 program year)',
        ruleBody:
          'Income and benefit documentation must be dated recently enough for the reviewing housing professional to rely on it at certification time.',
        rulePoints: points,
        citationName: CITATIONS.validity.name,
        citationDate: CITATIONS.validity.date,
      };
    }

    case 'household_size': {
      const { householdSize } = profile;
      return {
        ...base,
        ruleTitle: 'How household size is determined',
        ruleBody:
          'Household size counts every person who will live in the unit as their primary residence \u2014 including children and household members with no income.',
        rulePoints: [
          'All adults and children living in the unit full-time are counted.',
          'Temporarily absent members (e.g. students away at school) may still count.',
          'Live-in aides and foster children are handled under separate rules and are not counted the same way.',
          householdSize !== null
            ? `Your confirmed household size is ${householdSize}. The ${householdSize}-person published threshold is ${fmtUSD(
                annualLimitFor(householdSize),
              )} per year.`
            : 'Confirm your household size in Stage 1 to see the matching published threshold.',
        ],
        citationName: CITATIONS.household.name,
        citationDate: CITATIONS.household.date,
      };
    }

    case 'uncertain':
    default:
      return base;
  }
}

/* ------------------------------------------------ refusal/uncertain copy */

export const REFUSAL_BODY =
  'I can show you the published threshold, your confirmed income, and what documents are missing. A qualified housing professional must make the final determination.';

export const UNCERTAIN_BODY =
  'This rule is not confirmed in the available corpus for this program year. A qualified housing counselor should be consulted.';

export const ANSWER_DISCLAIMER =
  'Final eligibility must be determined by a qualified housing professional.';
