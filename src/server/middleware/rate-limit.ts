import type { Request, Response, NextFunction } from 'express';
// Bounded, process-local limiter. Configure trusted proxies explicitly before deployment.
export function rateLimit(limit: number, windowMs: number) {
  const buckets = new Map<string, { count: number; expires: number }>();
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const uid = (req as Request & { user?: { uid: string } }).user?.uid;
    const key = uid ? 'uid:' + uid : 'ip:' + (req.ip || req.socket.remoteAddress || 'unknown');
    let bucket = buckets.get(key);
    if (!bucket || bucket.expires <= now) {
      if (buckets.size >= 10000) {
        for (const [k, v] of buckets) if (v.expires <= now) buckets.delete(k);
        if (buckets.size >= 10000 && !buckets.has(key)) {
          res.sendStatus(503);
          return;
        }
      }
      bucket = { count: 0, expires: now + windowMs };
      buckets.set(key, bucket);
    }
    if (++bucket.count > limit) {
      res.setHeader('Retry-After', String(Math.ceil((bucket.expires - now) / 1000)));
      res.sendStatus(429);
      return;
    }
    next();
  };
}
