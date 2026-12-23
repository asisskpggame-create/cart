import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { readFile } from 'node:fs/promises';
import { db } from './client.ts';
import * as schema from './schema.ts';
import type { TestContext } from 'node:test';

export async function testDatabase(t: TestContext) {
  const client = new PGlite();
  t.after(() => client.close());
  const journal = JSON.parse(await readFile('drizzle/meta/_journal.json', 'utf8')) as { entries: { tag: string }[] };
  for (const { tag: file } of journal.entries) {
    await client.exec(await readFile('drizzle/' + file + '.sql', 'utf8'));
  }
  const memory = drizzle(client, { schema });
  for (const key of ['select', 'insert', 'update', 'delete', 'transaction', 'execute'] as const) {
    t.mock.method(db, key, memory[key].bind(memory));
  }
  return client;
}
