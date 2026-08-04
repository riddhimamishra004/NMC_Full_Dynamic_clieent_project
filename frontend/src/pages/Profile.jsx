import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  User, Heart, Package, LogOut, Trash2, ShoppingCart, LayoutDashboard, MapPin,
  Plus, Pencil, Star, Camera, Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { statusLabel, statusColor } from '../utils/orderStatus';
import api from '../api';

const TABS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'profile', label: 'My Profile', icon: User },
  { key: 'orders', label: 'My Orders', icon: Package },
  { key: 'addresses', label: 'Addresses', icon: MapPin },
  { key: 'wishlist', label: 'Wishlist', icon: Heart },
];

export default function Profile() {
  const { user, logout, updateUser } = useAuth();
  const { items: wishlistItems, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const activeTab = params.get('tab') || 'dashboard';

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    setOrdersLoading(true);
    api.get('/orders')
      .then((res) => setOrders(res.data.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setOrdersLoading(false));
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="font-display text-2xl md:text-3xl font-semibold">
          Hi{user?.name ? `, ${user.name.split(' ')[0]}` : ''} 👋
        </h1>
        <p className="text-ink-900/60 dark:text-cream-100/60 text-sm mt-1.5">
          Manage your profile, orders, addresses, and wishlist.
        </p>
      </div>

      <div className="grid lg:grid-cols-[220px_1fr] gap-8">
        <div className="flex lg:flex-col gap-2 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setParams(t.key === 'dashboard' ? {} : { tab: t.key })}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                activeTab === t.key
                  ? 'bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900'
                  : 'text-ink-900/70 dark:text-cream-100/70 hover:bg-forest-900/5 dark:hover:bg-cream-100/10'
              }`}
            >
              <t.icon size={16} /> {t.label}
            </button>
          ))}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-500/10 transition-colors mt-2 lg:mt-4 whitespace-nowrap"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>

        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-6 md:p-8 min-h-[320px]">
          {activeTab === 'dashboard' && (
            <DashboardTab user={user} orders={orders} loading={ordersLoading} wishlistCount={wishlistItems.length} setParams={setParams} />
          )}
          {activeTab === 'profile' && <ProfileTab user={user} updateUser={updateUser} />}
          {activeTab === 'orders' && <OrdersTab orders={orders} loading={ordersLoading} />}
          {activeTab === 'addresses' && <AddressesTab />}
          {activeTab === 'wishlist' && (
            <WishlistTab items={wishlistItems} removeFromWishlist={removeFromWishlist} addToCart={addToCart} />
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------- Dashboard ----------------

function DashboardTab({ user, orders, loading, wishlistCount, setParams }) {
  const recent = orders.slice(0, 3);
  return (
    <div>
      <h2 className="font-display text-xl font-semibold mb-1">Welcome back, {user?.name?.split(' ')[0] || 'there'}!</h2>
      <p className="text-sm text-ink-900/50 dark:text-cream-100/50 mb-6">Here's a quick look at your account.</p>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <SummaryCard label="Total Orders" value={orders.length} />
        <SummaryCard label="Wishlist Items" value={wishlistCount} />
        <SummaryCard label="Account Status" value={user?.status === 'active' ? 'Active' : 'Pending'} />
      </div>

      <div className="flex flex-wrap gap-3 mb-8">
        <QuickAction label="Track Orders" onClick={() => setParams({ tab: 'orders' })} />
        <QuickAction label="Edit Profile" onClick={() => setParams({ tab: 'profile' })} />
        <QuickAction label="Manage Addresses" onClick={() => setParams({ tab: 'addresses' })} />
        <Link to="/shop" className="text-sm font-semibold px-4 py-2.5 rounded-full bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900">
          Continue Shopping
        </Link>
      </div>

      <h3 className="font-display font-semibold mb-3">Recent Orders</h3>
      {loading ? (
        <p className="text-sm text-ink-900/50 dark:text-cream-100/50">Loading…</p>
      ) : recent.length === 0 ? (
        <p className="text-sm text-ink-900/50 dark:text-cream-100/50">No orders yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {recent.map((o) => (
            <Link
              key={o._id}
              to={`/orders/${o._id}`}
              className="flex items-center justify-between border border-forest-700/10 dark:border-gold-300/10 rounded-xl p-4 hover:border-forest-700/30 dark:hover:border-leaf-400/30 transition-colors"
            >
              <div>
                <div className="font-mono text-xs text-ink-900/50 dark:text-cream-100/50">#{o._id.slice(-8).toUpperCase()}</div>
                <div className="text-sm mt-0.5">{o.items?.length || 0} item{o.items?.length === 1 ? '' : 's'} · ₹{o.totalAmount}</div>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColor(o.status)}`}>{statusLabel(o.status)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value }) {
  return (
    <div className="border border-forest-700/10 dark:border-gold-300/10 rounded-xl p-4 text-center">
      <div className="font-display text-2xl font-semibold text-forest-700 dark:text-leaf-400">{value}</div>
      <div className="text-[11px] uppercase tracking-wide text-ink-900/40 dark:text-cream-100/40 mt-1">{label}</div>
    </div>
  );
}

function QuickAction({ label, onClick }) {
  return (
    <button onClick={onClick} className="text-sm font-semibold px-4 py-2.5 rounded-full border border-forest-700/15 dark:border-gold-300/20 hover:bg-forest-900/5 dark:hover:bg-cream-100/10 transition-colors">
      {label}
    </button>
  );
}

// ---------------- Profile (editable) ----------------

function ProfileTab({ user, updateUser }) {
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', mobile: user?.mobile || '' });
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState('');

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/upload/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setAvatar(data.url);
    } catch {
      setMsg('Avatar upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      const { data } = await api.put('/auth/profile', { ...form, avatar });
      updateUser(data.user);
      setMsg('Profile updated successfully.');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPwMsg('');
    if (pw.newPassword !== pw.confirm) {
      setPwMsg('New passwords do not match.');
      return;
    }
    setPwSaving(true);
    try {
      await api.put('/auth/change-password', { currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      setPwMsg('Password changed successfully.');
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setPwMsg(err.response?.data?.message || 'Could not change password.');
    } finally {
      setPwSaving(false);
    }
  };

  const inputClass = 'w-full bg-cream-100/60 dark:bg-white/5 border border-forest-700/10 dark:border-gold-300/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-gold-400';

  return (
    <div>
      <h2 className="font-display text-xl font-semibold mb-6">Profile details</h2>

      <div className="flex items-center gap-4 mb-6">
        <div className="relative w-20 h-20 rounded-full overflow-hidden bg-forest-900/10 flex items-center justify-center shrink-0">
          {avatar ? <img src={avatar} alt="" className="w-full h-full object-cover" /> : <User size={28} className="text-ink-900/30" />}
          <label className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
            {uploading ? <Loader2 size={16} className="animate-spin text-white" /> : <Camera size={16} className="text-white" />}
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </label>
        </div>
        <div>
          <div className="font-semibold">{user?.name}</div>
          <div className="text-xs text-ink-900/40 dark:text-cream-100/40 capitalize">{user?.role}</div>
        </div>
      </div>

      <form onSubmit={saveProfile} className="grid sm:grid-cols-2 gap-4 mb-4">
        <input className={inputClass} placeholder="Full name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        <input className={inputClass} placeholder="Mobile number" value={form.mobile} onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value }))} />
        <input className={`${inputClass} sm:col-span-2`} placeholder="Email address" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
        {msg && <div className="sm:col-span-2 text-sm text-forest-700 dark:text-leaf-400">{msg}</div>}
        <button type="submit" disabled={saving} className="sm:col-span-2 bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 font-semibold py-3 rounded-full text-sm disabled:opacity-60">
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>

      <div className="border-t border-forest-700/10 dark:border-gold-300/10 mt-8 pt-6">
        <h3 className="font-display font-semibold mb-4">Change password</h3>
        <form onSubmit={savePassword} className="grid sm:grid-cols-2 gap-4">
          <input className={`${inputClass} sm:col-span-2`} type="password" placeholder="Current password" value={pw.currentPassword} onChange={(e) => setPw((p) => ({ ...p, currentPassword: e.target.value }))} />
          <input className={inputClass} type="password" placeholder="New password" value={pw.newPassword} onChange={(e) => setPw((p) => ({ ...p, newPassword: e.target.value }))} />
          <input className={inputClass} type="password" placeholder="Confirm new password" value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} />
          {pwMsg && <div className="sm:col-span-2 text-sm text-forest-700 dark:text-leaf-400">{pwMsg}</div>}
          <button type="submit" disabled={pwSaving} className="sm:col-span-2 border-2 border-forest-700 dark:border-leaf-500 text-forest-700 dark:text-leaf-400 font-semibold py-3 rounded-full text-sm disabled:opacity-60">
            {pwSaving ? 'Updating…' : 'Change password'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ---------------- Orders ----------------

function OrdersTab({ orders, loading }) {
  return (
    <div>
      <h2 className="font-display text-xl font-semibold mb-6">My orders</h2>
      {loading ? (
        <p className="text-ink-900/50 dark:text-cream-100/50">Loading orders…</p>
      ) : orders.length === 0 ? (
        <div className="text-center py-10">
          <Package size={36} className="mx-auto mb-3 text-ink-900/30 dark:text-cream-100/30" />
          <p className="text-ink-900/50 dark:text-cream-100/50 mb-4">You haven't placed any orders yet.</p>
          <Link to="/shop" className="bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 font-semibold px-5 py-2.5 rounded-full text-sm">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((o) => (
            <Link
              key={o._id}
              to={`/orders/${o._id}`}
              className="block border border-forest-700/10 dark:border-gold-300/10 rounded-xl p-4 hover:border-forest-700/30 dark:hover:border-leaf-400/30 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs text-ink-900/50 dark:text-cream-100/50">#{o._id.slice(-8).toUpperCase()}</span>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColor(o.status)}`}>
                  {statusLabel(o.status)}
                </span>
              </div>
              <div className="text-sm text-ink-900/70 dark:text-cream-100/70 mb-1">
                {o.items?.length || 0} item{o.items?.length === 1 ? '' : 's'} · ₹{o.totalAmount}
              </div>
              <div className="text-xs text-ink-900/40 dark:text-cream-100/40">
                {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                {' · '}Payment: {o.paymentStatus}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------- Addresses ----------------

function AddressesTab() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ label: 'Home', name: '', mobile: '', line: '', city: '', state: '', pincode: '' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    api.get('/addresses').then((res) => setAddresses(res.data.addresses || [])).catch(() => setAddresses([])).finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => {
    setEditing(null);
    setForm({ label: 'Home', name: '', mobile: '', line: '', city: '', state: '', pincode: '' });
    setShowForm(true);
  };

  const openEdit = (addr) => {
    setEditing(addr);
    setForm({ label: addr.label, name: addr.name, mobile: addr.mobile, line: addr.line, city: addr.city, state: addr.state || '', pincode: addr.pincode });
    setShowForm(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) await api.put(`/addresses/${editing._id}`, form);
      else await api.post('/addresses', form);
      setShowForm(false);
      load();
    } catch {
      alert('Could not save address.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this address?')) return;
    await api.delete(`/addresses/${id}`);
    load();
  };

  const setDefault = async (id) => {
    await api.patch(`/addresses/${id}/default`);
    load();
  };

  const inputClass = 'w-full bg-cream-100/60 dark:bg-white/5 border border-forest-700/10 dark:border-gold-300/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-gold-400';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-xl font-semibold">Saved addresses</h2>
        <button onClick={openAdd} className="flex items-center gap-1.5 bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-sm font-semibold px-4 py-2.5 rounded-full">
          <Plus size={14} /> Add address
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4 border border-forest-700/10 dark:border-gold-300/10 rounded-xl p-5 mb-6">
          <select className={inputClass} value={form.label} onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}>
            <option value="Home">Home</option>
            <option value="Work">Work</option>
            <option value="Other">Other</option>
          </select>
          <input required className={inputClass} placeholder="Full name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          <input required className={inputClass} placeholder="Mobile number" value={form.mobile} onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value }))} />
          <input required className={`${inputClass} sm:col-span-2`} placeholder="Address line" value={form.line} onChange={(e) => setForm((f) => ({ ...f, line: e.target.value }))} />
          <input required className={inputClass} placeholder="City" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
          <input className={inputClass} placeholder="State" value={form.state} onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))} />
          <input required className={inputClass} placeholder="Pincode" value={form.pincode} onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value }))} />
          <div className="sm:col-span-2 flex gap-3">
            <button type="submit" disabled={saving} className="bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 font-semibold px-5 py-2.5 rounded-full text-sm disabled:opacity-60">
              {saving ? 'Saving…' : editing ? 'Update address' : 'Save address'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="text-sm font-semibold text-ink-900/50 dark:text-cream-100/50">
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-ink-900/50 dark:text-cream-100/50">Loading…</p>
      ) : addresses.length === 0 ? (
        <div className="text-center py-10">
          <MapPin size={36} className="mx-auto mb-3 text-ink-900/30 dark:text-cream-100/30" />
          <p className="text-ink-900/50 dark:text-cream-100/50">No saved addresses yet.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {addresses.map((a) => (
            <div key={a._id} className={`border rounded-xl p-4 relative ${a.isDefault ? 'border-forest-700 dark:border-leaf-400' : 'border-forest-700/10 dark:border-gold-300/10'}`}>
              {a.isDefault && (
                <span className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 flex items-center gap-1">
                  <Star size={9} fill="currentColor" /> Default
                </span>
              )}
              <div className="text-xs font-bold uppercase tracking-wide text-forest-700 dark:text-leaf-400 mb-1.5">{a.label}</div>
              <div className="font-semibold text-sm">{a.name}</div>
              <div className="text-sm text-ink-900/70 dark:text-cream-100/70 mt-1 leading-relaxed">
                {a.line}, {a.city}{a.state ? `, ${a.state}` : ''} - {a.pincode}<br />
                {a.mobile}
              </div>
              <div className="flex gap-2 mt-3">
                <button onClick={() => openEdit(a)} className="flex items-center gap-1 text-xs font-semibold text-ink-900/60 dark:text-cream-100/60 hover:text-forest-700">
                  <Pencil size={11} /> Edit
                </button>
                <button onClick={() => remove(a._id)} className="flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-600">
                  <Trash2 size={11} /> Delete
                </button>
                {!a.isDefault && (
                  <button onClick={() => setDefault(a._id)} className="text-xs font-semibold text-forest-700 dark:text-leaf-400 ml-auto">
                    Set as default
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------- Wishlist ----------------

function WishlistTab({ items, removeFromWishlist, addToCart }) {
  return (
    <div>
      <h2 className="font-display text-xl font-semibold mb-6">My wishlist</h2>
      {items.length === 0 ? (
        <div className="text-center py-10">
          <Heart size={36} className="mx-auto mb-3 text-ink-900/30 dark:text-cream-100/30" />
          <p className="text-ink-900/50 dark:text-cream-100/50 mb-4">Your wishlist is empty.</p>
          <Link to="/shop" className="bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 font-semibold px-5 py-2.5 rounded-full text-sm">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((p) => (
            <div key={p._id} className="flex items-center gap-4 border border-forest-700/10 dark:border-gold-300/10 rounded-xl p-3">
              <Link to={`/product/${p._id}`} className="w-14 h-14 rounded-xl overflow-hidden bg-forest-900/5 shrink-0">
                <img src={p.images?.[0] || 'https://loremflickr.com/100/100/herbal,ayurveda,product'} alt={p.name} className="w-full h-full object-cover" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/product/${p._id}`} className="font-semibold text-sm hover:text-forest-700 dark:hover:text-leaf-400 truncate block">{p.name}</Link>
                <div className="text-forest-700 dark:text-leaf-400 font-display font-semibold text-sm">₹{p.price}</div>
              </div>
              <button
                onClick={() => { addToCart(p, 1); removeFromWishlist(p._id); }}
                className="flex items-center gap-1.5 bg-forest-800 text-white text-xs font-semibold px-3.5 py-2 rounded-full hover:bg-forest-900 transition-colors shrink-0"
              >
                <ShoppingCart size={13} /> Move to cart
              </button>
              <button
                onClick={() => removeFromWishlist(p._id)}
                aria-label="Remove"
                className="w-8 h-8 rounded-full flex items-center justify-center text-ink-900/40 hover:bg-red-50 hover:text-red-500 transition-colors shrink-0"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
