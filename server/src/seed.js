import { User, Shop, Product } from './models.js';
import { portrait, WORN, DETAIL } from './photos.js';

/**
 * Demo catalogue for local preview only. Photos are placeholders from
 * picsum.photos so the layout and feel are real even before Cloudinary is set up.
 */
const SHOPS = [
  { name: 'Kala Sarees', city: 'Pune', state: 'Maharashtra', phone: '9876500001', about: 'Three generations of handloom sarees from Peth.' },
  { name: 'Meenakshi Silks', city: 'Kanchipuram', state: 'Tamil Nadu', phone: '9876500002', about: 'Pure Kanjivaram silk, woven by our own family of weavers.' },
];

const SAREES = [
  ['Deep red Kanjivaram silk saree with gold zari border', 'Kanjivaram silk', 'Deep red', 'Gold zari', 'Wedding', 1249900, 1599900],
  ['Royal blue Banarasi silk saree with floral buti work', 'Banarasi silk', 'Royal blue', 'Zari buti', 'Wedding', 849900, 1099900],
  ['Mustard yellow cotton saree with temple border', 'Cotton', 'Mustard yellow', 'Temple border', 'Daily', 119900, 159900],
  ['Emerald green georgette saree with sequin work', 'Georgette', 'Emerald green', 'Sequin', 'Party', 329900, 429900],
  ['Off white linen saree with black striped pallu', 'Linen', 'Off white', 'Woven stripe', 'Office', 189900, 0],
  ['Magenta tussar silk saree with hand painted pallu', 'Tussar silk', 'Magenta', 'Hand painted', 'Festive', 549900, 699900],
  ['Peach organza saree with pearl embroidered border', 'Organza', 'Peach', 'Pearl embroidery', 'Party', 389900, 499900],
  ['Indigo khadi cotton saree with natural dye', 'Khadi', 'Indigo', 'Plain', 'Daily', 149900, 0],
  ['Maroon chiffon saree with gold foil print', 'Chiffon', 'Maroon', 'Foil print', 'Festive', 219900, 289900],
  ['Teal crepe saree with contrast blouse piece', 'Crepe', 'Teal', 'Plain', 'Office', 169900, 0],
  ['Rani pink Banarasi silk saree with heavy pallu', 'Banarasi silk', 'Rani pink', 'Heavy zari', 'Wedding', 979900, 1299900],
  ['Sea green cotton silk saree with gold border', 'Silk', 'Sea green', 'Gold border', 'Festive', 299900, 379900],
];

const SLOTS = ['drape', 'worn', 'pallu', 'border', 'fabric', 'blouse'];

/** Six photographs per saree, in the order a buyer wants to see them. */
function photosFor(i) {
  const worn = WORN[(i * 2) % WORN.length];
  const wornAlt = WORN[(i * 2 + 1) % WORN.length];
  const detail = n => DETAIL[(i * 3 + n) % DETAIL.length];
  const sources = [worn, wornAlt, detail(0), detail(1), detail(2), detail(3)];
  return SLOTS.map((slot, n) => ({ url: portrait(sources[n]), publicId: '', slot }));
}

export async function seedDemoData() {
  if (await Product.countDocuments()) return;

  const owners = await User.create(SHOPS.map((s, i) => ({
    email: `owner${i + 1}@kappat.in`, name: s.name, role: 'seller',
  })));

  const shops = await Shop.create(SHOPS.map((s, i) => ({
    ...s, owner: owners[i]._id, status: 'approved', commissionPct: 10,
    payout: { upiId: `shop${i + 1}@okaxis` },
  })));

  await Product.create(SAREES.map(([title, fabric, colour, work, occasion, price, mrp], i) => ({
    shop: shops[i % shops.length]._id,
    title, fabric, colour, work, occasion,
    pricePaise: price, mrpPaise: mrp,
    stock: (i % 4) + 1,
    description:
      `A ${colour.toLowerCase()} ${fabric.toLowerCase()} saree, woven for ${occasion.toLowerCase()} wear.\n\n` +
      `The ${work.toLowerCase()} runs along the full border and across the pallu. ` +
      `The fabric is soft to hold and drapes easily without slipping.\n\n` +
      `Comes with an unstitched blouse piece in the same colour family.`,
    sareeLengthM: 5.5, blousePiece: true, blouseLengthM: 0.8,
    careInstructions: fabric.includes('silk') ? 'Dry clean only' : 'Gentle hand wash in cold water',
    images: photosFor(i),
    status: 'active',
  })));

  await User.create({ email: 'admin@kappat.in', name: 'Admin', role: 'admin' });

  console.log(`seeded ${SAREES.length} sarees across ${shops.length} shops`);
}
