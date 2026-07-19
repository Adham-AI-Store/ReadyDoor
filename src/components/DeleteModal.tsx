import { useEffect, useRef } from 'react';
import { Trash2 } from 'lucide-react';
import { useSession } from '../context/SessionContext';

/**
 * Session deletion confirmation modal. Focus is moved inside on open,
 * Escape cancels, and the overlay click cancels.
 */
export default function DeleteModal() {
  const { deleteModalOpen, closeDeleteModal, confirmDeleteSession } = useSession();
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!deleteModalOpen) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDeleteModal();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [deleteModalOpen, closeDeleteModal]);

  if (!deleteModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="presentation"
      onClick={closeDeleteModal}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        aria-describedby="delete-body"
        className="bg-surface rounded-card shadow-card max-w-md w-full p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mx-auto w-12 h-12 rounded-full bg-[#FEE2E2] flex items-center justify-center"
          aria-hidden="true"
        >
          <Trash2 size={22} className="text-missing" />
        </div>

        <h2 id="delete-title" className="mt-4 text-center text-[20px] font-semibold text-ink">
          Delete Your Session?
        </h2>
        <p id="delete-body" className="mt-2 text-center text-[14px] text-mute leading-relaxed">
          This will permanently delete all uploaded documents, confirmed fields, and generated
          packets. This cannot be undone.
        </p>

        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={confirmDeleteSession}
            className="w-full h-11 rounded-btn bg-missing text-white text-[14px] font-semibold hover:bg-[#DC2626] transition-colors"
          >
            Yes, Delete Everything
          </button>
          <button
            type="button"
            ref={cancelRef}
            onClick={closeDeleteModal}
            className="w-full h-11 rounded-btn bg-[#F3F4F6] text-body text-[14px] font-medium hover:bg-line transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
