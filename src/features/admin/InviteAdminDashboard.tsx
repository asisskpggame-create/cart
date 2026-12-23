import { auth as firebaseAuth } from '../../lib/firebase';
import React, { useEffect, useState, useCallback } from 'react';
import { ShieldAlert, CheckCircle2, RefreshCw } from 'lucide-react';
import { ADMIN_MODULES, type AdminModuleId, type AdminOverviewData } from './admin-types';
import { AnalyticsPanel } from './panels/AnalyticsPanel';
import { TemplatesPanel } from './panels/TemplatesPanel';
import { CategoriesPanel } from './panels/CategoriesPanel';
import { VersionsPanel } from './panels/VersionsPanel';
import { MediaLibraryPanel } from './panels/MediaLibraryPanel';
import { UsersPanel } from './panels/UsersPanel';
import { OrdersPanel } from './panels/OrdersPanel';
import { SubscriptionsPanel } from './panels/SubscriptionsPanel';
import { CouponsPanel } from './panels/CouponsPanel';
import { GuestsPanel } from './panels/GuestsPanel';
import { SettingsPanel } from './panels/SettingsPanel';

export const InviteAdminDashboard: React.FC = () => {
  const [activeModule, setActiveModule] = useState<AdminModuleId>('analytics');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [simulatedRole, setSimulatedRole] = useState<'super_admin' | 'admin' | 'viewer'>(
    'super_admin'
  );
  const [rbacError, setRbacError] = useState<string | null>(null);
  const [actionToast, setActionToast] = useState<string | null>(null);

  const loadAdminOverview = useCallback(async () => {
    setLoading(true);
    setRbacError(null);
    try {
      const res = await fetch('/api/v1/invite/admin/overview', {
        headers: {
          Authorization: `Bearer ${(await firebaseAuth.currentUser?.getIdToken()) ?? ''}`,
        },
      });
      if (res.status === 403 || res.status === 401) {
        setRbacError(
          'خطای ۴۰۳ سمت سرور (RBAC Denied): نقش انتخاب‌شده مجوز دسترسی به عملیات مدیریتی را ندارد.'
        );
        setLoading(false);
        return;
      }
      if (!res.ok) {
        setRbacError('عملیات انجام نشد. اطلاعات را بررسی و دوباره تلاش کنید.');
        return;
      }
      if (res.ok) {
        const json = await res.json();
        setOverview(json.data);
      }
    } finally {
      setLoading(false);
    }
  }, [simulatedRole]);

  useEffect(() => {
    void loadAdminOverview();
  }, [loadAdminOverview]);

  const executeAdminAction = async (actionType: string, payload: Record<string, unknown>) => {
    setRbacError(null);
    try {
      const res = await fetch('/api/v1/invite/admin/action', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${(await firebaseAuth.currentUser?.getIdToken()) ?? ''}`,
        },
        body: JSON.stringify({ actionType, payload }),
      });

      if (res.status === 403 || res.status === 401) {
        setRbacError('عملیات توسط سرور مسدود شد (403 Forbidden — Server-Side RBAC Guard).');
        return;
      }

      if (!res.ok) {
        setRbacError('عملیات انجام نشد. اطلاعات را بررسی و دوباره تلاش کنید.');
        return;
      }
      if (res.ok) {
        const json = await res.json();
        if (json.data?.overview) {
          setOverview(json.data.overview);
        }
        setActionToast(`عملیات ${actionType} در PostgreSQL و جدول Audit Log ثبت شد.`);
        window.setTimeout(() => setActionToast(null), 4000);
      }
    } catch {
      setRbacError('خطا در ارتباط با سرور مدیریت.');
    }
  };

  return (
    <section
      dir="rtl"
      className="rounded-2xl border border-gold/35 bg-ink text-paper shadow-2xl overflow-hidden"
    >
      {/* TOP ADMIN HEADER WITH RBAC ROLE SWITCHER & AUDIT LOG COUNTER */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold/25 bg-[#141312] px-6 py-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-gold px-2.5 py-1 text-xs font-extrabold text-ink">
              پنل مدیریت
            </span>
            <h2 className="text-lg font-bold text-paper">
              پنل مدیریت جامع ۱۴ ماژوله و مرکز ممیزی امنیتی (RBAC & Audit Center)
            </h2>
          </div>
          <p className="mt-1 text-xs text-parchment/70">
            مدیریت چرخه حیات قالب‌ها (ایجاد، پیش‌نمایش، انتشار، توقف انتشار و آرشیو بدون دستکاری
            کد)، دارایی‌های صوتی، فونت‌ها، سفارش‌ها و کنترل دسترسی مبتنی بر نقش (RBAC)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-black/40 px-3 py-1.5 text-xs">
            <span className="text-parchment/70">نقش امنیتی فعلی (RBAC):</span>
            <select
              aria-label="انتخاب نقش امنیتی ادمین"
              value={simulatedRole}
              onChange={(e) =>
                setSimulatedRole(e.target.value as 'super_admin' | 'admin' | 'viewer')
              }
              className="rounded bg-gold/20 px-2 py-1 font-bold text-gold"
            >
              <option value="super_admin">Super Admin (دسترسی کامل)</option>
              <option value="admin">Admin (مدیر محتوا و قالب)</option>
              <option value="viewer">Viewer (تست رد دسترسی ۴۰۳ سمت سرور)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => void loadAdminOverview()}
            className="flex items-center gap-1.5 rounded-xl border border-gold/50 bg-gold/15 px-3.5 py-2 text-xs font-bold text-gold hover:bg-gold/25"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>بروزرسانی داده‌ها</span>
          </button>
        </div>
      </div>

      {/* RBAC Error or Action Toast */}
      {rbacError && (
        <div className="flex items-center justify-between bg-rose-950/90 border-b border-rose-500/40 px-6 py-3 text-xs text-rose-200">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-400" />
            <span className="font-bold">{rbacError}</span>
          </div>
          <button
            type="button"
            onClick={() => setSimulatedRole('super_admin')}
            className="rounded-lg bg-rose-500 px-3 py-1 font-bold text-white"
          >
            بازگشت به نقش Super Admin
          </button>
        </div>
      )}

      {actionToast && (
        <div className="flex items-center gap-2 bg-emerald-950/90 border-b border-emerald-500/40 px-6 py-2.5 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span className="font-bold">{actionToast}</span>
        </div>
      )}

      {/* MAIN BODY: 14 MODULE NAVIGATION SIDEBAR + ACTIVE MODULE WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[680px]">
        {/* Sidebar listing all 14 modules */}
        <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-l border-white/10 bg-[#161514] p-3 space-y-1">
          {ADMIN_MODULES.map((mod) => {
            const IconComp = mod.icon;
            const isActive = activeModule === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveModule(mod.id)}
                className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-right text-xs transition ${
                  isActive
                    ? 'bg-gold text-ink font-extrabold shadow-md'
                    : 'text-parchment/80 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <IconComp className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {mod.number}. {mod.titleFa}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-mono ${isActive ? 'text-ink/80' : 'text-gold/70'}`}
                >
                  {mod.titleEn.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Active Module Content Area */}
        <div className="lg:col-span-9 p-6 bg-ink space-y-6">
          {/* MODULE 1: DASHBOARD ANALYTICS */}
          {activeModule === 'analytics' && overview && <AnalyticsPanel overview={overview} />}

          {/* MODULE 2: TEMPLATE MANAGEMENT (CREATE, PREVIEW, PUBLISH, UNPUBLISH, ARCHIVE) */}
          {activeModule === 'templates' && overview && (
            <TemplatesPanel overview={overview} executeAdminAction={executeAdminAction} />
          )}

          {/* MODULE 3: TEMPLATE CATEGORIES */}
          {activeModule === 'categories' && overview && (
            <CategoriesPanel overview={overview} executeAdminAction={executeAdminAction} />
          )}

          {/* MODULE 4: TEMPLATE VERSIONING */}
          {activeModule === 'versions' && overview && <VersionsPanel overview={overview} />}

          {/* MODULES 5, 6, 7, 8: ASSETS, MUSIC, SFX, FONTS */}
          {(activeModule === 'assets' ||
            activeModule === 'music' ||
            activeModule === 'sfx' ||
            activeModule === 'fonts') &&
            overview && (
              <MediaLibraryPanel
                module={activeModule}
                overview={overview}
                executeAdminAction={executeAdminAction}
              />
            )}

          {/* MODULE 9: USER MANAGEMENT */}
          {activeModule === 'users' && overview && (
            <UsersPanel overview={overview} executeAdminAction={executeAdminAction} />
          )}

          {/* MODULE 10: ORDER MANAGEMENT */}
          {activeModule === 'orders' && overview && <OrdersPanel overview={overview} />}

          {/* MODULE 11: SUBSCRIPTION MANAGEMENT */}
          {activeModule === 'subscriptions' && overview && (
            <SubscriptionsPanel overview={overview} />
          )}

          {/* MODULE 12: COUPON MANAGEMENT */}
          {activeModule === 'coupons' && overview && (
            <CouponsPanel overview={overview} executeAdminAction={executeAdminAction} />
          )}

          {/* MODULE 13: GUEST ANALYTICS & INVITATION TOKENS */}
          {activeModule === 'guests' && overview && (
            <GuestsPanel overview={overview} executeAdminAction={executeAdminAction} />
          )}

          {/* MODULE 14: PLATFORM SETTINGS & FULL AUDIT LOG */}
          {activeModule === 'settings' && overview && (
            <SettingsPanel overview={overview} executeAdminAction={executeAdminAction} />
          )}
        </div>
      </div>
    </section>
  );
};
