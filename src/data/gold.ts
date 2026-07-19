/**
 * RealDoor starter pack \u2014 document_gold.jsonl
 *
 * The gold extraction records act as the source of truth for extracted
 * document data: one JSON object per line (the real .jsonl format), parsed
 * at runtime. Every record carries the full challenge schema:
 * document_id, household_id, document_type, file_name, field, value,
 * page number, source box (bbox), confidence, and the evidence quote.
 */

import type { Confidence, DocType, FieldKey, SourceBox } from '../lib/types';

export interface GoldRecord {
  document_id: string;
  household_id: string;
  document_type: DocType;
  file_name: string;
  field: FieldKey;
  label: string;
  value: string;
  page: number;
  bbox: SourceBox;
  confidence: Confidence;
  evidence: string;
}

export const GOLD_JSONL = `
{"document_id":"hh-001_d01","household_id":"hh-001","document_type":"application","file_name":"hh-001_d01_application.pdf","field":"fullName","label":"Full Name","value":"Maria Santos","page":1,"bbox":[96,214,288,232],"confidence":"high","evidence":"\u201CApplicant full name: Maria Santos\u201D"}
{"document_id":"hh-001_d01","household_id":"hh-001","document_type":"application","file_name":"hh-001_d01_application.pdf","field":"applicationDate","label":"Application Date","value":"June 28, 2026","page":1,"bbox":[512,214,640,232],"confidence":"high","evidence":"\u201CDate submitted: 06/28/2026\u201D"}
{"document_id":"hh-001_d01","household_id":"hh-001","document_type":"application","file_name":"hh-001_d01_application.pdf","field":"programApplied","label":"Program Applied For","value":"LIHTC 60% AMI","page":1,"bbox":[96,182,300,198],"confidence":"high","evidence":"\u201CProgram: LIHTC \u2013 60% AMI\u201D"}
{"document_id":"hh-001_d01","household_id":"hh-001","document_type":"application","file_name":"hh-001_d01_application.pdf","field":"appHouseholdSize","label":"Household Size (stated)","value":"4","page":1,"bbox":[96,246,262,262],"confidence":"high","evidence":"\u201CHousehold size (as stated): 4\u201D"}
{"document_id":"hh-001_d02","household_id":"hh-001","document_type":"pay_stub","file_name":"hh-001_d02_pay_stub.pdf","field":"grossPay","label":"Gross Pay","value":"$2,166","page":1,"bbox":[340,528,397,544],"confidence":"high","evidence":"\u201CGross Pay: $2,166.00\u201D"}
{"document_id":"hh-001_d02","household_id":"hh-001","document_type":"pay_stub","file_name":"hh-001_d02_pay_stub.pdf","field":"payFrequency","label":"Pay Frequency","value":"Biweekly","page":1,"bbox":[96,120,238,136],"confidence":"high","evidence":"\u201CPay Frequency: Biweekly (26 periods/year)\u201D"}
{"document_id":"hh-001_d02","household_id":"hh-001","document_type":"pay_stub","file_name":"hh-001_d02_pay_stub.pdf","field":"employer","label":"Employer","value":"Cambridge Community Health Center","page":1,"bbox":[96,88,338,104],"confidence":"high","evidence":"\u201CEmployer: Cambridge Community Health Center\u201D"}
{"document_id":"hh-001_d02","household_id":"hh-001","document_type":"pay_stub","file_name":"hh-001_d02_pay_stub.pdf","field":"payPeriodEnd","label":"Pay Period End Date","value":"June 30, 2026","page":1,"bbox":[96,136,268,152],"confidence":"medium","evidence":"\u201CPay Period: 06/16/2026 \u2013 06/30/2026\u201D"}
{"document_id":"hh-001_d03","household_id":"hh-001","document_type":"employment_verification","file_name":"hh-001_d03_employment_verification.pdf","field":"evGrossPay","label":"Verified Gross Pay","value":"$2,166","page":1,"bbox":[120,300,426,318],"confidence":"high","evidence":"\u201CCurrent gross pay: $2,166.00 per biweekly period\u201D"}
{"document_id":"hh-001_d03","household_id":"hh-001","document_type":"employment_verification","file_name":"hh-001_d03_employment_verification.pdf","field":"evEmploymentStatus","label":"Employment Status","value":"Full-time","page":1,"bbox":[120,332,288,348],"confidence":"high","evidence":"\u201CStatus: Full-time, permanent\u201D"}
{"document_id":"hh-001_d03","household_id":"hh-001","document_type":"employment_verification","file_name":"hh-001_d03_employment_verification.pdf","field":"evVerificationDate","label":"Verification Date","value":"July 2, 2026","page":1,"bbox":[120,180,300,196],"confidence":"medium","evidence":"\u201CVerification issued: 07/02/2026\u201D"}
{"document_id":"hh-001_d04","household_id":"hh-001","document_type":"benefit_letter","file_name":"hh-001_d04_benefit_letter.pdf","field":"benefitProgram","label":"Benefit Program","value":"MassHealth Standard","page":1,"bbox":[110,250,366,268],"confidence":"high","evidence":"\u201CProgram: MassHealth Standard \u2014 Coverage Active\u201D"}
{"document_id":"hh-001_d04","household_id":"hh-001","document_type":"benefit_letter","file_name":"hh-001_d04_benefit_letter.pdf","field":"letterIssueDate","label":"Letter Issue Date","value":"April 10, 2026","page":1,"bbox":[110,96,240,112],"confidence":"low","evidence":"\u201CDate of issuance: 04/10/26\u201D (print partially faded)"}
{"document_id":"hh-001_d05","household_id":"hh-001","document_type":"gig_statement","file_name":"hh-001_d05_gig_statement.pdf","field":"gigMonthlyGross","label":"Gig Gross Earnings (Monthly)","value":"$640","page":1,"bbox":[340,420,470,436],"confidence":"medium","evidence":"\u201CTotal gross earnings (May 2026): $640.00\u201D"}
{"document_id":"hh-001_d05","household_id":"hh-001","document_type":"gig_statement","file_name":"hh-001_d05_gig_statement.pdf","field":"gigPlatform","label":"Gig Platform","value":"Metro Rideshare","page":1,"bbox":[96,88,280,104],"confidence":"high","evidence":"\u201CPlatform: Metro Rideshare, Inc.\u201D"}
{"document_id":"hh-001_d06","household_id":"hh-001","document_type":"household_record","file_name":"hh-001_d06_household_record.pdf","field":"householdSize","label":"Household Size","value":"4","page":1,"bbox":[96,300,330,318],"confidence":"medium","evidence":"\u201CTotal household members on record: 4\u201D"}
{"document_id":"hh-001_d06","household_id":"hh-001","document_type":"household_record","file_name":"hh-001_d06_household_record.pdf","field":"householdMembers","label":"Household Members","value":"Maria Santos, Carlos Santos, Elena Santos","page":1,"bbox":[96,332,470,378],"confidence":"high","evidence":"\u201CMembers: Maria Santos (head), Carlos Santos (adult), Elena Santos (child)\u201D"}
{"document_id":"hh-001_d06","household_id":"hh-001","document_type":"household_record","file_name":"hh-001_d06_household_record.pdf","field":"recordDate","label":"Record Last Updated","value":"May 2, 2026","page":1,"bbox":[96,436,260,452],"confidence":"high","evidence":"\u201CRecord last updated: 05/02/2026\u201D"}
{"document_id":"hh-002_d01","household_id":"hh-002","document_type":"pay_stub","file_name":"hh-002_d01_pay_stub.pdf","field":"grossPay","label":"Gross Pay","value":"$1,900","page":1,"bbox":[340,528,397,544],"confidence":"high","evidence":"\u201CGross Pay: $1,900.00\u201D"}
{"document_id":"hh-002_d01","household_id":"hh-002","document_type":"pay_stub","file_name":"hh-002_d01_pay_stub.pdf","field":"payFrequency","label":"Pay Frequency","value":"Biweekly","page":1,"bbox":[96,120,238,136],"confidence":"high","evidence":"\u201CPay Frequency: Biweekly (26 periods/year)\u201D"}
{"document_id":"hh-002_d01","household_id":"hh-002","document_type":"pay_stub","file_name":"hh-002_d01_pay_stub.pdf","field":"employer","label":"Employer","value":"Harbor Market Co-op","page":1,"bbox":[96,88,270,104],"confidence":"high","evidence":"\u201CEmployer: Harbor Market Co-op\u201D"}
{"document_id":"hh-002_d01","household_id":"hh-002","document_type":"pay_stub","file_name":"hh-002_d01_pay_stub.pdf","field":"payPeriodEnd","label":"Pay Period End Date","value":"July 11, 2026","page":1,"bbox":[96,136,268,152],"confidence":"high","evidence":"\u201CPay Period: 06/27/2026 \u2013 07/11/2026\u201D"}
{"document_id":"hh-002_d02","household_id":"hh-002","document_type":"employment_verification","file_name":"hh-002_d02_employment_verification.pdf","field":"evGrossPay","label":"Verified Gross Pay","value":"$1,900","page":1,"bbox":[120,300,426,318],"confidence":"high","evidence":"\u201CCurrent gross pay: $1,900.00 per biweekly period\u201D"}
{"document_id":"hh-002_d02","household_id":"hh-002","document_type":"employment_verification","file_name":"hh-002_d02_employment_verification.pdf","field":"evEmploymentStatus","label":"Employment Status","value":"Full-time","page":1,"bbox":[120,332,288,348],"confidence":"high","evidence":"\u201CStatus: Full-time, permanent\u201D"}
{"document_id":"hh-002_d02","household_id":"hh-002","document_type":"employment_verification","file_name":"hh-002_d02_employment_verification.pdf","field":"evVerificationDate","label":"Verification Date","value":"July 12, 2026","page":1,"bbox":[120,180,300,196],"confidence":"high","evidence":"\u201CVerification issued: 07/12/2026\u201D"}
{"document_id":"hh-002_d03","household_id":"hh-002","document_type":"household_record","file_name":"hh-002_d03_household_record.pdf","field":"householdSize","label":"Household Size","value":"1","page":1,"bbox":[96,300,330,318],"confidence":"high","evidence":"\u201CTotal household members on record: 1\u201D"}
{"document_id":"hh-002_d03","household_id":"hh-002","document_type":"household_record","file_name":"hh-002_d03_household_record.pdf","field":"householdMembers","label":"Household Members","value":"Jordan Lee","page":1,"bbox":[96,332,240,350],"confidence":"high","evidence":"\u201CMembers: Jordan Lee (head)\u201D"}
{"document_id":"hh-002_d03","household_id":"hh-002","document_type":"household_record","file_name":"hh-002_d03_household_record.pdf","field":"recordDate","label":"Record Last Updated","value":"June 3, 2026","page":1,"bbox":[96,436,260,452],"confidence":"high","evidence":"\u201CRecord last updated: 06/03/2026\u201D"}
{"document_id":"hh-002_d04","household_id":"hh-002","document_type":"benefit_letter","file_name":"hh-002_d04_benefit_letter.pdf","field":"benefitProgram","label":"Benefit Program","value":"SNAP","page":1,"bbox":[110,250,240,268],"confidence":"high","evidence":"\u201CProgram: SNAP \u2014 Active Case\u201D"}
{"document_id":"hh-002_d04","household_id":"hh-002","document_type":"benefit_letter","file_name":"hh-002_d04_benefit_letter.pdf","field":"letterIssueDate","label":"Letter Issue Date","value":"June 20, 2026","page":1,"bbox":[110,96,240,112],"confidence":"high","evidence":"\u201CDate of issuance: 06/20/2026\u201D"}
`;

/** Parses JSONL text (one JSON object per line) into gold records. */
export function parseGold(jsonl: string = GOLD_JSONL): GoldRecord[] {
  return jsonl
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => JSON.parse(line) as GoldRecord);
}

export const GOLD: GoldRecord[] = parseGold();

/** All gold records for one document_id. */
export function goldForDocument(documentId: string): GoldRecord[] {
  return GOLD.filter((r) => r.document_id === documentId);
}
