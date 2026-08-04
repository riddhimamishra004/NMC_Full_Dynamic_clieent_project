import { useRef, useState } from 'react';
import { UploadCloud, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import adminApi from '../adminApi';

/**
 * Single or multi image uploader.
 * value: string (single) or string[] (multiple) of URLs.
 * onChange: (newValue) => void
 */
export default function ImageUploader({ value, onChange, multiple = false, label }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const urls = multiple ? (Array.isArray(value) ? value : []) : value ? [value] : [];

  const handleFiles = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      if (multiple) {
        const form = new FormData();
        [...files].forEach((f) => form.append('images', f));
        const res = await adminApi.post('/upload/multiple', form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const newUrls = res.data.images.map((i) => i.url);
        onChange([...(Array.isArray(value) ? value : []), ...newUrls]);
      } else {
        const form = new FormData();
        form.append('image', files[0]);
        const res = await adminApi.post('/upload/single', form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        onChange(res.data.url);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const removeAt = (idx) => {
    if (multiple) onChange(urls.filter((_, i) => i !== idx));
    else onChange('');
  };

  return (
    <div>
      {label && <label className="block text-[12.5px] font-semibold mb-1.5 text-ink-900/70 dark:text-cream-100/70">{label}</label>}

      <div className="flex flex-wrap gap-3">
        {urls.map((url, idx) => (
          <div key={url + idx} className="relative w-20 h-20 rounded-xl overflow-hidden border border-forest-700/10 dark:border-gold-300/10 group">
            <img src={url} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => removeAt(idx)}
              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={11} />
            </button>
          </div>
        ))}

        {(multiple || urls.length === 0) && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="w-20 h-20 rounded-xl border-2 border-dashed border-forest-700/20 dark:border-gold-300/20 flex flex-col items-center justify-center text-ink-900/40 dark:text-cream-100/40 hover:border-forest-700/40 dark:hover:border-gold-300/40 transition-colors"
          >
            {uploading ? <Loader2 size={18} className="animate-spin" /> : <UploadCloud size={18} />}
            <span className="text-[9.5px] mt-1">{uploading ? 'Uploading' : 'Upload'}</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
