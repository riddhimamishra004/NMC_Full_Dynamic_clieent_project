import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import toast from 'react-hot-toast';
import Drawer from '../../components/Drawer';
import FormField, { inputClass } from '../../components/FormField';
import ImageUploader from '../../components/ImageUploader';
import adminApi from '../../adminApi';

const defaultValues = {
  name: '', categoryId: '', subCategoryId: '',
  description: '', images: [], mrp: 0, price: 0, distributorPrice: 0, stock: 0,
  isFeatured: false, isBestSeller: false, isNewArrival: false, status: 'active',
};

export default function ProductForm({ open, product, onClose, onSaved }) {
  const { register, handleSubmit, reset, control, watch, formState: { errors, isSubmitting } } = useForm({ defaultValues });

  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const selectedCategoryId = watch('categoryId');

  // Load categories once when the drawer opens
  useEffect(() => {
    if (!open) return;
    adminApi.get('/categories').then((res) => {
      setCategories(res.data.items || res.data || []);
    }).catch(() => toast.error('Failed to load categories'));
  }, [open]);

  // Load subcategories whenever the selected category changes
  useEffect(() => {
    if (!selectedCategoryId) { setSubCategories([]); return; }
    adminApi.get('/subcategories', { params: { categoryId: selectedCategoryId } }).then((res) => {
      setSubCategories(res.data.items || res.data || []);
    }).catch(() => setSubCategories([]));
  }, [selectedCategoryId]);

  useEffect(() => {
    if (product) {
      reset({
        ...defaultValues,
        ...product,
        categoryId: product.categoryId?._id || product.categoryId || '',
        subCategoryId: product.subCategoryId?._id || product.subCategoryId || '',
      });
    } else {
      reset(defaultValues);
    }
  }, [product, open, reset]);

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      categoryId: data.categoryId || null,
      subCategoryId: data.subCategoryId || null,
    };
    try {
      if (product) {
        await adminApi.put(`/products/${product._id}`, payload);
        toast.success('Product updated');
      } else {
        await adminApi.post('/products', payload);
        toast.success('Product created');
      }
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    }
  };

  return (
    <Drawer open={open} title={product ? 'Edit Product' : 'Add Product'} onClose={onClose} width="max-w-2xl">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FormField label="Product Images">
          <Controller
            name="images"
            control={control}
            render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} multiple />}
          />
        </FormField>

        <FormField label="Product Name" error={errors.name}>
          <input className={inputClass} {...register('name', { required: true })} />
        </FormField>

        <FormField label="Description" error={errors.description}>
          <textarea rows={4} className={inputClass} {...register('description')} />
        </FormField>

        <div className="grid sm:grid-cols-2 gap-x-4">
          <FormField label="Category">
            <select className={inputClass} {...register('categoryId')}>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </FormField>

          <FormField label="Subcategory">
            <select className={inputClass} {...register('subCategoryId')} disabled={!selectedCategoryId}>
              <option value="">Select subcategory</option>
              {subCategories.map((s) => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </select>
          </FormField>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4">
          <FormField label="Stock"><input type="number" className={inputClass} {...register('stock', { valueAsNumber: true })} /></FormField>
          <FormField label="MRP (₹)"><input type="number" step="0.01" className={inputClass} {...register('mrp', { valueAsNumber: true })} /></FormField>
          <FormField label="Selling Price (₹)" error={errors.price}><input type="number" step="0.01" className={inputClass} {...register('price', { required: true, valueAsNumber: true })} /></FormField>
          <FormField label="Distributor Price (₹)"><input type="number" step="0.01" className={inputClass} {...register('distributorPrice', { valueAsNumber: true })} /></FormField>
        </div>

        <div className="flex items-center gap-5 mb-4">
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" {...register('isFeatured')} /> Featured</label>
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" {...register('isBestSeller')} /> Best Seller</label>
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" {...register('isNewArrival')} /> New Arrival</label>
        </div>

        <FormField label="Status">
          <select className={inputClass} {...register('status')}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="draft">Draft</option>
          </select>
        </FormField>

        <div className="flex items-center gap-2.5 mt-6">
          <button type="submit" disabled={isSubmitting} className="flex-1 py-2.5 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[13.5px] font-semibold disabled:opacity-60">
            {isSubmitting ? 'Saving…' : product ? 'Save Changes' : 'Create Product'}
          </button>
          <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl text-[13.5px] font-semibold text-ink-900/60 dark:text-cream-100/60 hover:bg-forest-900/5 dark:hover:bg-cream-100/10">
            Cancel
          </button>
        </div>
      </form>
    </Drawer>
  );
}