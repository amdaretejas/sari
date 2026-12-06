import { Router } from 'express';
import { Product, Shop } from '../models.js';

const r = Router();
const PAGE = 24;

/** Only products from approved shops are ever visible to buyers. */
async function approvedShopIds() {
  const shops = await Shop.find({ status: 'approved' }).select('_id').lean();
  return shops.map(s => s._id);
}

r.get('/products', async (req, res) => {
  const { q, fabric, occasion, colour, minPrice, maxPrice, sort, page = 1 } = req.query;

  const filter = { status: 'active', stock: { $gt: 0 }, shop: { $in: await approvedShopIds() } };
  if (q) filter.$text = { $search: String(q) };
  if (fabric) filter.fabric = new RegExp(`^${safeExact(fabric)}$`, 'i');
  if (occasion) filter.occasion = new RegExp(`^${safeExact(occasion)}$`, 'i');
  if (colour) filter.colour = new RegExp(`^${safeExact(colour)}$`, 'i');
  if (minPrice || maxPrice) {
    filter.pricePaise = {};
    if (minPrice) filter.pricePaise.$gte = Number(minPrice) * 100;
    if (maxPrice) filter.pricePaise.$lte = Number(maxPrice) * 100;
  }

  const order = { new: { createdAt: -1 }, low: { pricePaise: 1 }, high: { pricePaise: -1 } }[sort] || { createdAt: -1 };
  const skip = (Math.max(1, Number(page)) - 1) * PAGE;

  const [items, total] = await Promise.all([
    Product.find(filter).sort(order).skip(skip).limit(PAGE)
      .populate('shop', 'name city').lean(),
    Product.countDocuments(filter),
  ]);

  res.json({ items, total, page: Number(page), pages: Math.ceil(total / PAGE) });
});

r.get('/products/:id', async (req, res) => {
  const p = await Product.findById(req.params.id).populate('shop', 'name city state about status').lean()
    .catch(() => null);
  if (!p || p.status !== 'active' || p.shop?.status !== 'approved') {
    return res.status(404).json({ error: 'This saree is no longer available' });
  }
  const related = await Product.find({
    _id: { $ne: p._id }, status: 'active', stock: { $gt: 0 },
    $or: [{ fabric: p.fabric }, { occasion: p.occasion }],
  }).limit(8).populate('shop', 'name').lean();

  res.json({ product: p, related });
});

/** Powers the filter chips on the browse page. */
r.get('/facets', async (_req, res) => {
  const shops = await approvedShopIds();
  const base = { status: 'active', stock: { $gt: 0 }, shop: { $in: shops } };
  const [fabrics, occasions, colours] = await Promise.all([
    Product.distinct('fabric', base),
    Product.distinct('occasion', base),
    Product.distinct('colour', base),
  ]);
  res.json({
    fabrics: fabrics.filter(Boolean).sort(),
    occasions: occasions.filter(Boolean).sort(),
    colours: colours.filter(Boolean).sort(),
  });
});


// Facet values are plain words (fabric, colour, occasion). Stripping everything
// else makes the value safe to drop straight into a RegExp.
const safeExact = v => String(v).replace(/[^a-zA-Z0-9 ऀ-ॿ-]/g, '').slice(0, 60);

export default r;
