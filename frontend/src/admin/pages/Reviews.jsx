import { useState, useEffect, useCallback } from 'react';
import { Star, Check, X, Trash2 } from 'lucide-react';
import adminApi from '../adminApi';

const STATUS_TABS = ['pending', 'approved', 'rejected'];

export default function Reviews() {
  const [status, setStatus] = useState('pending');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    adminApi.get('/reviews', { params: { status } })
      .then((res) => setItems(res.data.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(() => { load(); }, [load]);

  const approve = async (id) => {
    await adminApi.patch(`/reviews/${id}/approve`);
    load();
  };
  const reject = async (id) => {
    await adminApi.patch(`/reviews/${id}/reject`);
    load();
  };
  const remove = async (id) => {
    if (!confirm('Delete this review permanently?')) return;
    await adminApi.delete(`/reviews/${id}`);
    load();
  };

  return (
    <div className="p-6">
      <h1 className="font-display text-2xl font-semibold mb-6">Reviews</h1>

      <div className="flex gap-2 mb-5">
        {STATUS_TABS.map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`px-4 py-2 rounded-full text-sm font-semibold capitalize transition-colors ${
              status === s ? 'bg-forest-700 text-white' : 'bg-forest-900/5 text-ink-900/60'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 text-ink-900/50">Loading…</div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-ink-900/50">No {status} reviews.</div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((r) => (
            <div key={r._id} className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex text-gold-500">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={13} fill={i < r.rating ? 'currentColor' : 'none'} strokeWidth={1.5} />
                      ))}
                    </div>
                    <span className="font-semibold text-sm">{r.name}</span>
                    <span className="text-xs text-ink-900/40">on {r.productId?.name || 'a product'}</span>
                  </div>
                  <p className="text-sm text-ink-900/70">{r.comment}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  {status !== 'approved' && (
                    <button onClick={() => approve(r._id)} className="w-8 h-8 rounded-full bg-forest-700/10 text-forest-700 flex items-center justify-center">
                      <Check size={14} />
                    </button>
                  )}
                  {status !== 'rejected' && (
                    <button onClick={() => reject(r._id)} className="w-8 h-8 rounded-full bg-gold-500/10 text-gold-600 flex items-center justify-center">
                      <X size={14} />
                    </button>
                  )}
                  <button onClick={() => remove(r._id)} className="w-8 h-8 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
