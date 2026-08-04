import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, MapPin, CheckCircle2, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function Checkout() {
  const { items, subtotal, clearCart, removeFromCart } = useCart();
  const { token, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !token) {
      navigate('/login?redirect=/checkout', { replace: true });
    }
  }, [authLoading, token, navigate]);

  useEffect(() => {
    if (!token) return;
    api.get('/addresses').then((res) => {
      const list = res.data.addresses || [];
      setSavedAddresses(list);
      const def = list.find((a) => a.isDefault) || list[0];
      if (def) {
        setSelectedAddressId(def._id);
        setAddress({ name: def.name, mobile: def.mobile, line: def.line, city: def.city, pincode: def.pincode });
      } else {
        setAddingNewAddress(true);
      }
    }).catch(() => { });
  }, [token]);

  const selectSavedAddress = (a) => {
    setSelectedAddressId(a._id);
    setAddingNewAddress(false);
    setAddress({ name: a.name, mobile: a.mobile, line: a.line, city: a.city, pincode: a.pincode });
  };

  const [address, setAddress] = useState({ name: '', mobile: '', line: '', city: '', pincode: '' });
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [addingNewAddress, setAddingNewAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('online');
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [placedOrderId, setPlacedOrderId] = useState(null);

  const shipping = (subtotal - discountAmount) > 999 || subtotal === 0 ? 0 : 49;
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const total = Math.max(subtotal + shipping + tax - discountAmount, 0);

  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const applyCoupon = async () => {
    const code = couponCode.trim();
    if (!code) return;
    setApplyingCoupon(true);
    setCouponMsg('');
    try {
      const { data } = await api.post('/coupons/apply', { code, subtotal });
      setDiscountAmount(data.discountAmount);
      setCouponMsg(data.message);
    } catch (err) {
      setDiscountAmount(0);
      setCouponMsg(err.response?.data?.message || 'Invalid coupon code.');
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (!address.name || !address.mobile || !address.line || !address.city || !address.pincode) {
      setError('Please fill in all shipping details.');
      return;
    }

    setPlacing(true);
    try {
      if (addingNewAddress && document.getElementById('saveAddr')?.checked) {
        api.post('/addresses', address).catch(() => { }); // best-effort, don't block checkout
      }
      const orderPayload = {
        address,
        paymentMethod,
        couponCode: couponCode.trim() || undefined,
        discountAmount,
        items: items.map((i) => ({ productId: i._id, qty: i.qty })),
      };
      const { data } = await api.post('/orders', orderPayload);
      const orderId = data.orderId;

      if (paymentMethod === 'cod') {
        clearCart();
        setPlacedOrderId(orderId);
        setPlacing(false);
        return;
      }

      // Online payment via Razorpay
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        setError('Could not load Razorpay checkout. Please check your connection.');
        setPlacing(false);
        return;
      }

      const { data: rp } = await api.post('/payment/create-order', { orderId });

      const rzp = new window.Razorpay({
        key: rp.keyId,
        amount: rp.amount,
        currency: rp.currency,
        name: 'NMC — Unani | Ayurveda | Agro',
        description: 'Order payment',
        order_id: rp.razorpayOrderId,
        prefill: { name: address.name, contact: address.mobile },
        theme: { color: '#2f4a35' },
        handler: async (response) => {
          try {
            await api.post('/payment/verify', {
              orderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            clearCart();
            setPlacedOrderId(orderId);
          } catch {
            setError('Payment verification failed. If money was deducted, contact support with your order ID.');
          } finally {
            setPlacing(false);
          }
        },
        modal: {
          ondismiss: () => setPlacing(false),
        },
      });
      rzp.on('payment.failed', () => {
        setError('Payment failed. Please try again or choose Cash on Delivery.');
        setPlacing(false);
      });
      rzp.open();
    } catch (err) {
      const missingIds = err.response?.data?.missingProductIds;
      if (missingIds?.length) {
        missingIds.forEach((id) => removeFromCart(id));
        setError('Some items in your cart were removed because they\'re no longer available. Please review your cart and place the order again.');
      } else {
        setError(err.response?.data?.message || 'Could not place order. Please try again.');
      }
      setPlacing(false);
    }
  };

  if (authLoading || !token) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center text-ink-900/50 dark:text-cream-100/50">
        Checking your session…
      </div>
    );
  }

  if (items.length === 0 && !placedOrderId) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold mb-3">Your cart is empty</h1>
        <p className="text-ink-900/60 dark:text-cream-100/60 mb-6">Add a few products before checking out.</p>
        <Link to="/shop" className="bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 font-bold px-6 py-3 rounded-full">
          Browse products
        </Link>
      </div>
    );
  }

  if (placedOrderId) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <CheckCircle2 size={56} className="mx-auto text-leaf-500 mb-5" />
        <h1 className="font-display text-2xl font-semibold mb-3">Order placed successfully!</h1>
        <p className="text-ink-900/60 dark:text-cream-100/60 mb-2">
          Order ID: <span className="font-mono">{placedOrderId}</span>
        </p>
        <p className="text-ink-900/60 dark:text-cream-100/60 mb-6">
          Your order has been confirmed and dispatch will begin shortly from the nearest warehouse.
        </p>
        <div className="flex gap-3 justify-center">
          <Link to="/profile?tab=orders" className="border-2 border-forest-700 dark:border-leaf-500 text-forest-700 dark:text-leaf-400 font-bold px-6 py-3 rounded-full">
            View my orders
          </Link>
          <Link to="/shop" className="bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 font-bold px-6 py-3 rounded-full">
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 grid lg:grid-cols-[1.4fr_1fr] gap-10">
      <form onSubmit={handlePlaceOrder}>
        <h1 className="font-display text-2xl font-semibold mb-6">Checkout</h1>

        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-6 mb-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 font-semibold">
              <MapPin size={17} className="text-forest-700 dark:text-leaf-400" /> Shipping address
            </div>
            {savedAddresses.length > 0 && (
              <button type="button" onClick={() => { setAddingNewAddress(true); setSelectedAddressId(null); setAddress({ name: '', mobile: '', line: '', city: '', pincode: '' }); }} className="text-xs font-semibold text-forest-700 dark:text-leaf-400">
                + Add new address
              </button>
            )}
          </div>

          {savedAddresses.length > 0 && !addingNewAddress && (
            <div className="grid sm:grid-cols-2 gap-3 mb-2">
              {savedAddresses.map((a) => (
                <button
                  type="button"
                  key={a._id}
                  onClick={() => selectSavedAddress(a)}
                  className={`text-left rounded-xl p-4 border transition-colors ${selectedAddressId === a._id ? 'border-forest-700 dark:border-leaf-400 bg-forest-900/5 dark:bg-cream-100/5' : 'border-forest-700/10 dark:border-gold-300/10'
                    }`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wide text-forest-700 dark:text-leaf-400 mb-1">{a.label}{a.isDefault ? ' · Default' : ''}</div>
                  <div className="font-semibold text-sm">{a.name}</div>
                  <div className="text-xs text-ink-900/60 dark:text-cream-100/60 mt-1">{a.line}, {a.city} - {a.pincode}</div>
                </button>
              ))}
            </div>
          )}

          {addingNewAddress && (
            <div className="grid sm:grid-cols-2 gap-4">
              <input required placeholder="Full name" value={address.name}
                onChange={(e) => setAddress((a) => ({ ...a, name: e.target.value }))} className="input" />
              <input required placeholder="Mobile number" value={address.mobile}
                onChange={(e) => setAddress((a) => ({ ...a, mobile: e.target.value }))} className="input" />
              <input required placeholder="Address line" value={address.line}
                onChange={(e) => setAddress((a) => ({ ...a, line: e.target.value }))} className="input sm:col-span-2" />
              <input required placeholder="City" value={address.city}
                onChange={(e) => setAddress((a) => ({ ...a, city: e.target.value }))} className="input" />
              <input required placeholder="Pincode" value={address.pincode}
                onChange={(e) => setAddress((a) => ({ ...a, pincode: e.target.value }))} className="input" />
              <label className="sm:col-span-2 flex items-center gap-2 text-xs text-ink-900/60 dark:text-cream-100/60">
                <input type="checkbox" id="saveAddr" defaultChecked className="accent-forest-700" />
                Save this address for future orders
              </label>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-6 mb-5">
          <div className="flex items-center gap-2 font-semibold mb-4">
            <Tag size={17} className="text-forest-700 dark:text-leaf-400" /> Coupon code
          </div>
          <div className="flex gap-3">
            <input
              placeholder="Enter coupon code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="input flex-1"
            />
            <button type="button" onClick={applyCoupon} disabled={applyingCoupon} className="px-5 py-3 rounded-xl bg-forest-800 text-white text-sm font-semibold disabled:opacity-60">
              {applyingCoupon ? 'Applying…' : 'Apply'}
            </button>
          </div>
          {couponMsg && <p className="text-xs mt-2 text-ink-900/60 dark:text-cream-100/60">{couponMsg}</p>}
        </div>

        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-6">
          <div className="flex items-center gap-2 font-semibold mb-4">
            <CreditCard size={17} className="text-forest-700 dark:text-leaf-400" /> Payment method
          </div>
          <div className="flex flex-col gap-3 text-sm">
            <label className="flex items-center gap-3 border border-forest-700/10 dark:border-gold-300/10 rounded-xl px-4 py-3 cursor-pointer">
              <input type="radio" name="pay" checked={paymentMethod === 'online'} onChange={() => setPaymentMethod('online')} />
              Razorpay / UPI / Cards
            </label>
            <label className="flex items-center gap-3 border border-forest-700/10 dark:border-gold-300/10 rounded-xl px-4 py-3 cursor-pointer">
              <input type="radio" name="pay" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
              Cash on Delivery
            </label>
          </div>
        </div>

        {error && <div className="mt-4 text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3">{error}</div>}

        <button
          type="submit"
          disabled={placing}
          className="w-full mt-6 bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 font-bold py-4 rounded-full hover:bg-forest-800 dark:hover:bg-leaf-400 transition-colors disabled:opacity-60"
        >
          {placing ? 'Processing…' : `Place order — ₹${total}`}
        </button>
      </form>

      <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-6 h-fit">
        <h3 className="font-display text-lg font-semibold mb-5">Order summary</h3>
        <div className="flex flex-col gap-3 mb-5">
          {items.map((i) => (
            <div key={i._id || i.id} className="flex justify-between text-sm">
              <span className="text-ink-900/70 dark:text-cream-100/70">
                {i.name || i.title} × {i.qty}
              </span>
              <span className="font-semibold">₹{i.price * i.qty}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-forest-700/10 dark:border-gold-300/10 pt-4 flex flex-col gap-2 text-sm">
          <div className="flex justify-between text-ink-900/60 dark:text-cream-100/60">
            <span>Subtotal</span><span>₹{subtotal}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-forest-700 dark:text-leaf-400">
              <span>Discount</span><span>−₹{discountAmount}</span>
            </div>
          )}
          <div className="flex justify-between text-ink-900/60 dark:text-cream-100/60">
            <span>GST (5%)</span><span>₹{tax}</span>
          </div>
          <div className="flex justify-between text-ink-900/60 dark:text-cream-100/60">
            <span>Shipping</span><span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
          </div>
          <div className="flex justify-between font-display text-lg font-semibold pt-2 border-t border-forest-700/10 dark:border-gold-300/10 mt-1">
            <span>Total</span><span>₹{total}</span>
          </div>
        </div>
      </div>
    </div>
  );
}