import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { connectDb } from './db.js';
import { attachUser } from './auth.js';
import authRoutes from './routes/auth.js';
import catalogRoutes from './routes/catalog.js';
import orderRoutes from './routes/orders.js';
import sellerRoutes from './routes/seller.js';
import adminRoutes from './routes/admin.js';
import uploadRoutes from './routes/upload.js';

const app = express();
app.set('trust proxy', 1); // Render sits behind a proxy

const origins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',').map(s => s.trim()).filter(Boolean);

app.use(cors({
  origin(origin, cb) {
    // no origin = curl, server-to-server, health checks
    if (!origin || origins.includes(origin)) return cb(null, true);
    cb(new Error('Blocked by CORS'));
  },
}));
app.use(express.json({ limit: '256kb' }));
app.use(rateLimit({ windowMs: 60_000, limit: 200, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use(attachUser);

app.get('/health', (_req, res) => res.json({ ok: true }));

// Values the storefront needs before anyone signs in.
app.get('/api/config', (_req, res) => res.json({
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  shippingPaise: Math.round(Number(process.env.SHIPPING_FEE || 79) * 100),
  freeShippingAbovePaise: Math.round(Number(process.env.FREE_SHIPPING_ABOVE || 1500) * 100),
  storeName: process.env.MAIL_FROM_NAME || 'Kappat',
  devLogin: process.env.DEV_LOGIN === 'true' && process.env.NODE_ENV !== 'production',
}));

app.use('/api/auth', rateLimit({ windowMs: 60_000, limit: 20 }), authRoutes);
app.use('/api', catalogRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/seller', sellerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Something went wrong' });
});

const port = process.env.PORT || 4000;
connectDb()
  .then(() => app.listen(port, async () => {
    console.log(`api on :${port}`);
    // Lets the dev server find us without being told. Never in production.
    if (process.env.NODE_ENV !== 'production') {
      try { (await import('./port.js')).publishPort(port); } catch { /* read-only disk is fine */ }
    }
  }))
  .catch(e => { console.error('startup failed:', e.message); process.exit(1); });
