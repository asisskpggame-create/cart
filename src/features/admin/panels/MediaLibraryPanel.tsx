import React, { useState } from 'react';
import type { AdminOverviewData, ExecuteAdminAction } from '../admin-types';

interface MediaLibraryPanelProps {
  module: 'assets' | 'music' | 'sfx' | 'fonts';
  overview: AdminOverviewData;
  executeAdminAction: ExecuteAdminAction;
}

export const MediaLibraryPanel: React.FC<MediaLibraryPanelProps> = ({
  module,
  overview,
  executeAdminAction,
}) => {
  const [newAssetName, setNewAssetName] = useState<string>('');
  const [newAssetUrl, setNewAssetUrl] = useState<string>('');
  return (
    <div className="space-y-5">
      <h3 className="text-base font-bold text-gold">
        {module === 'assets' && '۵. مدیریت دارایی‌های گرافیکی و تذهیب'}
        {module === 'music' && '۶. مدیریت کتابخانه موسیقی متن دعوت‌نامه'}
        {module === 'sfx' && '۷. مدیریت افکت‌های صوتی پاکت و موم (SFX)'}
        {module === 'fonts' && '۸. مدیریت فونت‌های فارسی، عربی و لاتین'}
      </h3>

      <div className="flex flex-wrap gap-3 rounded-xl border border-white/10 bg-black/30 p-4">
        <input
          type="text"
          value={newAssetName}
          onChange={(e) => setNewAssetName(e.target.value)}
          placeholder="عنوان دارایی، قطعه موسیقی یا فونت جدید..."
          className="flex-1 rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
        />
        <input
          type="text"
          value={newAssetUrl}
          onChange={(e) => setNewAssetUrl(e.target.value)}
          placeholder="آدرس فایل یا شناسه سنتز (URL / URI)"
          className="flex-1 rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
        />
        <button
          type="button"
          onClick={() => {
            if (!newAssetName.trim()) return;
            const typeMap: Record<string, string> = {
              assets: 'ASSET',
              music: 'MUSIC',
              sfx: 'SFX',
              fonts: 'FONT',
            };
            void executeAdminAction('CREATE_MEDIA_ASSET', {
              name: newAssetName,
              assetType: typeMap[module] || 'MUSIC',
              url: newAssetUrl || 'synth://persian-santoor-serenade',
            });
            setNewAssetName('');
            setNewAssetUrl('');
          }}
          className="rounded-lg bg-gold px-4 py-2 text-xs font-bold text-ink"
        >
          + آپلود و ثبت در دیتابیس
        </button>
      </div>

      <div className="space-y-2">
        {overview.mediaAssets
          .filter((a) => {
            if (module === 'music') return a.assetType === 'music';
            if (module === 'sfx') return a.assetType === 'sfx';
            if (module === 'fonts') return a.assetType === 'font';
            return true;
          })
          .map((asset) => (
            <div
              key={asset.id}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-black/25 p-3.5 text-xs"
            >
              <div>
                <p className="font-bold text-paper">{asset.name}</p>
                <p className="text-[11px] font-mono text-gold">{asset.url}</p>
              </div>
              <span className="rounded bg-white/10 px-2.5 py-1 font-mono text-[11px] uppercase">
                {asset.assetType}
              </span>
            </div>
          ))}
      </div>
    </div>
  );
};
