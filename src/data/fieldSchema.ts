/**
 * RealDoor starter pack \u2014 field_schema
 *
 * Canonical definition of every extractable field: its label, value type,
 * and the minimum confidence the pipeline must reach before the value may
 * be reused without human review. Fields below their threshold (or missing
 * evidence) are automatically classified as Needs Review.
 */

import type { Confidence, FieldKey } from '../lib/types';

export type FieldValueType = 'name' | 'money' | 'date' | 'integer' | 'text' | 'frequency' | 'list';

export interface FieldSchemaEntry {
  key: FieldKey;
  label: string;
  type: FieldValueType;
  minConfidence: Confidence;
}

export const CONFIDENCE_RANK: Record<Confidence, number> = { low: 1, medium: 2, high: 3 };

export const FIELD_SCHEMA: Record<FieldKey, FieldSchemaEntry> = {
  fullName: { key: 'fullName', label: 'Full Name', type: 'name', minConfidence: 'medium' },
  applicationDate: { key: 'applicationDate', label: 'Application Date', type: 'date', minConfidence: 'low' },
  programApplied: { key: 'programApplied', label: 'Program Applied For', type: 'text', minConfidence: 'low' },
  grossPay: { key: 'grossPay', label: 'Gross Pay', type: 'money', minConfidence: 'high' },
  payFrequency: { key: 'payFrequency', label: 'Pay Frequency', type: 'frequency', minConfidence: 'high' },
  employer: { key: 'employer', label: 'Employer', type: 'text', minConfidence: 'low' },
  payPeriodEnd: { key: 'payPeriodEnd', label: 'Pay Period End Date', type: 'date', minConfidence: 'medium' },
  evGrossPay: { key: 'evGrossPay', label: 'Verified Gross Pay', type: 'money', minConfidence: 'high' },
  evEmploymentStatus: { key: 'evEmploymentStatus', label: 'Employment Status', type: 'text', minConfidence: 'low' },
  evVerificationDate: { key: 'evVerificationDate', label: 'Verification Date', type: 'date', minConfidence: 'medium' },
  benefitProgram: { key: 'benefitProgram', label: 'Benefit Program', type: 'text', minConfidence: 'low' },
  letterIssueDate: { key: 'letterIssueDate', label: 'Letter Issue Date', type: 'date', minConfidence: 'medium' },
  gigMonthlyGross: { key: 'gigMonthlyGross', label: 'Gig Gross Earnings (Monthly)', type: 'money', minConfidence: 'medium' },
  gigPlatform: { key: 'gigPlatform', label: 'Gig Platform', type: 'text', minConfidence: 'low' },
  householdSize: { key: 'householdSize', label: 'Household Size', type: 'integer', minConfidence: 'medium' },
  appHouseholdSize: { key: 'appHouseholdSize', label: 'Household Size (stated)', type: 'integer', minConfidence: 'low' },
  householdMembers: { key: 'householdMembers', label: 'Household Members', type: 'list', minConfidence: 'high' },
  recordDate: { key: 'recordDate', label: 'Record Last Updated', type: 'date', minConfidence: 'low' },
};

/** True when a field's confidence is below the schema minimum for reuse. */
export function belowConfidenceThreshold(confidence: Confidence, key: FieldKey): boolean {
  return CONFIDENCE_RANK[confidence] < CONFIDENCE_RANK[FIELD_SCHEMA[key].minConfidence];
}

/** True when a field carries a complete evidence citation. */
export function hasCompleteEvidence(field: {
  evidence: string;
  page: number;
  bbox: unknown;
}): boolean {
  return (
    Boolean(field.evidence && field.evidence.trim().length > 0) &&
    Number.isFinite(field.page) &&
    Array.isArray(field.bbox) &&
    (field.bbox as unknown[]).length === 4
  );
}
