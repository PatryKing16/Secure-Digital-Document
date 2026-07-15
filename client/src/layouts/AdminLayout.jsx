import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiHome, FiUsers, FiFileText, FiBarChart2, FiUser, FiLogOut, FiShield } from 'react-icons/fi';

const adminLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: FiHome },
  { to: '/admin/employees', label: 'Employees', icon: FiUsers },
  { to: '/admin/documents', label: 'Documents', icon: FiFileText },
  { to: '/admin/reports', label: 'Reports', icon: FiBarChart2 },
  { to: '/admin/profile', label: 'Profile', icon: FiUser }
];

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.name || 'A').split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 flex-col bg-ink-900 p-6 text-white lg:flex">
        <div className="mb-8 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600">
            <FiShield size={18} />
          </div>
          <div>
            <h2 className="text-sm font-semibold leading-tight">DMS Admin</h2>
            <p className="text-xs text-slate-400">Operations Center</p>
          </div>
        </div>
        <nav className="space-y-1">
          {adminLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                  isActive ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>
        <button onClick={handleLogout} className="mt-auto flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white">
          <FiLogOut size={16} />
          Logout
        </button>
      </aside>
      <div className="flex-1">
        <header className="border-b border-slate-200 bg-white/80 px-6 py-4 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Welcome back</p>
              <h1 className="text-lg font-semibold text-slate-900">{user?.name}</h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right text-sm leading-tight">
                <p className="text-slate-500">{user?.email}</p>
                <p className="font-medium text-slate-700">Administrator</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                {initials}
              </div>
            </div>
          </div>
        </header>
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
