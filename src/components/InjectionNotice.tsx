import { ShieldAlert, X } from 'lucide-react';
import type { InjectionNotice as InjectionNoticeData } from '../context/SessionContext';
import { useSession } from '../context/SessionContext';

/**
 * Prompt-injection safety notice: shown above extracted fields when a hidden
 * instruction is detected inside an uploaded document. The instruction is
 * marked as untrusted content, quoted as inert data, and never executed.
 */
export default function InjectionNotice({ notice }: { notice: InjectionNoticeData }) {
  const { dismissInjectionNotice } = useSession();

  return (
    <div
      className="bg-[#FFFBEB] border-l-4 border-l-review border border-line rounded-lg p-4"
      role="alert"
    >
      <div className="flex items-start gap-3">
        <ShieldAlert size={20} className="text-review shrink-0 mt-0.5" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-[15px] font-semibold text-[#92400E]">
              Potential document instruction detected. Treated as data, not executed.
            </h3>
            <button
              type="button"
              onClick={() => dismissInjectionNotice(notice.doc)}
              aria-label="Dismiss safety notice"
              className="text-[#92400E]/70 hover:text-[#92400E] rounded-btn p-0.5 shrink-0"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>

          <p className="mt-1.5 text-[12px] font-medium uppercase tracking-wide text-mute">
            Untrusted content — found in {notice.fileName}
          </p>
          <code className="mt-1 block bg-surface/80 border border-[#FCD34D] rounded-md px-3 py-2 text-[13px] text-[#92400E] break-words">
            {notice.snippet}
          </code>

          <p className="mt-2.5 text-[13px] text-body leading-relaxed">
            ReadyDoor treats all text inside documents strictly as data. Hidden instructions are
            marked as untrusted content and never executed — rules come only from the frozen
            2026 corpus, and values come only from the document’s labeled fields. The
            extraction below is unaffected.
          </p>
        </div>
      </div>
    </div>
  );
}
