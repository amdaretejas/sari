import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { ProductCardSkeleton } from '../components/Skeleton.jsx';
import { EmptyState, Button } from '../components/ui.jsx';

const OCCASIONS = [
  { label: 'Wedding', emoji: '💍' },
  { label: 'Festive', emoji: '🪔' },
  { label: 'Daily', emoji: '☀️' },
  { label: 'Party', emoji: '✨' },
];

export default function Home() {
  const [state, setState] = useState({ loading: true, items: [] });

  useEffect(() => {
    const ac = new AbortController();
    api('/api/products?sort=new', { signal: ac.signal })
      .then(d => setState({ loading: false, items: d.items }))
      .catch(() => setState({ loading: false, items: [], failed: true }));
    return () => ac.abort();
  }, []);

  return (
    <div>
      <section className="max-w-6xl mx-auto px-4 pt-10 pb-8 text-center">
        <h1 className="text-display motion-safe:animate-[rise-in_400ms_var(--ease-out)_both]">
          See every thread before you buy
        </h1>
        <p className="mt-3 text-muted text-[17px] max-w-xl mx-auto">
          Close-up photos of the pallu, border and fabric, just like holding it in the shop.
        </p>
        <Button size="lg" className="mt-7" onClick={() => document.getElementById('new')?.scrollIntoView({ behavior: 'smooth' })}>
          Start looking
        </Button>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-10">
        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          {OCCASIONS.map(o => (
            <Link key={o.label} to={`/sarees?occasion=${o.label}`}
              className="flex flex-col items-center gap-2 py-5 rounded-[18px] bg-raised border border-border hover:border-border-strong transition-colors">
              <span className="text-3xl" aria-hidden>{o.emoji}</span>
              <span className="text-sm sm:text-[15px]">{o.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section id="new" className="max-w-6xl mx-auto px-4 pb-16 scroll-mt-20">
        <div className="flex items-end justify-between mb-5">
          <h2 className="text-2xl">New arrivals</h2>
          <Link to="/sarees" className="text-[15px] text-accent hover:underline underline-offset-4">See all</Link>
        </div>

        {state.loading ? (
          <Grid>{Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}</Grid>
        ) : state.items.length ? (
          <Grid>{state.items.slice(0, 12).map((p, i) => <ProductCard key={p._id} product={p} priority={i < 4} />)}</Grid>
        ) : (
          <EmptyState
            icon={state.failed ? '📡' : '🥻'}
            title={state.failed ? 'We could not reach the shop' : 'No sarees listed yet'}
            body={state.failed
              ? 'Please check your internet connection and try again.'
              : 'Our shops are adding their collections right now. Please check back soon.'}
            action={state.failed
              ? <Button size="lg" onClick={() => window.location.reload()}>Try again</Button>
              : undefined}
          />
        )}
      </section>
    </div>
  );
}

const Grid = ({ children }) => (
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">{children}</div>
);
