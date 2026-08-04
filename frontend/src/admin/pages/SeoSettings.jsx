import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import adminApi from '../adminApi';
import FormField, { inputClass } from '../components/FormField';

export default function SeoSettings() {
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { metaTitle: '', metaDescription: '', keywords: '' },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.get('/settings').then((res) => { reset(res.data.seo || {}); setLoading(false); }).catch(() => setLoading(false));
  }, [reset]);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      await adminApi.put('/settings/seo', data);
      toast.success('SEO settings updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-2xl font-semibold mb-1">SEO Settings</h1>
      <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mb-6">Default meta tags used site-wide unless a page overrides them.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
        <FormField label="Meta Title"><input className={inputClass} {...register('metaTitle')} /></FormField>
        <FormField label="Meta Description"><textarea rows={3} className={inputClass} {...register('metaDescription')} /></FormField>
        <FormField label="Keywords (comma separated)"><input className={inputClass} {...register('keywords')} /></FormField>
        <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[13.5px] font-semibold disabled:opacity-60">
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
