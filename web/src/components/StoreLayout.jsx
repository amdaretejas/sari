import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useApp } from '../lib/store.jsx';

const LINKS = [
  { to: '/sarees', label: 'All sarees' },
  { to: '/sarees?occasion=Wedding', label: 'Wedding' },
  { to: '/sarees?occasion=Festive', label: 'Festive' },
  { to: '/sarees?occasion=Daily', label: 'Daily wear' },
  { to: '/sarees?fabric=Kanjivaram%20silk', label: 'Silk' },
];

export default function StoreLayout() {
  const { cartCount, user, config } = useApp();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const store = config?.storeName || 'Kappat';

  useEffect(() => { window.scrollTo(0, 0); setMenu(false); }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menu]);

  return (
    <div className="min-h-dvh flex flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[60] focus:bg-raised focus:px-4 focus:py-2 focus:rounded-full">
        Skip to content
      </a>

      <header className="sticky top-0 z-50 bg-surface/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-14 md:h-[54px] flex items-center gap-2">
          <button onClick={() => setMenu(true)} aria-label="Open menu" aria-expanded={menu}
            className="md:hidden -ml-2 w-11 h-11 grid place-items-center">
            <Bars />
          </button>

          <Link to="/" className="text-[19px] font-semibold tracking-[-0.02em] shrink-0 px-1">
            {store}
          </Link>

          <nav className="hidden md:flex items-center gap-1 ml-6 flex-1">
            {LINKS.map(l => (
              <NavLink key={l.label} to={l.to}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-full text-[15px] transition-colors
                   ${isActive ? 'text-ink bg-sunk' : 'text-muted hover:text-ink'}`}>
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <Link to={user ? '/account' : '/sign-in'}
              className="hidden sm:flex items-center h-11 px-3 text-[15px] text-muted hover:text-ink">
              {user ? 'Account' : 'Sign in'}
            </Link>
            <Link to="/bag" aria-label={`Bag, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
              className="flex items-center gap-1.5 h-11 px-3 text-[15px] text-muted hover:text-ink">
              <Bag />
              {cartCount > 0 && (
                <span className="min-w-[20px] h-5 px-1 grid place-items-center rounded-full bg-accent text-white text-[12px] font-semibold tabular-nums">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {menu && (
        <div className="fixed inset-0 z-[60] bg-surface md:hidden flex flex-col">
          <div className="h-14 px-4 flex items-center justify-between border-b border-border">
            <span className="text-[19px] font-semibold tracking-[-0.02em]">{store}</span>
            <button onClick={() => setMenu(false)} aria-label="Close menu"
              className="-mr-2 w-11 h-11 grid place-items-center text-[26px] leading-none">×</button>
          </div>
          <nav className="flex-1 overflow-y-auto px-5 py-2">
            {[...LINKS,
              { to: user ? '/account' : '/sign-in', label: user ? 'My account' : 'Sign in' },
              { to: '/orders', label: 'Track my order' },
            ].map(l => (
              <Link key={l.label} to={l.to}
                className="flex items-center justify-between py-4 border-b border-border text-[21px] font-medium tracking-[-0.02em]">
                {l.label}
                <span aria-hidden className="text-muted text-[17px]">›</span>
              </Link>
            ))}
          </nav>
          <div className="p-5 border-t border-border">
            <a href="tel:+910000000000" className="quiet-link text-[17px]">Call us on +91 00000 00000</a>
          </div>
        </div>
      )}

      <main id="main" className="flex-1"><Outlet /></main>

      <footer className="bg-sunk border-t border-border">
        <div className="max-w-[1400px] mx-auto px-5 md:px-8 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 text-[15px]">
          <div className="lg:col-span-2">
            <p className="text-[19px] font-semibold tracking-[-0.02em]">{store}</p>
            <p className="mt-3 text-muted max-w-sm leading-relaxed">
              Handpicked sarees from trusted shops across India. Every pallu, border and
              weave photographed close up, so you see it as you would in the shop.
            </p>
          </div>
          <nav className="flex flex-col gap-2.5">
            <p className="eyebrow mb-1">Shop</p>
            {LINKS.slice(0, 4).map(l => (
              <Link key={l.label} to={l.to} className="text-muted hover:text-ink">{l.label}</Link>
            ))}
            <Link to="/orders" className="text-muted hover:text-ink">Track my order</Link>
          </nav>
          <div className="flex flex-col gap-2.5">
            <p className="eyebrow mb-1">Talk to us</p>
            <p className="text-muted">Any day, 9am to 8pm</p>
            <a href="tel:+910000000000" className="text-[17px] font-medium">+91 00000 00000</a>
            <Link to="/sell" className="text-muted hover:text-ink mt-1">Sell your sarees with us</Link>
          </div>
        </div>
        <div className="border-t border-border">
          <p className="max-w-[1400px] mx-auto px-5 md:px-8 py-5 text-[13px] text-muted">
            © {new Date().getFullYear()} {store}. All prices include taxes.
          </p>
        </div>
      </footer>
    </div>
  );
}

const Bars = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
    <path d="M3 7h18M3 17h18" />
  </svg>
);

const Bag = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
    <path d="M5 8h14l-1 12H6L5 8Z" strokeLinejoin="round" /><path d="M9 8V6a3 3 0 0 1 6 0v2" strokeLinecap="round" />
  </svg>
);
