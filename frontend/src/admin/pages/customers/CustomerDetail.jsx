import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import adminApi from '../../adminApi';
import StatusBadge from '../../components/StatusBadge';

export default function CustomerDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    adminApi.get(`/customers/${id}`).then((res) => setData(res.data)).catch(() => toast.error('Failed to load customer'));
  }, [id]);

  const toggleStatus = async () => {
    const newStatus = data.user.status === 'active' ? 'inactive' : 'active';
    try {
      const res = await adminApi.patch(`/customers/${id}/status`, { status: newStatus });
      setData((d) => ({ ...d, user: res.data.user }));
      toast.success(`Customer marked ${newStatus}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  if (!data) return null;
  const { user, orders } = data;

  return (
    <div>
      <Link to="/admin/customers" className="flex items-center gap-1.5 text-[12.5px] text-ink-900/50 dark:text-cream-100/50 mb-4 hover:text-ink-900 dark:hover:text-cream-50 w-fit">
        <ArrowLeft size={14} /> Back to customers
      </Link>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
          <div className="w-14 h-14 rounded-full bg-forest-700 dark:bg-leaf-500 flex items-center justify-center text-white dark:text-forest-900 font-display font-semibold text-xl mb-3">
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <h1 className="font-display text-xl font-semibold">{user.name}</h1>
          <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50">{user.mobile}</p>
          <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mb-3">{user.email}</p>
          <StatusBadge status={user.status} />
          <button onClick={toggleStatus} className="w-full mt-4 py-2 rounded-xl bg-forest-900/5 dark:bg-cream-100/10 text-[12.5px] font-semibold">
            Mark as {user.status === 'active' ? 'Inactive' : 'Active'}
          </button>
        </div>

        <div className="lg:col-span-2 bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
          <h2 className="font-display font-semibold text-[15px] mb-4">Order History ({orders.length})</h2>
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o._id} className="flex items-center justify-between text-[13.5px] border-b border-forest-700/5 dark:border-gold-300/5 pb-3 last:border-0">
                <div>
                  <p className="font-medium">#{String(o._id).slice(-8).toUpperCase()}</p>
                  <p className="text-[11.5px] text-ink-900/40 dark:text-cream-100/40">{new Date(o.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">₹{o.totalAmount?.toLocaleString('en-IN')}</p>
                  <StatusBadge status={o.status} />
                </div>
              </div>
            ))}
            {orders.length === 0 && <p className="text-[12.5px] text-ink-900/40 dark:text-cream-100/40">No orders yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
