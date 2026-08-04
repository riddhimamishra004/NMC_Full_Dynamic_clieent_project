import { useEffect, useState } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import adminApi from '../adminApi';
import FormField, { inputClass } from '../components/FormField';
import ImageUploader from '../components/ImageUploader';

export default function AboutCms() {
  const { register, handleSubmit, reset, control } = useForm({
    defaultValues: {
      aboutCompany: '', cmdMessage: '', cmdName: '', cmdDesignation: '', cmdPhoto: '',
      mission: '', missionStatement: '', vision: '', visionStatement: '',
      coreValues: [], whyChooseUs: [], companyImages: [],
    },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const coreValues = useFieldArray({ control, name: 'coreValues' });
  const whyChooseUs = useFieldArray({ control, name: 'whyChooseUs' });

  useEffect(() => {
    adminApi.get('/about').then((res) => { reset(res.data); setLoading(false); }).catch(() => setLoading(false));
  }, [reset]);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      await adminApi.put('/about', data);
      toast.success('About page updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl font-semibold mb-1">About Page</h1>
      <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mb-6">
        Everything shown on the public About page is managed here.
      </p>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5 mb-5">
          <h2 className="font-display font-semibold text-[15px] mb-4">About Company</h2>
          <FormField label="Company Description">
            <textarea rows={4} className={inputClass} {...register('aboutCompany')} />
          </FormField>
          <FormField label="Company Images">
            <Controller name="companyImages" control={control} render={({ field }) => (
              <ImageUploader value={field.value} onChange={field.onChange} multiple />
            )} />
          </FormField>
        </div>

        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5 mb-5">
          <h2 className="font-display font-semibold text-[15px] mb-4">CMD Message</h2>
          <div className="grid sm:grid-cols-2 gap-x-4">
            <FormField label="Chairman/MD Name"><input className={inputClass} {...register('cmdName')} /></FormField>
            <FormField label="Designation"><input className={inputClass} {...register('cmdDesignation')} /></FormField>
          </div>
          <FormField label="Photo">
            <Controller name="cmdPhoto" control={control} render={({ field }) => (
              <ImageUploader value={field.value} onChange={field.onChange} />
            )} />
          </FormField>
          <FormField label="Message">
            <textarea rows={8} className={inputClass} {...register('cmdMessage')} />
          </FormField>
        </div>

        <div className="grid sm:grid-cols-2 gap-5 mb-5">
          <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
            <h2 className="font-display font-semibold text-[15px] mb-4">Vision</h2>
            <FormField label="Vision Description"><textarea rows={4} className={inputClass} {...register('vision')} /></FormField>
            <FormField label="Vision Statement (quote)"><textarea rows={2} className={inputClass} {...register('visionStatement')} /></FormField>
          </div>
          <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
            <h2 className="font-display font-semibold text-[15px] mb-4">Mission</h2>
            <FormField label="Mission Description"><textarea rows={4} className={inputClass} {...register('mission')} /></FormField>
            <FormField label="Mission Statement (quote)"><textarea rows={2} className={inputClass} {...register('missionStatement')} /></FormField>
          </div>
        </div>

        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5 mb-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-[15px]">Core Values</h2>
            <button type="button" onClick={() => coreValues.append({ title: '', description: '', icon: '' })} className="flex items-center gap-1 text-[12px] font-semibold text-forest-700 dark:text-leaf-400">
              <Plus size={13} /> Add
            </button>
          </div>
          {coreValues.fields.map((f, i) => (
            <div key={f.id} className="flex items-start gap-2 mb-3 p-3 rounded-xl bg-forest-900/[0.03] dark:bg-cream-100/[0.05]">
              <div className="flex-1 grid sm:grid-cols-3 gap-2">
                <input className={inputClass} placeholder="Icon (emoji)" {...register(`coreValues.${i}.icon`)} />
                <input className={inputClass} placeholder="Title" {...register(`coreValues.${i}.title`)} />
                <input className={inputClass} placeholder="Description" {...register(`coreValues.${i}.description`)} />
              </div>
              <button type="button" onClick={() => coreValues.remove(i)} className="text-red-600 mt-2.5"><Trash2 size={15} /></button>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-[15px]">Why Choose Us</h2>
            <button type="button" onClick={() => whyChooseUs.append({ title: '', description: '', icon: '' })} className="flex items-center gap-1 text-[12px] font-semibold text-forest-700 dark:text-leaf-400">
              <Plus size={13} /> Add
            </button>
          </div>
          {whyChooseUs.fields.map((f, i) => (
            <div key={f.id} className="flex items-start gap-2 mb-3 p-3 rounded-xl bg-forest-900/[0.03] dark:bg-cream-100/[0.05]">
              <div className="flex-1 grid sm:grid-cols-3 gap-2">
                <input className={inputClass} placeholder="Icon (emoji)" {...register(`whyChooseUs.${i}.icon`)} />
                <input className={inputClass} placeholder="Title" {...register(`whyChooseUs.${i}.title`)} />
                <input className={inputClass} placeholder="Description" {...register(`whyChooseUs.${i}.description`)} />
              </div>
              <button type="button" onClick={() => whyChooseUs.remove(i)} className="text-red-600 mt-2.5"><Trash2 size={15} /></button>
            </div>
          ))}
        </div>

        <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[13.5px] font-semibold disabled:opacity-60">
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
