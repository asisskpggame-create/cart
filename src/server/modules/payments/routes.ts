import { Router } from 'express';
import { and, eq, inArray, desc, sql, lt } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { requireAuth, type AuthRequest } from '../../../middleware/auth.ts';
import { rateLimit } from '../../middleware/rate-limit.ts';
import { db } from '../../db/client.ts';
import { events, orders, templates, coupons } from '../../db/schema.ts';
import { payment, validAuthority } from './gateway.ts';

export const checkoutRouter = Router();
export const provider = 'ZARINPAL_V4';
export const product = (templateId: number) => 'publication:' + templateId;
type Order = typeof orders.$inferSelect;

// Only REQUESTING rows can be released. A PENDING authority might already
// have been charged and its amount and reservation must not be changed.
async function release(tx: Pick<typeof db, 'update'>, order: Order) {
  const [changed] = await tx
    .update(orders)
    .set({ status: 'FAILED' })
    .where(and(eq(orders.id, order.id), eq(orders.status, 'REQUESTING')))
    .returning();
  if (changed?.couponCode)
    await tx
      .update(coupons)
      .set({ usedCount: sql`greatest(0, ${coupons.usedCount} - 1)` })
      .where(eq(coupons.code, changed.couponCode));
}
async function verify(order: Order) {
  if (order.status === 'PAID') return true;
  if (order.status !== 'PENDING' || !validAuthority(order.orderNumber)) return false;
  const gatewayRefId = await payment(order.finalAmountToman, order.orderNumber);
  const [changed] = await db
    .update(orders)
    .set({ status: 'PAID', gatewayRefId })
    .where(and(eq(orders.id, order.id), eq(orders.status, 'PENDING')))
    .returning();
  if (changed) return true;
  const [current] = await db.select().from(orders).where(eq(orders.id, order.id));
  return current?.status === 'PAID';
}
class CouponError extends Error {}
checkoutRouter.post(
  '/invite/events/:id/checkout',
  requireAuth,
  rateLimit(12, 60000),
  async (req: AuthRequest, res) => {
    const eventId = Number(req.params.id),
      ownerUid = req.user!.uid;
    if (!Number.isSafeInteger(eventId) || eventId < 1 || eventId > 2147483647)
      return void res.sendStatus(400);
    const code =
      typeof req.body?.couponCode === 'string' ? req.body.couponCode.trim().toUpperCase() : '';
    if (code && !/^[A-Z0-9_-]{3,32}$/.test(code))
      return void res.status(400).json({ error: 'Invalid coupon' });
    try {
      // Reclaim abandoned requests for this coupon even if the original buyer never comes back.
      // Never release PENDING authorities: they may have been paid at the gateway.
      if (code) await db.transaction(async tx => {
        const stale = await tx.select().from(orders).where(and(
          eq(orders.couponCode, code), eq(orders.status, 'REQUESTING'),
          lt(orders.createdAt, new Date(Date.now() - 60000))
        )).limit(25).for('update', { skipLocked: true });
        for (const order of stale) await release(tx, order);
      });
      const result = await db.transaction(async (tx) => {
        const [row] = await tx
          .select({ event: events, t: templates })
          .from(events)
          .innerJoin(templates, eq(events.templateId, templates.id))
          .where(and(eq(events.id, eventId), eq(events.ownerUid, ownerUid)))
          .for('update', { of: events });
        if (
          !row ||
          row.t.status !== 'PUBLISHED' ||
          JSON.parse(row.event.canvasStateJson).templateSlug !== row.t.slug
        )
          return null;
        const title = product(row.t.id);
        const existing = await tx
          .select()
          .from(orders)
          .where(
            and(
              eq(orders.eventId, eventId),
              eq(orders.ownerUid, ownerUid),
              eq(orders.gatewayProvider, provider),
              eq(orders.planOrItemTitle, title),
              inArray(orders.status, ['PAID', 'PENDING', 'REQUESTING'])
            )
          )
          .orderBy(desc(orders.id))
          .for('update');
        if (row.t.isFree || existing.some((o) => o.status === 'PAID'))
          return { kind: 'ready' } as const;
        for (const o of existing.filter((o) => o.status === 'REQUESTING')) {
          if (Date.now() - (o.createdAt?.getTime() ?? 0) < 60000) return { kind: 'busy' } as const;
          await release(tx, o);
        }
        const pending = existing.find((o) => o.status === 'PENDING');
        if (pending) return { kind: 'pending', order: pending } as const;
        const base = row.t.priceToman;
        let discount = 0;
        if (code) {
          const [c] = await tx.select().from(coupons).where(eq(coupons.code, code)).for('update');
          if (
            !c ||
            !c.isActive ||
            c.usedCount >= c.maxUses ||
            !(Date.parse(c.expiresAtIso) > Date.now()) ||
            !Number.isInteger(c.discountValue) ||
            c.discountValue <= 0
          )
            throw new CouponError();
          discount =
            c.discountType === 'PERCENTAGE' && c.discountValue <= 90
              ? Math.floor((base * c.discountValue) / 100)
              : c.discountType === 'FIXED_TOMAN' && c.discountValue < base
                ? c.discountValue
                : 0;
          if (discount <= 0) throw new CouponError();
        }
        const amount = base - discount;
        if (!Number.isSafeInteger(amount) || amount <= 0) throw Error('Invalid price');
        if (req.body?.confirmToman !== amount)
          return { kind: 'quote', amount, base, discount } as const;
        if (code)
          await tx
            .update(coupons)
            .set({ usedCount: sql`${coupons.usedCount}+1` })
            .where(eq(coupons.code, code));
        const [order] = await tx
          .insert(orders)
          .values({
            eventId,
            ownerUid,
            orderNumber: 'request:' + randomUUID(),
            planOrItemTitle: title,
            baseAmountToman: base,
            discountAmountToman: discount,
            finalAmountToman: amount,
            couponCode: code,
            gatewayProvider: provider,
            status: 'REQUESTING',
          })
          .returning();
        return { kind: 'request', order } as const;
      });
      if (!result) return void res.sendStatus(404);
      if (result.kind === 'ready') return void res.json({ ready: true });
      if (result.kind === 'busy')
        return void res.status(409).json({ error: 'Payment request in progress' });
      if (result.kind === 'quote')
        return void res.json({
          amount: result.amount,
          ...(result.discount ? { base: result.base, discount: result.discount } : {}),
        });
      if (result.kind === 'pending') {
        const o = result.order;
        if (await verify(o).catch(() => false)) return void res.json({ ready: true });
        if (req.body?.confirmToman !== o.finalAmountToman)
          return void res.json({ amount: o.finalAmountToman });
        if (!validAuthority(o.orderNumber)) throw Error('Invalid authority');
        return void res.json({ url: 'https://www.zarinpal.com/pg/StartPay/' + o.orderNumber });
      }
      const o = result.order;
      try {
        // Network request occurs after the database transaction has committed.
        const authority = await payment(o.finalAmountToman);
        const [pending] = await db
          .update(orders)
          .set({ orderNumber: authority, status: 'PENDING' })
          .where(and(eq(orders.id, o.id), eq(orders.status, 'REQUESTING')))
          .returning();
        if (!pending) throw Error('Reservation expired');
        res.json({ url: 'https://www.zarinpal.com/pg/StartPay/' + authority });
      } catch (e) {
        await db.transaction((tx) => release(tx, o));
        throw e;
      }
    } catch (e) {
      if (e instanceof CouponError)
        return void res.status(400).json({ error: 'Invalid or unavailable coupon' });
      res.status(503).json({ error: 'Gateway unavailable' });
    }
  }
);
checkoutRouter.get('/invite/payment/return', rateLimit(60, 60000), async (req, res) => {
  res.set({
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
    'Content-Type': 'text/plain; charset=utf-8',
  });
  const authority = req.query.Authority;
  if (!validAuthority(authority)) return void res.sendStatus(400);
  try {
    const [order] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.orderNumber, authority), eq(orders.gatewayProvider, provider)));
    if (!order || !order.eventId || !(await verify(order))) return void res.sendStatus(404);
    res.send('پرداخت تأیید شد. به استودیو برگردید و «انتشار» را بزنید.');
  } catch {
    res.status(503).send('تأیید پرداخت انجام نشد. برای بررسی دوباره همین صفحه را تازه کنید.');
  }
});
