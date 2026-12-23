import React from 'react';
import type { AdminOverviewData } from '../admin-types';

interface SubscriptionsPanelProps {
  overview: AdminOverviewData;
}

export const SubscriptionsPanel: React.FC<SubscriptionsPanelProps> = ({ overview }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-base font-bold text-gold">
        ۱۱. مدیریت اشتراک‌های میزبانان و تشریفات (subscriptions)
      </h3>
      <div className="space-y-2.5">
        {overview.subscriptions.map((sub) => (
          <div
            key={sub.id}
            className="flex flex-wrap items-center justify-between rounded-xl border border-white/10 bg-black/25 p-4 text-xs"
          >
            <div>
              <p className="font-bold text-paper">{sub.planName}</p>
              <p className="text-parchment/70">
                کاربر: {sub.userEmail} • سقف مراسم مجاز: {sub.maxEventsAllowed} مراسم
              </p>
            </div>
            <span className="rounded bg-emerald-500/20 px-3 py-1 font-bold text-emerald-300">
              {sub.priceToman.toLocaleString('fa-IR')} تومان ({sub.status})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
