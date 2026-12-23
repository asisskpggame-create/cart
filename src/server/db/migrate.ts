import 'dotenv/config';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import path from 'node:path';

// The Drizzle journal is the sole production migration history.
async function main() {
  const { SQL_HOST, SQL_DB_NAME, SQL_ADMIN_USER, SQL_ADMIN_PASSWORD } = process.env;
  if (!SQL_HOST || !SQL_DB_NAME || !SQL_ADMIN_USER || !SQL_ADMIN_PASSWORD) {
    throw new Error('Missing SQL migration credentials');
  }
  const pool = new Pool({
    host: SQL_HOST,
    database: SQL_DB_NAME,
    user: SQL_ADMIN_USER,
    password: SQL_ADMIN_PASSWORD,
    max: 1,
    connectionTimeoutMillis: 15000,
  });
  const client = await pool.connect().catch(async (error) => {
    await pool.end();
    throw error;
  });
  try {
    await client.query('SELECT pg_advisory_lock(76152016)');
    const result = await client.query(`SELECT column_name, data_type FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'users'`);
    if (
      result.rows.length &&
      (!result.rows.some((r) => r.column_name === 'id' && r.data_type === 'integer') ||
        !result.rows.some((r) => r.column_name === 'uid'))
    ) {
      throw new Error(
        'Legacy users schema detected. Back up and reconcile identities before migration; no data was changed.'
      );
    }
    await migrate(drizzle(client), { migrationsFolder: path.resolve('drizzle') });
    console.log('PostgreSQL migrations completed.');
  } finally {
    try {
      await client.query('SELECT pg_advisory_unlock(76152016)');
    } finally {
      client.release();
      await pool.end();
    }
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
