import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Star, Sparkles, Award } from 'lucide-react';
import adminApi from '../../adminApi';
import DataTable from '../../components/DataTable';
import ConfirmModal from '../../components/ConfirmModal';
import StatusBadge from '../../components/StatusBadge';
import ProductForm from './ProductForm';

export default function ProductList() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.get('/products', { params: { page, limit: 10, search, status: status || undefined } });
      setRows(res.data.items);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search, status]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await adminApi.delete(`/products/${deleteTarget._id}`);
      toast.success('Product deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const bulkDelete = async () => {
    try {
      await adminApi.post('/products/bulk-delete', { ids: selectedIds });
      toast.success(`${selectedIds.length} product(s) deleted`);
      setSelectedIds([]);
      load();
    } catch {
      toast.error('Bulk delete failed');
    }
  };

  const bulkStatus = async (newStatus) => {
    try {
      await adminApi.post('/products/bulk-status', { ids: selectedIds, status: newStatus });
      toast.success(`${selectedIds.length} product(s) updated`);
      setSelectedIds([]);
      load();
    } catch {
      toast.error('Bulk update failed');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-display text-2xl font-semibold">Products</h1>
          <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mt-0.5">{total} total</p>
        </div>
        <button
          onClick={() => { setEditing(null); setFormOpen(true); }}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[13px] font-semibold hover:opacity-90"
        >
          <Plus size={15} /> Add Product
        </button>
      </div>

      <DataTable
        columns={[
          { key: 'images', header: 'Image', render: (r) => r.images?.[0] ? <img src={r.images[0]} className="w-10 h-10 rounded-lg object-cover" /> : <div className="w-10 h-10 rounded-lg bg-forest-900/5 dark:bg-cream-100/10" /> },
          { key: 'name', header: 'Product', render: (r) => (
            <div>
              <p className="font-medium">{r.name}</p>
              <p className="text-[11px] text-ink-900/40 dark:text-cream-100/40">{r.sku || r.productCode || '—'}</p>
            </div>
          ) },
          { key: 'category', header: 'Category', render: (r) => r.categoryId?.name || '—' },
          { key: 'price', header: 'Price', render: (r) => `₹${r.price}` },
          { key: 'stock', header: 'Stock', render: (r) => <span className={r.stock <= 10 ? 'text-red-600 font-semibold' : ''}>{r.stock}</span> },
          { key: 'flags', header: 'Flags', render: (r) => (
            <div className="flex items-center gap-1 text-ink-900/40 dark:text-cream-100/40">
              {r.isFeatured && <Star size={13} className="text-gold-500" fill="currentColor" />}
              {r.isBestSeller && <Award size={13} className="text-forest-600" />}
              {r.isNewArrival && <Sparkles size={13} className="text-blue-500" />}
            </div>
          ) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
        rows={rows}
        loading={loading}
        page={page}
        pages={pages}
        total={total}
        onPageChange={setPage}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, SKU, code…"
        filterSlot={
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-2 rounded-xl bg-forest-900/5 dark:bg-cream-100/10 text-[13px] outline-none">
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="draft">Draft</option>
          </select>
        }
        selectable
        selectedIds={selectedIds}
        onToggleSelect={(id) => setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))}
        onToggleSelectAll={(checked) => setSelectedIds(checked ? rows.map((r) => r._id) : [])}
        onBulkDelete={bulkDelete}
        actions={(row) => (
          <div className="flex items-center gap-1.5 justify-end">
            <button onClick={() => { setEditing(row); setFormOpen(true); }} className="w-8 h-8 rounded-lg flex items-center justify-center text-forest-700 dark:text-leaf-400 hover:bg-forest-900/5 dark:hover:bg-cream-100/10">
              <Pencil size={14} />
            </button>
            <button onClick={() => setDeleteTarget(row)} className="w-8 h-8 rounded-lg flex items-center justify-center text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10">
              <Trash2 size={14} />
            </button>
          </div>
        )}
      />

      {selectedIds.length > 0 && (
        <div className="flex items-center gap-2 mt-3 text-[12.5px]">
          <span className="text-ink-900/50 dark:text-cream-100/50">Bulk status:</span>
          <button onClick={() => bulkStatus('active')} className="px-3 py-1.5 rounded-lg bg-leaf-500/15 text-leaf-600 dark:text-leaf-400 font-semibold">Active</button>
          <button onClick={() => bulkStatus('inactive')} className="px-3 py-1.5 rounded-lg bg-ink-900/10 dark:bg-cream-100/10 font-semibold">Inactive</button>
          <button onClick={() => bulkStatus('draft')} className="px-3 py-1.5 rounded-lg bg-gold-400/15 text-gold-600 dark:text-gold-400 font-semibold">Draft</button>
        </div>
      )}

      <ProductForm
        open={formOpen}
        product={editing}
        onClose={() => setFormOpen(false)}
        onSaved={() => { setFormOpen(false); load(); }}
      />

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete this product?"
        message="This action can't be undone."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
