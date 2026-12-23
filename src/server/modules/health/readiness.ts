import type { Request, Response } from 'express';
import { Pool } from 'pg';

// Separate capped pool so a slow readiness probe cannot consume the app's pool.
let probePool: Pool | undefined;
async function checkDatabase(): Promise<void> {
  if (!probePool) {
    probePool = new Pool({
      host: process.env.SQL_HOST, user: process.env.SQL_USER,
      password: process.env.SQL_PASSWORD, database: process.env.SQL_DB_NAME,
      max: 1, connectionTimeoutMillis: 2500, statement_timeout: 2500,
      query_timeout: 3000, idleTimeoutMillis: 5000,
    });
    probePool.on('error', () => { /* next probe reports unavailable if needed */ });
  }
  await probePool.query('SELECT 1');
}
export function makeReadiness(probe = checkDatabase) {
  return async (_req: Request, res: Response): Promise<void> => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      await probe();
      res.status(200).json({ success: true, data: { database: 'ok' } });
    } catch {
      res.status(503).json({ success: false, data: { database: 'unavailable' } });
    }
  };
}
export const readiness = makeReadiness();
