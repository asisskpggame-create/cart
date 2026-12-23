import React from 'react';
import type { AdminOverviewData } from '../admin-types';

interface OrdersPanelProps {
  overview: AdminOverviewData;
}

export const OrdersPanel: React.FC<OrdersPanelProps> = ({ overview }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-base font-bold text-gold">سفارش‌ها و تراکنش‌ها</h3>
      <div className="space-y-2.5">
        {overview.orders.length === 0 && (
          <p className="text-parchment/70">هنوز سفارشی ثبت نشده است.</p>
        )}
        {overview.orders.map((ord) => (
          <div
            key={ord.id}
            className="flex flex-wrap items-center justify-between rounded-xl border border-white/10 bg-black/25 p-4 text-xs"
          >
            <div>
              <p className="font-bold text-paper">
                شماره سفارش: <span className="font-mono text-gold">{ord.orderNumber}</span>
              </p>
              <p className="text-parchment/70">
                خریدار: {ord.customerEmail} • درگاه: {ord.gatewayProvider}
                {ord.couponCode ? ` • کوپن: ${ord.couponCode}` : ''}
              </p>
            </div>
            <div className="text-left">
              <p className="font-bold text-emerald-400">
                {ord.finalAmountToman.toLocaleString('fa-IR')} تومان
              </p>
              <span className="text-[10px] uppercase text-parchment/60">
                {(
                  {
                    paid: 'پرداخت‌شده',
                    pending: 'در انتظار پرداخت',
                    refunded: 'بازگشت وجه',
                  } as Record<string, string>
                )[ord.status] ?? ord.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
