import { Check } from 'lucide-react';
import type { Stage } from '../lib/types';
import { useSession } from '../context/SessionContext';

const STAGES: { n: Stage; label: string }[] = [
  { n: 1, label: 'Profile' },
  { n: 2, label: 'Understand' },
  { n: 3, label: 'Prepare' },
];

/**
 * Three-stage progress bar directly below the header.
 * Completed = green check circle, active = filled dark circle, upcoming = empty.
 * Completed stages are keyboard-navigable buttons for moving back.
 */
export default function StageProgress() {
  const { stage, setStage } = useSession();

  return (
    <nav aria-label="Application readiness stages" className="bg-surface border-b border-line">
      <ol className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center">
        {STAGES.map(({ n, label }, i) => {
          const completed = n < stage;
          const active = n === stage;
          return (
            <li key={n} className="flex items-center flex-1 last:flex-none">
              <button
                type="button"
                disabled={!completed}
                onClick={() => completed && setStage(n)}
                aria-current={active ? 'step' : undefined}
                aria-label={`Stage ${n}: ${label}${completed ? ' (completed)' : active ? ' (current)' : ' (upcoming)'}`}
                className={`group flex items-center gap-2.5 rounded-btn px-1 py-1 ${
                  completed ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-semibold shrink-0 transition-colors ${
                    completed
                      ? 'bg-confirm text-white'
                      : active
                        ? 'bg-ink text-white'
                        : 'bg-surface border-2 border-line text-mute'
                  }`}
                  aria-hidden="true"
                >
                  {completed ? <Check size={15} strokeWidth={3} /> : n}
                </span>
                <span
                  className={`text-[13px] font-medium hidden sm:inline ${
                    active ? 'text-ink' : completed ? 'text-body group-hover:text-ink' : 'text-mute'
                  }`}
                >
                  {label}
                </span>
              </button>
              {i < STAGES.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`flex-1 h-0.5 mx-3 rounded ${completed ? 'bg-confirm' : 'bg-line'}`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
