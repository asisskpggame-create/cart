import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { testDatabase } from '../../db/test-db';
import { createApiApp } from '../../app';

test('public bootstrap cannot enumerate invitations, hidden catalog items or arbitrary settings', async t => {
  const client = await testDatabase(t);
  const server = createApiApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const address = server.address();
    assert(address && typeof address !== 'string');
    const url = 'http://127.0.0.1:' + address.port + '/api/v1/invite/bootstrap';
    let response = await fetch(url);
    assert.equal(response.status, 200);
    const initial = await response.json();
    assert(initial.data.templates.length >= 5);
    // Seed includes published events. Their rows must not be listed in public catalog.
    const count = await client.query<{ n: number }>('SELECT count(*)::int AS n FROM events');
    assert(count.rows[0].n > 0);
    assert.deepEqual(initial.data.events, []);
    const template = initial.data.templates[0];
    const asset = initial.data.mediaAssets[0];
    await client.query("UPDATE templates SET status='DRAFT' WHERE id=$1", [template.id]);
    await client.query("UPDATE media_assets SET is_active=false WHERE id=$1", [asset.id]);
    await client.query("INSERT INTO platform_settings(setting_key,setting_value,label_fa,category) VALUES ('private-test-key','private-test-value','private','INTERNAL')");
    response = await fetch(url);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const result = await response.json();
    assert.deepEqual(result.data.events, []);
    assert(!result.data.templates.some((row: { id: number }) => row.id === template.id));
    assert(!result.data.mediaAssets.some((row: { id: number }) => row.id === asset.id));
    assert(!result.data.settings.some((row: { settingKey: string }) => row.settingKey === 'private-test-key'));
  } finally {
    server.close();
    await once(server, 'close');
  }
});
