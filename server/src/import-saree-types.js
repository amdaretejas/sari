/**
 * Loads data/saree-types.csv as DRAFT products under your admin account, one
 * per weave, with the fabric, occasion, description and care notes already
 * written. Nothing is published: each row has zero stock, a placeholder price
 * and no photographs, because the photographs have to be of the actual saree
 * you are selling.
 *
 * Use it as a template library. When a shop owner sends you a real Banarasi,
 * open the Banarasi draft in /seller, add her six photographs and the real
 * price, set the stock, and publish.
 *
 *   npm run import:types          fill in anything missing
 *   npm run import:types -- --reset   delete the drafts and rebuild them
 *
 * Safe to run twice: it matches on title and never touches a product that is
 * active or has images.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import mongoose from 'mongoose';
import { connectDb } from './db.js';
import { User, Shop, Product } from './models.js';
import { parseCsv } from './csv.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const CSV = join(HERE, '..', '..', 'data', 'saree-types.csv');
const SHOP_NAME = 'Kappat Reference';

const lowPaise = band => {
  const low = Number(String(band).split('-')[0]);
  return Number.isFinite(low) && low > 0 ? low * 100 : 100000;
};

const describe = t => [
  t.origin_story,
  `\n\nHow to tell a real one: ${t.how_to_identify}`,
  `\n\nWhere it comes from: ${t.origin_town || t.origin_state}, ${t.origin_state}.`,
  t.gi_tag_year && !['unverified', 'not applicable'].includes(t.gi_tag_year)
    ? ` Carries a Geographical Indication tag (${t.gi_tag_year}), which protects the name for cloth made this way in this place.`
    : '',
].join('');

const reset = process.argv.includes('--reset');

await connectDb();

/**
 * Pick the admin to own these. Oldest-first picks up a leftover dev-login
 * account (admin@kappat.in) rather than the real person, and the drafts then
 * sit in a panel nobody can open. Prefer an email named in ADMIN_EMAILS, or
 * whatever --email= says.
 */
const wanted = (process.argv.find(a => a.startsWith('--email=')) || '').split('=')[1];
const listed = (process.env.ADMIN_EMAILS || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);

const admin =
  (wanted && await User.findOne({ email: wanted.toLowerCase(), role: 'admin' })) ||
  (listed.length && await User.findOne({ email: { $in: listed }, role: 'admin' })) ||
  null;

if (!admin) {
  const all = await User.find({ role: 'admin' }).select('email').lean();
  console.error(
    wanted ? `No admin with the email ${wanted}.`
           : 'Could not tell which admin should own these.\n' +
             'Set ADMIN_EMAILS in server/.env, or pass --email=you@example.com.');
  if (all.length) console.error('Admins in this database:\n  ' + all.map(u => u.email).join('\n  '));
  else console.error('There are no admins at all. Sign in once at kappat.in first.');
  await mongoose.disconnect();
  process.exit(1);
}
console.log(`owner: ${admin.email}`);

let shop = await Shop.findOne({ name: SHOP_NAME });
if (!shop) {
  shop = await Shop.create({
    owner: admin._id, name: SHOP_NAME, city: 'Nagpur', state: 'Maharashtra',
    phone: admin.phone || '0000000000',
    about: 'Reference drafts, one per weave. Not a real shop and nothing here is for sale.',
    status: 'pending',   // never approved, so these drafts can never reach the store
  });
  console.log('created the reference shop');
} else if (String(shop.owner) !== String(admin._id) || shop.status === 'approved') {
  // An earlier run may have parked it on the wrong account, and approving it
  // by hand would let any draft published here reach the real store.
  shop.owner = admin._id;
  shop.status = 'pending';
  await shop.save();
  console.log('moved the reference shop to this admin and set it back to pending');
}

const types = parseCsv(readFileSync(CSV, 'utf8'));

if (reset) {
  const { deletedCount } = await Product.deleteMany({ shop: shop._id, status: 'draft', images: { $size: 0 } });
  console.log(`--reset: removed ${deletedCount} untouched drafts`);
}

let made = 0, kept = 0;
for (const t of types) {
  const title = `${t.name} saree`;
  const existing = await Product.findOne({ shop: shop._id, title });
  if (existing) { kept++; continue; }

  await Product.create({
    shop: shop._id,
    title,
    description: describe(t),
    pricePaise: lowPaise(t.price_band_inr_indicative),
    stock: 0,
    fabric: t.fabric,
    occasion: t.typical_occasion,
    work: t.technique,
    careInstructions: t.care,
    images: [],
    status: 'draft',
  });
  made++;
}

console.log(`${made} drafts created, ${kept} left alone`);
console.log(`Open them at /seller while signed in as ${admin.email}`);
await mongoose.disconnect();
