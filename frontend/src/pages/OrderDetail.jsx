import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Package, MapPin, CreditCard, XCircle, Download, CheckCircle2, Truck, Box, ClipboardCheck,
} from 'lucide-react';
import api from '../api';
import { statusLabel, statusColor, TIMELINE_STEPS } from '../utils/orderStatus';

const STEP_ICONS = { placed: ClipboardCheck, confirmed: CheckCircle2, packed: Box, shipped: Truck, delivered: Package };

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    api.get(`/orders/${id}`)
      .then((res) => setOrder(res.data.order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const handleCancel = async () => {
    if (!confirm('Cancel this order? This cannot be undone.')) return;
    setCancelling(true);
    setError('');
    try {
      await api.patch(`/orders/${id}/cancel`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel this order.');
    } finally {
      setCancelling(false);
    }
  };

  const handleInvoice = async () => {
    try {
      const { data } = await api.get(`/orders/${id}/invoice`);
      const win = window.open('', '_blank');
      win.document.write(`
        <html><head><title>${data.invoiceNumber}</title>
        <style>body{font-family:sans-serif;padding:40px;color:#222} table{width:100%;border-collapse:collapse;margin-top:20px} td,th{padding:8px;border-bottom:1px solid #ddd;text-align:left} h1{font-size:20px}</style>
        </head><body>
        <h1>NMC — Invoice ${data.invoiceNumber}</h1>
        <p>Date: ${new Date(data.date).toLocaleDateString('en-IN')}</p>
        <p>Customer: ${data.customer?.name || ''} (${data.customer?.mobile || ''})</p>
        <p>Shipping to: ${data.shippingAddress?.line || ''}, ${data.shippingAddress?.city || ''} - ${data.shippingAddress?.pincode || ''}</p>
        <table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>
        ${data.items.map((i) => `<tr><td>${i.name}</td><td>${i.quantity}</td><td>₹${i.price}</td><td>₹${i.price * i.quantity}</td></tr>`).join('')}
        </tbody></table>
        <p style="margin-top:20px">Subtotal: ₹${data.subtotal || 0}<br/>Shipping: ₹${data.shippingCharge || 0}<br/>Tax: ₹${data.taxAmount || 0}<br/>Discount: -₹${data.discountAmount || 0}<br/>
        <b style="font-size:16px">Total: ₹${data.totalAmount}</b></p>
        <p>Payment: ${data.paymentMethod} (${data.paymentStatus})</p>
        </body></html>
      `);
      win.document.close();
      win.print();
    } catch {
      alert('Could not generate invoice.');
    }
  };

  if (loading) {
    return <div className="max-w-4xl mx-auto px-6 py-24 text-center text-ink-900/50 dark:text-cream-100/50">Loading order…</div>;
  }
  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center">
        <p className="text-ink-900/50 dark:text-cream-100/50 mb-4">Order not found.</p>
        <Link to="/profile?tab=orders" className="text-forest-700 dark:text-leaf-400 font-semibold underline">Back to orders</Link>
      </div>
    );
  }

  const canCancel = ['placed', 'confirmed', 'packed'].includes(order.status);
  const isCancelledOrReturned = ['cancelled', 'returned'].includes(order.status);
  const currentStepIndex = TIMELINE_STEPS.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <button onClick={() => navigate(-1)} className="text-sm text-ink-900/50 dark:text-cream-100/50 hover:text-forest-700 mb-6">
        ← Back
      </button>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <div>
          <h1 className="font-display text-2xl font-semibold">Order #{order._id.slice(-8).toUpperCase()}</h1>
          <p className="text-sm text-ink-900/50 dark:text-cream-100/50 mt-1">
            Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <span className={`text-sm font-semibold px-3.5 py-1.5 rounded-full capitalize ${statusColor(order.status)}`}>
          {statusLabel(order.status)}
        </span>
      </div>

      {/* Tracking timeline */}
      {!isCancelledOrReturned && (
        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-6 mb-6 overflow-x-auto">
          <div className="flex items-center min-w-[560px]">
            {TIMELINE_STEPS.map((step, i) => {
              const Icon = STEP_ICONS[step];
              const done = i <= currentStepIndex;
              return (
                <div key={step} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center gap-2">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      done ? 'bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900' : 'bg-forest-900/5 dark:bg-cream-100/10 text-ink-900/30 dark:text-cream-100/30'
                    }`}>
                      <Icon size={16} />
                    </div>
                    <span className={`text-[11px] font-medium whitespace-nowrap ${done ? 'text-ink-900 dark:text-cream-50' : 'text-ink-900/40 dark:text-cream-100/40'}`}>
                      {statusLabel(step)}
                    </span>
                  </div>
                  {i < TIMELINE_STEPS.length - 1 && (
                    <div className={`h-0.5 flex-1 mx-2 ${i < currentStepIndex ? 'bg-forest-700 dark:bg-leaf-500' : 'bg-forest-900/10 dark:bg-cream-100/10'}`} />
                  )}
                </div>
              );
            })}
          </div>
          {order.trackingNumber && (
            <p className="text-xs text-ink-900/50 dark:text-cream-100/50 mt-4">
              Tracking number: <span className="font-mono">{order.trackingNumber}</span>
            </p>
          )}
        </div>
      )}

      {isCancelledOrReturned && (
        <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-5 mb-6 flex items-center gap-3">
          <XCircle size={20} className="text-red-500 shrink-0" />
          <p className="text-sm text-red-500 font-medium">This order was {order.status}.</p>
        </div>
      )}

      {/* Items */}
      <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-6 mb-6">
        <h2 className="font-display font-semibold mb-4 flex items-center gap-2"><Package size={16} /> Items</h2>
        <div className="flex flex-col gap-3">
          {order.items.map((item, i) => (
            <div key={i} className="flex justify-between items-center text-sm border-b border-forest-700/5 dark:border-gold-300/5 last:border-0 pb-3 last:pb-0">
              <div>
                <div className="font-medium">{item.name}</div>
                <div className="text-ink-900/50 dark:text-cream-100/50 text-xs">Qty: {item.quantity} × ₹{item.price}</div>
              </div>
              <div className="font-semibold">₹{item.price * item.quantity}</div>
            </div>
          ))}
        </div>
        <div className="border-t border-forest-700/10 dark:border-gold-300/10 mt-4 pt-4 flex flex-col gap-1.5 text-sm">
          <div className="flex justify-between text-ink-900/60 dark:text-cream-100/60"><span>Subtotal</span><span>₹{order.subtotal}</span></div>
          {order.discountAmount > 0 && <div className="flex justify-between text-forest-700 dark:text-leaf-400"><span>Discount</span><span>-₹{order.discountAmount}</span></div>}
          <div className="flex justify-between text-ink-900/60 dark:text-cream-100/60"><span>Shipping</span><span>{order.shippingCharge === 0 ? 'Free' : `₹${order.shippingCharge}`}</span></div>
          <div className="flex justify-between text-ink-900/60 dark:text-cream-100/60"><span>Tax</span><span>₹{order.taxAmount}</span></div>
          <div className="flex justify-between font-display text-lg font-semibold pt-2 border-t border-forest-700/10 dark:border-gold-300/10 mt-1">
            <span>Total</span><span>₹{order.totalAmount}</span>
          </div>
        </div>
      </div>

      {/* Address + Payment */}
      <div className="grid sm:grid-cols-2 gap-6 mb-6">
        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-6">
          <h2 className="font-display font-semibold mb-3 flex items-center gap-2"><MapPin size={16} /> Delivery Address</h2>
          <p className="text-sm text-ink-900/70 dark:text-cream-100/70 leading-relaxed">
            {order.shippingAddress?.name}<br />
            {order.shippingAddress?.line}, {order.shippingAddress?.city}<br />
            {order.shippingAddress?.pincode}<br />
            {order.shippingAddress?.mobile}
          </p>
        </div>
        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-6">
          <h2 className="font-display font-semibold mb-3 flex items-center gap-2"><CreditCard size={16} /> Payment</h2>
          <p className="text-sm text-ink-900/70 dark:text-cream-100/70">
            Method: <span className="capitalize font-medium">{order.paymentMethod}</span><br />
            Status: <span className="capitalize font-medium">{order.paymentStatus}</span>
          </p>
        </div>
      </div>

      {error && <div className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3 mb-4">{error}</div>}

      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleInvoice}
          className="flex items-center gap-2 border-2 border-forest-700 dark:border-leaf-500 text-forest-700 dark:text-leaf-400 font-semibold px-5 py-3 rounded-full text-sm hover:bg-forest-700 hover:text-white dark:hover:bg-leaf-500 dark:hover:text-forest-900 transition-colors"
        >
          <Download size={15} /> Download Invoice
        </button>
        {canCancel && (
          <button
            onClick={handleCancel}
            disabled={cancelling}
            className="flex items-center gap-2 border-2 border-red-500 text-red-500 font-semibold px-5 py-3 rounded-full text-sm hover:bg-red-500 hover:text-white transition-colors disabled:opacity-50"
          >
            <XCircle size={15} /> {cancelling ? 'Cancelling…' : 'Cancel Order'}
          </button>
        )}
      </div>
    </div>
  );
}
