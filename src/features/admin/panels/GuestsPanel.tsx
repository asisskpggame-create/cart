import React, { useState } from 'react';
import type { AdminOverviewData, ExecuteAdminAction } from '../admin-types';

interface GuestsPanelProps {
  overview: AdminOverviewData;
  executeAdminAction: ExecuteAdminAction;
}

export const GuestsPanel: React.FC<GuestsPanelProps> = ({ overview, executeAdminAction }) => {
  const [newGuestName, setNewGuestName] = useState<string>('');
  const [newGuestMax, setNewGuestMax] = useState<number>(2);
  return (
    <div className="space-y-5">
      <h3 className="text-base font-bold text-gold">
        ۱۳. مدیریت مهمانان، صدور توکن یکتا و تحلیل پاسخ‌های RSVP
      </h3>
      <div className="flex flex-wrap gap-3 rounded-xl border border-white/10 bg-black/30 p-4">
        <input
          type="text"
          value={newGuestName}
          onChange={(e) => setNewGuestName(e.target.value)}
          placeholder="نام کامل مهمان ویژه (مثلاً جناب آقای دکتر فرهاد مستوفی)"
          className="flex-1 rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
        />
        <input
          type="number"
          min={1}
          max={10}
          value={newGuestMax}
          onChange={(e) => setNewGuestMax(Number(e.target.value))}
          className="w-28 rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
        />
        <button
          type="button"
          onClick={() => {
            if (!newGuestName.trim()) return;
            void executeAdminAction('CREATE_GUEST_AND_TOKEN', {
              fullName: newGuestName,
              maxAllowedGuests: newGuestMax,
            });
            setNewGuestName('');
          }}
          className="rounded-lg bg-gold px-4 py-2 text-xs font-bold text-ink"
        >
          + صدور توکن اختصاصی مهمان
        </button>
      </div>

      <div className="space-y-2">
        {overview.guests.map((g) => {
          const tok = overview.invitationTokens.find((t) => t.guestId === g.id);
          return (
            <div
              key={g.id}
              className="flex flex-wrap items-center justify-between rounded-xl border border-white/10 bg-black/25 p-3.5 text-xs"
            >
              <div>
                <p className="font-bold text-paper">{g.fullName}</p>
                <p className="text-parchment/65">
                  سقف مجاز: {g.maxAllowedGuests} نفر • سطح: {g.vipTier}
                </p>
              </div>
              {tok && (
                <div className="text-left font-mono">
                  <span className="rounded bg-gold/20 px-2.5 py-1 text-gold">
                    ?token={tok.token}
                  </span>
                  <span className="mr-2 text-[11px] text-parchment/60">
                    ({tok.openedCount} بازدید)
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
