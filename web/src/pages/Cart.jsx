import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../lib/store.jsx';
import { rupees } from '../lib/money.js';
import { thumb } from '../lib/cloudinary.js';
import { Button, QuantityStepper, EmptyState } from '../components/ui.jsx';

export default function Cart() {
  const { cart, setQty, subtotalPaise, shippingPaise, totalPaise, config, user } = useApp();
  const nav = useNavigate();

  if (!cart.length) {
    return (
      <EmptyState
        icon="🥻" title="Your bag is empty"
        body="Sarees you add will be kept here until you are ready to pay."
        action={<Button size="lg" onClick={() => nav('/sarees')}>Look at sarees</Button>}
      />
    );
  }

  const shortOfFree = config ? config.freeShippingAbovePaise - subtotalPaise : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 pb-28 md:pb-10">
      <h1 className="mb-5">Your bag</h1>

      <ul className="flex flex-col gap-3">
        {cart.map(line => (
          <li key={line.productId}
            className="flex gap-3 p-3 bg-raised rounded-[16px] shadow-[var(--shadow-card)]">
            <Link to={`/saree/${line.productId}`} className="shrink-0">
              <img src={thumb(line.image)} alt="" width="80" height="107"
                className="w-20 h-[107px] object-cover rounded-[10px] bg-sunk photo" />
            </Link>
            <div className="min-w-0 flex-1">
              <Link to={`/saree/${line.productId}`} className="block text-[15px] leading-snug line-clamp-2 hover:text-accent">
                {line.title}
              </Link>
              <p className="font-bold text-[18px] tabular-nums mt-1">{rupees(line.pricePaise * line.qty)}</p>
              <div className="flex items-center gap-3 mt-2">
                <QuantityStepper
                  value={line.qty}
                  max={Math.min(10, line.stock || 10)}
                  onChange={q => setQty(line.productId, q)}
                  label={`Quantity of ${line.title}`}
                />
                <button onClick={() => setQty(line.productId, 0)}
                  className="text-[15px] text-muted hover:text-danger underline underline-offset-2 min-h-11 px-1">
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {shortOfFree > 0 && (
        <p className="mt-4 text-[15px] bg-gold-soft text-gold-ink rounded-[10px] px-4 py-3">
          Add {rupees(shortOfFree)} more and delivery is free.
        </p>
      )}

      <dl className="mt-6 p-4 bg-raised rounded-[16px] shadow-[var(--shadow-card)] text-[15px]">
        <Row label="Sarees" value={rupees(subtotalPaise)} />
        <Row label="Delivery" value={shippingPaise === 0 ? 'Free' : rupees(shippingPaise)} />
        <div className="h-px bg-border my-3" />
        <Row label="Total to pay" value={rupees(totalPaise)} strong />
        <p className="text-sm text-muted mt-1">Inclusive of all taxes</p>
      </dl>

      <div className="hidden md:block mt-6">
        <Button size="lg" className="w-full" onClick={() => nav(user ? '/checkout' : '/sign-in?next=/checkout')}>
          Continue to pay {rupees(totalPaise)}
        </Button>
      </div>

      {/* mobile buy bar */}
      <div className="md:hidden fixed inset-x-0 bottom-0 z-40 bg-raised border-t border-border
                      shadow-[var(--shadow-bar)] px-4 pt-3 pb-safe">
        <Button size="lg" className="w-full" onClick={() => nav(user ? '/checkout' : '/sign-in?next=/checkout')}>
          Continue to pay {rupees(totalPaise)}
        </Button>
      </div>
    </div>
  );
}

const Row = ({ label, value, strong }) => (
  <div className={`flex justify-between py-1 ${strong ? 'font-bold text-[18px]' : ''}`}>
    <dt className={strong ? '' : 'text-muted'}>{label}</dt>
    <dd className="tabular-nums">{value}</dd>
  </div>
);
