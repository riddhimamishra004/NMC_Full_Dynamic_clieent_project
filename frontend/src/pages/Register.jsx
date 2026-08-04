import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', mobile: '', email: '', password: '',
    sponsorId: '', placementSide: 'left',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.message || 'Backend not connected yet — connect the API to enable registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-6 py-16">
      <div className="text-center mb-8">
        <img src="/logo.jpeg" className="h-16 w-16 rounded-full mx-auto mb-4" />
        <h1 className="font-display text-2xl font-semibold">Join NMC</h1>
        <p className="text-ink-900/60 dark:text-cream-100/60 text-sm mt-1">Create your account as a customer or distributor</p>
      </div>

      <form onSubmit={submit} className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-7 flex flex-col gap-4">
        {error && <div className="text-sm text-red-500 bg-red-500/10 px-4 py-2.5 rounded-xl">{error}</div>}
        <input required placeholder="Full name" className="input" value={form.name} onChange={update('name')} />
        <div className="grid grid-cols-2 gap-4">
          <input required placeholder="Mobile number" className="input" value={form.mobile} onChange={update('mobile')} />
          <input placeholder="Email (optional)" className="input" value={form.email} onChange={update('email')} />
        </div>
        <input required type="password" placeholder="Create password" className="input" value={form.password} onChange={update('password')} />

        <div className="border-t border-forest-700/10 dark:border-gold-300/10 pt-4 mt-1">
          <div className="text-[11px] uppercase tracking-wide text-ink-900/50 dark:text-cream-100/50 font-semibold mb-3">
            Distributor details (optional)
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input placeholder="Sponsor ID" className="input" value={form.sponsorId} onChange={update('sponsorId')} />
            <select className="input" value={form.placementSide} onChange={update('placementSide')}>
              <option value="left">Placement: Left</option>
              <option value="right">Placement: Right</option>
            </select>
          </div>
        </div>

        <button disabled={loading} className="bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 font-bold py-3.5 rounded-full disabled:opacity-60 mt-1">
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="text-center text-sm text-ink-900/60 dark:text-cream-100/60 mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-forest-700 dark:text-leaf-400 font-semibold">
          Sign in
        </Link>
      </p>
    </div>
  );
}
