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
  const { user, signOut, config } = useApp();
  const store = config?.storeName || 'Kappat';

  return (
    <div className="min-h-dvh bg-sunk flex flex-col">
      <header className="bg-surface/85 backdrop-blur-xl border-b border-border sticky top-0 z-40">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-14 flex items-center gap-3">
          <Link to="/" className="flex items-baseline gap-2 shrink-0">
            <span className="text-[17px] font-semibold tracking-[-0.02em]">{store}</span>
            <span className="text-[13px] text-muted">{kind === 'admin' ? 'Admin' : 'Seller'}</span>
          </Link>

          <div className="ml-auto flex items-center gap-2 text-[14px] text-muted">
            <span className="hidden md:inline max-w-[22ch] truncate">{user?.email}</span>
            <button onClick={signOut} className="h-10 px-3 rounded-full hover:bg-sunk hover:text-ink">
              Sign out
            </button>
          </div>
        </div>

        <nav className="border-t border-border">
          <div className="max-w-[1400px] mx-auto px-2 md:px-6 flex items-center gap-1 overflow-x-auto no-scrollbar">
            {NAV[kind].map(n => (
              <NavLink key={n.to} to={n.to} end={n.end}
                className={({ isActive }) =>
                  `relative px-3 py-3 text-[15px] whitespace-nowrap transition-colors
                   ${isActive
                     ? 'text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] after:bg-accent'
                     : 'text-muted hover:text-ink'}`}>
                {n.label}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 md:px-8 py-6 md:py-8">
        <Outlet />
      </main>
    </div>
  );
}
