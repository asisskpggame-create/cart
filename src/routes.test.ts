import test from 'node:test';
import assert from 'node:assert/strict';
import { matchRoute } from './routes.ts';

test('matchRoute', () => {
  assert.deepEqual(matchRoute('/'), { name: 'home' });
  assert.deepEqual(matchRoute('/admin/'), { name: 'admin' });
  assert.deepEqual(matchRoute('/i/abc'), { name: 'invite', param: 'abc' });
  assert.deepEqual(matchRoute('/studio'), { name: 'notFound' });
  assert.deepEqual(matchRoute('/i/a/b'), { name: 'notFound' });
});
