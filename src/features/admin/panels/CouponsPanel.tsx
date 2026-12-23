import React, { useState } from 'react';
import type { AdminOverviewData, ExecuteAdminAction } from '../admin-types';

interface CouponsPanelProps {
  overview: AdminOverviewData;
  executeAdminAction: ExecuteAdminAction;
}

export const CouponsPanel: React.FC<CouponsPanelProps> = ({ overview, executeAdminAction }) => {
  const [newCouponCode, setNewCouponCode] = useState<string>('');
  const [newCouponPercent, setNewCouponPercent] = useState<number>(25);
  return (
    <div className="space-y-5">
      <h3 className="text-base font-bold text-gold">کدهای تخفیف</h3>
      <div className="flex flex-wrap gap-3 rounded-xl border border-white/10 bg-black/30 p-4">
        <input
          type="text"
          value={newCouponCode}
          onChange={(e) => setNewCouponCode(e.target.value)}
          placeholder="کد تخفیف جدید (مثلاً NOROOZ30)"
          className="rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white uppercase"
        />
        <input
          type="number"
          min={5}
          max={90}
          value={newCouponPercent}
          onChange={(e) => setNewCouponPercent(Number(e.target.value))}
          placeholder="درصد تخفیف"
          className="rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
        />
        <button
          type="button"
          disabled={
            !/^[A-Z0-9_-]{3,32}$/.test(newCouponCode.trim().toUpperCase()) ||
            !Number.isInteger(newCouponPercent) ||
            newCouponPercent < 5 ||
            newCouponPercent > 90
          }
          onClick={() => {
            if (!newCouponCode.trim()) return;
            void executeAdminAction('CREATE_COUPON', {
              code: newCouponCode,
              discountPercent: newCouponPercent,
            });
          }}
          className="rounded-lg bg-gold px-4 py-2 text-xs font-bold text-ink"
        >
          + ایجاد کد تخفیف
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {overview.coupons.map((cp) => (
          <div
            key={cp.id}
            className="rounded-xl border border-gold/30 bg-black/25 p-4 flex items-center justify-between text-xs"
          >
            <div>
              <p className="font-mono text-sm font-extrabold text-gold">{cp.code}</p>
              <p className="text-parchment/75 mt-0.5">{cp.description}</p>
            </div>
            <div className="text-left">
              <span className="rounded bg-emerald-500/20 px-2.5 py-1 font-bold text-emerald-300">
                {cp.discountPercent}% تخفیف
              </span>
              <p className="mt-1 text-[10px] text-parchment/60">
                استفاده: {cp.usedCount} / {cp.usageLimit}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
