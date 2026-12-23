import React from 'react';
import type { AdminOverviewData, ExecuteAdminAction } from '../admin-types';

interface UsersPanelProps {
  overview: AdminOverviewData;
  executeAdminAction: ExecuteAdminAction;
}

export const UsersPanel: React.FC<UsersPanelProps> = ({ overview, executeAdminAction }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-base font-bold text-gold">
        ۹. مدیریت کاربران و سطوح دسترسی (RBAC Users)
      </h3>
      <div className="space-y-2.5">
        {overview.users.map((u) => (
          <div
            key={u.id}
            className="flex flex-wrap items-center justify-between rounded-xl border border-white/10 bg-black/25 p-4 text-xs"
          >
            <div>
              <p className="font-bold text-paper">{u.displayName}</p>
              <p className="text-parchment/65 font-mono">
                {u.email} • {u.mobileNumber}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-gold/20 px-2.5 py-1 font-mono font-bold text-gold">
                {u.role}
              </span>
              <button
                type="button"
                onClick={() =>
                  void executeAdminAction('UPDATE_USER_ROLE', {
                    userId: u.id,
                    role: u.role === 'super_admin' ? 'ADMIN' : 'SUPER_ADMIN',
                  })
                }
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs hover:border-gold"
              >
                ارتقا / تغییر نقش
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
