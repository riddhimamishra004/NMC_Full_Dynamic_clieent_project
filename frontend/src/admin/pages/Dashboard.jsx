import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package, Layers, ShoppingCart, Clock, CheckCircle2, XCircle, Users, Network,
  IndianRupee, Plus, ImagePlus, FileText, AlertTriangle,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import adminApi from '../adminApi';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [chart, setChart] = useState([]);
  const [latestOrders, setLatestOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [activity, setActivity] = useState([]);

  useEffect(() => {
    adminApi.get('/dashboard/stats').then((r) => setStats(r.data)).catch(() => {});
    adminApi.get('/dashboard/revenue-chart', { params: { months: 6 } }).then((r) => setChart(r.data.series)).catch(() => {});
    adminApi.get('/dashboard/latest-orders', { params: { limit: 6 } }).then((r) => setLatestOrders(r.data.orders)).catch(() => {});
    adminApi.get('/dashboard/low-stock').then((r) => setLowStock(r.data.products)).catch(() => {});
    adminApi.get('/dashboard/recent-activity', { params: { limit: 8 } }).then((r) => setActivity(r.data.activity)).catch(() => {});
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold">Dashboard</h1>
          <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mt-0.5">Here's what's happening today.</p>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <Link to="/admin/products" className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[12.5px] font-semibold">
            <Plus size={14} /> Add Product
          </Link>
          <Link to="/admin/banners" className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest-900/5 dark:bg-cream-100/10 text-[12.5px] font-semibold">
            <ImagePlus size={14} /> Add Banner
          </Link>
          <Link to="/admin/blogs" className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest-900/5 dark:bg-cream-100/10 text-[12.5px] font-semibold">
            <FileText size={14} /> New Post
          </Link>
        </div>
      </div>

      {/* Stat grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Products" value={stats?.totalProducts ?? '—'} icon={Package} />
        <StatCard label="Active Categories" value={stats?.activeCategories ?? '—'} icon={Layers} />
        <StatCard label="Total Orders" value={stats?.totalOrders ?? '—'} icon={ShoppingCart} />
        <StatCard label="Pending Orders" value={stats?.pendingOrders ?? '—'} icon={Clock} tone="gold" />
        <StatCard label="Completed Orders" value={stats?.completedOrders ?? '—'} icon={CheckCircle2} />
        <StatCard label="Cancelled Orders" value={stats?.cancelledOrders ?? '—'} icon={XCircle} tone="red" />
        <StatCard label="Total Customers" value={stats?.totalCustomers ?? '—'} icon={Users} tone="blue" />
        <StatCard label="Total Distributors" value={stats?.totalDistributors ?? '—'} icon={Network} tone="blue" />
      </div>

      <div className="grid lg:grid-cols-3 gap-5 mb-6">
        {/* Revenue chart */}
        <div className="lg:col-span-2 bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-semibold text-[15px]">Revenue Overview</h2>
              <p className="text-[12px] text-ink-900/45 dark:text-cream-100/45">Last 6 months</p>
            </div>
            <div className="flex items-center gap-1.5 text-forest-700 dark:text-leaf-400 font-display font-semibold text-xl">
              <IndianRupee size={16} /> {(stats?.totalRevenue || 0).toLocaleString('en-IN')}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chart}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4E8A3E" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#4E8A3E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.06)" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Area type="monotone" dataKey="revenue" stroke="#4E8A3E" fill="url(#rev)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Recent activity */}
        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
          <h2 className="font-display font-semibold text-[15px] mb-4">Recent Activity</h2>
          <div className="space-y-3.5 max-h-[260px] overflow-y-auto scrollbar-none">
            {activity.length === 0 && <p className="text-[12.5px] text-ink-900/40 dark:text-cream-100/40">No recent activity.</p>}
            {activity.map((a, i) => (
              <div key={i} className="flex items-start gap-2.5 text-[12.5px]">
                <div className="w-1.5 h-1.5 rounded-full bg-forest-700 dark:bg-leaf-400 mt-1.5 shrink-0" />
                <div>
                  <p className="text-ink-900/80 dark:text-cream-100/80">{a.message}</p>
                  <p className="text-ink-900/35 dark:text-cream-100/35 text-[11px]">{new Date(a.at).toLocaleString('en-IN')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Latest orders */}
        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-[15px]">Latest Orders</h2>
            <Link to="/admin/orders" className="text-[12px] text-forest-700 dark:text-leaf-400 font-semibold">View all</Link>
          </div>
          <div className="space-y-3">
            {latestOrders.map((o) => (
              <div key={o._id} className="flex items-center justify-between text-[13px]">
                <div>
                  <p className="font-medium">{o.userId?.name || 'Customer'}</p>
                  <p className="text-[11.5px] text-ink-900/40 dark:text-cream-100/40">#{String(o._id).slice(-6).toUpperCase()}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">₹{o.totalAmount?.toLocaleString('en-IN')}</p>
                  <StatusBadge status={o.status} />
                </div>
              </div>
            ))}
            {latestOrders.length === 0 && <p className="text-[12.5px] text-ink-900/40 dark:text-cream-100/40">No orders yet.</p>}
          </div>
        </div>

        {/* Low stock */}
        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-[15px] flex items-center gap-1.5">
              <AlertTriangle size={15} className="text-gold-500" /> Low Stock
            </h2>
            <Link to="/admin/products" className="text-[12px] text-forest-700 dark:text-leaf-400 font-semibold">Manage</Link>
          </div>
          <div className="space-y-3">
            {lowStock.map((p) => (
              <div key={p._id} className="flex items-center justify-between text-[13px]">
                <p className="font-medium truncate">{p.name}</p>
                <span className="text-red-600 dark:text-red-400 font-semibold shrink-0">{p.currentQty} left</span>
              </div>
            ))}
            {lowStock.length === 0 && <p className="text-[12.5px] text-ink-900/40 dark:text-cream-100/40">All stock levels look healthy.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
