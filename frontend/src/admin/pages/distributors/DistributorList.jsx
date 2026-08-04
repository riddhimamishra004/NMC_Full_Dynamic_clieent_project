import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye } from 'lucide-react';
import adminApi from '../../adminApi';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';

export default function DistributorList() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [kycStatus, setKycStatus] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.get('/distributors', { params: { page, limit: 10, search, kycStatus: kycStatus || undefined } });
      setRows(res.data.items);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch {
      toast.error('Failed to load distributors');
    } finally {
      setLoading(false);
    }
  }, [page, search, kycStatus]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search, kycStatus]);

  return (
    <div>
      <div className="mb-5">
        <h1 className="font-display text-2xl font-semibold">Distributors</h1>
        <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mt-0.5">{total} total</p>
      </div>

      <DataTable
        columns={[
          { key: 'name', header: 'Name' },
          { key: 'mobile', header: 'Mobile' },
          { key: 'referralCode', header: 'Referral Code', render: (r) => r.referralCode || '—' },
          { key: 'kyc', header: 'KYC', render: (r) => <StatusBadge status={r.kycStatus} /> },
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
        searchPlaceholder="Search by name, mobile, referral code…"
        filterSlot={
          <select value={kycStatus} onChange={(e) => setKycStatus(e.target.value)} className="px-3 py-2 rounded-xl bg-forest-900/5 dark:bg-cream-100/10 text-[13px] outline-none">
            <option value="">All KYC statuses</option>
            <option value="pending">Pending</option>
            <option value="submitted">Submitted</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>
        }
        actions={(row) => (
          <button onClick={() => navigate(`/admin/distributors/${row._id}`)} className="w-8 h-8 rounded-lg flex items-center justify-center text-forest-700 dark:text-leaf-400 hover:bg-forest-900/5 dark:hover:bg-cream-100/10">
            <Eye size={14} />
          </button>
        )}
      />
    </div>
  );
}
