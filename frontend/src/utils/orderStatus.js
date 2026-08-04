// Maps the backend's existing status enum (placed/confirmed/packed/shipped/
// delivered/cancelled/returned) to friendly customer-facing labels, without
// changing the database schema or admin logic that already relies on these
// raw values.

export const STATUS_LABELS = {
  placed: 'Pending',
  confirmed: 'Confirmed',
  packed: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

export const STATUS_COLORS = {
  placed: 'bg-gold-500/10 text-gold-600 dark:text-gold-300',
  confirmed: 'bg-blue-500/10 text-blue-500',
  packed: 'bg-blue-500/10 text-blue-500',
  shipped: 'bg-purple-500/10 text-purple-500',
  delivered: 'bg-green-500/10 text-green-600',
  cancelled: 'bg-red-500/10 text-red-500',
  returned: 'bg-red-500/10 text-red-500',
};

// Linear happy-path used to render a progress timeline.
export const TIMELINE_STEPS = ['placed', 'confirmed', 'packed', 'shipped', 'delivered'];

export function statusLabel(status) {
  return STATUS_LABELS[status] || status;
}

export function statusColor(status) {
  return STATUS_COLORS[status] || 'bg-forest-900/10 text-ink-900/60';
}
