import { Router } from 'express';
import { v2 as cloudinary } from 'cloudinary';
import { requireAuth, requireRole } from '../auth.js';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const r = Router();

/**
 * Hands the browser a short-lived signature so it can upload straight to
 * Cloudinary. Image bytes never pass through this server.
 */
r.post('/sign', requireAuth, requireRole('seller', 'admin'), (req, res) => {
  if (!process.env.CLOUDINARY_API_SECRET) return res.status(500).json({ error: 'Image uploads are not configured yet' });

  const timestamp = Math.round(Date.now() / 1000);
  const folder = `sarees/${req.user._id}`;
  const params = { timestamp, folder };
  const signature = cloudinary.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET);

  res.json({
    signature, timestamp, folder,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  });
});

r.post('/delete', requireAuth, requireRole('seller', 'admin'), async (req, res) => {
  const publicId = String(req.body?.publicId || '');
  if (!publicId.startsWith(`sarees/${req.user._id}/`) && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not your file' });
  }
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: req.body?.resourceType || 'image' });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default r;
