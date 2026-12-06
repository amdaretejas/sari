import { Router } from 'express';
import { Shop, Product, Order } from '../models.js';
import { requireAuth, requireRole } from '../auth.js';
import { rupeesToPaise } from '../pricing.js';

const r = Router();

/** A shop owner signs up. Their shop stays hidden until an admin approves it. */
r.post('/apply', requireAuth, async (req, res) => {
  const existing = await Shop.findOne({ owner: req.user._id });
  if (existing) return res.status(409).json({ error: 'You have already registered a shop', shop: existing });

  const { name, city, state, phone, about, payout } = req.body || {};
  if (!String(name || '').trim()) return res.status(400).json({ error: 'Shop name is required' });
  if (!/^[6-9]\d{9}$/.test(String(phone || '').replace(/\D/g, '').slice(-10))) {
    return res.status(400).json({ error: 'Please enter a valid 10 digit mobile number' });
  }

  const shop = await Shop.create({
    owner: req.user._id,
    name: String(name).trim().slice(0, 120),
    city: String(city || '').slice(0, 80),
    state: String(state || '').slice(0, 80),
    phone: String(phone).slice(0, 20),
    about: String(about || '').slice(0, 1000),
    payout: pickPayout(payout),
  });

  req.user.role = 'seller';
  await req.user.save();
  res.status(201).json({ shop });
});

const sellerOnly = [requireAuth, requireRole('seller', 'admin')];

async function myShop(req, res, next) {
  req.shop = await Shop.findOne({ owner: req.user._id });
  if (!req.shop) return res.status(404).json({ error: 'Register your shop first' });
  next();
}

r.get('/shop', ...sellerOnly, myShop, (req, res) => res.json({ shop: req.shop }));

r.put('/shop', ...sellerOnly, myShop, async (req, res) => {
  const { name, city, state, phone, about, payout } = req.body || {};
  if (name) req.shop.name = String(name).trim().slice(0, 120);
  if (city !== undefined) req.shop.city = String(city).slice(0, 80);
  if (state !== undefined) req.shop.state = String(state).slice(0, 80);
  if (phone) req.shop.phone = String(phone).slice(0, 20);
  if (about !== undefined) req.shop.about = String(about).slice(0, 1000);
  if (payout) req.shop.payout = pickPayout(payout);
  await req.shop.save();
  res.json({ shop: req.shop });
});

r.get('/products', ...sellerOnly, myShop, async (req, res) => {
  const items = await Product.find({ shop: req.shop._id, status: { $ne: 'removed' } })
    .sort({ createdAt: -1 }).lean();
  res.json({ items });
});

r.post('/products', ...sellerOnly, myShop, async (req, res) => {
  if (req.shop.status !== 'approved') {
    return res.status(403).json({ error: 'Your shop is still being reviewed. You can add sarees once it is approved.' });
  }
  const body = productFields(req.body);
  if (!body) return res.status(400).json({ error: 'Title, price and at least one photo are required' });
  const p = await Product.create({ ...body, shop: req.shop._id });
  res.status(201).json({ product: p });
});

r.put('/products/:id', ...sellerOnly, myShop, async (req, res) => {
  const p = await Product.findOne({ _id: req.params.id, shop: req.shop._id }).catch(() => null);
  if (!p) return res.status(404).json({ error: 'Saree not found' });
  const body = productFields(req.body, p);
  if (!body) return res.status(400).json({ error: 'Title, price and at least one photo are required' });
  Object.assign(p, body);
  await p.save();
  res.json({ product: p });
});

r.delete('/products/:id', ...sellerOnly, myShop, async (req, res) => {
  const p = await Product.findOneAndUpdate(
    { _id: req.params.id, shop: req.shop._id }, { status: 'removed' }, { new: true },
  ).catch(() => null);
  if (!p) return res.status(404).json({ error: 'Saree not found' });
  res.json({ ok: true });
});

/** Orders containing this shop's sarees, with only this shop's money shown. */
r.get('/orders', ...sellerOnly, myShop, async (req, res) => {
  const orders = await Order.find({ 'items.shop': req.shop._id, 'payment.status': { $ne: 'rejected' } })
    .sort({ createdAt: -1 }).limit(100).lean();

  res.json({
    items: orders.map(o => ({
      _id: o._id, orderNo: o.orderNo, status: o.status,
      paymentStatus: o.payment.status, createdAt: o.createdAt,
      address: { name: o.address.name, city: o.address.city, state: o.address.state, pincode: o.address.pincode },
      items: o.items.filter(i => String(i.shop) === String(req.shop._id)),
      payout: o.payouts.find(p => String(p.shop) === String(req.shop._id)) || null,
    })),
  });
});

function productFields(b = {}, existing) {
  const images = Array.isArray(b.images)
    ? b.images.filter(i => i?.url).slice(0, 10).map(i => ({ url: i.url, publicId: i.publicId || '', slot: i.slot || '' }))
    : existing?.images;
  const pricePaise = b.price !== undefined ? rupeesToPaise(b.price) : existing?.pricePaise;
  const title = b.title !== undefined ? String(b.title).trim().slice(0, 160) : existing?.title;

  if (!title || !pricePaise || pricePaise < 100 || !images?.length) return null;

  return {
    title, pricePaise, images,
    mrpPaise: b.mrp ? rupeesToPaise(b.mrp) : (existing?.mrpPaise ?? 0),
    description: b.description !== undefined ? String(b.description).slice(0, 4000) : existing?.description,
    stock: b.stock !== undefined ? Math.max(0, Math.min(999, Number(b.stock) || 0)) : existing?.stock,
    fabric: str(b.fabric, existing?.fabric), colour: str(b.colour, existing?.colour),
    work: str(b.work, existing?.work), occasion: str(b.occasion, existing?.occasion),
    sareeLengthM: b.sareeLengthM !== undefined ? Number(b.sareeLengthM) || 5.5 : existing?.sareeLengthM,
    blousePiece: b.blousePiece !== undefined ? !!b.blousePiece : existing?.blousePiece,
    blouseLengthM: b.blouseLengthM !== undefined ? Number(b.blouseLengthM) || 0 : existing?.blouseLengthM,
    careInstructions: b.careInstructions !== undefined ? String(b.careInstructions).slice(0, 500) : existing?.careInstructions,
    video: b.video?.url ? { url: b.video.url, publicId: b.video.publicId || '' } : (b.video === null ? undefined : existing?.video),
    status: ['draft', 'active'].includes(b.status) ? b.status : (existing?.status || 'draft'),
  };
}

const str = (v, fallback) => (v !== undefined ? String(v).slice(0, 80) : fallback);

const pickPayout = (p = {}) => ({
  upiId: String(p.upiId || '').slice(0, 80),
  accountName: String(p.accountName || '').slice(0, 120),
  accountNumber: String(p.accountNumber || '').slice(0, 30),
  ifsc: String(p.ifsc || '').toUpperCase().slice(0, 15),
});

export default r;
