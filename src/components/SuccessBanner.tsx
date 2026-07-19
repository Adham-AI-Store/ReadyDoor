import { CheckCircle2, X } from 'lucide-react';
import { useSession } from '../context/SessionContext';

/**
 * Post-deletion success banner. Auto-dismisses after 4 seconds
 * (timer lives in the session context) and can be closed manually.
 */
export default function SuccessBanner() {
  const { deletedBannerVisible, dismissDeletedBanner } = useSession();

  if (!deletedBannerVisible) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-lg px-4" role="alert">
      <div className="bg-[#F0FDF4] border border-confirm/50 rounded-[10px] shadow-card px-4 py-3 flex items-center gap-3">
        <CheckCircle2 size={19} className="text-confirm shrink-0" aria-hidden="true" />
        <p className="flex-1 text-[13px] font-medium text-[#065F46]">
          Your session has been deleted. No data has been retained.
        </p>
        <button
          type="button"
          onClick={dismissDeletedBanner}
          aria-label="Dismiss notification"
          className="text-[#065F46]/70 hover:text-[#065F46] rounded-btn p-1"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
