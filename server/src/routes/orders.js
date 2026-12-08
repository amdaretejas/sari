import { Router } from 'express';
import crypto from 'node:crypto';
import { Order, Product, Shop } from '../models.js';
import { requireAuth } from '../auth.js';
import { computeTotals, upiLink } from '../pricing.js';
import { pickAddress } from './auth.js';
import { sendMail, orderPlacedEmail } from '../mail.js';

const r = Router();

const newOrderNo = () =>
  'SR' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' +
  crypto.randomInt(1000, 9999);

/**
 * Creates an order. Prices, shipping and commission are always recomputed from
 * the database; the cart sent by the browser only supplies product ids and quantities.
 */
r.post('/', requireAuth, async (req, res) => {
  const cart = Array.isArray(req.body?.items) ? req.body.items : [];
  const method = req.body?.method === 'cod' ? 'cod' : 'upi';
  // With no UPI id the QR we hand the buyer pays nobody. Refuse the order rather
  // than take a saree off the shelf for money that can never arrive.
  if (method === 'upi' && !process.env.UPI_ID) {
    return res.status(503).json({ error: 'Online payment is being set up. Please try again shortly.' });
  }
  if (!cart.length) return res.status(400).json({ error: 'Your bag is empty' });
  if (cart.length > 20) return res.status(400).json({ error: 'Too many items in one order' });

  const address = pickAddress(req.body?.address);
  for (const f of ['name', 'phone', 'line1', 'city', 'state', 'pincode']) {
    if (!address[f]) return res.status(400).json({ error: `Please fill in your ${f === 'line1' ? 'address' : f}` });
  }
  if (!/^\d{6}$/.test(address.pincode)) return res.status(400).json({ error: 'Pincode must be 6 digits' });
  if (!/^[6-9]\d{9}$/.test(address.phone.replace(/\D/g, '').slice(-10))) {
    return res.status(400).json({ error: 'Please enter a valid 10 digit mobile number' });
  }

  const wanted = new Map();
  for (const line of cart) {
    const qty = Math.max(1, Math.min(10, Number(line.qty) || 1));
    wanted.set(String(line.productId), (wanted.get(String(line.productId)) || 0) + qty);
  }

  const products = await Product.find({ _id: { $in: [...wanted.keys()] }, status: 'active' })
    .populate('shop', 'status commissionPct').lean().catch(() => []);

  if (products.length !== wanted.size) return res.status(409).json({ error: 'Some sarees are no longer available' });

  const items = [];
  const commissionByShop = {};
  for (const p of products) {
    if (p.shop?.status !== 'approved') return res.status(409).json({ error: `"${p.title}" is no longer available` });
    const qty = wanted.get(String(p._id));
    if (p.stock < qty) return res.status(409).json({ error: `Only ${p.stock} left of "${p.title}"` });
    commissionByShop[String(p.shop._id)] = p.shop.commissionPct;
    items.push({
      product: p._id, shop: p.shop._id, title: p.title,
      image: p.images?.[0]?.url || '', pricePaise: p.pricePaise, qty,
    });
  }

  const totals = computeTotals(
    items.map(i => ({ shopId: i.shop, pricePaise: i.pricePaise, qty: i.qty })),
    commissionByShop,
  );

  // Reserve stock before writing the order, rolling back anything already taken.
  const reserved = [];
  for (const i of items) {
    const ok = await Product.findOneAndUpdate(
      { _id: i.product, stock: { $gte: i.qty }, status: 'active' },
      { $inc: { stock: -i.qty } },
    );
    if (!ok) {
      for (const done of reserved) await Product.updateOne({ _id: done.product }, { $inc: { stock: done.qty } });
      return res.status(409).json({ error: `"${i.title}" just went out of stock` });
    }
    reserved.push(i);
  }

  let order;
  try {
    order = await Order.create({
      orderNo: newOrderNo(),
      user: req.user._id,
      items,
      subtotalPaise: totals.subtotalPaise,
      shippingPaise: totals.shippingPaise,
      totalPaise: totals.totalPaise,
      address,
      payment: { method, status: method === 'cod' ? 'verified' : 'pending' },
      status: method === 'cod' ? 'confirmed' : 'awaiting_payment',
      payouts: totals.payouts,
    });
  } catch (e) {
    for (const done of reserved) await Product.updateOne({ _id: done.product }, { $inc: { stock: done.qty } });
    console.error('order create failed', e.message);
    return res.status(500).json({ error: 'Could not place your order. Nothing was charged.' });
  }

  const mail = orderPlacedEmail(order);
  sendMail({ to: req.user.email, ...mail });

  res.status(201).json({ order: shape(order), upi: method === 'upi' ? payInfo(order) : null });
});

r.get('/', requireAuth, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50).lean();
  res.json({ items: orders.map(shape) });
});

r.get('/:id', requireAuth, async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, user: req.user._id }).lean().catch(() => null);
  if (!o) return res.status(404).json({ error: 'Order not found' });
  res.json({ order: shape(o), upi: o.payment.method === 'upi' ? payInfo(o) : null });
});

/** Customer tells us the UPI reference number after paying. */
r.post('/:id/paid', requireAuth, async (req, res) => {
  const utr = String(req.body?.utr || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{8,24}$/.test(utr)) {
    return res.status(400).json({ error: 'Enter the 12 digit UPI reference number from your payment app' });
  }
  const o = await Order.findOne({ _id: req.params.id, user: req.user._id }).catch(() => null);
  if (!o) return res.status(404).json({ error: 'Order not found' });
  if (o.payment.status === 'verified') return res.json({ order: shape(o) });

  o.payment.utr = utr;
  o.payment.status = 'submitted';
  o.payment.submittedAt = new Date();
  await o.save();
  res.json({ order: shape(o) });
});

r.post('/:id/cancel', requireAuth, async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, user: req.user._id }).catch(() => null);
  if (!o) return res.status(404).json({ error: 'Order not found' });
  if (!['awaiting_payment', 'confirmed'].includes(o.status)) {
    return res.status(409).json({ error: 'This order has already been packed. Please call us to cancel.' });
  }
  o.status = 'cancelled';
  await o.save();
  for (const i of o.items) await Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } });
  res.json({ order: shape(o) });
});

export function payInfo(order) {
  return {
    upiId: process.env.UPI_ID,
    payeeName: process.env.UPI_PAYEE_NAME,
    amountPaise: order.totalPaise,
    link: upiLink({ amountPaise: order.totalPaise, orderNo: order.orderNo }),
  };
}

/** Never leak payout/commission figures to a customer. */
export function shape(o) {
  const d = o.toObject ? o.toObject() : o;
  const { payouts, ...rest } = d;
  return rest;
}

export default r;
