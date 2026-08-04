import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { inputClass } from '../../components/FormField';

export default function Login() {
  const { login } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(identifier, password);
      navigate(location.state?.from?.pathname || '/admin', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream-50 dark:bg-[#111510] px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-forest-700 dark:bg-leaf-500 flex items-center justify-center text-white dark:text-forest-900 font-display font-semibold text-lg mx-auto mb-3">
            N
          </div>
          <h1 className="font-display text-2xl font-semibold">Admin Panel</h1>
          <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mt-1">Sign in to manage NMC</p>
        </div>

        <div className="flex gap-2 bg-forest-900/5 dark:bg-cream-100/5 rounded-full p-1 mb-6">
          <Link
            to="/login"
            className="flex-1 py-2.5 rounded-full text-sm font-semibold text-center text-ink-900/60 dark:text-cream-100/60 hover:bg-forest-900/5 dark:hover:bg-cream-100/10 transition-colors"
          >
            User Login
          </Link>
          <button
            type="button"
            className="flex-1 py-2.5 rounded-full text-sm font-semibold bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 transition-colors"
          >
            Admin Login
          </button>
        </div>

        <form onSubmit={onSubmit} className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-6">
          <div className="mb-4">
            <label className="block text-[12.5px] font-semibold mb-1.5 text-ink-900/70 dark:text-cream-100/70">Email or Mobile</label>
            <input value={identifier} onChange={(e) => setIdentifier(e.target.value)} className={inputClass} required autoFocus />
          </div>
          <div className="mb-2">
            <label className="block text-[12.5px] font-semibold mb-1.5 text-ink-900/70 dark:text-cream-100/70">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} required />
          </div>
          <div className="text-right mb-5">
            <Link to="/admin/forgot-password" className="text-[12px] text-forest-700 dark:text-leaf-400 font-medium hover:underline">
              Forgot password?
            </Link>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[13.5px] font-semibold disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 size={15} className="animate-spin" />}
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
