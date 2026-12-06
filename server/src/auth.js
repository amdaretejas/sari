import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { User } from './models.js';

const google = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const adminEmails = () =>
  (process.env.ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

export function signToken(user) {
  return jwt.sign({ uid: String(user._id), role: user.role }, process.env.JWT_SECRET, { expiresIn: '30d' });
}

/** Verifies a Google ID token from the browser and upserts the user. */
export async function loginWithGoogle(idToken) {
  const ticket = await google.verifyIdToken({ idToken, audience: process.env.GOOGLE_CLIENT_ID });
  const p = ticket.getPayload();
  if (!p?.email || !p.email_verified) throw new Error('Google account has no verified email');

  const email = p.email.toLowerCase();
  const user = await User.findOne({ email });

  if (!user) {
    return User.create({
      googleId: p.sub, email, name: p.name || '', picture: p.picture || '',
      role: adminEmails().includes(email) ? 'admin' : 'customer',
    });
  }
  user.googleId ||= p.sub;
  user.name ||= p.name || '';
  user.picture = p.picture || user.picture;
  // promote if the email was added to ADMIN_EMAILS after first login
  if (adminEmails().includes(email) && user.role !== 'admin') user.role = 'admin';
  await user.save();
  return user;
}

/** Attaches req.user when a valid Bearer token is present. Never throws. */
export async function attachUser(req, _res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return next();
  try {
    const { uid } = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    req.user = await User.findById(uid);
  } catch { /* invalid or expired token: stay anonymous */ }
  next();
}

export const requireAuth = (req, res, next) =>
  req.user ? next() : res.status(401).json({ error: 'Please sign in' });

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Please sign in' });
  if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Not allowed' });
  next();
};
