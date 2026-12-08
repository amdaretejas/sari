import mongoose from 'mongoose';

const { Schema, model } = mongoose;

// Money is stored as whole paise (integers) everywhere. Never floats.

const userSchema = new Schema({
  googleId: { type: String, index: true, sparse: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, default: '' },
  picture: { type: String, default: '' },
  phone: { type: String, default: '' },
  role: { type: String, enum: ['customer', 'seller', 'admin'], default: 'customer', index: true },
  address: {
    line1: String, line2: String, city: String, state: String, pincode: String, phone: String, name: String,
  },
  // A one-time code waiting to be typed. Only the hash is kept, so a leaked
  // database dump does not hand anyone a working admin code.
  otp: {
    hash: String,
    expiresAt: Date,
    attempts: { type: Number, default: 0 },
  },
}, { timestamps: true });

const shopSchema = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  city: { type: String, default: '' },
  state: { type: String, default: '' },
  phone: { type: String, required: true },
  about: { type: String, default: '' },
  // where we send the owner's share after we collect
  payout: {
    upiId: { type: String, default: '' },
    accountName: { type: String, default: '' },
    accountNumber: { type: String, default: '' },
    ifsc: { type: String, default: '' },
  },
  commissionPct: { type: Number, default: () => Number(process.env.COMMISSION_PCT || 10) },
  status: { type: String, enum: ['pending', 'approved', 'suspended'], default: 'pending', index: true },
  rejectionNote: { type: String, default: '' },
}, { timestamps: true });

const productSchema = new Schema({
  shop: { type: Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  pricePaise: { type: Number, required: true, min: 100 },
  mrpPaise: { type: Number, default: 0 },
  stock: { type: Number, default: 1, min: 0 },

  fabric: { type: String, default: '' },        // e.g. Kanjivaram silk
  colour: { type: String, default: '' },
  work: { type: String, default: '' },          // zari, embroidery, print...
  occasion: { type: String, default: '' },      // wedding, daily, festive
  sareeLengthM: { type: Number, default: 5.5 },
  blousePiece: { type: Boolean, default: true },
  blouseLengthM: { type: Number, default: 0.8 },
  careInstructions: { type: String, default: '' },

  // slot order matters: 0 full drape, 1 worn, 2 pallu, 3 border, 4 fabric macro, 5 blouse piece
  images: [{ url: String, publicId: String, slot: String }],
  video: { url: String, publicId: String },

  status: { type: String, enum: ['draft', 'active', 'removed'], default: 'draft', index: true },
}, { timestamps: true });

productSchema.index({ title: 'text', description: 'text', fabric: 'text', colour: 'text', occasion: 'text' });

const orderSchema = new Schema({
  orderNo: { type: String, required: true, unique: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: [{
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    shop: { type: Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
    title: String,
    image: String,
    pricePaise: Number,   // price at time of order
    qty: { type: Number, min: 1 },
  }],
  subtotalPaise: { type: Number, required: true },
  shippingPaise: { type: Number, default: 0 },
  totalPaise: { type: Number, required: true },

  address: {
    name: String, phone: String, line1: String, line2: String, city: String, state: String, pincode: String,
  },

  payment: {
    method: { type: String, enum: ['upi', 'cod'], default: 'upi' },
    status: { type: String, enum: ['pending', 'submitted', 'verified', 'rejected'], default: 'pending', index: true },
    utr: { type: String, default: '' },
    submittedAt: Date,
    verifiedAt: Date,
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    note: { type: String, default: '' },
  },

  status: {
    type: String,
    enum: ['awaiting_payment', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'],
    default: 'awaiting_payment',
    index: true,
  },

  // one row per shop in the order: what we owe them
  payouts: [{
    shop: { type: Schema.Types.ObjectId, ref: 'Shop' },
    grossPaise: Number,
    commissionPaise: Number,
    netPaise: Number,
    status: { type: String, enum: ['due', 'paid'], default: 'due' },
    paidAt: Date,
    reference: { type: String, default: '' },
  }],
}, { timestamps: true });

export const User = model('User', userSchema);
export const Shop = model('Shop', shopSchema);
export const Product = model('Product', productSchema);
export const Order = model('Order', orderSchema);
