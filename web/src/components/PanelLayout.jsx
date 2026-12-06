import { NavLink, Outlet, Link } from 'react-router-dom';
import { useApp } from '../lib/store.jsx';

const NAV = {
  seller: [
    { to: '/seller', label: 'My sarees', end: true },
    { to: '/seller/orders', label: 'Orders' },
    { to: '/seller/shop', label: 'Shop details' },
  ],
  admin: [
    { to: '/admin', label: 'Overview', end: true },
    { to: '/admin/orders', label: 'Orders & payments' },
    { to: '/admin/shops', label: 'Shops' },
    { to: '/admin/payouts', label: 'Payouts' },
  ],
};

export default function PanelLayout({ kind }) {
  const { user, signOut } = useApp();
  return (
    <div className="min-h-dvh bg-sunk">
      <header className="bg-raised border-b border-border sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-6">
          <Link to="/" className="text-[17px] font-semibold tracking-[-0.02em]">{kind === 'admin' ? 'Admin' : 'Seller'}</Link>
          <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar -mx-1 px-1">
            {NAV[kind].map(n => (
              <NavLink key={n.to} to={n.to} end={n.end}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-full text-sm whitespace-nowrap ${isActive ? 'bg-ink text-white' : 'text-muted hover:bg-sunk'}`}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm text-muted">
            <span className="hidden sm:inline">{user?.email}</span>
            <button onClick={signOut} className="hover:text-ink underline underline-offset-2">Sign out</button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-6"><Outlet /></main>
    </div>
  );
}
