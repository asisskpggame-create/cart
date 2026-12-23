import type { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { getOrCreateUser } from '../server/db/drizzle-users.ts';
import { isAdminEmail } from '../server/common/admin-email.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  actorRole?: 'USER' | 'SUPPORT' | 'ADMIN' | 'SUPER_ADMIN';
}

export const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const match = /^Bearer ([^\s]+)$/i.exec(req.headers.authorization ?? '');
  if (!match) return res.status(401).json({ error: 'Missing authentication credentials' });
  let token: DecodedIdToken;
  try {
    token = await adminAuth.verifyIdToken(match[1], true);
  } catch {
    return res.status(401).json({ error: 'Invalid authentication credentials' });
  }
  try {
    const profile = await getOrCreateUser(
      token.uid,
      token.email ?? '',
      token.name ?? 'Host Member',
      isAdminEmail(token.email, token.email_verified, process.env.ADMIN_EMAIL)
    );
    if (!profile || profile.status !== 'ACTIVE')
      return res.status(403).json({ error: 'Account unavailable' });
    req.user = token;
    const role = profile.role;
    req.actorRole =
      role === 'ADMIN' || role === 'SUPER_ADMIN' || role === 'SUPPORT' ? role : 'USER';
    return next();
  } catch {
    return res.status(503).json({ error: 'Account service unavailable' });
  }
};

export const requireAdminRole = async (req: AuthRequest, res: Response, next: NextFunction) => {
  await requireAuth(req, res, () => {
    if (req.actorRole !== 'ADMIN' && req.actorRole !== 'SUPER_ADMIN') {
      res.status(403).json({ error: 'Administrative privileges required' });
      return;
    }
    next();
  });
};
