import { ArrowRight, FileSearch } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import UploadPanel from '../components/UploadPanel';
import FieldCard from '../components/FieldCard';
import InjectionNotice from '../components/InjectionNotice';
import IncomeCalcCard from '../components/IncomeCalcCard';

/**
 * STAGE 1 \u2014 PROFILE
 * Left 40%: upload panel. Right 60%: extracted fields awaiting confirmation.
 * Footer: confirmed counter + gated Continue button.
 */
export default function StageProfile() {
  const {
    fields,
    confirmedCount,
    totalCount,
    canContinueToUnderstand,
    continueBlockReason,
    setStage,
    injectionNotices,
    profile,
  } = useSession();

  return (
    <div className="stage-enter">
      <header className="mb-6">
        <h1 className="text-[28px] font-semibold text-ink">Profile</h1>
        <p className="mt-1 text-[13px] text-mute">
          Stage 1 of 3 — Upload your documents and confirm what was extracted.
        </p>
      </header>

      <div className="grid lg:grid-cols-[2fr_3fr] gap-6 items-start">
        {/* Left \u2014 upload panel (40%) */}
        <UploadPanel />

        {/* Right \u2014 extracted fields (60%) */}
        <section aria-labelledby="extracted-title">
          <h2 id="extracted-title" className="text-[20px] font-semibold text-ink">
            Extracted Information
          </h2>
          <p className="mt-1 text-[13px] text-mute">
            Confirm or correct each field before continuing.
          </p>

          {injectionNotices.length > 0 && (
            <div className="mt-4 space-y-3">
              {injectionNotices.map((n) => (
                <InjectionNotice key={n.doc} notice={n} />
              ))}
            </div>
          )}

          {totalCount === 0 ? (
            <div className="mt-4 rounded-card border-2 border-dashed border-line bg-surface px-6 py-14 text-center">
              <span
                className="mx-auto w-12 h-12 rounded-full bg-paper border border-line flex items-center justify-center"
                aria-hidden="true"
              >
                <FileSearch size={22} className="text-mute" />
              </span>
              <p className="mt-3 text-[15px] font-medium text-body">No document uploaded yet</p>
              <p className="mt-1 text-[13px] text-mute">
                Upload an application document, pay stub, employment verification, benefit letter,
                gig statement, or household record — every extracted value will appear here with
                its evidence and confidence level.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {fields.map((f) => (
                <FieldCard key={f.id} field={f} />
              ))}

              {/* Deterministic annualization, once income is confirmed */}
              {profile.income.total !== null && <IncomeCalcCard income={profile.income} />}
            </div>
          )}
        </section>
      </div>

      {/* Footer */}
      <footer className="mt-8 bg-surface rounded-card shadow-card border border-line px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[14px] text-body" aria-live="polite">
            <strong className="text-ink">{confirmedCount}</strong> of{' '}
            <strong className="text-ink">{totalCount}</strong> fields confirmed
          </p>
          {!canContinueToUnderstand && continueBlockReason && (
            <p className="text-[12px] text-mute mt-0.5">{continueBlockReason}</p>
          )}
        </div>
        <button
          type="button"
          disabled={!canContinueToUnderstand}
          onClick={() => setStage(2)}
          aria-disabled={!canContinueToUnderstand}
          className={`inline-flex items-center justify-center gap-2 h-11 rounded-btn px-5 text-[14px] font-semibold transition-colors ${
            canContinueToUnderstand
              ? 'bg-ink text-white hover:bg-black'
              : 'bg-line text-mute cursor-not-allowed'
          }`}
        >
          Continue to Understand
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </footer>
    </div>
  );
}
