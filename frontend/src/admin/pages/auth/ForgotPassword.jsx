import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { inputClass } from '../../components/FormField';

export default function ForgotPassword() {
  const { forgotPassword } = useAdminAuth();
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await forgotPassword(identifier);
      setSent(true);
      if (res.devResetToken) setDevToken(res.devResetToken);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream-50 dark:bg-[#111510] px-4">
      <div className="w-full max-w-sm">
        <Link to="/admin/login" className="flex items-center gap-1.5 text-[12.5px] text-ink-900/50 dark:text-cream-100/50 mb-6 hover:text-ink-900 dark:hover:text-cream-50">
          <ArrowLeft size={14} /> Back to login
        </Link>

        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-6">
          <h1 className="font-display text-xl font-semibold mb-1.5">Forgot password</h1>
          <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mb-5">
            Enter your admin email or mobile and we'll send you a reset link.
          </p>

          {sent ? (
            <div className="text-[13.5px] text-leaf-600 dark:text-leaf-400 bg-leaf-500/10 rounded-xl p-4">
              If that account exists, a reset link has been sent.
              {devToken && (
                <div className="mt-3 text-[12px] text-ink-900/60 dark:text-cream-100/60">
                  Dev mode token:{' '}
                  <Link to={`/admin/reset-password?token=${devToken}`} className="font-mono underline break-all">
                    {devToken}
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={onSubmit}>
              <input value={identifier} onChange={(e) => setIdentifier(e.target.value)} className={inputClass + ' mb-4'} required autoFocus placeholder="Email or mobile" />
              <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[13.5px] font-semibold disabled:opacity-60">
                {loading ? 'Sending…' : 'Send reset link'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
