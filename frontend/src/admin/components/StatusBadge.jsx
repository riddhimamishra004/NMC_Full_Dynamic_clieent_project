const styles = {
  active: 'bg-leaf-500/15 text-leaf-600 dark:text-leaf-400',
  inactive: 'bg-ink-900/10 text-ink-900/50 dark:bg-cream-100/10 dark:text-cream-100/50',
  draft: 'bg-gold-400/15 text-gold-600 dark:text-gold-400',
  published: 'bg-leaf-500/15 text-leaf-600 dark:text-leaf-400',
  pending: 'bg-gold-400/15 text-gold-600 dark:text-gold-400',
  placed: 'bg-gold-400/15 text-gold-600 dark:text-gold-400',
  confirmed: 'bg-forest-500/15 text-forest-700 dark:text-leaf-400',
  packed: 'bg-forest-500/15 text-forest-700 dark:text-leaf-400',
  shipped: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  delivered: 'bg-leaf-500/15 text-leaf-600 dark:text-leaf-400',
  cancelled: 'bg-red-500/15 text-red-600 dark:text-red-400',
  returned: 'bg-red-500/15 text-red-600 dark:text-red-400',
  verified: 'bg-leaf-500/15 text-leaf-600 dark:text-leaf-400',
  submitted: 'bg-gold-400/15 text-gold-600 dark:text-gold-400',
  rejected: 'bg-red-500/15 text-red-600 dark:text-red-400',
  paid: 'bg-leaf-500/15 text-leaf-600 dark:text-leaf-400',
  unpaid: 'bg-red-500/15 text-red-600 dark:text-red-400',
};

export default function StatusBadge({ status }) {
  if (!status) return null;
  const cls = styles[status] || 'bg-ink-900/10 text-ink-900/50 dark:bg-cream-100/10 dark:text-cream-100/50';
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize ${cls}`}>
      {status}
    </span>
  );
}
