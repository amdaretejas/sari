import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useApp } from '../lib/store.jsx';

const LINKS = [
  { to: '/sarees', label: 'All sarees' },
  { to: '/sarees?occasion=Wedding', label: 'Wedding' },
  { to: '/sarees?occasion=Festive', label: 'Festive' },
  { to: '/sarees?occasion=Daily', label: 'Daily wear' },
];

export default function StoreLayout() {
  const { cartCount, user, config } = useApp();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);

  // Only the home page has a full-bleed image for the header to sit over.
  const overlay = pathname === '/' && !scrolled;
  const store = config?.storeName || 'Kappat';

  useEffect(() => { window.scrollTo(0, 0); setMenu(false); }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menu]);

  return (
    <div className="min-h-dvh flex flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[60] focus:bg-raised focus:px-4 focus:py-2 focus:rounded-full">
        Skip to content
      </a>

      <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300
        ${overlay ? 'text-white' : 'text-ink bg-surface/92 backdrop-blur-md border-b border-border'}`}>
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-16 md:h-20 flex items-center">
          <button onClick={() => setMenu(true)} aria-label="Open menu"
            className="md:hidden -ml-2 w-12 h-12 grid place-items-center">
            <Bars />
          </button>

          <Link to="/" className="font-display text-[26px] md:text-[30px] font-light tracking-[0.02em] shrink-0 md:ml-0 ml-1">
            {store}
          </Link>

          <nav className="hidden md:flex items-center gap-7 ml-12 text-[15px]">
            {LINKS.map(l => (
              <NavLink key={l.label} to={l.to}
                className={({ isActive }) => `relative py-1 hover:opacity-70 transition-opacity
                  ${isActive ? 'after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-current' : ''}`}>
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1 md:gap-2">
            <Link to={user ? '/account' : '/sign-in'}
              className="hidden sm:flex items-center h-11 px-3 text-[15px] hover:opacity-70">
              {user ? 'My account' : 'Sign in'}
            </Link>
            <Link to="/bag" className="flex items-center gap-2 h-11 px-3 text-[15px] hover:opacity-70">
              <span className="hidden sm:inline">Bag</span>
              <Bag />
              <span className={`min-w-[22px] h-[22px] px-1 grid place-items-center rounded-full text-[12px] font-semibold tabular-nums
                ${overlay ? 'bg-white text-ink' : 'bg-ink text-white'}`}>{cartCount}</span>
            </Link>
          </div>
        </div>
      </header>

      {menu && (
        <div className="fixed inset-0 z-[60] bg-surface md:hidden flex flex-col">
          <div className="h-16 px-4 flex items-center justify-between border-b border-border">
            <span className="font-display text-[26px] font-light">{store}</span>
            <button onClick={() => setMenu(false)} aria-label="Close menu"
              className="w-12 h-12 grid place-items-center text-3xl leading-none">×</button>
          </div>
          <nav className="flex-1 overflow-y-auto p-4">
            {LINKS.map((l, i) => (
              <Link key={l.label} to={l.to}
                className="flex items-baseline gap-4 py-5 border-b border-border">
                <span className="eyebrow text-muted w-7">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-display text-[30px] font-light leading-none">{l.label}</span>
              </Link>
            ))}
            <Link to={user ? '/account' : '/sign-in'} className="flex items-baseline gap-4 py-5 border-b border-border">
              <span className="eyebrow text-muted w-7">05</span>
              <span className="font-display text-[30px] font-light leading-none">{user ? 'My account' : 'Sign in'}</span>
            </Link>
            <Link to="/orders" className="flex items-baseline gap-4 py-5">
              <span className="eyebrow text-muted w-7">06</span>
              <span className="font-display text-[30px] font-light leading-none">Track my order</span>
            </Link>
          </nav>
        </div>
      )}

      <main id="main" className={`flex-1 ${pathname === '/' ? '' : 'pt-16 md:pt-20'}`}>
        <Outlet />
      </main>

      <footer className="bg-ink text-white/70 mt-24">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <p className="font-display text-[34px] font-light text-white leading-none">{store}</p>
            <p className="mt-4 max-w-sm leading-relaxed">
              Handpicked sarees from trusted shops across India. Every pallu, border and
              weave photographed close up, so you can see it exactly as you would in the shop.
            </p>
          </div>
          <nav className="flex flex-col gap-3">
            <p className="eyebrow text-white mb-1">Shop</p>
            <Link to="/sarees" className="hover:text-white">All sarees</Link>
            <Link to="/sarees?occasion=Wedding" className="hover:text-white">Wedding</Link>
            <Link to="/sarees?occasion=Daily" className="hover:text-white">Daily wear</Link>
            <Link to="/orders" className="hover:text-white">Track my order</Link>
          </nav>
          <div className="flex flex-col gap-3">
            <p className="eyebrow text-white mb-1">Talk to us</p>
            <p>Call or WhatsApp, any day<br />9am to 8pm</p>
            <a href="tel:+910000000000" className="text-white text-[19px]">+91 00000 00000</a>
            <Link to="/sell" className="hover:text-white underline underline-offset-4 mt-2">Sell your sarees with us</Link>
          </div>
        </div>
        <div className="border-t border-white/12">
          <p className="max-w-[1400px] mx-auto px-4 md:px-8 py-6 text-sm">
            © {new Date().getFullYear()} {store}. All prices include taxes.
          </p>
        </div>
      </footer>
    </div>
  );
}

const Bars = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <path d="M3 6h18M3 12h18M3 18h18" />
  </svg>
);

const Bag = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
    <path d="M5 8h14l-1 12H6L5 8Z" strokeLinejoin="round" /><path d="M9 8V6a3 3 0 0 1 6 0v2" strokeLinecap="round" />
  </svg>
);
