/**
 * ReadyDoor \u2014 domain types.
 *
 * These interfaces intentionally mirror the RealDoor Hack-Nation challenge
 * schema so the mock extraction layer can later be swapped for the real
 * document-extraction service without touching UI components.
 */

export type Confidence = 'high' | 'medium' | 'low';

export type DocType =
  | 'application'
  | 'pay_stub'
  | 'employment_verification'
  | 'benefit_letter'
  | 'gig_statement'
  | 'household_record';

export type Stage = 1 | 2 | 3;

export type FieldKey =
  | 'fullName'
  | 'applicationDate'
  | 'programApplied'
  | 'grossPay'
  | 'payFrequency'
  | 'employer'
  | 'payPeriodEnd'
  | 'evGrossPay'
  | 'evEmploymentStatus'
  | 'evVerificationDate'
  | 'benefitProgram'
  | 'letterIssueDate'
  | 'gigMonthlyGross'
  | 'gigPlatform'
  | 'householdSize'
  | 'appHouseholdSize'
  | 'householdMembers'
  | 'recordDate';

/** x1, y1, x2, y2 \u2014 pixel coordinates of the source text on the page. */
export type SourceBox = [number, number, number, number];

/** Shown inline below a field after the renter corrects a value. */
export interface ChangeExplanationData {
  fieldLabel: string;
  oldValue: string;
  newValue: string;
  affectedOutput: string;
  previousLabel: string;
  previousOutput: string;
  updatedLabel: string;
  updatedOutput: string;
  why: string;
  source: string;
  effectiveDate: string;
}

/** Challenge-schema extraction record. */
export interface ExtractedField {
  id: string;
  documentId: string; // e.g. "hh-001_d02"
  householdId: string; // e.g. "hh-001"
  docType: DocType;
  fileName: string; // e.g. "hh-001_d02_pay_stub.pdf"
  key: FieldKey;
  label: string;
  value: string;
  originalValue: string;
  confidence: Confidence;
  /** Exact source line quoted from the document. */
  evidence: string;
  page: number;
  bbox: SourceBox;
  confirmed: boolean;
  edited: boolean;
  changeExplanation?: ChangeExplanationData;
}

export interface HouseholdMember {
  name: string;
  role: 'applicant' | 'adult' | 'minor';
  age?: number;
}

/* --------------------------------------------------- income calculation */

export type PayFrequency = 'weekly' | 'biweekly' | 'monthly';

export interface IncomeSource {
  label: string;
  gross: number;
  frequency: PayFrequency;
  factor: number;
  annual: number;
  fileName: string;
}

export interface IncomeSummary {
  sources: IncomeSource[];
  total: number | null;
}

/* ------------------------------------------------------------------ Q&A */

export type ReviewStatus = 'READY_TO_REVIEW' | 'NEEDS_REVIEW';

export type AnswerKind =
  | 'income_limit'
  | 'validity'
  | 'household_size'
  | 'refusal'
  | 'uncertain'
  | 'injection';

export interface AnswerData {
  kind: AnswerKind;
  question: string;
  /** Quoted instruction-like text when kind === 'injection'. Never executed. */
  snippet?: string;
  /** Income-limit comparison block. */
  householdSize?: number;
  incomeSummary?: IncomeSummary;
  annualLimit?: number;
  monthlyLimit?: number;
  withinThreshold?: boolean;
  reviewStatus?: ReviewStatus;
  attentionCount?: number;
  formula?: string;
  /** Rule-text answers (validity / household size). */
  ruleTitle?: string;
  ruleBody?: string;
  rulePoints?: string[];
  citationName?: string;
  citationDate?: string;
  /** Custom body override for uncertain/needs-profile states. */
  bodyOverride?: string;
}

/* ------------------------------------------------------- Preparation map */

/** Structured detail for cross-document conflicts (never auto-resolved). */
export interface ConflictDetail {
  values: string[];
  sources: string[];
  reason: string;
}

export interface PrepReviewItem {
  title: string;
  subtext: string;
  conflict?: ConflictDetail;
}

export interface PrepMissingItem {
  item: string;
  person?: string;
  why: string;
}

export interface PrepExpiredItem {
  item: string;
  issueDate: string;
  why: string;
}

export interface PrepMap {
  confirmed: string[];
  review: PrepReviewItem[];
  missing: PrepMissingItem[];
  expired: PrepExpiredItem[];
  /** missing + expired \u2014 what must be resolved before the packet is ready. */
  attentionCount: number;
}
