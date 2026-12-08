import { useRef, useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useApp } from '../lib/store.jsx';
import { rupees } from '../lib/money.js';
import { thumb } from '../lib/cloudinary.js';
import { Button, Input, Field, ErrorNote, Select } from '../components/ui.jsx';

const STATES = ['Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha',
  'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Other'];

export default function Checkout() {
  const { cart, user, subtotalPaise, shippingPaise, totalPaise, clearCart, setUser } = useApp();
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: user?.address?.name || user?.name || '',
    phone: user?.address?.phone || user?.phone || '',
    line1: user?.address?.line1 || '',
    line2: user?.address?.line2 || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    pincode: user?.address?.pincode || '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // React Router runs navigation as a transition, but clearCart() is an urgent
  // update. Without this flag React re-renders us here with an empty bag before
  // the move to the order page lands, and the redirect below wins the race:
  // the buyer pays nothing and sees "Your bag is empty". A ref, not state, so
  // it is true the instant the order comes back, whatever React batches.
  const placed = useRef(false);

  if (!cart.length && !placed.current) return <Navigate to="/bag" replace />;

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const placeOrder = async e => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { order } = await api('/api/orders', {
        method: 'POST',
        body: {
          method: 'upi',
          address: form,
          items: cart.map(l => ({ productId: l.productId, qty: l.qty })),
        },
      });
      // keep the address for next time; failure here must not block the order
      api('/api/auth/me', { method: 'PUT', body: { address: form, phone: form.phone } })
        .then(r => setUser(r.user)).catch(() => {});
      placed.current = true;
      clearCart();
      nav(`/orders/${order._id}`, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-5 md:px-8 py-6 pb-10">
      <h1 className="mb-5">Where should we deliver?</h1>
      {error && <div className="mb-5"><ErrorNote>{error}</ErrorNote></div>}

      <form onSubmit={placeOrder} className="bg-raised rounded-[16px] border border-border p-5 flex flex-col gap-4">
        <Field label="Your name" id="name" required>
          <Input id="name" value={form.name} onChange={set('name')} required autoComplete="name" />
        </Field>

        <Field label="Mobile number" id="phone" hint="We will call you before delivery" required>
          <Input id="phone" value={form.phone} onChange={set('phone')} required
            type="tel" inputMode="numeric" autoComplete="tel" placeholder="10 digit number" />
        </Field>

        <Field label="House / flat and street" id="line1" required>
          <Input id="line1" value={form.line1} onChange={set('line1')} required autoComplete="address-line1" />
        </Field>

        <Field label="Area or landmark" id="line2" hint="Optional, but it helps the delivery person find you">
          <Input id="line2" value={form.line2} onChange={set('line2')} autoComplete="address-line2" />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="City" id="city" required>
            <Input id="city" value={form.city} onChange={set('city')} required autoComplete="address-level2" />
          </Field>
          <Field label="Pincode" id="pincode" required>
            <Input id="pincode" value={form.pincode} onChange={set('pincode')} required
              inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="postal-code" />
          </Field>
        </div>

        <Field label="State" id="state" required>
          <Select id="state" value={form.state} onChange={set('state')} required autoComplete="address-level1">
            <option value="">Choose your state</option>
            {STATES.map(s => <option key={s} value={s}>{s}</option>)}
          </Select>
        </Field>

        <div className="border-t border-border pt-4 mt-1">
          <ul className="flex flex-col gap-2 mb-4">
            {cart.map(l => (
              <li key={l.productId} className="flex items-center gap-3 text-[15px]">
                <img src={thumb(l.image)} alt="" width="40" height="53"
                  className="w-10 h-[53px] object-cover rounded-[6px] bg-sunk photo" />
                <span className="flex-1 line-clamp-1">{l.title} {l.qty > 1 && `× ${l.qty}`}</span>
                <span className="tabular-nums">{rupees(l.pricePaise * l.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between text-[15px] text-muted">
            <span>Delivery</span><span className="tabular-nums">{shippingPaise ? rupees(shippingPaise) : 'Free'}</span>
          </div>
          <div className="flex justify-between font-bold text-[18px] mt-1">
            <span>Total to pay</span><span className="tabular-nums">{rupees(totalPaise)}</span>
          </div>
        </div>

        <Button type="submit" size="lg" loading={busy} className="w-full">
          Place order and pay {rupees(totalPaise)}
        </Button>
        <p className="text-sm text-muted text-center">
          Nothing is charged yet. You will see the payment page next.
        </p>
      </form>
    </div>
  );
}
