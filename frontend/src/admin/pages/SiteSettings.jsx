import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import toast from 'react-hot-toast';
import adminApi from '../adminApi';
import FormField, { inputClass } from '../components/FormField';
import ImageUploader from '../components/ImageUploader';

export default function SiteSettings() {
  const { register, handleSubmit, reset, control } = useForm({
    defaultValues: {
      companyName: '', logo: '', favicon: '', email: '', phone: '', whatsapp: '', address: '',
      socialLinks: { facebook: '', instagram: '', twitter: '', youtube: '', linkedin: '' },
    },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.get('/settings').then((res) => { reset(res.data); setLoading(false); }).catch(() => setLoading(false));
  }, [reset]);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      await adminApi.put('/settings', data);
      toast.success('Settings updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl font-semibold mb-1">Company Settings</h1>
      <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mb-6">Branding and contact information shown across the site.</p>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5 mb-5">
          <div className="grid sm:grid-cols-2 gap-4 mb-4">
            <FormField label="Logo">
              <Controller name="logo" control={control} render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} />} />
            </FormField>
            <FormField label="Favicon">
              <Controller name="favicon" control={control} render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} />} />
            </FormField>
          </div>
          <FormField label="Company Name"><input className={inputClass} {...register('companyName')} /></FormField>
          <div className="grid sm:grid-cols-2 gap-x-4">
            <FormField label="Email"><input className={inputClass} {...register('email')} /></FormField>
            <FormField label="Phone"><input className={inputClass} {...register('phone')} /></FormField>
            <FormField label="WhatsApp"><input className={inputClass} {...register('whatsapp')} /></FormField>
          </div>
          <FormField label="Address"><textarea rows={2} className={inputClass} {...register('address')} /></FormField>
        </div>

        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5 mb-6">
          <h2 className="font-display font-semibold text-[15px] mb-4">Social Media Links</h2>
          <div className="grid sm:grid-cols-2 gap-x-4">
            <FormField label="Facebook"><input className={inputClass} {...register('socialLinks.facebook')} /></FormField>
            <FormField label="Instagram"><input className={inputClass} {...register('socialLinks.instagram')} /></FormField>
            <FormField label="Twitter / X"><input className={inputClass} {...register('socialLinks.twitter')} /></FormField>
            <FormField label="YouTube"><input className={inputClass} {...register('socialLinks.youtube')} /></FormField>
            <FormField label="LinkedIn"><input className={inputClass} {...register('socialLinks.linkedin')} /></FormField>
          </div>
        </div>

        <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[13.5px] font-semibold disabled:opacity-60">
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
