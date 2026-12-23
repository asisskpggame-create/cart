import { rateLimit } from '../../middleware/rate-limit.ts';
import { Router, raw } from 'express';
import { root, storeMedia, MediaQuotaError } from './media-owner.ts';
import { requireAuth, type AuthRequest } from '../../../middleware/auth.ts';
export const mediaRouter = Router();

mediaRouter.post(
  '/invite/media',
  requireAuth,
  rateLimit(10, 60000),
  raw({ type: 'application/octet-stream', limit: '20mb' }),
  async (req: AuthRequest, res) => {
    const b = req.body;
    if (!Buffer.isBuffer(b) || b.length < 12) {
      res.status(400).json({ error: 'Invalid file' });
      return;
    }
    const ext =
      b.subarray(0, 3).toString() === 'ID3' ||
      (b[0] === 255 && (b[1] & 224) === 224 && (b[1] & 6) !== 0)
        ? 'mp3'
        : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WAVE'
          ? 'wav'
          : b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
            ? 'png'
            : b[0] === 255 && b[1] === 216 && b[2] === 255
              ? 'jpg'
              : null;
    if (!ext) {
      res.status(415).json({ error: 'Unsupported media' });
      return;
    }
    try {
      res.status(201).json({ url: await storeMedia(b, ext, req.user!.uid) });
    } catch (error) {
      if (error instanceof MediaQuotaError) {
        res.status(413).json({ error: 'Storage quota exceeded' });
        return;
      }
      res.status(500).json({ error: 'Storage unavailable' });
    }
  }
);
mediaRouter.get('/invite/media/:name', (req, res) => {
  if (!/^[a-f0-9-]{36}\.(mp3|wav|png|jpg)$/.test(req.params.name)) {
    res.sendStatus(404);
    return;
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, max-age=300, must-revalidate');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.sendFile(req.params.name, { root, dotfiles: 'deny', cacheControl: false }, (err) => {
    if (err && !res.headersSent) {
      res.setHeader('Cache-Control', 'no-store');
      res.sendStatus(404);
    }
  });
});
