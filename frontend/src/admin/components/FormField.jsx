export default function FormField({ label, error, className = '', children }) {
  return (
    <div className={`mb-4 ${className}`}>
      {label && <label className="block text-[12.5px] font-semibold mb-1.5 text-ink-900/70 dark:text-cream-100/70">{label}</label>}
      {children}
      {error && <p className="text-[11.5px] text-red-600 mt-1">{error.message || 'This field is required'}</p>}
    </div>
  );
}

export const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-forest-900/5 dark:bg-cream-100/10 text-[13.5px] outline-none focus:ring-1 focus:ring-forest-700/30 dark:focus:ring-leaf-400/40';
