import { Link, NavLink } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import Logo from './Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const NAV = [
  { to: '/', label: 'Verify', end: true },
  { to: '/history', label: 'History', auth: true },
  { to: '/methodology', label: 'Methodology' },
];

const linkClass = (height) => ({ isActive }) =>
  `relative flex ${height} items-center text-sm font-medium transition-colors ${
    isActive
      ? 'text-ink-900 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-brand-600'
      : 'text-ink-500 hover:text-ink-900'
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const items = NAV.filter((i) => !i.auth || user);

  return (
    <header className="sticky top-0 z-30 border-b border-ink-200 bg-white">
      <div className="container-page flex h-16 items-center justify-between">
        <div className="flex items-center gap-10">
          <Link to="/" aria-label="TruthLens home"><Logo /></Link>
          <nav className="hidden items-stretch gap-7 sm:flex" aria-label="Main">
            {items.map((i) => (
              <NavLink key={i.to} to={i.to} end={i.end} className={linkClass('h-16')}>{i.label}</NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="flex items-center gap-2.5">
                {user.picture ? (
                  <img src={user.picture} alt="" referrerPolicy="no-referrer" className="h-7 w-7 rounded-full border border-ink-200" />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink-100 text-xs font-semibold text-ink-700">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="hidden text-sm text-ink-700 md:inline">{user.name}</span>
              </div>
              <button onClick={logout} className="btn-ghost !px-3 !py-2" title="Sign out">
                <LogOut size={15} /> <span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          ) : (
            <Link to="/login" className="btn-primary !py-2">Sign in</Link>
          )}
        </div>
      </div>

      {/* Mobile navigation row */}
      <nav className="container-page flex gap-6 border-t border-ink-100 sm:hidden" aria-label="Main (mobile)">
        {items.map((i) => (
          <NavLink key={i.to} to={i.to} end={i.end} className={linkClass('h-11')}>{i.label}</NavLink>
        ))}
      </nav>
    </header>
  );
}