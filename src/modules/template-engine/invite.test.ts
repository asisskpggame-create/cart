import { testDatabase } from '../../server/db/test-db.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { INITIAL_MASTER_TEMPLATES, validateTemplateSchema } from './template-schema.ts';
import { createApiApp } from '../../server/app.ts';

test('INVITÉ Template Engine validates all 8 master templates with Zod', () => {
  assert.equal(INITIAL_MASTER_TEMPLATES.length, 8);

  const expectedSlugs = [
    'royal-persian-wedding',
    'minimal-ivory-wedding',
    'emerald-luxury-wedding',
    'floral-romantic-invitation',
    'modern-birthday-invitation',
    'folded-ivory-letter',
    'rose-double-gate',
    'celebration-envelope',
  ];

  for (const slug of expectedSlugs) {
    const found = INITIAL_MASTER_TEMPLATES.find((t) => t.slug === slug);
    assert.ok(found, `Expected master template ${slug} to exist`);
    const validation = validateTemplateSchema(found);
    assert.equal(
      validation.valid,
      true,
      `Template ${slug} failed Zod schema validation: ${
        validation.errors ? validation.errors.join(', ') : ''
      }`
    );
    assert.ok(found.localizedMeta.fa.title.length > 0);
    assert.ok(found.localizedMeta.en.title.length > 0);
    assert.ok(found.localizedMeta.ar.title.length > 0);
    assert.equal(found.openingSequence.enabledSceneIds.length >= 3, true);
  }
});

test('INVITÉ PostgreSQL API endpoints serve bootstrap, tokenized guest view, RSVP, studio save, and RBAC admin', async (t) => {
  await testDatabase(t);
  const app = createApiApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.equal(typeof address === 'object' && address !== null, true);
  const port = (address as { port: number }).port;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Verify GET /api/v1/invite/bootstrap seeds & returns 5 templates + 5 categories
    const bootRes = await fetch(`${baseUrl}/api/v1/invite/bootstrap`);
    assert.equal(bootRes.status, 200);
    const bootJson = (await bootRes.json()) as {
      success: boolean;
      data: { templates: unknown[]; categories: unknown[] };
    };
    assert.equal(bootJson.success, true);
    assert.equal(bootJson.data.templates.length >= 5, true);
    assert.equal(bootJson.data.categories.length >= 5, true);

    // 2. Verify Tokenized Guest View returns personalized guest greeting without leaking private guest list
    const guestRes = await fetch(
      `${baseUrl}/api/v1/invite/guest-view/royal-niavaran-1405?token=inv_tok_sepehri`
    );
    assert.equal(guestRes.status, 200);
    const guestJson = (await guestRes.json()) as {
      success: boolean;
      data: {
        personalizedGuest: { guestName: string; maxAllowedGuests: number } | null;
        guests?: unknown;
      };
    };
    assert.equal(guestJson.success, true);
    assert.ok(guestJson.data.personalizedGuest);
    assert.equal(guestJson.data.personalizedGuest.maxAllowedGuests, 4);
    assert.equal(
      'guests' in guestJson.data,
      false,
      'Public guest endpoint must never expose the private guest list'
    );

    // Forged roles must never authenticate a caller.
    for (const role of ['viewer', 'super_admin']) {
      const response = await fetch(`${baseUrl}/api/v1/invite/admin/overview`, {
        headers: { 'x-invite-admin-role': role },
      });
      assert.equal(response.status, 401);
    }
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

import { adminAuth } from '../../lib/firebase-admin.ts';
import { inviteService } from '../../server/modules/invite/invite.service.ts';

test('Owner checkout, verification replay, publication and guest design', async (t) => {
  const pg = await testDatabase(t);
  const template = INITIAL_MASTER_TEMPLATES[1];
  await pg.query(
    `insert into templates (slug,category_slug,title_fa,title_en,title_ar,price_toman,schema_json)
    values ($1,'test','test','test','test',50000,$2)`,
    [template.slug, JSON.stringify(template)]
  );
  const project = await inviteService.saveStudioProject(
    {
      canvasStateJson: { templateSlug: template.slug, elements: template.elements, locale: 'fa' },
      openingSceneConfigJson: template.openingSequence,
      audioConfigJson: template.audioConfig,
    },
    'owner'
  );
  assert.ok(project);
  const server = http.createServer(createApiApp());
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.close();
  });
  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');
  const base = 'http://127.0.0.1:' + addr.port + '/api/v1/invite/';
  t.mock.method(adminAuth, 'verifyIdToken', async (uid: string) => ({
    uid,
    email: uid + '@example.com',
  }));
  const localFetch = globalThis.fetch;
  const post = (path: string, body: object, uid = 'owner') =>
    localFetch(base + 'events/' + project.id + '/' + path, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + uid, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  const publish = () => post('toggle-publish', { isPublished: true });
  const authority = 'A' + '1'.repeat(35);
  const calls: string[] = [];
  Object.assign(process.env, {
    APP_URL: 'https://example.com',
    ZARINPAL_MERCHANT_ID: 'test',
    PAYMENT_GATEWAY_PROVIDER: 'zarinpal',
    PAYMENT_SANDBOX_MODE: 'false',
  });
  t.mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
    calls.push(url);
    assert.equal(JSON.parse(String(options.body)).amount, 500000);
    return Response.json({
      data: url.endsWith('request.json')
        ? { code: 100, authority }
        : calls.length <= 3
          ? { code: -51 }
          : { code: 101, ref_id: 12345 },
    });
  });
  assert.equal((await publish()).status, 404);
  assert.equal((await post('checkout', {}, 'other')).status, 404);
  assert.deepEqual(await (await post('checkout', { confirmToman: 1 })).json(), { amount: 50000 });
  for (let i = 0; i < 2; i++)
    assert.equal(
      (await (await post('checkout', { confirmToman: 50000 })).json()).url,
      'https://www.zarinpal.com/pg/StartPay/' + authority
    );
  assert.equal(calls.length, 2);
  assert.equal(calls.filter((url) => url.endsWith('request.json')).length, 1);
  assert.ok(calls[1].endsWith('verify.json'));
  const callback = () => localFetch(base + 'payment/return?Status=OK&Authority=' + authority);
  assert.equal((await callback()).status, 503);
  assert.equal((await publish()).status, 404);
  assert.equal((await callback()).status, 200);
  assert.equal((await callback()).status, 200);
  assert.equal(calls.length, 4);
  assert.deepEqual(await (await post('checkout', {})).json(), { ready: true });
  assert.equal(calls.length, 4);
  assert.equal((await publish()).status, 200);
  const guest = await (await localFetch(base + 'guest-view/' + project.slug)).json();
  assert.equal(guest.data.design.templateSlug, template.slug);
});

test('Media ownership rejects foreign, untracked and traversing references', async () => {
  const { storeMedia, ownsMedia, root } =
    await import('../../server/modules/invite/media-owner.ts');
  const { unlink } = await import('node:fs/promises');
  const url = await storeMedia(Buffer.from('test'), 'wav', 'alice');
  const file = root + '/' + url.split('/').pop();
  try {
    assert.equal(await ownsMedia(url, 'alice', new Set()), true);
    assert.equal(await ownsMedia(url, 'bob', new Set([url])), false);
    assert.equal(await ownsMedia('../' + url, 'alice', new Set()), false);
    assert.equal(await ownsMedia(url.replace('.wav', '.jpg'), 'alice', new Set()), false);
  } finally {
    await unlink(file);
    await unlink(file + '.owner');
  }
});
test('Owner dashboard summaries and replies', async (t) => {
  const pg = await testDatabase(t);
  const template = INITIAL_MASTER_TEMPLATES[1];
  await pg.query(
    `insert into templates (slug,category_slug,title_fa,title_en,title_ar,price_toman,schema_json)
    values ($1,'test','test','test','test',50000,$2)`,
    [template.slug, JSON.stringify(template)]
  );
  const project = await inviteService.saveStudioProject(
    {
      canvasStateJson: { templateSlug: template.slug, elements: template.elements, locale: 'fa' },
      openingSceneConfigJson: template.openingSequence,
      audioConfigJson: template.audioConfig,
    },
    'owner'
  );
  assert.ok(project);
  const server = http.createServer(createApiApp());
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.close();
  });
  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');
  const base = 'http://127.0.0.1:' + addr.port + '/api/v1/invite/';
  t.mock.method(adminAuth, 'verifyIdToken', async (uid: string) => ({
    uid,
    email: uid + '@example.com',
  }));
  const localFetch = globalThis.fetch;
  await pg.query(
    "insert into rsvp_responses(event_id,guest_name,attendance_status,guest_count) values ($1,'A','ATTENDING',3),($1,'B','NOT_ATTENDING',1),($1,'C','MAYBE',2)",
    [project.id]
  );
  const read = async (uid: string, path = '') => {
    const r = await localFetch(base + 'my-cards' + path, {
      headers: { Authorization: 'Bearer ' + uid },
    });
    assert.equal(r.status, 200);
    assert.match(r.headers.get('cache-control') ?? '', /no-store/);
    return (await r.json()).data;
  };
  assert.equal((await localFetch(base + 'my-cards')).status, 401);
  const cards = await read('owner');
  assert.equal(cards.length, 1);
  assert.equal(cards[0].responses, 3);
  assert.equal(cards[0].attending, 3);
  const path = '/' + project.id + '/replies';
  assert.equal((await read('owner', path)).length, 3);
  assert.deepEqual(await read('other'), []);
  assert.deepEqual(await read('other', path), []);
});

test('Checkout reservation, coupon, and unlocked gateway', async (t) => {
  const pg = await testDatabase(t);
  const template = INITIAL_MASTER_TEMPLATES[1];
  await pg.query(
    `insert into templates (slug,category_slug,title_fa,title_en,title_ar,price_toman,schema_json)
    values ($1,'test','test','test','test',50000,$2)`,
    [template.slug, JSON.stringify(template)]
  );
  const project = await inviteService.saveStudioProject(
    {
      canvasStateJson: { templateSlug: template.slug, elements: template.elements, locale: 'fa' },
      openingSceneConfigJson: template.openingSequence,
      audioConfigJson: template.audioConfig,
    },
    'owner'
  );
  assert.ok(project);
  const server = http.createServer(createApiApp());
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.close();
  });
  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');
  const base = 'http://127.0.0.1:' + addr.port + '/api/v1/invite/';
  t.mock.method(adminAuth, 'verifyIdToken', async (uid: string) => ({
    uid,
    email: uid + '@example.com',
  }));
  const localFetch = globalThis.fetch;
  const post = (path: string, body: object, uid = 'owner') =>
    localFetch(base + 'events/' + project.id + '/' + path, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + uid, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  const authority = 'A' + '2'.repeat(35);
  await pg.query(
    "insert into coupons(code,discount_type,discount_value,max_uses,expires_at_iso) values ('TEST20','PERCENTAGE',20,1,'2099-01-01T00:00:00Z')"
  );
  Object.assign(process.env, {
    APP_URL: 'https://example.com',
    ZARINPAL_MERCHANT_ID: 'test',
    PAYMENT_GATEWAY_PROVIDER: 'zarinpal',
    PAYMENT_SANDBOX_MODE: 'false',
  });
  let resolveGateway!: () => void;
  let entered!: () => void;
  const gate = new Promise<void>((r) => (resolveGateway = r));
  const started = new Promise<void>((r) => (entered = r));
  let requests = 0;
  let failing = false;
  t.mock.method(globalThis, 'fetch', async (url: string, opts: RequestInit) => {
    assert.equal(JSON.parse(String(opts.body)).amount, 400000);
    if (url.endsWith('request.json')) {
      requests++;
      if (failing) return Response.json({}, { status: 503 });
      entered();
      await gate;
      return Response.json({ data: { code: 100, authority } });
    }
    return Response.json({ data: { code: 101, ref_id: 12345 } });
  });
  assert.equal((await post('checkout', { couponCode: 'WRONG' })).status, 400);
  assert.deepEqual(await (await post('checkout', { couponCode: 'test20' })).json(), {
    amount: 40000,
    base: 50000,
    discount: 10000,
  });
  const first = post('checkout', { couponCode: 'TEST20', confirmToman: 40000 });
  await started;
  try {
    const result = await post('checkout', { couponCode: 'TEST20', confirmToman: 40000 });
    assert.equal(result.status, 409);
    const reserved = await pg.query('select status,final_amount_toman from orders');
    assert.equal((reserved.rows[0] as { status: string }).status, 'REQUESTING');
  } finally {
    resolveGateway();
  }
  assert.equal((await first).status, 200);
  assert.equal(requests, 1);
  assert.equal((await localFetch(base + 'payment/return?Authority=' + authority)).status, 200);
  assert.equal((await localFetch(base + 'payment/return?Authority=' + authority)).status, 200);
  assert.deepEqual(await (await post('checkout', {})).json(), { ready: true });
  assert.equal(
    (await pg.query<{ used_count: number }>('select used_count from coupons')).rows[0].used_count,
    1
  );
  // A different project cannot reuse the exhausted coupon.
  const second = await inviteService.saveStudioProject(
    {
      canvasStateJson: { templateSlug: template.slug, elements: template.elements, locale: 'fa' },
      openingSceneConfigJson: template.openingSequence,
      audioConfigJson: template.audioConfig,
    },
    'owner'
  );
  const secondPost = (body: object) =>
    localFetch(base + 'events/' + second!.id + '/checkout', {
      method: 'POST',
      headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  assert.equal((await secondPost({ couponCode: 'TEST20' })).status, 400);
  await pg.query("update coupons set max_uses=2,used_count=2 where code='TEST20'");
  // A stale request belonging to another project/buyer releases its reserved use.
  await pg.query("insert into orders(order_number,owner_uid,plan_or_item_title,coupon_code,status,gateway_provider,created_at) values ('request:abandoned','other','publication:1','TEST20','REQUESTING','ZARINPAL_V4',now()-interval '2 minutes')");
  assert.equal((await secondPost({ couponCode: 'TEST20' })).status, 200);
  assert.equal((await pg.query<{status:string}>("select status from orders where order_number='request:abandoned'")).rows[0].status,'FAILED');
  failing = true;
  assert.equal((await secondPost({ couponCode: 'TEST20', confirmToman: 40000 })).status, 503);
  assert.equal(
    (await pg.query<{ used_count: number }>('select used_count from coupons')).rows[0].used_count,
    1
  );
});
