import React from 'react';
import type { AdminOverviewData } from '../admin-types';

interface AnalyticsPanelProps {
  overview: AdminOverviewData;
}

export const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({ overview }) => {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-bold text-gold">
          ۱. داشبورد تحلیل و آمار زنده پلتفرم (Real PostgreSQL Aggregations)
        </h3>
        <p className="text-xs text-parchment/65">
          تمامی شاخص‌ها مستقیماً از جداول orders، templates، users، rsvp_responses و audit_logs
          استخراج می‌شوند.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-gold/30 bg-black/30 p-4">
          <span className="text-xs text-parchment/70">مجموع درآمد سفارش‌های موفق</span>
          <p className="mt-2 text-2xl font-extrabold text-gold">
            {overview.analytics.totalRevenueToman.toLocaleString('fa-IR')} تومان
          </p>
          <span className="text-[11px] text-emerald-400">
            از {overview.analytics.totalOrdersCount} سفارش ثبت‌شده
          </span>
        </div>

        <div className="rounded-xl border border-white/10 bg-black/30 p-4">
          <span className="text-xs text-parchment/70">قالب‌های فعال و منتشرشده</span>
          <p className="mt-2 text-2xl font-extrabold text-paper">
            {overview.analytics.publishedTemplatesCount} از {overview.analytics.totalTemplatesCount}
          </p>
          <span className="text-[11px] text-gold">موتور اسکیمای Zod فعال</span>
        </div>

        <div className="rounded-xl border border-white/10 bg-black/30 p-4">
          <span className="text-xs text-parchment/70">مهمانان تاییدشده (RSVP)</span>
          <p className="mt-2 text-2xl font-extrabold text-emerald-400">
            {overview.analytics.totalAttendingHeadcount} نفر
          </p>
          <span className="text-[11px] text-parchment/60">
            از {overview.analytics.totalRsvpResponsesCount} پاسخ ثبت‌شده
          </span>
        </div>

        <div className="rounded-xl border border-white/10 bg-black/30 p-4">
          <span className="text-xs text-parchment/70">کاربران و اشتراک‌های فعال</span>
          <p className="mt-2 text-2xl font-extrabold text-paper">
            {overview.analytics.activeUsersCount} کاربر
          </p>
          <span className="text-[11px] text-gold">
            {overview.analytics.activeSubscriptionsCount} اشتراک سازمانی فعال
          </span>
        </div>
      </div>

      {/* Recent Audit Logs Snapshot */}
      <div className="rounded-xl border border-white/10 bg-black/25 p-4">
        <h4 className="text-xs font-bold text-gold mb-3">
          آخرین رویدادهای ثبت‌شده در جدول ممیزی امنیتی (audit_logs):
        </h4>
        <div className="space-y-2">
          {overview.auditLogs.slice(0, 5).map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-xs"
            >
              <div className="flex items-center gap-2">
                <span className="rounded bg-gold/20 px-2 py-0.5 font-mono text-[11px] text-gold">
                  {log.action}
                </span>
                <span className="text-paper font-medium">{log.actorEmail}</span>
                <span className="text-parchment/50">({log.actorRole})</span>
              </div>
              <span className="font-mono text-[11px] text-parchment/60">
                Target: {log.targetType}:{log.targetId}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
