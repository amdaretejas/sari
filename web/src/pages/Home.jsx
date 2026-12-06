import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import ProductCard from '../components/ProductCard.jsx';
import Reveal from '../components/Reveal.jsx';
import { ProductCardSkeleton } from '../components/Skeleton.jsx';
import { EmptyState, Button } from '../components/ui.jsx';
import { HERO, CATEGORY_IMAGES, FEATURE } from '../lib/photos.js';

const CATEGORIES = [
  { label: 'Wedding', note: 'Silk, zari, heirloom pieces', query: 'occasion=Wedding', img: CATEGORY_IMAGES.wedding },
  { label: 'Festive', note: 'Bright, light, easy to drape', query: 'occasion=Festive', img: CATEGORY_IMAGES.festive },
  { label: 'Daily wear', note: 'Cotton and linen, every day', query: 'occasion=Daily', img: CATEGORY_IMAGES.daily },
  { label: 'Pure silk', note: 'Kanjivaram and Banarasi', query: 'fabric=Kanjivaram silk', img: CATEGORY_IMAGES.silk },
];

const STEPS = [
  ['Look closely', 'Six photographs of every saree. The full drape, how it falls when worn, the pallu, the border, the weave up close, and the blouse piece.'],
  ['Pay by UPI', 'Google Pay, PhonePe, Paytm or your bank app. Scan the code, then type the reference number shown in your app.'],
  ['Wait at home', 'Delivered to your door in four to seven days. If it is not as you expected, we return your money in full.'],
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
      <section className="pt-14 md:pt-20 pb-12 md:pb-16 text-center px-5">
        <Reveal>
          <h1 className="headline text-[clamp(2.25rem,6.5vw,4.25rem)] max-w-[16ch] mx-auto">
            See every thread before you buy.
          </h1>
          <p className="subhead mt-5 max-w-[46ch] mx-auto">
            Sarees from trusted shops across India, photographed close enough
            to count the threads.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            <Link to="/sarees" className="quiet-link">Shop all sarees <Chevron /></Link>
            <a href="#how" className="quiet-link">How it works <Chevron /></a>
          </div>
        </Reveal>
      </section>

      <Reveal className="px-3 md:px-5">
        <div className="max-w-[1400px] mx-auto overflow-hidden rounded-[18px] md:rounded-[24px] bg-sunk">
          <picture>
            <source media="(max-width: 640px)" srcSet={HERO.mobile} />
            <img src={HERO.wide} alt="A woman wearing a yellow saree" fetchPriority="high"
              width="2000" height="1000"
              className="w-full h-[58vh] min-h-[320px] md:h-auto object-cover" />
          </picture>
        </div>
      </Reveal>

      {/* ------------------------------------------------------------ categories */}
      <Section tone="sunken">
        <Head title="Find it by occasion." link={{ to: '/sarees', label: 'See everything' }} />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.label} delay={i * 60}>
              <Link to={`/sarees?${c.query}`}
                className="group block overflow-hidden rounded-[18px] bg-raised shadow-[var(--shadow-card)]
                           hover:shadow-[var(--shadow-raise)] transition-shadow duration-300">
                <div className="aspect-[4/5] overflow-hidden">
                  <img src={c.img} alt="" loading="lazy" width="600" height="750"
                    className="w-full h-full object-cover transition-transform duration-[600ms] ease-[var(--ease-out)] group-hover:scale-[1.04]" />
                </div>
                <div className="p-4">
                  <h3>{c.label}</h3>
                  <p className="text-[15px] text-muted mt-1">{c.note}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* -------------------------------------------------------- new arrivals */}
      <Section>
        <Head title="New this week." link={{ to: '/sarees', label: 'View all' }} />
        {state.loading ? (
          <Grid>{Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}</Grid>
        ) : items.length ? (
          <Grid>
            {items.slice(0, 8).map((p, i) => (
              <Reveal key={p._id} delay={(i % 4) * 60}>
                <ProductCard product={p} priority={i < 4} />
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
      </Section>

      {/* --------------------------------------------------------- two features */}
      <Section tone="sunken">
        <div className="grid md:grid-cols-2 gap-3 md:gap-5">
          <Feature
            img={FEATURE.closeup}
            eyebrow="Every saree"
            title="Six photographs. No surprises."
            body="Spread out, worn, the pallu, the border, the weave magnified, and the blouse piece. Tap any photograph to see it full screen."
            to="/sarees" linkLabel="Look at a saree"
          />
          <Feature
            img={FEATURE.loom}
            eyebrow="Every shop"
            title="Checked by hand before it lists."
            body="We speak to each shop owner and approve their first sarees ourselves. You are buying from a real shop with a real address."
            to="/sell" linkLabel="Sell with us"
          />
        </div>
      </Section>

      {/* ------------------------------------------------------- how it works */}
      <Section id="how">
        <Reveal className="text-center mb-10 md:mb-14">
          <h2 className="headline text-[clamp(1.875rem,4.5vw,3rem)]">Buying is simple.</h2>
          <p className="subhead mt-3 max-w-[44ch] mx-auto">Three steps. No account to create first, no app to install.</p>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-8 md:gap-6">
          {STEPS.map(([title, body], i) => (
            <Reveal key={title} delay={i * 80} className="text-center px-2">
              <span aria-hidden className="inline-grid place-items-center w-11 h-11 rounded-full bg-accent text-white text-[17px] font-semibold mb-5">
                {i + 1}
              </span>
              <h3 className="mb-2">{title}</h3>
              <p className="text-muted leading-relaxed max-w-[34ch] mx-auto">{body}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* -------------------------------------------------------------- closing */}
      <Section tone="sunken">
        <Reveal className="overflow-hidden rounded-[18px] md:rounded-[24px] relative">
          <img src={FEATURE.calm} alt="" loading="lazy" width="1400" height="900"
            className="w-full h-[380px] md:h-[460px] object-cover" />
          <div aria-hidden className="absolute inset-0 bg-black/45" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-6">
            <h2 className="headline text-[clamp(1.75rem,4.5vw,3rem)]">Not sure which one?</h2>
            <p className="mt-3 text-white/90 max-w-[40ch] text-[17px] md:text-[19px]">
              Call us. We will send more photographs, or a short video of the saree you like.
            </p>
            <a href="tel:+910000000000"
              className="mt-7 inline-flex items-center justify-center h-[52px] px-8 rounded-full
                         bg-white text-ink text-[17px] font-medium hover:bg-white/90 transition-colors active:scale-[0.98]">
              Call +91 00000 00000
            </a>
          </div>
        </Reveal>
      </Section>
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

const Section = ({ tone, id, children }) => (
  <section id={id} className={`${tone === 'sunken' ? 'bg-sunk' : 'bg-surface'} py-16 md:py-24`}>
    <div className="max-w-[1400px] mx-auto px-5 md:px-8">{children}</div>
  </section>
);

const Head = ({ title, link }) => (
  <Reveal className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 mb-8 md:mb-10">
    <h2 className="headline text-[clamp(1.75rem,4vw,2.75rem)]">{title}</h2>
    {link && <Link to={link.to} className="quiet-link">{link.label} <Chevron /></Link>}
  </Reveal>
);

const Feature = ({ img, eyebrow, title, body, to, linkLabel }) => (
  <Reveal className="bg-raised rounded-[18px] overflow-hidden shadow-[var(--shadow-card)] flex flex-col">
    <img src={img} alt="" loading="lazy" width="1200" height="900"
      className="w-full h-[240px] md:h-[300px] object-cover" />
    <div className="p-6 md:p-8 flex-1 flex flex-col">
      <p className="eyebrow mb-2">{eyebrow}</p>
      <h3 className="text-[1.375rem] md:text-[1.625rem] mb-3">{title}</h3>
      <p className="text-muted leading-relaxed max-w-[46ch]">{body}</p>
      <Link to={to} className="quiet-link mt-5">{linkLabel} <Chevron /></Link>
    </div>
  </Reveal>
);

const Grid = ({ children }) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-5">{children}</div>
);

const Chevron = () => (
  <svg width="7" height="12" viewBox="0 0 7 12" fill="none" aria-hidden className="mt-px">
    <path d="M1 1l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
