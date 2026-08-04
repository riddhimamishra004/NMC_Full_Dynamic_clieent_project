export default function StatCard({ label, value, icon: Icon, tone = 'forest', hint }) {
  const tones = {
    forest: 'bg-forest-700/10 text-forest-700 dark:bg-leaf-500/15 dark:text-leaf-400',
    gold: 'bg-gold-400/15 text-gold-600 dark:text-gold-400',
    red: 'bg-red-500/10 text-red-600 dark:text-red-400',
    blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  };
  return (
    <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tones[tone]}`}>
          {Icon && <Icon size={18} />}
        </div>
      </div>
      <div className="font-display text-2xl font-semibold leading-none">{value}</div>
      <div className="text-[12.5px] text-ink-900/50 dark:text-cream-100/50 mt-1.5">{label}</div>
      {hint && <div className="text-[11px] text-ink-900/35 dark:text-cream-100/35 mt-0.5">{hint}</div>}
    </div>
  );
}
