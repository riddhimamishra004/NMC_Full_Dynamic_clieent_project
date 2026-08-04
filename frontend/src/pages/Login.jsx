import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(mobile, password);
      const redirectTo = params.get('redirect') || new URLSearchParams(window.location.search).get('redirect');
      navigate(redirectTo || '/profile', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Backend not connected yet — connect the API to enable login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-6 py-16">
      <div className="text-center mb-8">
        <img src="/logo.jpeg" className="h-16 w-16 rounded-full mx-auto mb-4" />
        <h1 className="font-display text-2xl font-semibold">Welcome back</h1>
        <p className="text-ink-900/60 dark:text-cream-100/60 text-sm mt-1">Sign in to your NMC account</p>
      </div>

      {/* User / Admin login switch */}
      <div className="flex gap-2 bg-forest-900/5 dark:bg-cream-100/5 rounded-full p-1 mb-6">
        <button
          type="button"
          className="flex-1 py-2.5 rounded-full text-sm font-semibold bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 transition-colors"
        >
          User Login
        </button>
        <Link
          to="/admin/login"
          className="flex-1 py-2.5 rounded-full text-sm font-semibold text-center text-ink-900/60 dark:text-cream-100/60 hover:bg-forest-900/5 dark:hover:bg-cream-100/10 transition-colors"
        >
          Admin Login
        </Link>
      </div>

      <form onSubmit={submit} className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-7 flex flex-col gap-4">
        {error && <div className="text-sm text-red-500 bg-red-500/10 px-4 py-2.5 rounded-xl">{error}</div>}
        <input required value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="Mobile number" className="input" />
        <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="input" />
        <button disabled={loading} className="bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 font-bold py-3.5 rounded-full disabled:opacity-60">
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="text-center text-sm text-ink-900/60 dark:text-cream-100/60 mt-6">
        New distributor or customer?{' '}
        <Link to="/register" className="text-forest-700 dark:text-leaf-400 font-semibold">
          Create an account
        </Link>
      </p>
    </div>
  );
}
