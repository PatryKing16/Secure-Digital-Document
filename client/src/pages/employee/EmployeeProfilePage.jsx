import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { FiUser, FiMail, FiBriefcase, FiPhone, FiLock } from 'react-icons/fi';

const EmployeeProfilePage = () => {
  const { user, changePassword } = useAuth();
  const { register, handleSubmit, reset } = useForm();

  const onSubmit = async (data) => {
    try {
      await changePassword(data.currentPassword, data.newPassword);
      toast.success('Password updated successfully');
      reset();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to change password');
    }
  };

  const initials = (user?.name || 'A').split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();

  const details = [
    { label: 'Name', value: user?.name, icon: FiUser },
    { label: 'Email', value: user?.email, icon: FiMail },
    { label: 'Department', value: user?.department, icon: FiBriefcase },
    { label: 'Phone', value: user?.phone, icon: FiPhone }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Profile</h1>
        <p className="mt-1 text-sm text-slate-500">Manage your account details and security.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-lg font-semibold text-brand-700">
              {initials}
            </div>
            <div>
              <p className="font-semibold text-slate-900">{user?.name}</p>
              <p className="text-sm text-slate-500">{user?.email}</p>
            </div>
          </div>
          <div className="mt-6 space-y-1">
            {details.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-slate-50">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                  <Icon size={14} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-400">{label}</p>
                  <p className="truncate text-sm font-medium text-slate-800">{value || '—'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-2">
            <FiLock className="text-slate-400" size={16} />
            <h2 className="text-sm font-semibold text-slate-700">Change Password</h2>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Current Password</label>
              <input {...register('currentPassword', { required: true })} type="password" placeholder="••••••••" className="field-input" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">New Password</label>
              <input {...register('newPassword', { required: true, minLength: 6 })} type="password" placeholder="At least 6 characters" className="field-input" />
            </div>
            <button type="submit" className="btn-primary">Update Password</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EmployeeProfilePage;
