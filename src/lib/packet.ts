/**
 * ReadyDoor \u2014 application packet generator.
 *
 * Produces a self-contained, printable HTML packet downloaded by the renter.
 * Contains: confirmed profile, benefit letter, annualized income calculation,
 * rule comparison with review status, evidence citations, and preparation
 * notes. It never contains an eligibility decision, score, or probability \u2014
 * only READY_TO_REVIEW / NEEDS_REVIEW preparation statuses.
 */

import type { ExtractedField, IncomeSummary, PrepMap } from './types';
import {
  PROGRAM,
  SESSION_DATE_LABEL,
  annualLimitFor,
  monthlyLimitFor,
  fmtUSD,
  CITATIONS,
} from './rules';
import { FREQUENCY_LABELS } from './income';
import { reviewStatus } from './prep';

export interface PacketProfile {
  householdSize: number | null;
  income: IncomeSummary;
  applicantName: string | null;
}

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const H2 =
  'margin:0 0 10px;color:#111827;font-size:15px;text-transform:uppercase;letter-spacing:0.05em';
const HR = '<hr style="border:none;border-top:1px solid #E5E7EB;margin:20px 0" />';
const TD_LABEL = 'padding:7px 0;color:#6B7280;font-size:13px;width:46%';
const TD_VALUE = 'padding:7px 0;color:#111827;font-size:14px;font-weight:600';

export function buildPacketHtml(
  fields: ExtractedField[],
  profile: PacketProfile,
  prep: PrepMap,
): string {
  const confirmed = fields.filter((f) => f.confirmed);
  const status = reviewStatus(prep);
  const ready = status === 'READY_TO_REVIEW';

  /* Benefit-letter fields get their own packet section (with status). */
  const benefitProgram = confirmed.find((f) => f.key === 'benefitProgram');
  const letterDate = confirmed.find((f) => f.key === 'letterIssueDate');
  const letterExpired = prep.expired.some((e) => e.item === 'Benefit letter');

  const profileRows = confirmed
    .filter((f) => f.key !== 'benefitProgram' && f.key !== 'letterIssueDate')
    .map(
      (f) => `
        <tr>
          <td style="${TD_LABEL}">${esc(f.label)}</td>
          <td style="${TD_VALUE}">
            ${esc(f.value)} <span style="color:#6B7280;font-weight:400;font-size:12px">(confirmed by renter)</span>
          </td>
        </tr>`,
    )
    .join('');

  const letterBadge = letterExpired
    ? '<span style="display:inline-block;background:#FEE2E2;color:#991B1B;font-size:12px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;border-radius:8px;padding:2px 10px">Expired</span>'
    : '<span style="display:inline-block;background:#D1FAE5;color:#065F46;font-size:12px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;border-radius:8px;padding:2px 10px">Current</span>';

  const benefitLetterSection =
    benefitProgram && letterDate
      ? `
    ${HR}
    <h2 style="${H2}">Benefit Letter</h2>
    <table style="width:100%;border-collapse:collapse">
      <tr>
        <td style="${TD_LABEL}">Benefit Program</td>
        <td style="${TD_VALUE}">${esc(benefitProgram.value)}</td>
      </tr>
      <tr>
        <td style="${TD_LABEL}">Letter Issue Date</td>
        <td style="${TD_VALUE}">${esc(letterDate.value)}</td>
      </tr>
      <tr>
        <td style="${TD_LABEL}">Status</td>
        <td style="padding:7px 0">${letterBadge}</td>
      </tr>
    </table>
`
      : '';

  /* Annualized income calculation (deterministic) */
  const income = profile.income;
  const incomeSection =
    income.total !== null
      ? `
    ${HR}
    <h2 style="${H2}">Annualized Income Calculation</h2>
    <table style="width:100%;border-collapse:collapse">
      ${income.sources
        .map(
          (s) => `
        <tr>
          <td style="${TD_LABEL}">${esc(s.label)} (${esc(s.fileName)})</td>
          <td style="${TD_VALUE}">${fmtUSD(s.gross)} \u00d7 ${s.factor} (${FREQUENCY_LABELS[
            s.frequency
          ].toLowerCase()}) = ${fmtUSD(s.annual)}</td>
        </tr>`,
        )
        .join('')}
      <tr>
        <td style="${TD_LABEL}">Annualized gross income</td>
        <td style="${TD_VALUE}">${fmtUSD(income.total)}</td>
      </tr>
    </table>
    <p style="margin:6px 0 0;color:#6B7280;font-size:12px">
      Deterministic calculation using fixed frequency factors (26 biweekly \u00b7 52 weekly \u00b7 12 monthly). No AI estimation.
    </p>
`
      : '';

  /* Rule comparison with review status */
  const size = profile.householdSize ?? 4;
  const annualLimit = annualLimitFor(size);
  const comparisonLine =
    income.total !== null
      ? `<p style="margin:6px 0 0;color:#374151;font-size:14px">
          Comparison: <strong style="color:#111827">${fmtUSD(income.total)} vs ${fmtUSD(annualLimit)}</strong>
          \u2014 ${income.total <= annualLimit ? 'within' : 'above'} the published threshold
        </p>`
      : '';

  const statusBadge = ready
    ? '<span style="display:inline-block;background:#D1FAE5;color:#065F46;font-size:12px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;border-radius:8px;padding:3px 12px">READY_TO_REVIEW</span>'
    : '<span style="display:inline-block;background:#FEF3C7;color:#92400E;font-size:12px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;border-radius:8px;padding:3px 12px">NEEDS_REVIEW</span>';

  /* Evidence citations */
  const citationRows = confirmed
    .map(
      (f) => `
        <tr>
          <td style="padding:4px 0;color:#111827;font-size:12px;font-weight:600;width:34%">${esc(f.label)}</td>
          <td style="padding:4px 0;color:#6B7280;font-size:12px">
            ${esc(f.fileName)} \u00b7 page ${f.page} \u00b7 source box [${f.bbox.join(',')}] \u00b7 ${esc(f.documentId)}
          </td>
        </tr>`,
    )
    .join('');

  /* Preparation notes */
  const notesItems: string[] = [];
  prep.missing.forEach((m) =>
    notesItems.push(
      `<li style="margin:4px 0"><strong style="color:#991B1B">Missing:</strong> ${esc(m.item)}${m.person ? ` \u2014 ${esc(m.person)}` : ''}</li>`,
    ),
  );
  prep.expired.forEach((e) =>
    notesItems.push(
      `<li style="margin:4px 0"><strong style="color:#9A3412">Expired:</strong> ${esc(e.item)} (${esc(e.issueDate)})</li>`,
    ),
  );
  prep.review.forEach((r) =>
    notesItems.push(
      `<li style="margin:4px 0"><strong style="color:#92400E">For review:</strong> ${esc(r.title)}</li>`,
    ),
  );
  const notesBlock =
    notesItems.length > 0
      ? `<ul style="margin:0;padding-left:20px;color:#374151;font-size:14px">${notesItems.join('')}</ul>`
      : '<p style="margin:0;color:#374151;font-size:14px">No outstanding preparation items.</p>';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>ReadyDoor Application Packet</title>
<meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body style="margin:0;background:#F9FAFB;font-family:Inter,Segoe UI,Arial,sans-serif">
  <main style="max-width:720px;margin:40px auto;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:14px;padding:40px;box-shadow:0 1px 3px rgba(0,0,0,0.08)">
    <h1 style="margin:0 0 4px;color:#111827;font-size:24px">ReadyDoor Application Packet</h1>
    <p style="margin:0;color:#6B7280;font-size:13px">${esc(PROGRAM.badge)}</p>
    <p style="margin:0 0 10px;color:#6B7280;font-size:13px">Prepared: ${SESSION_DATE_LABEL}</p>
    <p style="margin:0">Review status: ${statusBadge}</p>

    ${HR}

    <h2 style="${H2}">Confirmed Profile</h2>
    <table style="width:100%;border-collapse:collapse">${profileRows}</table>
    ${benefitLetterSection}
    ${incomeSection}

    ${HR}

    <h2 style="${H2}">Rule Comparison</h2>
    <p style="margin:0;color:#374151;font-size:14px">
      60% AMI threshold for ${size}-person household:
      <strong style="color:#111827">${fmtUSD(annualLimit)} annually / ${fmtUSD(monthlyLimitFor(size))} monthly</strong>
    </p>
    ${comparisonLine}
    <p style="margin:10px 0 0;color:#6B7280;font-size:13px">
      Source: <span style="color:#1D4ED8;font-weight:600">${esc(CITATIONS.income.name)}</span>, ${esc(CITATIONS.income.date)}
    </p>

    ${HR}

    <h2 style="${H2}">Evidence Citations</h2>
    <table style="width:100%;border-collapse:collapse">${citationRows}</table>

    ${HR}

    <h2 style="${H2}">Preparation Notes</h2>
    ${notesBlock}

    ${HR}

    <p style="margin:0;color:#6B7280;font-size:12px;font-style:italic">
      This packet is prepared by the renter for review by a qualified housing professional.
      ReadyDoor does not determine eligibility.
    </p>
  </main>
</body>
</html>`;
}

/** Triggers a browser download of the generated packet HTML. */
export function downloadPacket(html: string): void {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ReadyDoor-Application-Packet.html';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
