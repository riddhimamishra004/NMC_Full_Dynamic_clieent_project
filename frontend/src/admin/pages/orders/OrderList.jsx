import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye } from 'lucide-react';
import adminApi from '../../adminApi';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';

const STATUSES = ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'];

export default function OrderList() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.get('/orders', { params: { page, limit: 10, search, status: status || undefined } });
      setRows(res.data.items);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search, status]);

  return (
    <div>
      <div className="mb-5">
        <h1 className="font-display text-2xl font-semibold">Orders</h1>
        <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mt-0.5">{total} total</p>
      </div>

      <DataTable
        columns={[
          { key: 'id', header: 'Order ID', render: (r) => <span className="font-mono text-[12px]">#{String(r._id).slice(-8).toUpperCase()}</span> },
          { key: 'customer', header: 'Customer', render: (r) => r.userId?.name || '—' },
          { key: 'mobile', header: 'Mobile', render: (r) => r.userId?.mobile || '—' },
          { key: 'amount', header: 'Amount', render: (r) => `₹${r.totalAmount?.toLocaleString('en-IN')}` },
          { key: 'payment', header: 'Payment', render: (r) => <StatusBadge status={r.paymentStatus} /> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'date', header: 'Date', render: (r) => new Date(r.createdAt).toLocaleDateString('en-IN') },
        ]}
        rows={rows}
        loading={loading}
        page={page}
        pages={pages}
        total={total}
        onPageChange={setPage}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by customer, mobile, tracking #…"
        filterSlot={
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-2 rounded-xl bg-forest-900/5 dark:bg-cream-100/10 text-[13px] outline-none">
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        }
        actions={(row) => (
          <button onClick={() => navigate(`/admin/orders/${row._id}`)} className="w-8 h-8 rounded-lg flex items-center justify-center text-forest-700 dark:text-leaf-400 hover:bg-forest-900/5 dark:hover:bg-cream-100/10">
            <Eye size={14} />
          </button>
        )}
      />
    </div>
  );
}
