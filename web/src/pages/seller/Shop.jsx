import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { Button, Input, Field, Textarea, ErrorNote, Badge } from '../../components/ui.jsx';

export default function Shop() {
  const [shop, setShop] = useState(null);
  const [form, setForm] = useState(null);
  const [state, setState] = useState({ busy: false, saved: false, error: '' });

  useEffect(() => {
    api('/api/seller/shop').then(({ shop: s }) => {
      setShop(s);
      setForm({
        name: s.name, city: s.city, state: s.state, phone: s.phone, about: s.about,
        upiId: s.payout?.upiId || '', accountName: s.payout?.accountName || '',
        accountNumber: s.payout?.accountNumber || '', ifsc: s.payout?.ifsc || '',
      });
    }).catch(e => setState(st => ({ ...st, error: e.message })));
  }, []);

  if (!form) return <p className="text-muted">Loading…</p>;
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const save = async e => {
    e.preventDefault();
    setState({ busy: true, saved: false, error: '' });
    try {
      const { name, city, state: st, phone, about, upiId, accountName, accountNumber, ifsc } = form;
      const { shop: s } = await api('/api/seller/shop', {
        method: 'PUT',
        body: { name, city, state: st, phone, about, payout: { upiId, accountName, accountNumber, ifsc } },
      });
      setShop(s);
      setState({ busy: false, saved: true, error: '' });
    } catch (err) { setState({ busy: false, saved: false, error: err.message }); }
  };

  const tone = { approved: 'success', pending: 'warn', suspended: 'danger' }[shop.status];

  return (
    <div className="max-w-2xl">
      <div className="flex flex-wrap items-center gap-3 mb-2">
        <h1 className="headline text-[26px] md:text-[32px]">Shop details</h1>
        <Badge tone={tone}>{shop.status}</Badge>
      </div>

      <p className="mb-6 text-[15px] text-muted">
        We keep <b className="text-ink">{shop.commissionPct}%</b> of each sale as our commission.
        The rest is paid to you after the buyer's payment clears.
      </p>

      {state.error && <div className="mb-5"><ErrorNote>{state.error}</ErrorNote></div>}

      <form onSubmit={save} className="bg-raised rounded-[16px] border border-border p-5 flex flex-col gap-4">
        <Field label="Shop name" id="name"><Input id="name" value={form.name} onChange={set('name')} /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="City" id="city"><Input id="city" value={form.city} onChange={set('city')} /></Field>
          <Field label="State" id="state"><Input id="state" value={form.state} onChange={set('state')} /></Field>
        </div>
        <Field label="Mobile number" id="phone"><Input id="phone" value={form.phone} onChange={set('phone')} type="tel" /></Field>
        <Field label="About your shop" id="about"><Textarea id="about" value={form.about} onChange={set('about')} /></Field>

        <h2 className="mt-3 pt-5 border-t border-border text-[18px]">Where we send your money</h2>
        <Field label="UPI ID" id="upi" hint="Fastest. We normally pay here."><Input id="upi" value={form.upiId} onChange={set('upiId')} className="font-mono" /></Field>
        <Field label="Account holder name" id="an"><Input id="an" value={form.accountName} onChange={set('accountName')} /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Account number" id="acc"><Input id="acc" value={form.accountNumber} onChange={set('accountNumber')} className="font-mono" /></Field>
          <Field label="IFSC code" id="ifsc"><Input id="ifsc" value={form.ifsc} onChange={set('ifsc')} className="font-mono uppercase" /></Field>
        </div>

        <Button type="submit" loading={state.busy}>{state.saved ? 'Saved' : 'Save changes'}</Button>
      </form>
    </div>
  );
}
