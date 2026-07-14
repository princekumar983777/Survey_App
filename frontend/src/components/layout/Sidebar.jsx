import { NavLink } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';

const adminLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: '▦' },
  { to: '/surveys', label: 'Surveys', icon: '▤' },
  { to: '/responses', label: 'Responses', icon: '◨' },
  { to: '/profile', label: 'Profile', icon: '◍' },
];

const userLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: '▦' },
  { to: '/surveys', label: 'Available Surveys', icon: '▤' },
  { to: '/responses', label: 'My Responses', icon: '◨' },
  { to: '/profile', label: 'Profile', icon: '◍' },
];

const Sidebar = ({ onNavigate }) => {
  const { isAdmin, user, logout } = useAuth();
  const links = isAdmin ? adminLinks : userLinks;

  return (
    <aside className="flex h-full w-64 flex-col justify-between border-r border-ink-100 bg-white dark:border-ink-600 dark:bg-ink-800">
      <div>
        <div className="flex items-center gap-2 px-6 py-6">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-signal-500 font-mono text-sm font-bold text-paper">
            ⬡
          </span>
          <span className="font-display text-lg font-semibold text-ink-800 dark:text-ink-50">
            Fieldnote
          </span>
        </div>
        <nav className="flex flex-col gap-1 px-3">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-signal-50 text-signal-700 dark:bg-signal-800 dark:text-signal-100'
                    : 'text-ink-500 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-ink-700'
                }`
              }
            >
              <span aria-hidden="true">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-ink-100 p-4 dark:border-ink-600">
        <div className="mb-3 flex items-center gap-2 px-2">
          <div className="grid h-8 w-8 place-items-center rounded-full bg-ink-100 font-display text-sm font-semibold text-ink-600 dark:bg-ink-600 dark:text-ink-100">
            {user?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink-700 dark:text-ink-50">{user?.name}</p>
            <p className="truncate text-xs text-ink-400 capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-ink-500 transition-colors hover:bg-coral-500/10 hover:text-coral-500 dark:text-ink-200"
        >
          <span aria-hidden="true">⏻</span> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
