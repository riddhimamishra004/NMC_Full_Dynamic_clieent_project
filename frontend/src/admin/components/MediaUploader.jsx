import { useRef, useState } from 'react';
import { UploadCloud, X, Loader2, Film } from 'lucide-react';
import toast from 'react-hot-toast';
import adminApi from '../adminApi';

const isVideoUrl = (url = '') => /\.(mp4|webm|mov|ogg)(\?|$)/i.test(url);

/**
 * Single media (image OR video) uploader for hero banners.
 * value: string URL
 * onChange: (newValue) => void
 */
export default function MediaUploader({ value, onChange, label }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (files) => {
    if (!files?.length) return;
    const file = files[0];
    if (file.size > 50 * 1024 * 1024) {
      toast.error('File too large — max 50MB');
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append('image', file);
      const res = await adminApi.post('/upload/single', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onChange(res.data.url);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      {label && <label className="block text-[12.5px] font-semibold mb-1.5 text-ink-900/70 dark:text-cream-100/70">{label}</label>}

      <div className="flex flex-wrap gap-3">
        {value && (
          <div className="relative w-40 h-24 rounded-xl overflow-hidden border border-forest-700/10 dark:border-gold-300/10 group bg-black/5">
            {isVideoUrl(value) ? (
              <video src={value} className="w-full h-full object-cover" muted />
            ) : (
              <img src={value} alt="" className="w-full h-full object-cover" />
            )}
            {isVideoUrl(value) && (
              <div className="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded-full flex items-center gap-1">
                <Film size={9} /> Video
              </div>
            )}
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={11} />
            </button>
          </div>
        )}

        {!value && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="w-40 h-24 rounded-xl border-2 border-dashed border-forest-700/20 dark:border-gold-300/20 flex flex-col items-center justify-center text-ink-900/40 dark:text-cream-100/40 hover:border-forest-700/40 dark:hover:border-gold-300/40 transition-colors"
          >
            {uploading ? <Loader2 size={20} className="animate-spin" /> : <UploadCloud size={20} />}
            <span className="text-[10px] mt-1.5">{uploading ? 'Uploading…' : 'Upload image or video'}</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
