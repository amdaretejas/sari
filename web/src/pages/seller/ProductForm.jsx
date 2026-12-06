import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { ImageUploader, VideoUploader } from '../../components/MediaUploader.jsx';
import { Button, Input, Field, Textarea, Select, Checkbox, ErrorNote } from '../../components/ui.jsx';

// The order a buyer wants to see a saree in, which is also the order we display.
const SLOTS = ['Full saree spread out', 'Worn by a person', 'Pallu close-up', 'Border close-up',
  'Fabric close-up', 'Blouse piece'];

const FABRICS = ['Cotton', 'Silk', 'Kanjivaram silk', 'Banarasi silk', 'Tussar silk', 'Chiffon',
  'Georgette', 'Linen', 'Crepe', 'Organza', 'Net', 'Khadi', 'Other'];
const OCCASIONS = ['Daily', 'Office', 'Festive', 'Wedding', 'Party'];

const EMPTY = {
  title: '', description: '', price: '', mrp: '', stock: 1,
  fabric: '', colour: '', work: '', occasion: '',
  sareeLengthM: 5.5, blousePiece: true, blouseLengthM: 0.8,
  careInstructions: '', images: [], video: null, status: 'active',
};

export default function ProductForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const [form, setForm] = useState(id ? null : EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api('/api/seller/products').then(({ items }) => {
      const p = items.find(x => x._id === id);
      if (!p) return setError('Saree not found');
      setForm({
        title: p.title, description: p.description, price: p.pricePaise / 100,
        mrp: p.mrpPaise ? p.mrpPaise / 100 : '', stock: p.stock,
        fabric: p.fabric, colour: p.colour, work: p.work, occasion: p.occasion,
        sareeLengthM: p.sareeLengthM, blousePiece: p.blousePiece, blouseLengthM: p.blouseLengthM,
        careInstructions: p.careInstructions, images: p.images || [], video: p.video || null,
        status: p.status === 'removed' ? 'draft' : p.status,
      });
    }).catch(e => setError(e.message));
  }, [id]);

  if (error && !form) return <ErrorNote>{error}</ErrorNote>;
  if (!form) return <p className="text-muted">Loading…</p>;

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const save = async e => {
    e.preventDefault();
    if (!form.images.length) return setError('Please add at least one photo.');
    setBusy(true); setError('');
    try {
      await api(id ? `/api/seller/products/${id}` : '/api/seller/products', {
        method: id ? 'PUT' : 'POST',
        body: { ...form, images: form.images.map((im, i) => ({ ...im, slot: SLOT_KEYS[i] || '' })) },
      });
      nav('/seller');
    } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div className="max-w-2xl">
      <Link to="/seller" className="text-[15px] text-muted hover:text-ink">‹ Back to my sarees</Link>
      <h1 className="headline text-[26px] md:text-[32px] mt-2 mb-5">{id ? 'Edit saree' : 'Add a saree'}</h1>
      {error && <div className="mb-4"><ErrorNote>{error}</ErrorNote></div>}

      <form onSubmit={save} className="flex flex-col gap-5">
        <Card title="Photos" hint="Buyers cannot touch the saree, so photos do the selling. Add them in this order.">
          <ol className="text-[13px] text-muted mb-3 flex flex-wrap gap-x-4 gap-y-1">
            {SLOTS.map((s, i) => <li key={s}>{i + 1}. {s}</li>)}
          </ol>
          <ImageUploader images={form.images} slots={SLOTS} onChange={images => setForm(f => ({ ...f, images }))} />
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-[15px] mb-2">A short video showing the drape and shine helps a lot.</p>
            <VideoUploader video={form.video} onChange={video => setForm(f => ({ ...f, video }))} />
          </div>
        </Card>

        <Card title="Name and price">
          <Field label="Saree name" id="title" required hint="Say the fabric and colour, e.g. 'Red Kanjivaram silk saree with gold zari border'">
            <Input id="title" value={form.title} onChange={set('title')} required maxLength={160} />
          </Field>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <Field label="Selling price (₹)" id="price" required>
              <Input id="price" value={form.price} onChange={set('price')} required type="number" min="1" step="1" inputMode="numeric" />
            </Field>
            <Field label="Original price (₹)" id="mrp" hint="Optional. Shows as a discount.">
              <Input id="mrp" value={form.mrp} onChange={set('mrp')} type="number" min="0" step="1" inputMode="numeric" />
            </Field>
          </div>
          <div className="mt-4">
            <Field label="How many do you have?" id="stock" required>
              <Input id="stock" value={form.stock} onChange={set('stock')} required type="number" min="0" max="999" inputMode="numeric" />
            </Field>
          </div>
        </Card>

        <Card title="What is it made of" hint="Buyers filter by these, so fill them in.">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Fabric" id="fabric">
              <Select id="fabric" value={form.fabric} onChange={set('fabric')}>
                <option value="">Choose</option>{FABRICS.map(f => <option key={f}>{f}</option>)}
              </Select>
            </Field>
            <Field label="Colour" id="colour"><Input id="colour" value={form.colour} onChange={set('colour')} placeholder="e.g. Deep red" /></Field>
            <Field label="Work" id="work"><Input id="work" value={form.work} onChange={set('work')} placeholder="e.g. Gold zari" /></Field>
            <Field label="Best for" id="occasion">
              <Select id="occasion" value={form.occasion} onChange={set('occasion')}>
                <option value="">Choose</option>{OCCASIONS.map(o => <option key={o}>{o}</option>)}
              </Select>
            </Field>
            <Field label="Saree length (metres)" id="len"><Input id="len" value={form.sareeLengthM} onChange={set('sareeLengthM')} type="number" step="0.1" /></Field>
            <Field label="Blouse piece length (metres)" id="blen"><Input id="blen" value={form.blouseLengthM} onChange={set('blouseLengthM')} type="number" step="0.1" disabled={!form.blousePiece} /></Field>
          </div>
          <div className="mt-3">
            <Checkbox label="Blouse piece is included" checked={form.blousePiece} onChange={set('blousePiece')} />
          </div>
          <div className="mt-4">
            <Field label="Washing and care" id="care"><Input id="care" value={form.careInstructions} onChange={set('careInstructions')} placeholder="e.g. Dry clean only" /></Field>
          </div>
        </Card>

        <Card title="Description" hint="Write as you would explain it to a customer standing in your shop.">
          <Textarea value={form.description} onChange={set('description')} rows={6} maxLength={4000} />
        </Card>

        <Card title="Publish">
          <Field label="Show on the website?" id="status">
            <Select id="status" value={form.status} onChange={set('status')}>
              <option value="active">Yes, buyers can see and buy it</option>
              <option value="draft">No, keep it as a draft</option>
            </Select>
          </Field>
        </Card>

        <div className="flex flex-col sm:flex-row gap-3 pb-2">
          <Button type="submit" size="lg" loading={busy}>{id ? 'Save changes' : 'Add this saree'}</Button>
          <Button type="button" size="lg" variant="secondary" onClick={() => nav('/seller')}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}

const SLOT_KEYS = ['drape', 'worn', 'pallu', 'border', 'fabric', 'blouse'];

const Card = ({ title, hint, children }) => (
  <section className="bg-raised rounded-[16px] border border-border p-4 sm:p-5">
    <h2 className="text-[18px]">{title}</h2>
    {hint && <p className="text-[15px] text-muted mt-1 mb-4">{hint}</p>}
    <div className={hint ? '' : 'mt-4'}>{children}</div>
  </section>
);
