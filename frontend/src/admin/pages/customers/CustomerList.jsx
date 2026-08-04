import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye } from 'lucide-react';
import adminApi from '../../adminApi';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';

export default function CustomerList() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.get('/customers', { params: { page, limit: 10, search } });
      setRows(res.data.items);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search]);

  return (
    <div>
      <div className="mb-5">
        <h1 className="font-display text-2xl font-semibold">Customers</h1>
        <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mt-0.5">{total} total</p>
      </div>

      <DataTable
        columns={[
          { key: 'name', header: 'Name' },
          { key: 'mobile', header: 'Mobile' },
          { key: 'email', header: 'Email', render: (r) => r.email || '—' },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'joined', header: 'Joined', render: (r) => new Date(r.createdAt).toLocaleDateString('en-IN') },
        ]}
        rows={rows}
        loading={loading}
        page={page}
        pages={pages}
        total={total}
        onPageChange={setPage}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, mobile, email…"
        actions={(row) => (
          <button onClick={() => navigate(`/admin/customers/${row._id}`)} className="w-8 h-8 rounded-lg flex items-center justify-center text-forest-700 dark:text-leaf-400 hover:bg-forest-900/5 dark:hover:bg-cream-100/10">
            <Eye size={14} />
          </button>
        )}
      />
    </div>
  );
}
