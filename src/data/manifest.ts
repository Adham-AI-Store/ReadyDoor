/**
 * RealDoor starter pack \u2014 document_manifest
 *
 * Manifest mapping: document_id \u2192 household_id \u2192 document_type.
 * File names and page counts come straight from the manifest; extraction
 * records live in document_gold.jsonl (see gold.ts).
 */

import type { DocType } from '../lib/types';

export interface ManifestEntry {
  documentId: string;
  householdId: string;
  docType: DocType;
  fileName: string;
  pages: number;
}

export const DOCUMENT_MANIFEST: ManifestEntry[] = [
  /* Household hh-001 \u2014 Santos household */
  { documentId: 'hh-001_d01', householdId: 'hh-001', docType: 'application', fileName: 'hh-001_d01_application.pdf', pages: 2 },
  { documentId: 'hh-001_d02', householdId: 'hh-001', docType: 'pay_stub', fileName: 'hh-001_d02_pay_stub.pdf', pages: 1 },
  { documentId: 'hh-001_d03', householdId: 'hh-001', docType: 'employment_verification', fileName: 'hh-001_d03_employment_verification.pdf', pages: 1 },
  { documentId: 'hh-001_d04', householdId: 'hh-001', docType: 'benefit_letter', fileName: 'hh-001_d04_benefit_letter.pdf', pages: 1 },
  { documentId: 'hh-001_d05', householdId: 'hh-001', docType: 'gig_statement', fileName: 'hh-001_d05_gig_statement.pdf', pages: 1 },
  { documentId: 'hh-001_d06', householdId: 'hh-001', docType: 'household_record', fileName: 'hh-001_d06_household_record.pdf', pages: 3 },

  /* Household hh-002 \u2014 Lee household (demo scenario: complete packet) */
  { documentId: 'hh-002_d01', householdId: 'hh-002', docType: 'pay_stub', fileName: 'hh-002_d01_pay_stub.pdf', pages: 1 },
  { documentId: 'hh-002_d02', householdId: 'hh-002', docType: 'employment_verification', fileName: 'hh-002_d02_employment_verification.pdf', pages: 1 },
  { documentId: 'hh-002_d03', householdId: 'hh-002', docType: 'household_record', fileName: 'hh-002_d03_household_record.pdf', pages: 2 },
  { documentId: 'hh-002_d04', householdId: 'hh-002', docType: 'benefit_letter', fileName: 'hh-002_d04_benefit_letter.pdf', pages: 1 },
];

export function manifestEntry(householdId: string, docType: DocType): ManifestEntry | undefined {
  return DOCUMENT_MANIFEST.find((m) => m.householdId === householdId && m.docType === docType);
}
