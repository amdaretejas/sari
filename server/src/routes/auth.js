import { Router } from 'express';
import { loginWithGoogle, signToken, requireAuth } from '../auth.js';
import { Shop } from '../models.js';

const r = Router();

r.post('/google', async (req, res) => {
  const { credential } = req.body || {};
  if (!credential) return res.status(400).json({ error: 'Missing Google credential' });
  try {
    const user = await loginWithGoogle(credential);
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (e) {
    console.error('google login failed', e.message);
    res.status(401).json({ error: 'Could not sign you in with Google' });
  }
});

r.get('/me', requireAuth, async (req, res) => {
  const shop = req.user.role === 'seller' ? await Shop.findOne({ owner: req.user._id }) : null;
  res.json({ user: publicUser(req.user), shop });
});

r.put('/me', requireAuth, async (req, res) => {
  const { name, phone, address } = req.body || {};
  if (name !== undefined) req.user.name = String(name).slice(0, 120);
  if (phone !== undefined) req.user.phone = String(phone).slice(0, 20);
  if (address) req.user.address = pickAddress(address);
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

export function publicUser(u) {
  return { id: u._id, email: u.email, name: u.name, picture: u.picture, phone: u.phone, role: u.role, address: u.address };
}

export function pickAddress(a = {}) {
  return {
    name: String(a.name || '').slice(0, 120),
    phone: String(a.phone || '').slice(0, 20),
    line1: String(a.line1 || '').slice(0, 200),
    line2: String(a.line2 || '').slice(0, 200),
    city: String(a.city || '').slice(0, 80),
    state: String(a.state || '').slice(0, 80),
    pincode: String(a.pincode || '').slice(0, 10),
  };
}

export default r;
