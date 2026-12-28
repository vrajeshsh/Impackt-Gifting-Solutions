'use client';

import { X, AlertTriangle } from 'lucide-react';

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  itemName?: string;
  loading?: boolean;
}

export default function DeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  itemName,
  loading = false,
}: DeleteModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="modal-backdrop absolute inset-0 bg-black/55 backdrop-blur-sm" onClick={onClose} />
      <div className="modal-panel relative bg-white dark:bg-stone-900 rounded-2xl shadow-2xl w-full max-w-md border border-soft-beige/40 dark:border-stone-800 overflow-hidden">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-lg font-display text-charcoal dark:text-ivory">{title}</h3>
          </div>
          <p className="text-sm text-warm-gray dark:text-stone-400 mb-2">
            {description || 'This action cannot be undone. Please confirm to proceed.'}
          </p>
          {itemName && (
            <div className="mt-3 p-3 bg-cream/50 dark:bg-stone-800/50 rounded-lg border border-soft-beige/30 dark:border-stone-700">
              <p className="text-sm text-charcoal dark:text-ivory font-medium truncate">{itemName}</p>
            </div>
          )}
          <div className="flex items-center justify-end gap-3 mt-6">
            <button
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2.5 text-sm font-medium text-charcoal dark:text-ivory hover:bg-cream dark:hover:bg-stone-800 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={loading}
              className="px-5 py-2.5 text-sm font-medium text-ivory bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {loading && (
                <div className="w-4 h-4 border-2 border-ivory border-t-transparent rounded-full animate-spin" />
              )}
              Confirm Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
