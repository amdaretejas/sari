import { Router } from 'express';
import { Shop, Product, Order, User } from '../models.js';
import { requireAuth, requireRole } from '../auth.js';
import { sendMail, orderConfirmedEmail, paymentRejectedEmail } from '../mail.js';

const r = Router();
r.use(requireAuth, requireRole('admin'));

r.get('/summary', async (_req, res) => {
  const [awaitingPayment, shopsPending, ordersToday, dueAgg] = await Promise.all([
    Order.countDocuments({ 'payment.status': 'submitted' }),
    Shop.countDocuments({ status: 'pending' }),
    Order.countDocuments({ createdAt: { $gte: new Date(Date.now() - 864e5) } }),
    Order.aggregate([
      { $match: { 'payment.status': 'verified' } },
      { $unwind: '$payouts' },
      { $match: { 'payouts.status': 'due' } },
      { $group: { _id: null, net: { $sum: '$payouts.netPaise' }, commission: { $sum: '$payouts.commissionPaise' } } },
    ]),
  ]);
  res.json({
    awaitingPayment, shopsPending, ordersToday,
    payoutDuePaise: dueAgg[0]?.net || 0,
    commissionEarnedPaise: dueAgg[0]?.commission || 0,
  });
});

// ---- shops ----
r.get('/shops', async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const shops = await Shop.find(filter).sort({ createdAt: -1 }).populate('owner', 'email name').lean();
  res.json({ items: shops });
});

r.post('/shops/:id/status', async (req, res) => {
  const { status, note, commissionPct } = req.body || {};
  if (!['approved', 'pending', 'suspended'].includes(status)) return res.status(400).json({ error: 'Bad status' });
  const shop = await Shop.findById(req.params.id).catch(() => null);
  if (!shop) return res.status(404).json({ error: 'Shop not found' });

  shop.status = status;
  if (note !== undefined) shop.rejectionNote = String(note).slice(0, 500);
  if (commissionPct !== undefined) shop.commissionPct = Math.max(0, Math.min(50, Number(commissionPct)));
  await shop.save();

  // A suspended shop's sarees must disappear from the store immediately.
  if (status !== 'approved') await Product.updateMany({ shop: shop._id, status: 'active' }, { status: 'draft' });
  res.json({ shop });
});

// ---- orders & payment verification ----
r.get('/orders', async (req, res) => {
  const filter = {};
  if (req.query.payment) filter['payment.status'] = req.query.payment;
  if (req.query.status) filter.status = req.query.status;
  const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(200)
    .populate('user', 'email name').populate('payouts.shop', 'name').lean();
  res.json({ items: orders });
});

r.post('/orders/:id/verify', async (req, res) => {
  const approve = req.body?.approve !== false;
  const o = await Order.findById(req.params.id).populate('user', 'email').catch(() => null);
  if (!o) return res.status(404).json({ error: 'Order not found' });
  if (o.payment.status === 'verified') return res.status(409).json({ error: 'Already verified' });

  o.payment.status = approve ? 'verified' : 'rejected';
  o.payment.verifiedAt = new Date();
  o.payment.verifiedBy = req.user._id;
  if (req.body?.note !== undefined) o.payment.note = String(req.body.note).slice(0, 500);
  o.status = approve ? 'confirmed' : o.status;
  await o.save();

  if (!approve) {
    // put the stock back so someone else can buy it
    for (const i of o.items) await Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } });
  }
  if (o.user?.email) {
    sendMail({ to: o.user.email, ...(approve ? orderConfirmedEmail(o) : paymentRejectedEmail(o)) });
  }
  res.json({ order: o });
});

r.post('/orders/:id/status', async (req, res) => {
  const allowed = ['confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
  if (!allowed.includes(req.body?.status)) return res.status(400).json({ error: 'Bad status' });
  const o = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }).catch(() => null);
  if (!o) return res.status(404).json({ error: 'Order not found' });
  res.json({ order: o });
});

// ---- payouts ----
r.get('/payouts', async (req, res) => {
  const rows = await Order.aggregate([
    { $match: { 'payment.status': 'verified' } },
    { $unwind: '$payouts' },
    { $match: { 'payouts.status': req.query.status === 'paid' ? 'paid' : 'due' } },
    { $group: {
      _id: '$payouts.shop',
      netPaise: { $sum: '$payouts.netPaise' },
      commissionPaise: { $sum: '$payouts.commissionPaise' },
      orders: { $push: { orderNo: '$orderNo', orderId: '$_id', netPaise: '$payouts.netPaise' } },
    } },
    { $lookup: { from: 'shops', localField: '_id', foreignField: '_id', as: 'shop' } },
    { $unwind: '$shop' },
    { $project: { shop: { _id: 1, name: 1, payout: 1, phone: 1 }, netPaise: 1, commissionPaise: 1, orders: 1 } },
  ]);
  res.json({ items: rows });
});

r.post('/payouts/:shopId/settle', async (req, res) => {
  const reference = String(req.body?.reference || '').slice(0, 60);
  const result = await Order.updateMany(
    { 'payment.status': 'verified', payouts: { $elemMatch: { shop: req.params.shopId, status: 'due' } } },
    { $set: { 'payouts.$[p].status': 'paid', 'payouts.$[p].paidAt': new Date(), 'payouts.$[p].reference': reference } },
    { arrayFilters: [{ 'p.shop': req.params.shopId, 'p.status': 'due' }] },
  );
  res.json({ settled: result.modifiedCount });
});

r.get('/users', async (_req, res) => {
  const items = await User.find().sort({ createdAt: -1 }).limit(200).select('email name role phone createdAt').lean();
  res.json({ items });
});

export default r;
