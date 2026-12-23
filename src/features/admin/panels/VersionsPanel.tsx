import React from 'react';
import type { AdminOverviewData } from '../admin-types';

interface VersionsPanelProps {
  overview: AdminOverviewData;
}

export const VersionsPanel: React.FC<VersionsPanelProps> = ({ overview }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-base font-bold text-gold">
        ۴. تاریخچه نسخه‌بندی قالب‌ها (template_versions)
      </h3>
      <div className="space-y-2.5">
        {overview.templateVersions.map((ver) => (
          <div
            key={ver.id}
            className="flex flex-wrap items-center justify-between rounded-xl border border-white/10 bg-black/25 p-4 text-xs"
          >
            <div>
              <span className="rounded bg-gold/20 px-2 py-0.5 font-mono font-bold text-gold ml-2">
                Template #{ver.templateId} — v{ver.versionNumber}.0
              </span>
              <span className="font-semibold text-paper">{ver.changelog}</span>
            </div>
            <span className="text-parchment/60 font-mono">{ver.createdByEmail}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
