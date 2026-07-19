import { useState } from 'react';
import { AlertTriangle, BadgeCheck, Check, SquarePen } from 'lucide-react';
import type { ExtractedField } from '../lib/types';
import { parseHouseholdSize, parseMoney } from '../lib/rules';
import { parseFrequency } from '../lib/income';
import { belowConfidenceThreshold, hasCompleteEvidence } from '../data/fieldSchema';
import { useSession } from '../context/SessionContext';
import ConfidenceBadge from './ConfidenceBadge';
import ChangeExplanation from './ChangeExplanation';

/**
 * One extracted field (challenge schema): label, value, evidence box with
 * document / page / source-box coordinates, confidence badge and the
 * confirm / edit controls. A Change Explanation renders inline after the
 * renter corrects the value.
 */
export default function FieldCard({ field }: { field: ExtractedField }) {
  const { confirmField, saveFieldEdit } = useSession();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(field.value);
  const [error, setError] = useState<string | null>(null);

  // Left border state: green confirmed \u00b7 amber pending \u00b7 red low-confidence
  const borderColor = field.confirmed
    ? 'border-l-confirm'
    : field.confidence === 'low'
      ? 'border-l-missing'
      : 'border-l-review';

  const validate = (value: string): string | null => {
    if (!value.trim()) return 'A value is required.';
    if (
      (field.key === 'grossPay' || field.key === 'evGrossPay' || field.key === 'gigMonthlyGross') &&
      parseMoney(value) === null
    )
      return 'Enter a valid dollar amount, e.g. 2166 or $2,166.';
    if (field.key === 'payFrequency' && parseFrequency(value) === null)
      return 'Enter weekly, biweekly, or monthly.';
    if (field.key === 'householdSize' && parseHouseholdSize(value) === null)
      return 'Enter a whole number between 1 and 8.';
    return null;
  };

  const startEdit = () => {
    setDraft(field.value);
    setError(null);
    setEditing(true);
  };

  const submitEdit = () => {
    const problem = validate(draft);
    if (problem) {
      setError(problem);
      return;
    }
    saveFieldEdit(field.id, draft);
    setEditing(false);
    setError(null);
  };

  const cancelEdit = () => {
    setEditing(false);
    setError(null);
  };

  const inputId = `edit-${field.id}`;

  return (
    <article
      className={`bg-surface rounded-card shadow-card border border-line border-l-4 ${borderColor} p-5`}
      aria-label={`Extracted field: ${field.label}`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium uppercase tracking-wide text-mute">{field.label}</p>
        <ConfidenceBadge confidence={field.confidence} />
      </div>

      <p className="mt-2 text-[20px] font-semibold text-ink leading-snug">{field.value}</p>

      {/* Evidence (challenge schema: document, page, source box) */}
      <div className="mt-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-md px-3 py-2.5">
        <p className="text-[11px] font-medium uppercase tracking-wide text-mute">Evidence</p>
        <p className="mt-0.5 text-[13px] italic text-[#166534] leading-relaxed">{field.evidence}</p>
        <dl className="mt-2 space-y-0.5 text-[12px] text-mute">
          <div className="flex gap-1.5">
            <dt className="shrink-0">Document:</dt>
            <dd className="font-medium text-body">{field.fileName}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="shrink-0">Page:</dt>
            <dd className="text-body">{field.page}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="shrink-0">Source Box:</dt>
            <dd className="font-mono text-[11px] text-body">
              [{field.bbox.join(',')}]
            </dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="shrink-0">IDs:</dt>
            <dd className="font-mono text-[11px]">
              {field.documentId} · household {field.householdId}
            </dd>
          </div>
        </dl>
      </div>

      {/* Traceability: schema threshold / missing-evidence flags */}
      {(!hasCompleteEvidence(field) || belowConfidenceThreshold(field.confidence, field.key)) && (
        <p className="mt-2 flex items-start gap-1.5 text-[12px] text-[#92400E]">
          <AlertTriangle size={13} className="shrink-0 mt-0.5" aria-hidden="true" />
          {!hasCompleteEvidence(field)
            ? 'Missing evidence citation \u2014 automatically flagged for review.'
            : 'Below the field-schema confidence threshold \u2014 automatically flagged for review.'}
        </p>
      )}

      {/* Actions */}
      {!editing && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {field.confirmed ? (
            <span className="inline-flex items-center gap-1.5 h-9 rounded-btn bg-[#D1FAE5] text-[#065F46] px-3 text-[13px] font-semibold">
              <BadgeCheck size={15} aria-hidden="true" />
              Confirmed
            </span>
          ) : (
            <button
              type="button"
              onClick={() => confirmField(field.id)}
              aria-label={`Confirm ${field.label}`}
              className="inline-flex items-center gap-1.5 h-9 rounded-btn bg-ink text-white px-4 text-[13px] font-semibold hover:bg-black transition-colors"
            >
              <Check size={15} strokeWidth={2.5} aria-hidden="true" />
              Confirm
            </button>
          )}
          <button
            type="button"
            onClick={startEdit}
            aria-label={`Edit ${field.label}`}
            className="inline-flex items-center gap-1.5 h-9 rounded-btn bg-surface border border-line text-body px-4 text-[13px] font-medium hover:bg-paper transition-colors"
          >
            <SquarePen size={14} aria-hidden="true" />
            Edit
          </button>
        </div>
      )}

      {/* Inline edit */}
      {editing && (
        <div className="mt-4">
          <label htmlFor={inputId} className="block text-[13px] font-medium text-body mb-1.5">
            Corrected value for {field.label}
          </label>
          <input
            id={inputId}
            type="text"
            value={draft}
            autoFocus
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${inputId}-error` : undefined}
            onChange={(e) => {
              setDraft(e.target.value);
              if (error) setError(validate(e.target.value));
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitEdit();
              if (e.key === 'Escape') cancelEdit();
            }}
            className={`w-full h-10 rounded-btn border bg-surface px-3 text-[15px] text-ink placeholder:text-mute ${
              error ? 'border-missing' : 'border-line focus:border-ink'
            }`}
          />
          {error && (
            <p id={`${inputId}-error`} role="alert" className="mt-1.5 text-[13px] text-[#991B1B]">
              {error}
            </p>
          )}
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={submitEdit}
              className="h-9 rounded-btn bg-ink text-white px-4 text-[13px] font-semibold hover:bg-black transition-colors"
            >
              Save correction
            </button>
            <button
              type="button"
              onClick={cancelEdit}
              className="h-9 rounded-btn bg-[#F3F4F6] text-body px-4 text-[13px] font-medium hover:bg-line transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Change Explanation after a correction */}
      {field.changeExplanation && !editing && <ChangeExplanation data={field.changeExplanation} />}
    </article>
  );
}
