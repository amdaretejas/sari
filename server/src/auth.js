import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { User } from './models.js';

const google = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const adminEmails = () =>
  (process.env.ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

/**
 * A full session. `typ` matters: an admin half way through sign-in also holds a
 * token signed with this same secret, and without `typ` attachUser would accept
 * it as a finished session and the second step would be worth nothing.
 */
export function signToken(user) {
  return jwt.sign({ uid: String(user._id), role: user.role, typ: 'session' }, process.env.JWT_SECRET, { expiresIn: '30d' });
}

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const hashCode = code => crypto.createHash('sha256').update(String(code)).digest('hex');

/** Proves Google said yes. Carries no authority on its own. */
export function signOtpChallenge(user) {
  return jwt.sign({ uid: String(user._id), typ: 'otp' }, process.env.JWT_SECRET, { expiresIn: '10m' });
}

/** The user id inside a challenge, or null if it is missing, stale or a session. */
export function readOtpChallenge(token) {
  try {
    const p = jwt.verify(String(token || ''), process.env.JWT_SECRET);
    return p.typ === 'otp' ? p.uid : null;
  } catch { return null; }
}

/** Puts a fresh code on the user and returns the plain digits to email. */
export async function startOtp(user) {
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  user.otp = { hash: hashCode(code), expiresAt: new Date(Date.now() + OTP_TTL_MS), attempts: 0 };
  await user.save();
  return code;
}

/**
 * True only for the right code, within 10 minutes, within 5 tries. The attempt
 * is counted before the comparison, so abandoning a guess still spends a try
 * and 6 digits cannot be walked through.
 */
export async function verifyOtp(user, code) {
  const o = user.otp;
  if (!o?.hash || !o.expiresAt || o.expiresAt.getTime() < Date.now()) return false;
  if ((o.attempts || 0) >= OTP_MAX_ATTEMPTS) return false;

  user.otp.attempts = (o.attempts || 0) + 1;
  await user.save();

  const got = Buffer.from(hashCode(code));
  const want = Buffer.from(o.hash);
  const ok = got.length === want.length && crypto.timingSafeEqual(got, want);
  if (ok) { user.otp = undefined; await user.save(); }
  return ok;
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
    const { uid, typ } = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    if (typ !== 'session') return next();   // an otp challenge is not a session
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
