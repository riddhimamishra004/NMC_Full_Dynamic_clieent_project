import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Trash2, Mail, MailOpen } from 'lucide-react';
import adminApi from '../adminApi';
import DataTable from '../components/DataTable';
import ConfirmModal from '../components/ConfirmModal';

export default function Contacts() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.get('/contacts', { params: { page, limit: 10, search } });
      setRows(res.data.items);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch {
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search]);

  const toggleRead = async (row) => {
    try {
      await adminApi.patch(`/contacts/${row._id}/read`);
      load();
    } catch {
      toast.error('Failed to update');
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await adminApi.delete(`/contacts/${deleteTarget._id}`);
      toast.success('Message deleted');
      setDeleteTarget(null);
      load();
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-1">Contact Messages</h1>
      <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mb-5">{total} total</p>

      <DataTable
        columns={[
          { key: 'read', header: '', render: (r) => r.isRead ? <MailOpen size={15} className="text-ink-900/30 dark:text-cream-100/30" /> : <Mail size={15} className="text-forest-700 dark:text-leaf-400" /> },
          { key: 'name', header: 'Name', render: (r) => <span className={r.isRead ? '' : 'font-semibold'}>{r.name}</span> },
          { key: 'email', header: 'Email', render: (r) => r.email || '—' },
          { key: 'phone', header: 'Phone', render: (r) => r.phone || '—' },
          { key: 'subject', header: 'Subject', render: (r) => r.subject || '—' },
          { key: 'message', header: 'Message', render: (r) => <span className="max-w-xs truncate block">{r.message}</span> },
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
        searchPlaceholder="Search messages…"
        actions={(row) => (
          <div className="flex items-center gap-1.5 justify-end">
            <button onClick={() => toggleRead(row)} className="w-8 h-8 rounded-lg flex items-center justify-center text-forest-700 dark:text-leaf-400 hover:bg-forest-900/5 dark:hover:bg-cream-100/10">
              {row.isRead ? <Mail size={14} /> : <MailOpen size={14} />}
            </button>
            <button onClick={() => setDeleteTarget(row)} className="w-8 h-8 rounded-lg flex items-center justify-center text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10">
              <Trash2 size={14} />
            </button>
          </div>
        )}
      />

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete this message?"
        message="This action can't be undone."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
