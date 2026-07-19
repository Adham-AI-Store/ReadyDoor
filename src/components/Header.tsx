import { useState } from 'react';
import { CircleHelp, DoorOpen, Trash2, Waypoints, X } from 'lucide-react';
import { PROGRAM } from '../lib/rules';
import { useSession } from '../context/SessionContext';

/**
 * Always-visible application header:
 * logo + subtitle (left), program badge (center), help + delete session (right).
 */
export default function Header() {
  const { openDeleteModal, setArchitectureOpen } = useSession();
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-surface border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: brand */}
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="shrink-0 w-9 h-9 rounded-[10px] bg-ink text-white flex items-center justify-center"
              aria-hidden="true"
            >
              <DoorOpen size={19} strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <p className="text-[17px] font-semibold text-ink leading-tight truncate">ReadyDoor</p>
              <p className="text-[12px] text-mute leading-tight truncate">
                Application-Readiness Copilot
              </p>
            </div>
          </div>

          {/* Center: program badge */}
          <div className="hidden md:flex items-center">
            <span className="text-[12px] font-medium uppercase tracking-wide text-mute bg-paper border border-line rounded-badge px-3 py-1.5">
              {PROGRAM.badge}
            </span>
          </div>

          {/* Right: architecture + help + delete session */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setArchitectureOpen(true)}
              aria-label="View system architecture"
              className="h-9 rounded-btn border border-line bg-surface text-mute hover:text-ink hover:bg-paper px-3 flex items-center gap-1.5 transition-colors"
            >
              <Waypoints size={15} aria-hidden="true" />
              <span className="hidden sm:inline text-[13px] font-medium">Architecture</span>
            </button>
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              aria-label="About ReadyDoor"
              className="w-9 h-9 rounded-btn border border-line bg-surface text-mute hover:text-ink hover:bg-paper flex items-center justify-center transition-colors"
            >
              <CircleHelp size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={openDeleteModal}
              className="h-9 rounded-btn border border-missing bg-surface text-missing text-[13px] font-medium px-3 flex items-center gap-1.5 hover:bg-[#FEF2F2] transition-colors"
            >
              <Trash2 size={14} aria-hidden="true" />
              <span className="hidden sm:inline">Delete Session</span>
              <span className="sm:hidden">Delete</span>
            </button>
          </div>
        </div>

        {/* Program badge on small screens */}
        <div className="md:hidden border-t border-line px-4 py-1.5 text-center">
          <span className="text-[11px] font-medium uppercase tracking-wide text-mute">
            {PROGRAM.badge}
          </span>
        </div>
      </header>

      {/* About / help modal */}
      {aboutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-title"
          onClick={() => setAboutOpen(false)}
        >
          <div
            className="bg-surface rounded-card shadow-card max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 id="about-title" className="text-[20px] font-semibold text-ink">
                About ReadyDoor
              </h2>
              <button
                type="button"
                onClick={() => setAboutOpen(false)}
                aria-label="Close"
                className="text-mute hover:text-ink rounded-btn p-1"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 text-[14px] text-body">
              ReadyDoor is an application-readiness copilot for affordable housing. It helps
              renters <strong className="text-ink">prepare, not plead</strong>.
            </p>
            <ul className="mt-4 space-y-2 text-[13px] text-body list-disc pl-5">
              <li>The AI extracts, explains, calculates, and prepares.</li>
              <li>You confirm every extracted value before it is reused.</li>
              <li>Every rule shows its source and effective date.</li>
              <li>Nothing is ever sent anywhere automatically.</li>
              <li>A qualified human always makes the final decision.</li>
            </ul>
            <p className="mt-4 text-[12px] text-mute italic">
              Demonstration MVP — all extraction is simulated locally; no document leaves your
              browser.
            </p>
            <button
              type="button"
              onClick={() => setAboutOpen(false)}
              className="mt-5 w-full h-10 rounded-btn bg-ink text-white text-[14px] font-medium hover:bg-black transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
