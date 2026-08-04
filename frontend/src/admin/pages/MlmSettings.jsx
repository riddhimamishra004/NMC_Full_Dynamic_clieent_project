import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import adminApi from '../adminApi';
import FormField, { inputClass } from '../components/FormField';
import CrudPage from '../components/CrudPage';

const packageConfig = {
  title: 'Joining Packages',
  endpoint: '/mlm-settings/packages',
  searchPlaceholder: 'Search packages…',
  defaultValues: { name: '', requiredBv: 0, weeklyCapping: 0, price: 0, isActive: true },
  columns: [
    { key: 'name', header: 'Package' },
    { key: 'price', header: 'Price (₹)' },
    { key: 'requiredBv', header: 'Required BV' },
    { key: 'weeklyCapping', header: 'Weekly Capping (₹)' },
  ],
  fields: [
    { name: 'name', label: 'Package Name', required: true },
    { name: 'price', label: 'Price (₹)', type: 'number', required: true },
    { name: 'requiredBv', label: 'Required BV', type: 'number', required: true },
    { name: 'weeklyCapping', label: 'Weekly Capping (₹)', type: 'number', required: true },
    { name: 'isActive', label: 'Active', type: 'checkbox', checkboxLabel: 'Package is active' },
  ],
};

const levelIncomeConfig = {
  title: 'Level / Sponsor Income',
  endpoint: '/mlm-settings/level-income',
  searchPlaceholder: 'Search levels…',
  defaultValues: { levelNumber: 1, levelName: '', percentage: 0 },
  columns: [
    { key: 'levelNumber', header: 'Level #' },
    { key: 'levelName', header: 'Name' },
    { key: 'percentage', header: '%' },
  ],
  fields: [
    { name: 'levelNumber', label: 'Level Number', type: 'number', required: true },
    { name: 'levelName', label: 'Level Name', required: true },
    { name: 'percentage', label: 'Percentage (%)', type: 'number', required: true },
  ],
};

const leaderRankConfig = {
  title: 'Leader Ranks',
  endpoint: '/mlm-settings/leader-ranks',
  searchPlaceholder: 'Search ranks…',
  defaultValues: { rankName: '', leftRatio: 1, rightRatio: 1, prizeAmount: 0, sortOrder: 0 },
  columns: [
    { key: 'rankName', header: 'Rank' },
    { key: 'leftRatio', header: 'Left Ratio' },
    { key: 'rightRatio', header: 'Right Ratio' },
    { key: 'prizeAmount', header: 'Prize (₹)' },
  ],
  fields: [
    { name: 'rankName', label: 'Rank Name', required: true },
    { name: 'leftRatio', label: 'Left Ratio', type: 'number', required: true },
    { name: 'rightRatio', label: 'Right Ratio', type: 'number', required: true },
    { name: 'prizeAmount', label: 'Prize Amount (₹)', type: 'number', required: true },
    { name: 'sortOrder', label: 'Sort Order', type: 'number' },
  ],
};

const rewardRankConfig = {
  title: 'Reward Ranks',
  endpoint: '/mlm-settings/reward-ranks',
  searchPlaceholder: 'Search rewards…',
  defaultValues: { rankName: '', matchingThreshold: 0, rewardAmount: 0, extraDescription: '' },
  columns: [
    { key: 'rankName', header: 'Rank' },
    { key: 'matchingThreshold', header: 'Matching Threshold (BV)' },
    { key: 'rewardAmount', header: 'Reward (₹)' },
  ],
  fields: [
    { name: 'rankName', label: 'Rank Name', required: true },
    { name: 'matchingThreshold', label: 'Matching Threshold (BV)', type: 'number', required: true },
    { name: 'rewardAmount', label: 'Reward Amount (₹)', type: 'number', required: true },
    { name: 'extraDescription', label: 'Extra Description (e.g. car/bike/tour)', type: 'textarea' },
  ],
};

function GeneralConfig() {
  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      referralIncomePercent: 10, matchingCommissionPercent: 10, bvToInr: 9,
      wallet: { minWithdrawal: 500, tdsPercent: 5, adminChargePercent: 5 },
    },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.get('/mlm-settings/config').then((res) => { reset(res.data); setLoading(false); }).catch(() => setLoading(false));
  }, [reset]);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      await adminApi.put('/mlm-settings/config', data);
      toast.success('MLM configuration updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl">
      <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5 mb-5">
        <h2 className="font-display font-semibold text-[15px] mb-4">Income Settings</h2>
        <div className="grid sm:grid-cols-3 gap-x-4">
          <FormField label="Referral Income (%)"><input type="number" step="0.01" className={inputClass} {...register('referralIncomePercent', { valueAsNumber: true })} /></FormField>
          <FormField label="Matching Commission (%)"><input type="number" step="0.01" className={inputClass} {...register('matchingCommissionPercent', { valueAsNumber: true })} /></FormField>
          <FormField label="1 BV = ₹"><input type="number" step="0.01" className={inputClass} {...register('bvToInr', { valueAsNumber: true })} /></FormField>
        </div>
      </div>

      <div className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5 mb-6">
        <h2 className="font-display font-semibold text-[15px] mb-4">Wallet Settings</h2>
        <div className="grid sm:grid-cols-3 gap-x-4">
          <FormField label="Min Withdrawal (₹)"><input type="number" className={inputClass} {...register('wallet.minWithdrawal', { valueAsNumber: true })} /></FormField>
          <FormField label="TDS (%)"><input type="number" step="0.01" className={inputClass} {...register('wallet.tdsPercent', { valueAsNumber: true })} /></FormField>
          <FormField label="Admin Charge (%)"><input type="number" step="0.01" className={inputClass} {...register('wallet.adminChargePercent', { valueAsNumber: true })} /></FormField>
        </div>
      </div>

      <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[13.5px] font-semibold disabled:opacity-60">
        {saving ? 'Saving…' : 'Save Changes'}
      </button>
    </form>
  );
}

const TABS = [
  { key: 'general', label: 'General' },
  { key: 'packages', label: 'Packages' },
  { key: 'level', label: 'Level Income' },
  { key: 'leader', label: 'Leader Ranks' },
  { key: 'reward', label: 'Reward Ranks' },
];

export default function MlmSettings() {
  const [tab, setTab] = useState('general');

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-1">MLM Settings</h1>
      <p className="text-[13px] text-ink-900/50 dark:text-cream-100/50 mb-5">
        Joining packages, referral/level income, wallet rules, and rank rewards.
      </p>

      <div className="flex items-center gap-1.5 mb-6 overflow-x-auto scrollbar-none">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-3.5 py-2 rounded-xl text-[12.5px] font-semibold whitespace-nowrap transition-colors ${
              tab === t.key
                ? 'bg-forest-700 text-white dark:bg-leaf-500 dark:text-forest-900'
                : 'bg-forest-900/5 dark:bg-cream-100/10 text-ink-900/60 dark:text-cream-100/60'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'general' && <GeneralConfig />}
      {tab === 'packages' && <CrudPage config={packageConfig} />}
      {tab === 'level' && <CrudPage config={levelIncomeConfig} />}
      {tab === 'leader' && <CrudPage config={leaderRankConfig} />}
      {tab === 'reward' && <CrudPage config={rewardRankConfig} />}
    </div>
  );
}
