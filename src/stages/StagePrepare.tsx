import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock3,
  Download,
  Loader2,
  SquarePen,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { PrepMap } from '../lib/types';
import {
  CITATIONS,
  PROGRAM,
  SESSION_DATE_LABEL,
  annualLimitFor,
  fmtUSD,
  monthlyLimitFor,
} from '../lib/rules';
import { FREQUENCY_LABELS } from '../lib/income';
import { buildPrepMap, reviewStatus } from '../lib/prep';
import { buildPacketHtml, downloadPacket } from '../lib/packet';
import { useSession } from '../context/SessionContext';
import StatusBadge from '../components/StatusBadge';

/**
 * STAGE 3 \u2014 PREPARE
 * Left 50%: Application Preparation Map (four sections, never a score).
 * Right 50%: packet preview + download / edit / delete actions.
 * The only statuses emitted are READY_TO_REVIEW and NEEDS_REVIEW.
 */
export default function StagePrepare() {
  const { fields, profile, setStage, openDeleteModal } = useSession();
  const [downloading, setDownloading] = useState(false);

  const prep: PrepMap = useMemo(() => buildPrepMap(fields), [fields]);
  const status = reviewStatus(prep);
  const size = profile.householdSize ?? 4;

  const handleDownload = () => {
    setDownloading(true);
    window.setTimeout(() => {
      downloadPacket(buildPacketHtml(fields, profile, prep));
      setDownloading(false);
    }, 450);
  };

  const confirmedFacts = fields.filter((f) => f.confirmed);

  /* Benefit-letter fields get their own packet section (with status), so they
     are excluded from the generic confirmed-profile list. */
  const profileFacts = confirmedFacts.filter(
    (f) => f.key !== 'benefitProgram' && f.key !== 'letterIssueDate',
  );
  const benefitProgram = confirmedFacts.find((f) => f.key === 'benefitProgram');
  const letterDate = confirmedFacts.find((f) => f.key === 'letterIssueDate');
  const letterExpired = prep.expired.some((e) => e.item === 'Benefit letter');

  const income = profile.income;

  return (
    <div className="stage-enter">
      <header className="mb-6">
        <h1 className="text-[28px] font-semibold text-ink">Prepare</h1>
        <p className="mt-1 text-[13px] text-mute">
          Stage 3 of 3 — Review your preparation map, then download your packet.
        </p>
      </header>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        {/* Left \u2014 Application Preparation Map */}
        <section aria-labelledby="map-title">
          <h2 id="map-title" className="text-[20px] font-semibold text-ink">
            Application Preparation Map
          </h2>
          <p className="mt-1 text-[13px] text-mute">
            Review each item before preparing your packet.
          </p>

          <div className="mt-4 space-y-4">
            {/* 1 \u2014 Confirmed */}
            <div className="bg-[#F0FDF4] border-l-4 border-l-confirm border border-line rounded-lg p-4">
              <h3 className="flex items-center gap-2 text-[15px] font-semibold text-[#065F46]">
                <CheckCircle2 size={17} className="text-confirm" aria-hidden="true" />
                Confirmed
              </h3>
              {prep.confirmed.length > 0 ? (
                <ul className="mt-2.5 space-y-1.5">
                  {prep.confirmed.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-[14px] text-body">
                      <Check size={14} strokeWidth={3} className="text-confirm shrink-0" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[13px] italic text-mute">No items in this category.</p>
              )}
            </div>

            {/* 2 \u2014 Needs review */}
            <div className="bg-[#FFFBEB] border-l-4 border-l-review border border-line rounded-lg p-4">
              <h3 className="flex items-center gap-2 text-[15px] font-semibold text-[#92400E]">
                <AlertTriangle size={17} className="text-review" aria-hidden="true" />
                Needs Review
              </h3>
              {prep.review.length > 0 ? (
                <ul className="mt-2.5 space-y-3">
                  {prep.review.map((r) => (
                    <li key={r.title} className="flex items-start gap-2">
                      <AlertTriangle size={14} className="text-review shrink-0 mt-1" aria-hidden="true" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-medium text-[#92400E]">{r.title}</p>
                        <p className="text-[12px] text-mute leading-relaxed">{r.subtext}</p>
                        {r.conflict && (
                          <div className="mt-2 bg-[#FEF3C7]/60 border border-[#FCD34D]/60 rounded-md px-2.5 py-2 space-y-2">
                            <div>
                              <p className="text-[11px] font-medium uppercase tracking-wide text-[#92400E]/80">
                                Conflicting values
                              </p>
                              {r.conflict.values.map((v) => (
                                <p key={v} className="text-[12px] text-[#92400E] mt-0.5">
                                  {v}
                                </p>
                              ))}
                            </div>
                            <div>
                              <p className="text-[11px] font-medium uppercase tracking-wide text-[#92400E]/80">
                                Source documents
                              </p>
                              {r.conflict.sources.map((s) => (
                                <p key={s} className="text-[12px] font-mono text-[#92400E] mt-0.5">
                                  {s}
                                </p>
                              ))}
                            </div>
                            <div>
                              <p className="text-[11px] font-medium uppercase tracking-wide text-[#92400E]/80">
                                Why human review is required
                              </p>
                              <p className="text-[12px] italic text-[#92400E] leading-relaxed mt-0.5">
                                {r.conflict.reason}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[13px] italic text-mute">No items in this category.</p>
              )}
            </div>

            {/* 3 \u2014 Missing */}
            <div className="bg-[#FEF2F2] border-l-4 border-l-missing border border-line rounded-lg p-4">
              <h3 className="flex items-center gap-2 text-[15px] font-semibold text-[#991B1B]">
                <XCircle size={17} className="text-missing" aria-hidden="true" />
                Missing
              </h3>
              {prep.missing.length > 0 ? (
                <ul className="mt-2.5 space-y-2.5">
                  {prep.missing.map((m) => (
                    <li
                      key={`${m.item}-${m.person ?? ''}`}
                      className="bg-surface/80 border border-[#FECACA] rounded-md p-3"
                    >
                      <p className="text-[14px] font-semibold text-ink">
                        {m.item}
                        {m.person && (
                          <span className="font-normal text-mute"> — {m.person}</span>
                        )}
                      </p>
                      <div className="mt-2 bg-[#FEE2E2] rounded-md px-2.5 py-2">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-[#991B1B]/80">
                          Why it matters
                        </p>
                        <p className="text-[13px] italic text-[#991B1B] leading-relaxed mt-0.5">
                          {m.why}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[13px] italic text-mute">No items in this category.</p>
              )}
            </div>

            {/* 4 \u2014 Expired */}
            <div className="bg-[#FFF7ED] border-l-4 border-l-expired border border-line rounded-lg p-4">
              <h3 className="flex items-center gap-2 text-[15px] font-semibold text-[#9A3412]">
                <Clock3 size={17} className="text-expired" aria-hidden="true" />
                Expired
              </h3>
              {prep.expired.length > 0 ? (
                <ul className="mt-2.5 space-y-2.5">
                  {prep.expired.map((e) => (
                    <li key={e.item} className="bg-surface/80 border border-[#FED7AA] rounded-md p-3">
                      <p className="text-[14px] font-semibold text-ink">
                        {e.item}{' '}
                        <span className="font-normal text-mute">— issued {e.issueDate}</span>
                      </p>
                      <div className="mt-2 bg-[#FFEDD5] rounded-md px-2.5 py-2">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-[#9A3412]/80">
                          Why it matters
                        </p>
                        <p className="text-[13px] italic text-[#9A3412] leading-relaxed mt-0.5">
                          {e.why}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[13px] italic text-mute">No items in this category.</p>
              )}
            </div>

            {/* Bottom summary \u2014 review status, never a score */}
            <div className="flex flex-col items-center gap-2 pt-1" role="status">
              <StatusBadge status={status} />
              <p className="text-center text-[15px] font-semibold text-body">
                {prep.attentionCount === 0
                  ? 'No outstanding items \u2014 your packet is ready for review.'
                  : `${prep.attentionCount} ${prep.attentionCount === 1 ? 'item requires' : 'items require'} attention before your packet is ready.`}
              </p>
            </div>
          </div>
        </section>

        {/* Right \u2014 Packet preview */}
        <section aria-labelledby="packet-title">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="packet-title" className="text-[20px] font-semibold text-ink">
                Your Application Packet
              </h2>
              <p className="mt-1 text-[13px] text-mute">Review everything before downloading.</p>
            </div>
            <StatusBadge status={status} />
          </div>

          <article className="mt-4 bg-surface border border-line rounded-card shadow-card p-6">
            <h3 className="text-[18px] font-semibold text-ink">ReadyDoor Application Packet</h3>
            <p className="text-[13px] text-mute">{PROGRAM.badge}</p>
            <p className="text-[13px] text-mute">Prepared: {SESSION_DATE_LABEL}</p>

            <hr className="border-line my-5" />

            {/* Confirmed profile */}
            <h4 className="text-[12px] font-medium uppercase tracking-wide text-mute">
              Confirmed profile
            </h4>
            <dl className="mt-2 space-y-1.5">
              {profileFacts.map((f) => (
                <div key={f.id} className="flex flex-wrap items-baseline gap-x-2 text-[14px]">
                  <dt className="text-body">{f.label}:</dt>
                  <dd className="font-semibold text-ink">
                    {f.value}{' '}
                    <span className="font-normal text-[12px] text-mute">(confirmed by renter)</span>
                  </dd>
                </div>
              ))}
            </dl>

            <hr className="border-line my-5" />

            {/* Benefit letter */}
            {benefitProgram && letterDate && (
              <>
                <h4 className="text-[12px] font-medium uppercase tracking-wide text-mute">
                  Benefit letter
                </h4>
                <dl className="mt-2 space-y-1.5">
                  <div className="flex flex-wrap items-baseline gap-x-2 text-[14px]">
                    <dt className="text-body">Benefit Program:</dt>
                    <dd className="font-semibold text-ink">{benefitProgram.value}</dd>
                  </div>
                  <div className="flex flex-wrap items-baseline gap-x-2 text-[14px]">
                    <dt className="text-body">Letter Issue Date:</dt>
                    <dd className="font-semibold text-ink">{letterDate.value}</dd>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 text-[14px]">
                    <dt className="text-body">Status:</dt>
                    <dd>
                      {letterExpired ? (
                        <span className="inline-flex items-center rounded-badge bg-[#FEE2E2] text-[#991B1B] text-[12px] font-medium uppercase tracking-wide px-2.5 py-0.5">
                          Expired
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-badge bg-[#D1FAE5] text-[#065F46] text-[12px] font-medium uppercase tracking-wide px-2.5 py-0.5">
                          Current
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>

                <hr className="border-line my-5" />
              </>
            )}

            {/* Annualized income calculation */}
            {income.total !== null && (
              <>
                <h4 className="text-[12px] font-medium uppercase tracking-wide text-mute">
                  Annualized income calculation
                </h4>
                <dl className="mt-2 space-y-1.5">
                  {income.sources.map((s) => (
                    <div key={s.label} className="flex flex-wrap items-baseline gap-x-2 text-[14px]">
                      <dt className="text-body">
                        {s.label} ({s.fileName}):
                      </dt>
                      <dd className="font-semibold text-ink">
                        {fmtUSD(s.gross)} × {s.factor} ({FREQUENCY_LABELS[s.frequency].toLowerCase()}) ={' '}
                        {fmtUSD(s.annual)}
                      </dd>
                    </div>
                  ))}
                  <div className="flex flex-wrap items-baseline gap-x-2 text-[14px]">
                    <dt className="text-body">Annualized gross income:</dt>
                    <dd className="font-semibold text-ink">{fmtUSD(income.total)}</dd>
                  </div>
                </dl>
                <p className="mt-1.5 text-[12px] text-mute">
                  Deterministic calculation using fixed frequency factors. No AI estimation.
                </p>

                <hr className="border-line my-5" />
              </>
            )}

            {/* Rule reference + comparison */}
            <h4 className="text-[12px] font-medium uppercase tracking-wide text-mute">
              Rule comparison
            </h4>
            <p className="mt-2 text-[14px] text-body">
              60% AMI threshold for {size}-person household:{' '}
              <strong className="text-ink">
                {fmtUSD(annualLimitFor(size))} annually / {fmtUSD(monthlyLimitFor(size))} monthly
              </strong>
            </p>
            {income.total !== null && (
              <p className="mt-1.5 text-[14px] text-body">
                Comparison:{' '}
                <strong className="text-ink">
                  {fmtUSD(income.total)} vs {fmtUSD(annualLimitFor(size))}
                </strong>{' '}
                — {income.total <= annualLimitFor(size) ? 'within' : 'above'} the published
                threshold
              </p>
            )}
            <p className="mt-1 text-[13px] text-mute">
              Source:{' '}
              <span className="font-semibold text-[#1D4ED8]">{CITATIONS.income.name}</span>,{' '}
              {CITATIONS.income.date}
            </p>
            <div className="mt-2.5 flex items-center gap-2 text-[14px]">
              <span className="text-body">Review status:</span>
              <StatusBadge status={status} />
            </div>

            <hr className="border-line my-5" />

            {/* Evidence citations */}
            <h4 className="text-[12px] font-medium uppercase tracking-wide text-mute">
              Evidence citations
            </h4>
            <ul className="mt-2 space-y-1">
              {confirmedFacts.map((f) => (
                <li key={`cite-${f.id}`} className="text-[12px] text-mute">
                  <span className="font-medium text-body">{f.label}</span> — {f.fileName}, page{' '}
                  {f.page}, source box [{f.bbox.join(',')}]{' '}
                  <span className="font-mono text-[11px]">({f.documentId})</span>
                </li>
              ))}
            </ul>

            <hr className="border-line my-5" />

            {/* Preparation notes */}
            <h4 className="text-[12px] font-medium uppercase tracking-wide text-mute">
              Preparation notes
            </h4>
            {prep.missing.length === 0 && prep.expired.length === 0 && prep.review.length === 0 ? (
              <p className="mt-2 text-[14px] text-body">No outstanding preparation items.</p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-[14px] text-body">
                {prep.missing.map((m) => (
                  <li key={`m-${m.item}-${m.person ?? ''}`}>
                    <span className="font-semibold text-[#991B1B]">Missing:</span> {m.item}
                    {m.person ? ` \u2014 ${m.person}` : ''}
                  </li>
                ))}
                {prep.expired.map((e) => (
                  <li key={`e-${e.item}`}>
                    <span className="font-semibold text-[#9A3412]">Expired:</span> {e.item} (
                    {e.issueDate})
                  </li>
                ))}
                {prep.review.map((r) => (
                  <li key={`r-${r.title}`}>
                    <span className="font-semibold text-[#92400E]">For review:</span> {r.title}
                  </li>
                ))}
              </ul>
            )}

            <hr className="border-line my-5" />

            <p className="text-[12px] italic text-mute leading-relaxed">
              This packet is prepared by the renter for review by a qualified housing professional.
              ReadyDoor does not determine eligibility.
            </p>
          </article>

          {/* Actions */}
          <div className="mt-4 space-y-2.5">
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="w-full h-11 rounded-btn bg-ink text-white text-[14px] font-semibold hover:bg-black transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {downloading ? (
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              ) : (
                <Download size={16} aria-hidden="true" />
              )}
              Download Packet
            </button>
            <button
              type="button"
              onClick={() => setStage(1)}
              className="w-full h-11 rounded-btn bg-[#F3F4F6] text-body text-[14px] font-medium hover:bg-line transition-colors inline-flex items-center justify-center gap-2"
            >
              <SquarePen size={15} aria-hidden="true" />
              Edit a Field
            </button>
            <button
              type="button"
              onClick={openDeleteModal}
              className="w-full h-11 rounded-btn bg-surface border border-missing text-missing text-[14px] font-semibold hover:bg-[#FEF2F2] transition-colors inline-flex items-center justify-center gap-2"
            >
              <Trash2 size={15} aria-hidden="true" />
              Delete My Session
            </button>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="mt-8">
        <button
          type="button"
          onClick={() => setStage(2)}
          className="inline-flex items-center gap-2 h-11 rounded-btn bg-surface border border-line text-body px-5 text-[14px] font-medium hover:bg-paper transition-colors"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Understand
        </button>
      </footer>
    </div>
  );
}
