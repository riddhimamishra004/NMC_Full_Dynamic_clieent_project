import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { inputClass } from '../../components/FormField';

export default function ResetPassword() {
  const { resetPassword } = useAdminAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [token, setToken] = useState(params.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) return toast.error("Passwords don't match");
    setLoading(true);
    try {
      await resetPassword({ token, password });
      toast.success('Password reset — please log in');
      navigate('/admin/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream-50 dark:bg-[#111510] px-4">
      <div className="w-full max-w-sm">
        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-6">
          <h1 className="font-display text-xl font-semibold mb-1.5">Reset password</h1>
          <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mb-5">Enter your reset token and a new password.</p>

          <form onSubmit={onSubmit}>
            <input value={token} onChange={(e) => setToken(e.target.value)} className={inputClass + ' mb-4 font-mono text-[12px]'} required placeholder="Reset token" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass + ' mb-4'} required placeholder="New password" minLength={6} />
            <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputClass + ' mb-5'} required placeholder="Confirm new password" minLength={6} />
            <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[13.5px] font-semibold disabled:opacity-60">
              {loading ? 'Resetting…' : 'Reset password'}
            </button>
          </form>
          <Link to="/admin/login" className="block text-center mt-4 text-[12.5px] text-ink-900/50 dark:text-cream-100/50 hover:underline">
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
