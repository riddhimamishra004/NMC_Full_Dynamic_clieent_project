import { useEffect, useState, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import adminApi from '../adminApi';
import DataTable from './DataTable';
import Drawer from './Drawer';
import ConfirmModal from './ConfirmModal';
import FormField, { inputClass } from './FormField';
import ImageUploader from './ImageUploader';
import MediaUploader from './MediaUploader';
import StatusBadge from './StatusBadge';

/**
 * config = {
 *   title, endpoint ('/categories'), searchPlaceholder,
 *   columns: [{key, header, render?}],
 *   fields: [{ name, label, type: 'text'|'number'|'textarea'|'select'|'checkbox'|'image'|'images'|'tags', options?, required? }],
 *   defaultValues: {},
 * }
 */
export default function CrudPage({ config }) {
  const { title, endpoint, searchPlaceholder, columns, fields, defaultValues = {} } = config;

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [relationOptions, setRelationOptions] = useState({});

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm({ defaultValues });

  // Fetch options for any 'relation' fields (e.g. Sub Category's parent Category)
  // so admins pick from a friendly dropdown instead of typing a raw Mongo ID.
  useEffect(() => {
    fields
      .filter((f) => f.type === 'relation')
      .forEach((f) => {
        adminApi.get(f.relationEndpoint, { params: { limit: 200 } })
          .then((res) => setRelationOptions((prev) => ({ ...prev, [f.name]: res.data.items || [] })))
          .catch(() => setRelationOptions((prev) => ({ ...prev, [f.name]: [] })));
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.get(endpoint, { params: { page, limit: 10, search } });
      setRows(res.data.items);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch {
      toast.error(`Failed to load ${title.toLowerCase()}`);
    } finally {
      setLoading(false);
    }
  }, [endpoint, page, search, title]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search]);

  const openCreate = () => {
    setEditing(null);
    reset(defaultValues);
    setDrawerOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    const normalized = { ...row };
    fields.filter((f) => f.type === 'relation').forEach((f) => {
      const v = row[f.name];
      normalized[f.name] = (v && typeof v === 'object') ? v._id : (v || '');
    });
    reset({ ...defaultValues, ...normalized });
    setDrawerOpen(true);
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      if (editing) {
        await adminApi.put(`${endpoint}/${editing._id}`, data);
        toast.success(`${title} updated`);
      } else {
        await adminApi.post(endpoint, data);
        toast.success(`${title} created`);
      }
      setDrawerOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await adminApi.delete(`${endpoint}/${deleteTarget._id}`);
      toast.success('Deleted');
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
      await adminApi.post(`${endpoint}/bulk-delete`, { ids: selectedIds });
      toast.success(`${selectedIds.length} item(s) deleted`);
      setSelectedIds([]);
      load();
    } catch {
      toast.error('Bulk delete failed');
    }
  };

  const tableColumns = columns || fields
    .filter((f) => f.type !== 'textarea' && f.type !== 'images')
    .slice(0, 4)
    .map((f) => ({
      key: f.name,
      header: f.label,
      render: f.type === 'checkbox'
        ? (row) => (row[f.name] ? <StatusBadge status="active" /> : <StatusBadge status="inactive" />)
        : f.type === 'image'
        ? (row) => row[f.name] ? <img src={row[f.name]} className="w-9 h-9 rounded-lg object-cover" /> : '—'
        : undefined,
    }));

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-display text-2xl font-semibold">{title}</h1>
          <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mt-0.5">{total} total</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[13px] font-semibold hover:opacity-90"
        >
          <Plus size={15} /> Add New
        </button>
      </div>

      <DataTable
        columns={tableColumns}
        rows={rows}
        loading={loading}
        page={page}
        pages={pages}
        total={total}
        onPageChange={setPage}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder={searchPlaceholder}
        selectable
        selectedIds={selectedIds}
        onToggleSelect={(id) => setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))}
        onToggleSelectAll={(checked) => setSelectedIds(checked ? rows.map((r) => r._id) : [])}
        onBulkDelete={() => bulkDelete()}
        actions={(row) => (
          <div className="flex items-center gap-1.5 justify-end">
            <button onClick={() => openEdit(row)} className="w-8 h-8 rounded-lg flex items-center justify-center text-forest-700 dark:text-leaf-400 hover:bg-forest-900/5 dark:hover:bg-cream-100/10">
              <Pencil size={14} />
            </button>
            <button onClick={() => setDeleteTarget(row)} className="w-8 h-8 rounded-lg flex items-center justify-center text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10">
              <Trash2 size={14} />
            </button>
          </div>
        )}
      />

      <Drawer open={drawerOpen} title={editing ? `Edit ${title}` : `Add ${title}`} onClose={() => setDrawerOpen(false)}>
        <form onSubmit={handleSubmit(onSubmit)}>
          {fields.map((f) => (
            <FormField key={f.name} label={f.label} error={errors[f.name]}>
              {f.type === 'textarea' && (
                <textarea rows={4} className={inputClass} {...register(f.name, { required: f.required })} />
              )}
              {f.type === 'select' && (
                <select className={inputClass} {...register(f.name, { required: f.required })}>
                  {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              )}
              {f.type === 'relation' && (
                <select className={inputClass} {...register(f.name, { required: f.required })}>
                  <option value="">Select {f.label.toLowerCase()}…</option>
                  {(relationOptions[f.name] || []).map((o) => (
                    <option key={o._id} value={o._id}>{o[f.relationLabelKey || 'name']}</option>
                  ))}
                </select>
              )}
              {f.type === 'checkbox' && (
                <label className="flex items-center gap-2 text-[13px]">
                  <input type="checkbox" {...register(f.name)} /> {f.checkboxLabel || 'Enabled'}
                </label>
              )}
              {(f.type === 'image' || f.type === 'images') && (
                <Controller
                  name={f.name}
                  control={control}
                  rules={{ required: f.required ? 'This image is required' : false }}
                  render={({ field }) => (
                    <ImageUploader value={field.value} onChange={field.onChange} multiple={f.type === 'images'} />
                  )}
                />
              )}
              {f.type === 'media' && (
                <Controller
                  name={f.name}
                  control={control}
                  rules={{ required: f.required ? 'This media file is required' : false }}
                  render={({ field }) => (
                    <MediaUploader value={field.value} onChange={field.onChange} />
                  )}
                />
              )}
              {f.type === 'tags' && (
                <input
                  className={inputClass}
                  placeholder="Comma separated"
                  {...register(f.name, {
                    setValueAs: (v) => (Array.isArray(v) ? v : String(v || '').split(',').map((s) => s.trim()).filter(Boolean)),
                  })}
                />
              )}
              {(!f.type || ['text', 'number', 'date'].includes(f.type)) && (
                <input
                  type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
                  className={inputClass}
                  {...register(f.name, { required: f.required, valueAsNumber: f.type === 'number' })}
                />
              )}
            </FormField>
          ))}

          <div className="flex items-center gap-2.5 mt-6">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[13.5px] font-semibold disabled:opacity-60"
            >
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create'}
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="px-4 py-2.5 rounded-xl text-[13.5px] font-semibold text-ink-900/60 dark:text-cream-100/60 hover:bg-forest-900/5 dark:hover:bg-cream-100/10"
            >
              Cancel
            </button>
          </div>
        </form>
      </Drawer>

      <ConfirmModal
        open={!!deleteTarget}
        title={`Delete this ${title.toLowerCase()}?`}
        message="This action can't be undone."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
