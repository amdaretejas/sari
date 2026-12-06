import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { useApp } from '../../lib/store.jsx';
import { Button, Input, Field, Textarea, ErrorNote } from '../../components/ui.jsx';

export default function Apply() {
  const { user, setUser } = useApp();
  const nav = useNavigate();
  const [shop, setShop] = useState(undefined);
  const [form, setForm] = useState({ name: '', city: '', state: '', phone: user?.phone || '', about: '', upiId: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role === 'customer') return setShop(null);
    api('/api/seller/shop').then(d => setShop(d.shop)).catch(() => setShop(null));
  }, [user?.role]);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const { shop: s } = await api('/api/seller/apply', {
        method: 'POST',
        body: { ...form, payout: { upiId: form.upiId } },
      });
      setUser({ ...user, role: 'seller' });
      setShop(s);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  if (shop === undefined) return <div className="max-w-xl mx-auto px-4 py-10 text-muted">Loading…</div>;

  if (shop) {
    const pending = shop.status === 'pending';
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center">
        <div className="text-5xl mb-4" aria-hidden>{pending ? '⏳' : shop.status === 'approved' ? '✅' : '⚠️'}</div>
        <h1 className="headline text-[26px] md:text-[32px] mb-3">{pending ? 'We are reviewing your shop' : shop.status === 'approved' ? 'Your shop is live' : 'Your shop is paused'}</h1>
        <p className="text-muted mb-7 leading-relaxed">
          {pending && 'We check every shop by hand so buyers can trust what they see. We will call you on the number you gave within a day or two.'}
          {shop.status === 'approved' && 'You can add your sarees now. They appear on the website straight away.'}
          {shop.status === 'suspended' && (shop.rejectionNote || 'Please call us and we will sort it out.')}
        </p>
        {shop.status === 'approved' && <Button size="lg" onClick={() => nav('/seller')}>Go to my seller panel</Button>}
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-6">
      <h1 className="headline text-[28px] md:text-[36px] mb-3">Sell your sarees with us</h1>
      <p className="subhead mb-7">
        We put your sarees in front of buyers across India, collect the payment and send you your
        money. You keep selling in your shop exactly as before.
      </p>
      {error && <div className="mb-5"><ErrorNote>{error}</ErrorNote></div>}

      <form onSubmit={submit} className="bg-raised rounded-[16px] border border-border p-5 flex flex-col gap-4">
        <Field label="Shop name" id="s-name" required>
          <Input id="s-name" value={form.name} onChange={set('name')} required />
        </Field>
        <Field label="Mobile number" id="s-phone" hint="We will call you on this number" required>
          <Input id="s-phone" value={form.phone} onChange={set('phone')} required type="tel" inputMode="numeric" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="City" id="s-city"><Input id="s-city" value={form.city} onChange={set('city')} /></Field>
          <Field label="State" id="s-state"><Input id="s-state" value={form.state} onChange={set('state')} /></Field>
        </div>
        <Field label="Your UPI ID" id="s-upi" hint="This is where we send your money after each sale">
          <Input id="s-upi" value={form.upiId} onChange={set('upiId')} placeholder="name@bank" className="font-mono" />
        </Field>
        <Field label="About your shop" id="s-about" hint="What kind of sarees do you sell? How long have you been in business?">
          <Textarea id="s-about" value={form.about} onChange={set('about')} />
        </Field>
        <Button type="submit" size="lg" loading={busy}>Register my shop</Button>
      </form>
    </div>
  );
}
