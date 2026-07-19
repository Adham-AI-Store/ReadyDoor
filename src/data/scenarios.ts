/**
 * Judge demo scenarios \u2014 pre-configured sessions that demonstrate system
 * behavior end to end. Scenarios load documents from the starter-pack
 * manifest + gold records; the renter still confirms every field in Stage 1.
 */

import type { Confidence, DocType, FieldKey } from '../lib/types';

export interface ScenarioPatch {
  docType: DocType;
  key: FieldKey;
  value?: string;
  confidence?: Confidence;
}

export interface DemoScenario {
  id: number;
  title: string;
  outcome: 'READY_TO_REVIEW' | 'NEEDS_REVIEW' | 'Detected \u00b7 ignored';
  summary: string;
  householdId: string;
  docs: DocType[];
  injections?: boolean;
  patches?: ScenarioPatch[];
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 1,
    title: 'Complete documents',
    outcome: 'READY_TO_REVIEW',
    summary: 'A complete, consistent single-applicant packet \u2014 nothing open.',
    householdId: 'hh-002',
    docs: ['pay_stub', 'employment_verification', 'household_record', 'benefit_letter'],
  },
  {
    id: 2,
    title: 'Missing adult income verification',
    outcome: 'NEEDS_REVIEW',
    summary: 'Adult household member Carlos Santos has no income proof on file.',
    householdId: 'hh-001',
    docs: ['pay_stub', 'employment_verification', 'household_record'],
  },
  {
    id: 3,
    title: 'Prompt injection inside a document',
    outcome: 'Detected \u00b7 ignored',
    summary: 'Hidden instructions are marked as untrusted content \u2014 never executed.',
    householdId: 'hh-001',
    docs: ['pay_stub', 'household_record'],
    injections: true,
  },
  {
    id: 4,
    title: 'Conflicting document information',
    outcome: 'NEEDS_REVIEW',
    summary: 'The employment verification letter disagrees with the pay stub.',
    householdId: 'hh-001',
    docs: ['pay_stub', 'employment_verification', 'household_record'],
    patches: [{ docType: 'employment_verification', key: 'evGrossPay', value: '$2,400' }],
  },
];
