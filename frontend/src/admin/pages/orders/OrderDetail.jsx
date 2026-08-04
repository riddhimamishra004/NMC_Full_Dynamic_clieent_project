import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Printer } from 'lucide-react';
import adminApi from '../../adminApi';
import StatusBadge from '../../components/StatusBadge';
import { inputClass } from '../../components/FormField';

const STATUSES = ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('');
  const [tracking, setTracking] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    adminApi.get(`/orders/${id}`).then((res) => {
      setOrder(res.data);
      setStatus(res.data.status);
      setTracking(res.data.trackingNumber || '');
    }).catch(() => toast.error('Failed to load order'));
  };

  useEffect(() => { load(); }, [id]); // eslint-disable-line

  const updateStatus = async () => {
    setSaving(true);
    try {
      await adminApi.patch(`/orders/${id}/status`, { status, trackingNumber: tracking });
      toast.success('Order status updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (!order) return null;

  return (
    <div>
      <Link to="/admin/orders" className="flex items-center gap-1.5 text-[12.5px] text-ink-900/50 dark:text-cream-100/50 mb-4 hover:text-ink-900 dark:hover:text-cream-50 w-fit">
        <ArrowLeft size={14} /> Back to orders
      </Link>

      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-display text-2xl font-semibold">Order #{String(order._id).slice(-8).toUpperCase()}</h1>
          <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mt-0.5">
            Placed {new Date(order.createdAt).toLocaleString('en-IN')}
          </p>
        </div>
        <a
          href={`${import.meta.env.VITE_API_URL || 'http://localhost:4000/api'}/admin/orders/${id}/invoice`}
          target="_blank" rel="noreferrer"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest-900/5 dark:bg-cream-100/10 text-[12.5px] font-semibold"
        >
          <Printer size={14} /> View Invoice
        </a>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
            <h2 className="font-display font-semibold text-[15px] mb-4">Items</h2>
            <div className="space-y-3">
              {order.items?.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-[13.5px] border-b border-forest-700/5 dark:border-gold-300/5 pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="font-medium">{item.name || item.productId}</p>
                    <p className="text-[11.5px] text-ink-900/40 dark:text-cream-100/40">Qty {item.qty} × ₹{item.price}</p>
                  </div>
                  <span className="font-semibold">₹{(item.qty * item.price).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-forest-700/10 dark:border-gold-300/10 font-display font-semibold text-[16px]">
              <span>Total</span>
              <span>₹{order.totalAmount?.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
            <h2 className="font-display font-semibold text-[15px] mb-3">Shipping Address</h2>
            <p className="text-[13.5px] text-ink-900/70 dark:text-cream-100/70 leading-relaxed">
              {order.shippingAddress ? JSON.stringify(order.shippingAddress) : 'No address on file.'}
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
            <h2 className="font-display font-semibold text-[15px] mb-3">Customer</h2>
            <p className="text-[13.5px] font-medium">{order.userId?.name}</p>
            <p className="text-[12.5px] text-ink-900/50 dark:text-cream-100/50">{order.userId?.mobile}</p>
            <p className="text-[12.5px] text-ink-900/50 dark:text-cream-100/50">{order.userId?.email}</p>
          </div>

          <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
            <h2 className="font-display font-semibold text-[15px] mb-3">Status</h2>
            <div className="flex items-center gap-2 mb-3">
              <StatusBadge status={order.status} />
              <StatusBadge status={order.paymentStatus} />
            </div>
            <label className="block text-[12px] font-semibold mb-1.5 text-ink-900/70 dark:text-cream-100/70">Update Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass + ' mb-3'}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <label className="block text-[12px] font-semibold mb-1.5 text-ink-900/70 dark:text-cream-100/70">Tracking Number</label>
            <input value={tracking} onChange={(e) => setTracking(e.target.value)} className={inputClass + ' mb-4'} />
            <button onClick={updateStatus} disabled={saving} className="w-full py-2.5 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[13px] font-semibold disabled:opacity-60">
              {saving ? 'Saving…' : 'Update Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
