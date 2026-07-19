import {
  ArrowDown,
  ArrowLeft,
  Calculator,
  CloudUpload,
  ListChecks,
  Scale,
  ScanText,
  ShieldCheck,
  User,
  UserCheck,
} from 'lucide-react';
import { useSession } from '../context/SessionContext';

const STEPS = [
  {
    icon: User,
    title: 'User',
    body: 'The renter drives the session. Nothing is uploaded, sent, or submitted automatically.',
  },
  {
    icon: CloudUpload,
    title: 'Document Upload',
    body: 'Documents are matched to the starter-pack manifest: document_id → household_id → document_type.',
  },
  {
    icon: ScanText,
    title: 'AI Extraction Layer',
    body: 'Fields are extracted per the field_schema with the exact source line, page, and bbox. Document text is treated as data — embedded instructions are never executed.',
  },
  {
    icon: ShieldCheck,
    title: 'Evidence Validation',
    body: 'Every value must cite a document, page, and source box. Low-confidence fields, missing evidence, and cross-document conflicts route to Needs Review automatically.',
  },
  {
    icon: Calculator,
    title: 'Deterministic Calculation Engine',
    body: 'Income is annualized with fixed frequency factors (weekly × 52 · biweekly × 26 · monthly × 12). No AI estimation, ever.',
  },
  {
    icon: Scale,
    title: 'Rule Comparison',
    body: 'Confirmed inputs are compared against the frozen 2026 60% AMI thresholds using the official challenge rule corpus. The only outputs are READY_TO_REVIEW and NEEDS_REVIEW — never an eligibility decision.',
  },
  {
    icon: ListChecks,
    title: 'Preparation Map',
    body: 'Confirmed · Needs Review · Missing · Expired — every item with its reason and citation. A structured map, never a score.',
  },
  {
    icon: UserCheck,
    title: 'Human Review',
    body: 'A qualified housing professional makes the final determination. Always.',
  },
];

/** Technical-demo architecture view: the ReadyDoor workflow end to end. */
export default function ArchitectureView() {
  const { setArchitectureOpen } = useSession();

  return (
    <div className="stage-enter max-w-2xl mx-auto">
      <div className="flex items-start justify-between gap-4 mb-6">
        <header>
          <h1 className="text-[28px] font-semibold text-ink">System Architecture</h1>
          <p className="mt-1 text-[13px] text-mute">
            How ReadyDoor turns documents into a prepared packet — technical demo view.
          </p>
        </header>
        <button
          type="button"
          onClick={() => setArchitectureOpen(false)}
          className="inline-flex items-center gap-2 h-10 rounded-btn bg-surface border border-line text-body px-4 text-[13px] font-medium hover:bg-paper transition-colors shrink-0"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to app
        </button>
      </div>

      <ol className="space-y-0" aria-label="ReadyDoor workflow">
        {STEPS.map((step, i) => (
          <li key={step.title}>
            <div className="bg-surface rounded-card shadow-card border border-line p-4 flex items-start gap-3.5">
              <span
                className={`shrink-0 w-10 h-10 rounded-[10px] flex items-center justify-center ${
                  i === 0 || i === STEPS.length - 1
                    ? 'bg-ink text-white'
                    : 'bg-paper border border-line text-body'
                }`}
                aria-hidden="true"
              >
                <step.icon size={18} />
              </span>
              <div>
                <p className="text-[15px] font-semibold text-ink">
                  <span className="text-mute font-medium mr-1.5">{i + 1}.</span>
                  {step.title}
                </p>
                <p className="mt-0.5 text-[13px] text-body leading-relaxed">{step.body}</p>
              </div>
            </div>
            {i < STEPS.length - 1 && (
              <div className="flex justify-center py-1" aria-hidden="true">
                <ArrowDown size={16} className="text-mute" />
              </div>
            )}
          </li>
        ))}
      </ol>

      {/* Operating principles */}
      <div className="mt-6 bg-surface rounded-card shadow-card border border-line p-6 text-center">
        <p className="text-[12px] font-medium uppercase tracking-wide text-mute">
          Operating principles
        </p>
        <p className="mt-3 text-[17px] font-semibold text-ink leading-relaxed">
          AI extracts. Evidence explains. Rules calculate.
          <br />
          Renter confirms. Human decides.
        </p>
        <p className="mt-3 text-[13px] text-mute">
          ReadyDoor prepares applications, not eligibility decisions.
        </p>
      </div>
    </div>
  );
}
