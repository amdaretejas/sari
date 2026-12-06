import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import ProductCard from '../components/ProductCard.jsx';
import Reveal from '../components/Reveal.jsx';
import { ProductCardSkeleton } from '../components/Skeleton.jsx';
import { EmptyState, Button } from '../components/ui.jsx';

/**
 * Replace these four with your own photography. Nothing else needs to change.
 * Wide, well lit, a real saree in a real setting. Keep them under 300 KB.
 */
const ART = {
  hero: 'https://picsum.photos/seed/kappat-hero-drape/2000/1200',
  editorial: 'https://picsum.photos/seed/kappat-editorial-loom/1600/1100',
  closing: 'https://picsum.photos/seed/kappat-closing-pallu/2000/900',
};

const CATEGORIES = [
  { label: 'Wedding', note: 'Silk, zari, heirloom', query: 'occasion=Wedding', img: 'https://picsum.photos/seed/kappat-cat-wedding/500/650' },
  { label: 'Festive', note: 'Bright, light, joyful', query: 'occasion=Festive', img: 'https://picsum.photos/seed/kappat-cat-festive/500/650' },
  { label: 'Daily wear', note: 'Cotton and linen', query: 'occasion=Daily', img: 'https://picsum.photos/seed/kappat-cat-daily/500/650' },
  { label: 'Pure silk', note: 'Kanjivaram, Banarasi', query: 'fabric=Kanjivaram silk', img: 'https://picsum.photos/seed/kappat-cat-silk/500/650' },
];

const STEPS = [
  ['Look closely', 'Six photographs of every saree: the full drape, how it falls when worn, the pallu, the border, the weave up close, and the blouse piece. Tap any photo to magnify it.'],
  ['Pay by UPI', 'Google Pay, PhonePe, Paytm or your bank app. Scan the code, then type the reference number. We confirm within a few hours.'],
  ['Wait at home', 'Delivered to your door in four to seven days. If anything is not as you expected, we return your money in full.'],
];

export default function Home() {
  const [state, setState] = useState({ loading: true, items: [] });

  useEffect(() => {
    const ac = new AbortController();
    api('/api/products?sort=new', { signal: ac.signal })
      .then(d => setState({ loading: false, items: d.items }))
      .catch(e => { if (e.status !== undefined) setState({ loading: false, items: [], failed: true }); });
    return () => ac.abort();
  }, []);

  const items = state.items;

  return (
    <div>
      {/* ---------------------------------------------------------------- hero */}
      <section className="relative h-[88vh] min-h-[560px] w-full overflow-hidden">
        <img src={ART.hero} alt="" width="2000" height="1200" fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-black/65" />

        <div className="relative h-full max-w-[1400px] mx-auto px-4 md:px-8 flex flex-col justify-end pb-16 md:pb-24 text-white">
          <p className="eyebrow mb-5 opacity-90">Sarees from shops across India</p>
          <h1 className="display text-[clamp(2.75rem,10vw,7.5rem)]">
            See every<br />thread before<br />you buy
          </h1>
          <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
            <Link to="/sarees"
              className="inline-flex items-center justify-center h-[56px] px-9 rounded-full bg-white text-ink
                         text-[17px] font-medium hover:bg-white/90 transition-colors active:scale-[0.98]">
              See the collection
            </Link>
            <p className="text-white/85 text-[15px] max-w-xs leading-snug">
              Close-up photographs of the pallu, border and weave — just like holding it in the shop.
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ categories */}
      <section className="max-w-[1400px] mx-auto px-4 md:px-8 pt-16 md:pt-24">
        <Reveal className="flex items-end justify-between gap-6 mb-8">
          <h2 className="display text-[clamp(2rem,5vw,3.5rem)]">Choose<br />the occasion</h2>
          <Link to="/sarees" className="eyebrow pb-2 hover:opacity-60 whitespace-nowrap">View all →</Link>
        </Reveal>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.label} delay={i * 70}>
              <Link to={`/sarees?${c.query}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-sunk">
                  <img src={c.img} alt="" loading="lazy" width="500" height="650"
                    className="w-full h-full object-cover transition-transform duration-[700ms] ease-[var(--ease-out)] group-hover:scale-[1.04]" />
                  <span aria-hidden className="absolute top-3 left-3 eyebrow text-white mix-blend-difference">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="font-display font-light text-[24px] md:text-[28px] leading-none mt-3.5 group-hover:text-accent transition-colors">
                  {c.label}
                </h3>
                <p className="text-[14px] text-muted mt-1">{c.note}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* -------------------------------------------------------- new arrivals */}
      <section className="max-w-[1400px] mx-auto px-4 md:px-8 pt-20 md:pt-28">
        <Reveal className="flex items-end justify-between gap-6 mb-8">
          <div>
            <p className="eyebrow text-muted mb-3">Just added</p>
            <h2 className="display text-[clamp(2rem,5vw,3.5rem)]">New<br />arrivals</h2>
          </div>
          <Link to="/sarees" className="eyebrow pb-2 hover:opacity-60 whitespace-nowrap">View all →</Link>
        </Reveal>

        {state.loading ? (
          <Grid>{Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}</Grid>
        ) : items.length ? (
          <Grid>
            {items.slice(0, 8).map((p, i) => (
              <Reveal key={p._id} delay={(i % 4) * 70}>
                <ProductCard product={p} priority={i < 4} index={i} />
              </Reveal>
            ))}
          </Grid>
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

      {/* ------------------------------------------------------------ editorial */}
      <section className="mt-20 md:mt-28 bg-ink text-white">
        <div className="max-w-[1400px] mx-auto grid md:grid-cols-2 items-stretch">
          <Reveal className="order-2 md:order-1 px-4 md:px-8 py-16 md:py-24 flex flex-col justify-center">
            <p className="eyebrow text-white/60 mb-6">Why six photographs</p>
            <blockquote className="display text-[clamp(1.75rem,3.6vw,3rem)] text-white">
              In a shop you hold the pallu to the light, run a thumb along the border,
              feel the weave. We photograph all of it.
            </blockquote>
            <p className="mt-7 text-white/70 leading-relaxed max-w-md">
              Every shop that lists with us is checked by hand. Each saree is shown spread
              out, worn, and then close enough to count the threads — so nothing is a
              surprise when the parcel opens.
            </p>
            <Link to="/sarees" className="eyebrow mt-9 text-white hover:opacity-70 self-start border-b border-white/40 pb-1">
              Start looking →
            </Link>
          </Reveal>
          <div className="order-1 md:order-2 min-h-[320px] md:min-h-0">
            <img src={ART.editorial} alt="" loading="lazy" width="1600" height="1100"
              className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- trending */}
      {items.length > 8 && (
        <section className="max-w-[1400px] mx-auto px-4 md:px-8 pt-20 md:pt-28">
          <Reveal className="flex items-end justify-between gap-6 mb-8">
            <h2 className="display text-[clamp(2rem,5vw,3.5rem)]">Loved<br />this week</h2>
            <Link to="/sarees?sort=new" className="eyebrow pb-2 hover:opacity-60 whitespace-nowrap">View all →</Link>
          </Reveal>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-8">
            {items.slice(8, 11).map((p, i) => (
              <Reveal key={p._id} delay={i * 70}><ProductCard product={p} /></Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ------------------------------------------------------- how it works */}
      <section className="max-w-[1400px] mx-auto px-4 md:px-8 pt-20 md:pt-28">
        <Reveal><h2 className="display text-[clamp(2rem,5vw,3.5rem)] mb-10">Buying<br />is simple</h2></Reveal>
        <div className="grid md:grid-cols-3 gap-x-10 gap-y-10">
          {STEPS.map(([title, body], i) => (
            <Reveal key={title} delay={i * 90}>
              <div className="rule mb-5" />
              <p className="eyebrow text-muted mb-3">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="font-display font-light text-[28px] leading-none mb-3">{title}</h3>
              <p className="text-muted leading-relaxed max-w-[42ch]">{body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* --------------------------------------------------------- wordmark band */}
      <section aria-hidden className="mt-20 md:mt-28 border-y border-border overflow-hidden py-5">
        <div className="marquee-track flex w-max gap-10 whitespace-nowrap">
          {Array.from({ length: 2 }, (_, k) => (
            <div key={k} className="flex gap-10">
              {['Kanjivaram', 'Banarasi', 'Tussar', 'Cotton', 'Linen', 'Chiffon', 'Organza', 'Khadi'].map(w => (
                <span key={w} className="font-display font-light text-[clamp(2rem,4vw,3.25rem)] text-border-strong">
                  {w} <span className="text-gold">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------- closing */}
      <section className="relative mt-20 md:mt-28 h-[52vh] min-h-[380px] overflow-hidden">
        <img src={ART.closing} alt="" loading="lazy" width="2000" height="900"
          className="absolute inset-0 w-full h-full object-cover" />
        <div aria-hidden className="absolute inset-0 bg-black/45" />
        <Reveal className="relative h-full flex flex-col items-center justify-center text-center text-white px-6">
          <h2 className="display text-[clamp(2rem,6vw,4.25rem)]">Not sure which one?</h2>
          <p className="mt-4 text-white/85 max-w-md text-[17px]">
            Call us and we will send you more photographs, or a short video of the saree you like.
          </p>
          <a href="tel:+910000000000"
            className="mt-8 inline-flex items-center justify-center h-[56px] px-9 rounded-full bg-white text-ink text-[17px] font-medium hover:bg-white/90">
            Call +91 00000 00000
          </a>
        </Reveal>
      </section>
    </div>
  );
}

const Grid = ({ children }) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10">{children}</div>
);
