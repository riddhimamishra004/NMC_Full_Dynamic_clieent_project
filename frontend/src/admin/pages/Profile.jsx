import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAdminAuth } from '../context/AdminAuthContext';
import FormField, { inputClass } from '../components/FormField';
import ImageUploader from '../components/ImageUploader';

export default function Profile() {
  const { user, updateProfile, changePassword } = useAdminAuth();
  const profileForm = useForm({ defaultValues: { name: user?.name, email: user?.email, avatar: user?.avatar || '' } });
  const passwordForm = useForm({ defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' } });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const onProfileSubmit = async (data) => {
    setSavingProfile(true);
    try {
      await updateProfile(data);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSavingProfile(false);
    }
  };

  const onPasswordSubmit = async (data) => {
    if (data.newPassword !== data.confirmPassword) return toast.error("Passwords don't match");
    setSavingPassword(true);
    try {
      await changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success('Password changed');
      passwordForm.reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Change failed');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-2xl font-semibold mb-6">My Profile</h1>

      <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5 mb-5">
        <h2 className="font-display font-semibold text-[15px] mb-4">Profile Details</h2>
        <FormField label="Photo">
          <Controller name="avatar" control={profileForm.control} render={({ field }) => (
            <ImageUploader value={field.value} onChange={field.onChange} />
          )} />
        </FormField>
        <FormField label="Name"><input className={inputClass} {...profileForm.register('name', { required: true })} /></FormField>
        <FormField label="Email"><input className={inputClass} {...profileForm.register('email')} /></FormField>
        <div className="mb-4">
          <span className="text-[12px] text-ink-900/45 dark:text-cream-100/45">Role: </span>
          <span className="text-[12px] font-semibold capitalize">{user?.role}</span>
        </div>
        <button type="submit" disabled={savingProfile} className="px-6 py-2.5 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[13.5px] font-semibold disabled:opacity-60">
          {savingProfile ? 'Saving…' : 'Save Profile'}
        </button>
      </form>

      <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-5">
        <h2 className="font-display font-semibold text-[15px] mb-4">Change Password</h2>
        <FormField label="Current Password"><input type="password" className={inputClass} {...passwordForm.register('currentPassword', { required: true })} /></FormField>
        <FormField label="New Password"><input type="password" className={inputClass} {...passwordForm.register('newPassword', { required: true, minLength: 6 })} /></FormField>
        <FormField label="Confirm New Password"><input type="password" className={inputClass} {...passwordForm.register('confirmPassword', { required: true })} /></FormField>
        <button type="submit" disabled={savingPassword} className="px-6 py-2.5 rounded-xl bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 text-[13.5px] font-semibold disabled:opacity-60">
          {savingPassword ? 'Saving…' : 'Change Password'}
        </button>
      </form>
    </div>
  );
}
