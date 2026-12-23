import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

test('media quota, ownership, missing files and concurrent writes', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'eyvan-media-'));
  process.env.MEDIA_DIR = dir;
  process.env.MEDIA_USER_QUOTA_BYTES = '10';
  try {
    const { storeMedia, ownsMedia, MediaQuotaError } = await import('./media-owner.ts');
    const results = await Promise.allSettled([
      storeMedia(Buffer.alloc(6), 'png', 'a'),
      storeMedia(Buffer.alloc(6), 'png', 'a'),
    ]);
    assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
    const rejected = results.find((r) => r.status === 'rejected');
    assert.ok(rejected?.reason instanceof MediaQuotaError);
    const url = results.find((r) => r.status === 'fulfilled')!.value;
    assert.equal(await ownsMedia(url, 'a', new Set()), true);
    assert.equal(await ownsMedia(url, 'b', new Set([url])), false);
    await unlink(path.join(dir, path.basename(url)));
    assert.equal(await ownsMedia(url, 'a', new Set([url])), false);
    assert.ok(await storeMedia(Buffer.alloc(10), 'png', 'a'));
    assert.ok(await storeMedia(Buffer.alloc(10), 'png', 'b'));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('shared directory quota serializes independent processes', async () => {
  const { spawn } = await import('node:child_process');
  const dir = await mkdtemp(path.join(tmpdir(), 'eyvan-shared-'));
  try {
    const run = () =>
      new Promise<number | null>((resolve, reject) => {
        const child = spawn(
          process.execPath,
          [
            '--experimental-strip-types',
            '--input-type=module',
            '-e',
            `import {storeMedia, MediaQuotaError} from './src/server/modules/invite/media-owner.ts'; try { await storeMedia(Buffer.alloc(6), 'png', 'shared'); } catch(e) { process.exitCode = e instanceof MediaQuotaError ? 2 : 3; }`,
          ],
          { env: { ...process.env, MEDIA_DIR: dir, MEDIA_USER_QUOTA_BYTES: '10' } }
        );
        child.on('error', reject);
        child.on('exit', resolve);
      });
    assert.deepEqual((await Promise.all([run(), run()])).sort(), [0, 2]);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
