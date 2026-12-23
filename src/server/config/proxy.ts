import type { Express } from 'express';
// Only enable behind the single controlled proxy; never expose the app port publicly.
export function configureProxy(app: Express, raw = process.env.TRUST_PROXY_HOPS): void {
  if (raw !== undefined && raw !== '' && raw !== '0' && raw !== '1') {
    throw new Error('TRUST_PROXY_HOPS must be 0 or 1');
  }
  app.set('trust proxy', raw === '1' ? 1 : false);
}
