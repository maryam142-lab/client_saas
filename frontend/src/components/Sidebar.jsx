import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const links = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Clients', to: '/clients' },
  { label: 'Projects', to: '/projects' },
  { label: 'Tasks', to: '/tasks' },
  { label: 'Invoices', to: '/invoices' },
  { label: 'Chat', to: '/chat' },
  { label: 'Proposal Generator', to: '/proposal-generator' },
];

function Sidebar({ onClose, showClose = false, className = '' }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const visibilityClass = showClose ? 'block' : 'hidden md:block';

  return (
    <aside className={`${visibilityClass} w-72 shrink-0 rounded-3xl bg-slate-900 p-6 text-slate-100 shadow-card ${className}`}>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <div className="mb-3 text-xs uppercase tracking-[0.3em] text-slate-400">SaaS Admin</div>
          <h1 className="text-2xl font-semibold">ClientFlow</h1>
        </div>
        {showClose ? (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 text-slate-200 transition hover:bg-slate-800"
            aria-label="Close menu"
          >
            X
          </button>
        ) : null}
      </div>
      <p className="mb-6 text-sm text-slate-400">
        Manage clients, projects, and daily tasks from one dashboard.
      </p>

      <nav className="space-y-2">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `block rounded-2xl px-4 py-3 text-sm font-medium transition ${
                isActive ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-8 rounded-3xl bg-slate-800 p-4 text-sm text-slate-300">
        <p className="font-medium text-white">Workspace preview</p>
        <p className="mt-2 text-slate-400">Everything you need for client operations in one place.</p>

        <button
          type="button"
          onClick={toggleTheme}
          className="mt-4 w-full rounded-2xl border border-slate-700 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-200 transition hover:bg-slate-900"
        >
          {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
        </button>

        {user ? (
          <div className="mt-4 space-y-3 rounded-3xl bg-slate-900 p-4 text-sm text-slate-200">
            <div>
              <p className="font-medium">{user.name}</p>
              <p className="text-slate-400">{user.role === 'admin' ? 'Freelancer / Agency' : 'Client'}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="w-full rounded-2xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
            >
              Logout
            </button>
          </div>
        ) : null}
      </div>
    </aside>
  );
}

export default Sidebar;

