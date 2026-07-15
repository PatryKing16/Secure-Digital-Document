import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiHome, FiFileText, FiUpload, FiUser, FiLogOut, FiBriefcase } from 'react-icons/fi';

const employeeLinks = [
  { to: '/employee/dashboard', label: 'Dashboard', icon: FiHome },
  { to: '/employee/documents', label: 'My Documents', icon: FiFileText },
  { to: '/employee/upload', label: 'Upload Document', icon: FiUpload },
  { to: '/employee/profile', label: 'Profile', icon: FiUser }
];

const EmployeeLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.name || 'E').split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 flex-col bg-ink-900 p-6 text-white lg:flex">
        <div className="mb-8 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600">
            <FiBriefcase size={18} />
          </div>
          <div>
            <h2 className="text-sm font-semibold leading-tight">Employee Portal</h2>
            <p className="text-xs text-slate-400">Document Workspace</p>
          </div>
        </div>
        <nav className="space-y-1">
          {employeeLinks.map(({ to, label, icon: Icon }) => (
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
                <p className="font-medium text-slate-700">Employee</p>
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

export default EmployeeLayout;
