import { X } from 'lucide-react';

export default function Drawer({ open, title, onClose, children, width = 'max-w-lg' }) {
  return (
    <div
      className={`fixed inset-0 z-[90] transition-opacity ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
    >
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div
        className={`absolute right-0 top-0 h-full w-full ${width} bg-cream-50 dark:bg-[#1B2117] shadow-2xl transition-transform duration-300 flex flex-col ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="h-16 shrink-0 flex items-center justify-between px-6 border-b border-forest-700/10 dark:border-gold-300/10">
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="text-ink-900/50 dark:text-cream-100/50 hover:text-ink-900 dark:hover:text-cream-50">
            <X size={19} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
      </div>
    </div>
  );
}
