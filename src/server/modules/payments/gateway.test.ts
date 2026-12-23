import { test } from 'node:test';
import assert from 'node:assert/strict';
import { payment, validAuthority } from './gateway.ts';
const authority = 'A' + '1'.repeat(35);
Object.assign(process.env, {
  ZARINPAL_MERCHANT_ID: 'test',
  PAYMENT_GATEWAY_PROVIDER: 'zarinpal',
  PAYMENT_SANDBOX_MODE: 'false',
  APP_URL: 'https://example.test',
});
const mock =
  (data: unknown): typeof fetch =>
  async () =>
    Response.json({ data });
test('authority format', () => {
  assert.equal(validAuthority(authority), true);
  assert.equal(validAuthority(authority + '/'), false);
});
test('request converts toman to rial', async () => {
  assert.equal(
    await payment(123, undefined, async (url, init) => {
      assert.match(String(url), /request\.json$/);
      assert.equal(JSON.parse(String(init?.body)).amount, 1230);
      return Response.json({ data: { code: 100, authority } });
    }),
    authority
  );
});
test('verification accepts successful and previously verified payment', async () => {
  for (const code of [100, 101])
    assert.equal(await payment(123, authority, mock({ code, ref_id: 123 })), '123');
});
test('rejects invalid payment and failed verification', async () => {
  for (const amount of [0, -1, 1.5, Infinity])
    await assert.rejects(payment(amount, authority, mock({ code: 100, ref_id: 1 })));
  await assert.rejects(payment(123, authority, mock({ code: 100, ref_id: 0 })));
  await assert.rejects(payment(123, authority, mock({ code: -1, ref_id: 1 })));
});
test('rejects unsafe numeric reference IDs', async () => {
  await assert.rejects(
    payment(123, authority, mock({ code: 100, ref_id: Number.MAX_SAFE_INTEGER + 1 }))
  );
});
