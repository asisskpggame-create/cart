import test from 'node:test';
import http from 'node:http';
import assert from 'node:assert/strict';
import express from 'express';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { configureProxy } from '../../config/proxy';
import { rateLimit } from '../../middleware/rate-limit';
test('proxy rate buckets distinguish clients and direct mode ignores spoofed forwards', async (t) => {
  for (const trusted of ['0', '1']) {
    const app = express();
    configureProxy(app, trusted);
    app.get('/', rateLimit(1, 60000), (_req, res) => res.send('ok'));
    const server = app.listen(0, '127.0.0.1');
    await new Promise<void>((r) => server.once('listening', r));
    t.after(() => server.close());
    const url = 'http://127.0.0.1:' + (server.address() as { port: number }).port;
    const get = (ip: string) => fetch(url, { headers: { 'X-Forwarded-For': ip } });
    assert.equal((await get('198.51.100.1')).status, 200);
    assert.equal((await get('198.51.100.2')).status, trusted === '1' ? 200 : 429);
    assert.equal((await get('198.51.100.1')).status, 429);
  }
  assert.throws(() => configureProxy(express(), '2'));
});
test('uploaded media supports private conditional and range requests', async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), 'eyvan57-'));
  process.env.MEDIA_DIR = dir;
  t.after(() => rm(dir, { recursive: true, force: true }));
  const { storeMedia } = await import('./media-owner.ts');
  const { mediaRouter } = await import('./media.routes.ts');
  const file = await storeMedia(Buffer.alloc(100), 'wav', 'owner');
  const app = express();
  app.use('/api/v1', mediaRouter);
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((r) => server.once('listening', r));
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + (server.address() as { port: number }).port + file;
  const r = await fetch(url);
  assert.equal(r.status, 200);
  assert.match(r.headers.get('cache-control')!, /^private, max-age=300/);
  const tag = r.headers.get('etag');
  assert.ok(tag);
  await r.arrayBuffer();
  const conditionalStatus = await new Promise<number | undefined>((resolve, reject) => {
    http
      .get(url, { headers: { 'If-None-Match': tag } }, (response) => {
        response.resume();
        resolve(response.statusCode);
      })
      .on('error', reject);
  });
  assert.equal(conditionalStatus, 304);
  const part = await fetch(url, { headers: { Range: 'bytes=0-9' } });
  assert.equal(part.status, 206);
  assert.equal((await part.arrayBuffer()).byteLength, 10);
});
