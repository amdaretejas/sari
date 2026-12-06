import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useApp } from '../lib/store.jsx';
import { rupees, discountPct } from '../lib/money.js';
import Gallery from '../components/Gallery.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { Box } from '../components/Skeleton.jsx';
import { Button, Badge, EmptyState, QuantityStepper } from '../components/ui.jsx';

export default function Product() {
  const { id } = useParams();
  const nav = useNavigate();
  const { addToCart, showToast, cart } = useApp();
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setData(null); setFailed(''); setQty(1);
    api(`/api/products/${id}`).then(setData).catch(e => setFailed(e.message));
  }, [id]);

  if (failed) {
    return <EmptyState icon="🥻" title="This saree is not available" body={failed}
      action={<Button size="lg" onClick={() => nav('/sarees')}>See other sarees</Button>} />;
  }
  if (!data) return <Loading />;

  const p = data.product;
  const off = discountPct(p.mrpPaise, p.pricePaise);
  const inBag = cart.find(l => l.productId === p._id);

  const add = () => {
    addToCart(p, qty);
    showToast('Added to your bag');
  };
  const buyNow = () => { addToCart(p, qty); nav('/bag'); };

  return (
    <div className="pb-28 md:pb-12">
      <div className="max-w-[1400px] mx-auto md:px-8 md:py-10 md:grid md:grid-cols-[1.1fr_1fr] md:gap-14 md:items-start">
        <div className="md:sticky md:top-20">
          <Gallery images={p.images} video={p.video} title={p.title} />
        </div>

        <div className="px-4 md:px-0 pt-5 md:pt-0">
          {p.shop?.name && (
            <p className="eyebrow text-muted mb-4">
              {p.shop.name}{p.shop.city && <> · {p.shop.city}</>}
            </p>
          )}

          <h1 className="display text-[clamp(1.75rem,3.4vw,2.75rem)] mb-4">{p.title}</h1>

          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="font-display font-light text-[32px] md:text-[38px] leading-none tabular-nums">{rupees(p.pricePaise)}</span>
            {off > 0 && (
              <>
                <span className="text-muted line-through tabular-nums">{rupees(p.mrpPaise)}</span>
                <Badge tone="accent">{off}% off</Badge>
              </>
            )}
          </div>
          <p className="text-sm text-muted mt-1">Inclusive of all taxes</p>

          {p.stock <= 3 && p.stock > 0 && (
            <p className="mt-3 text-[15px] text-danger-ink bg-danger-soft rounded-[10px] px-4 py-2.5">
              Only {p.stock} left in stock
            </p>
          )}

          <div className="hidden md:flex items-center gap-3 mt-6">
            <QuantityStepper value={qty} max={Math.min(10, p.stock)} onChange={setQty} />
            <Button size="lg" className="flex-1" onClick={buyNow} disabled={!p.stock}>
              {p.stock ? 'Buy now' : 'Out of stock'}
            </Button>
            <Button size="lg" variant="secondary" onClick={add} disabled={!p.stock}>Add to bag</Button>
          </div>

          <Spec p={p} />

          {p.description && (
            <section className="mt-6">
              <h2 className="mb-2">About this saree</h2>
              <p className="text-[17px] leading-relaxed whitespace-pre-line max-w-[60ch]">{p.description}</p>
            </section>
          )}

          <section className="mt-6 bg-raised rounded-[16px] shadow-[var(--shadow-card)] p-5">
            <h2 className="mb-3">Buying with confidence</h2>
            <ul className="flex flex-col gap-2.5 text-[15px]">
              <Assure>Photos are of the exact saree you will receive, not a sample.</Assure>
              <Assure>Colour may look slightly different on every screen. Ask us and we will send more photos.</Assure>
              <Assure>Pay by UPI from any app. If anything goes wrong we return your money in full.</Assure>
              <Assure>Delivered to your door in 4–7 days.</Assure>
            </ul>
          </section>
        </div>
      </div>

      {data.related?.length > 0 && (
        <section className="max-w-[1400px] mx-auto px-4 md:px-8 mt-20">
          <div className="rule mb-6" />
          <h2 className="display text-[clamp(1.75rem,4vw,2.75rem)] mb-8">You may<br />also like</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10">
            {data.related.slice(0, 4).map(r => <ProductCard key={r._id} product={r} />)}
          </div>
        </section>
      )}

      {/* mobile buy bar: one obvious next thing, always on screen */}
      <div className="md:hidden fixed inset-x-0 bottom-0 z-40 bg-raised border-t border-border
                      shadow-[var(--shadow-bar)] px-4 pt-3 pb-safe">
        <div className="flex items-center gap-3">
          <div>
            <p className="font-bold text-[18px] tabular-nums leading-tight">{rupees(p.pricePaise * qty)}</p>
            {inBag && <Link to="/bag" className="text-[13px] text-accent underline underline-offset-2">In your bag</Link>}
          </div>
          <Button size="lg" className="flex-1" onClick={buyNow} disabled={!p.stock}>
            {p.stock ? 'Buy now' : 'Out of stock'}
          </Button>
          <button onClick={add} disabled={!p.stock} aria-label="Add to bag"
            className="w-[52px] h-[52px] shrink-0 grid place-items-center rounded-[10px]
                       border-[1.5px] border-border-strong disabled:opacity-50">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M5 8h14l-1 12H6L5 8Z" strokeLinejoin="round" /><path d="M9 8V6a3 3 0 0 1 6 0v2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

function Spec({ p }) {
  const rows = [
    ['Fabric', p.fabric],
    ['Colour', p.colour],
    ['Work', p.work],
    ['Best for', p.occasion],
    ['Saree length', p.sareeLengthM ? `${p.sareeLengthM} metres` : ''],
    ['Blouse piece', p.blousePiece ? `Included${p.blouseLengthM ? `, ${p.blouseLengthM} metres` : ''}` : 'Not included'],
    ['Care', p.careInstructions],
  ].filter(([, v]) => v);

  if (!rows.length) return null;

  return (
    <section className="mt-6">
      <h2 className="mb-3">Measurements and fabric</h2>
      <dl className="bg-raised rounded-[16px] shadow-[var(--shadow-card)] divide-y divide-border">
        {rows.map(([k, v]) => (
          <div key={k} className="flex gap-4 px-4 py-3 text-[15px]">
            <dt className="w-32 shrink-0 text-muted">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const Assure = ({ children }) => (
  <li className="flex gap-2.5">
    <span aria-hidden className="text-success mt-0.5">✓</span>
    <span>{children}</span>
  </li>
);

const Loading = () => (
  <div className="max-w-[1400px] mx-auto md:px-8 md:py-10 md:grid md:grid-cols-[1.1fr_1fr] md:gap-14">
    <Box className="aspect-[4/5] rounded-none" />
    <div className="px-4 md:px-0 pt-5 flex flex-col gap-3">
      <Box className="h-4 w-32" /><Box className="h-7 w-3/4" /><Box className="h-7 w-28" />
      <Box className="h-12 w-full mt-4" /><Box className="h-40 w-full" />
    </div>
  </div>
);
