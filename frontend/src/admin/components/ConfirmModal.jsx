import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({ open, title, message, confirmLabel = 'Delete', danger = true, onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative bg-white dark:bg-[#30352C] rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <button onClick={onCancel} className="absolute top-4 right-4 text-ink-900/40 dark:text-cream-100/40">
          <X size={18} />
        </button>
        <div className={`w-11 h-11 rounded-full flex items-center justify-center mb-4 ${danger ? 'bg-red-500/10 text-red-600' : 'bg-gold-400/15 text-gold-600'}`}>
          <AlertTriangle size={20} />
        </div>
        <h3 className="font-display text-lg font-semibold mb-1.5">{title}</h3>
        <p className="text-[13.5px] text-ink-900/60 dark:text-cream-100/60 mb-6 leading-relaxed">{message}</p>
        <div className="flex items-center gap-2.5 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-[13px] font-semibold text-ink-900/70 dark:text-cream-100/70 hover:bg-forest-900/5 dark:hover:bg-cream-100/10"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 rounded-xl text-[13px] font-semibold text-white disabled:opacity-60 ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-forest-700 hover:bg-forest-800'}`}
          >
            {loading ? 'Please wait…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
