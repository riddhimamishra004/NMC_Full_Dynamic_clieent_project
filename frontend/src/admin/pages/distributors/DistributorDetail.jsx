import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Wallet, Users, IndianRupee } from 'lucide-react';
import adminApi from '../../adminApi';
import StatusBadge from '../../components/StatusBadge';
import { inputClass } from '../../components/FormField';

export default function DistributorDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [kyc, setKyc] = useState('');

  const load = () => {
    adminApi.get(`/distributors/${id}`).then((res) => {
      setData(res.data);
      setKyc(res.data.user.kycStatus);
    }).catch(() => toast.error('Failed to load distributor'));
  };

  useEffect(() => { load(); }, [id]); // eslint-disable-line

  const saveKyc = async () => {
    try {
      await adminApi.patch(`/distributors/${id}/kyc`, { kycStatus: kyc });
      toast.success('KYC status updated');
      load();
    } catch {
      toast.error('Failed to update KYC');
    }
  };

  const toggleStatus = async () => {
    const newStatus = data.user.status === 'active' ? 'inactive' : 'active';
    try {
      const res = await adminApi.patch(`/distributors/${id}/status`, { status: newStatus });
      setData((d) => ({ ...d, user: res.data.user }));
      toast.success(`Distributor marked ${newStatus}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  if (!data) return null;
  const { user, bvWallet, incomeWallet, downlineCount, ordersCount } = data;

  return (
    <div>
      <Link to="/admin/distributors" className="flex items-center gap-1.5 text-[12.5px] text-ink-900/50 dark:text-cream-100/50 mb-4 hover:text-ink-900 dark:hover:text-cream-50 w-fit">
        <ArrowLeft size={14} /> Back to distributors
      </Link>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
          <div className="w-14 h-14 rounded-full bg-forest-700 dark:bg-leaf-500 flex items-center justify-center text-white dark:text-forest-900 font-display font-semibold text-xl mb-3">
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <h1 className="font-display text-xl font-semibold">{user.name}</h1>
          <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50">{user.mobile}</p>
          <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mb-1">Referral: {user.referralCode || '—'}</p>
          <p className="text-[12.5px] text-ink-900/50 dark:text-cream-100/50 mb-3">
            Joined {new Date(user.createdAt).toLocaleDateString('en-IN')}
          </p>
          <div className="flex items-center gap-2 mb-4">
            <StatusBadge status={user.status} />
            <StatusBadge status={user.kycStatus} />
          </div>
          <button onClick={toggleStatus} className="w-full py-2 rounded-xl bg-forest-900/5 dark:bg-cream-100/10 text-[12.5px] font-semibold">
            Mark as {user.status === 'active' ? 'Inactive' : 'Active'}
          </button>

          <div className="mt-5 pt-5 border-t border-forest-700/10 dark:border-gold-300/10">
            <label className="block text-[12px] font-semibold mb-1.5 text-ink-900/70 dark:text-cream-100/70">KYC Status</label>
            <select value={kyc} onChange={(e) => setKyc(e.target.value)} className={inputClass + ' mb-3'}>
              <option value="pending">Pending</option>
              <option value="submitted">Submitted</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
            </select>
            <button onClick={saveKyc} className="w-full py-2 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[12.5px] font-semibold">
              Update KYC
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-4">
              <Wallet size={16} className="text-forest-700 dark:text-leaf-400 mb-2" />
              <p className="font-display text-lg font-semibold">{bvWallet}</p>
              <p className="text-[11px] text-ink-900/45 dark:text-cream-100/45">BV Wallet</p>
            </div>
            <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-4">
              <IndianRupee size={16} className="text-forest-700 dark:text-leaf-400 mb-2" />
              <p className="font-display text-lg font-semibold">₹{incomeWallet}</p>
              <p className="text-[11px] text-ink-900/45 dark:text-cream-100/45">Income Wallet</p>
            </div>
            <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-4">
              <Users size={16} className="text-forest-700 dark:text-leaf-400 mb-2" />
              <p className="font-display text-lg font-semibold">{downlineCount}</p>
              <p className="text-[11px] text-ink-900/45 dark:text-cream-100/45">Downline</p>
            </div>
            <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-4">
              <p className="font-display text-lg font-semibold">{ordersCount}</p>
              <p className="text-[11px] text-ink-900/45 dark:text-cream-100/45">Orders Placed</p>
            </div>
          </div>

          <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
            <h2 className="font-display font-semibold text-[15px] mb-3">Binary Tree Position</h2>
            <p className="text-[13px] text-ink-900/60 dark:text-cream-100/60">
              Sponsor: {user.sponsorId || '—'} · Left leg BV: {user.leftLegBv ?? 0} · Right leg BV: {user.rightLegBv ?? 0}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
