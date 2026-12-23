import React, { useState } from 'react';
import { FileCheck2 } from 'lucide-react';
import type { AdminOverviewData, ExecuteAdminAction } from '../admin-types';

interface SettingsPanelProps {
  overview: AdminOverviewData;
  executeAdminAction: ExecuteAdminAction;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ overview, executeAdminAction }) => {
  const [basePriceInput, setBasePriceInput] = useState<number>(50000);
  return (
    <div className="space-y-6">
      <h3 className="text-base font-bold text-gold">
        ۱۴. تنظیمات کلان پلتفرم و لاگ ممیزی کامل (platform_settings & audit_logs)
      </h3>

      <div className="rounded-xl border border-gold/30 bg-black/30 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs">
          <p className="font-bold text-paper">
            قیمت پایه دعوت‌نامه دیجیتال در سراسر پلتفرم (تومان):
          </p>
          <p className="text-parchment/65">
            تغییر این مقدار بلافاصله در جدول platform_settings و لاگ ممیزی ثبت می‌گردد.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={basePriceInput}
            onChange={(e) => setBasePriceInput(Number(e.target.value))}
            className="w-36 rounded-lg border border-white/15 bg-black/50 px-3 py-2 font-mono text-xs text-white"
          />
          <button
            type="button"
            onClick={() =>
              void executeAdminAction('UPDATE_PLATFORM_SETTING', {
                settingKey: 'base_invitation_price_toman',
                settingValueJson: {
                  value: basePriceInput,
                  currency: 'TOMAN',
                  usdEquivalent: 29,
                },
              })
            }
            className="flex items-center gap-1.5 rounded-lg bg-gold px-4 py-2 text-xs font-bold text-ink"
          >
            <FileCheck2 className="h-4 w-4" />
            <span>ذخیره قیمت پایه</span>
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {overview.settings.map((st) => (
          <div
            key={st.id}
            className="rounded-xl border border-white/10 bg-black/25 p-3.5 text-xs flex items-center justify-between"
          >
            <div>
              <p className="font-mono font-bold text-gold">{st.settingKey}</p>
              <p className="text-parchment/70">{st.description}</p>
            </div>
            <code className="rounded bg-black/50 px-2.5 py-1 text-[11px] text-emerald-300">
              {JSON.stringify(st.settingValueJson)}
            </code>
          </div>
        ))}
      </div>
    </div>
  );
};
