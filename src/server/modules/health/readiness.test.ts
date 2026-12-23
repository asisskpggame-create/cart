import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { once } from 'node:events';
import { makeReadiness } from './readiness';
import { configureProxy } from '../../config/proxy';

test('readiness returns 200 only after SQL probe, otherwise 503 without leaking errors', async () => {
  const app = express();
  let available = true;
  app.get('/ready', makeReadiness(async () => { if (!available) throw Error('private db credentials'); }));
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const address = server.address();
    assert(address && typeof address !== 'string');
    const url = 'http://127.0.0.1:' + address.port + '/ready';
    const ok = await fetch(url);
    assert.equal(ok.status, 200);
    assert.equal(ok.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await ok.json(), { success: true, data: { database: 'ok' } });
    available = false;
    const failure = await fetch(url);
    assert.equal(failure.status, 503);
    assert.deepEqual(await failure.json(), { success: false, data: { database: 'unavailable' } });
  } finally { server.close(); }
});

test('trust proxy is opt-in and rejects unknown hop counts', () => {
  const app = express();
  configureProxy(app, '0');
  assert.equal(app.get('trust proxy'), false);
  configureProxy(app, '1');
  assert.equal(app.get('trust proxy'), 1);
  assert.throws(() => configureProxy(app, '2'));
});
