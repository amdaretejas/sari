import { Router } from 'express';
import {
  loginWithGoogle, signToken, requireAuth,
  signOtpChallenge, readOtpChallenge, startOtp, verifyOtp,
} from '../auth.js';
import { Shop, User } from '../models.js';
import { sendMail, adminOtpEmail } from '../mail.js';

/** t***@gmail.com — enough to recognise your own inbox, not enough to learn one. */
const mask = email => {
  const [name, domain] = String(email).split('@');
  return `${name.slice(0, 1)}${'*'.repeat(Math.max(2, name.length - 1))}@${domain}`;
};

const r = Router();

r.post('/google', async (req, res) => {
  const { credential } = req.body || {};
  if (!credential) return res.status(400).json({ error: 'Missing Google credential' });
  try {
    const user = await loginWithGoogle(credential);

    // Everyone knows where the admin panel is. Google alone is one password
    // away from it, so an admin also has to read a code from their email.
    if (user.role === 'admin') {
      const code = await startOtp(user);
      const sent = await sendMail({ to: user.email, ...adminOtpEmail(code) });

      // Refusing the sign-in when email is down locks the only admin out of
      // their own shop, and email is the part most likely to break. Fall back
      // to the server log, which only the account owner can read, so getting
      // in still needs Google plus something else.
      if (!sent) {
        console.warn(
          `\n=== ADMIN SIGN-IN CODE for ${user.email}: ${code} ===\n` +
          'Email could not be sent, so the code is here instead. Check BREVO_API_KEY.\n');
      }

      return res.json({
        otpRequired: true,
        challenge: signOtpChallenge(user),
        sentTo: mask(user.email),
        emailFailed: !sent,
      });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (e) {
    console.error('google login failed', e.message);
    res.status(401).json({ error: 'Could not sign you in with Google' });
  }
});

/**
 * Local preview sign-in. Exists only when DEV_LOGIN=true and never in
 * production, because it hands out a session for any email with no password.
 */
r.post('/dev', async (req, res) => {
  if (process.env.DEV_LOGIN !== 'true' || process.env.NODE_ENV === 'production') {
    return res.status(404).json({ error: 'Not found' });
  }
  const email = String(req.body?.email || '').toLowerCase().trim();
  const role = ['customer', 'seller', 'admin'].includes(req.body?.role) ? req.body.role : 'customer';
  if (!email) return res.status(400).json({ error: 'Email required' });

  let user = await User.findOne({ email });
  if (!user) user = await User.create({ email, name: req.body?.name || email.split('@')[0], role });
  else if (user.role !== role) { user.role = role; await user.save(); }

  res.json({ token: signToken(user), user: publicUser(user) });
});

/** Second step of an admin sign-in: the code from the email. */
r.post('/otp', async (req, res) => {
  const uid = readOtpChallenge(req.body?.challenge);
  if (!uid) return res.status(401).json({ error: 'This took too long. Please sign in again.' });

  const user = await User.findById(uid);
  if (!user) return res.status(401).json({ error: 'Please sign in again' });

  const ok = await verifyOtp(user, String(req.body?.code || '').trim());
  if (!ok) return res.status(401).json({ error: 'That code is not right. Check your email and try again.' });

  res.json({ token: signToken(user), user: publicUser(user) });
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
