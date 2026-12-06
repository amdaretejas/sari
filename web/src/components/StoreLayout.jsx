import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useApp } from '../lib/store.jsx';

export default function StoreLayout() {
  const { cartCount, user, config } = useApp();
  const { pathname } = useLocation();

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="min-h-dvh flex flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-raised focus:px-4 focus:py-2 focus:rounded-full">
        Skip to content
      </a>

      <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link to="/" className="font-display text-[22px] tracking-tight shrink-0">
            {config?.storeName || 'Sarees'}
          </Link>

          <nav className="hidden md:flex items-center gap-1 ml-4 text-[15px]">
            <TopLink to="/sarees">All sarees</TopLink>
            <TopLink to="/sarees?occasion=Wedding">Wedding</TopLink>
            <TopLink to="/sarees?occasion=Daily">Daily wear</TopLink>
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <IconLink to="/sarees" label="Search">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" strokeLinecap="round" />
              </svg>
            </IconLink>
            <IconLink to={user ? '/account' : '/sign-in'} label={user ? 'My account' : 'Sign in'}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <circle cx="12" cy="8" r="3.5" /><path d="M4.5 20c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5" strokeLinecap="round" />
              </svg>
            </IconLink>
            <IconLink to="/bag" label={`Bag, ${cartCount} items`}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M5 8h14l-1 12H6L5 8Z" strokeLinejoin="round" /><path d="M9 8V6a3 3 0 0 1 6 0v2" strokeLinecap="round" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 grid place-items-center
                                 rounded-full bg-accent text-white text-[11px] font-semibold tabular-nums">
                  {cartCount}
                </span>
              )}
            </IconLink>
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-20 border-t border-border bg-sunk">
        <div className="max-w-6xl mx-auto px-4 py-10 grid gap-8 sm:grid-cols-3 text-[15px]">
          <div>
            <p className="font-display text-lg mb-2">{config?.storeName || 'Sarees'}</p>
            <p className="text-muted">Handpicked sarees from trusted shops across India, delivered to your door.</p>
          </div>
          <div className="flex flex-col gap-2">
            <Link to="/sarees" className="text-muted hover:text-ink">Shop all sarees</Link>
            <Link to="/orders" className="text-muted hover:text-ink">Track my order</Link>
            <Link to="/sell" className="text-muted hover:text-ink">Sell on our website</Link>
          </div>
          <div className="text-muted">
            <p>Need help? Call or WhatsApp us.</p>
            <p className="mt-1 text-ink font-medium">+91 00000 00000</p>
          </div>
        </div>
        <p className="text-center text-sm text-muted pb-8">© {new Date().getFullYear()} {config?.storeName || 'Sarees'}</p>
      </footer>
    </div>
  );
}

const TopLink = ({ to, children }) => (
  <NavLink to={to} className={({ isActive }) =>
    `px-3 py-2 rounded-full hover:bg-sunk ${isActive ? 'text-accent' : 'text-ink'}`}>{children}</NavLink>
);

const IconLink = ({ to, label, children }) => (
  <Link to={to} aria-label={label} title={label}
    className="relative w-11 h-11 grid place-items-center rounded-full hover:bg-sunk text-ink">
    {children}
  </Link>
);
