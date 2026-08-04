import { useState } from 'react';
import toast from 'react-hot-toast';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import adminApi from '../adminApi';
import { inputClass } from '../components/FormField';

const REPORT_TYPES = [
  { value: 'sales', label: 'Sales Report' },
  { value: 'products', label: 'Product Report' },
  { value: 'customers', label: 'Customer Report' },
  { value: 'orders', label: 'Order Report' },
  { value: 'distributors', label: 'Distributor Report' },
];

export default function Reports() {
  const [type, setType] = useState('sales');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadPreview = async () => {
    setLoading(true);
    try {
      const res = await adminApi.get(`/reports/${type}/preview`, { params: { from: from || undefined, to: to || undefined } });
      setPreview(res.data);
    } catch {
      toast.error('Failed to load report preview');
    } finally {
      setLoading(false);
    }
  };

  const download = async (format) => {
    try {
      const res = await adminApi.get(`/reports/${type}`, {
        params: { format, from: from || undefined, to: to || undefined },
        responseType: 'blob',
      });
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}-report.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('Download failed');
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-1">Reports</h1>
      <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mb-6">Preview and export sales, product, customer, order, and distributor data.</p>

      <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5 mb-5">
        <div className="grid sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-[12px] font-semibold mb-1.5 text-ink-900/70 dark:text-cream-100/70">Report Type</label>
            <select value={type} onChange={(e) => { setType(e.target.value); setPreview(null); }} className={inputClass}>
              {REPORT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1.5 text-ink-900/70 dark:text-cream-100/70">From</label>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1.5 text-ink-900/70 dark:text-cream-100/70">To</label>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputClass} />
          </div>
          <button onClick={loadPreview} disabled={loading} className="py-2.5 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[13px] font-semibold disabled:opacity-60">
            {loading ? 'Loading…' : 'Preview'}
          </button>
        </div>

        <div className="flex items-center gap-2 mt-4">
          <button onClick={() => download('excel')} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest-900/5 dark:bg-cream-100/10 text-[12.5px] font-semibold">
            <FileSpreadsheet size={14} /> Export Excel
          </button>
          <button onClick={() => download('pdf')} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest-900/5 dark:bg-cream-100/10 text-[12.5px] font-semibold">
            <FileText size={14} /> Export PDF
          </button>
        </div>
      </div>

      {preview && (
        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-forest-700/10 dark:border-gold-300/10 font-display font-semibold">{preview.title} ({preview.rows.length} rows)</div>
          <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="w-full text-[12.5px]">
              <thead>
                <tr className="text-left border-b border-forest-700/10 dark:border-gold-300/10">
                  {preview.columns.map((c) => (
                    <th key={c.key} className="px-4 py-2.5 font-semibold text-ink-900/50 dark:text-cream-100/50 text-[11px] uppercase whitespace-nowrap">{c.header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.rows.map((row, i) => (
                  <tr key={i} className="border-b border-forest-700/5 dark:border-gold-300/5">
                    {preview.columns.map((c) => (
                      <td key={c.key} className="px-4 py-2.5 whitespace-nowrap">{String(row[c.key] ?? '')}</td>
                    ))}
                  </tr>
                ))}
                {preview.rows.length === 0 && (
                  <tr><td colSpan={preview.columns.length} className="text-center py-10 text-ink-900/40 dark:text-cream-100/40">No data for this range.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
