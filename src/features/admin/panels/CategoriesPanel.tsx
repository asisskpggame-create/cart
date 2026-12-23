import React, { useState } from 'react';
import type { AdminOverviewData, ExecuteAdminAction } from '../admin-types';

interface CategoriesPanelProps {
  overview: AdminOverviewData;
  executeAdminAction: ExecuteAdminAction;
}

export const CategoriesPanel: React.FC<CategoriesPanelProps> = ({
  overview,
  executeAdminAction,
}) => {
  const [newCatNameFa, setNewCatNameFa] = useState<string>('');
  const [newCatSlug, setNewCatSlug] = useState<string>('');
  return (
    <div className="space-y-5">
      <h3 className="text-base font-bold text-gold">
        ۳. مدیریت دسته‌بندی قالب‌ها (template_categories)
      </h3>
      <div className="flex flex-wrap gap-3 rounded-xl border border-white/10 bg-black/30 p-4">
        <input
          type="text"
          value={newCatNameFa}
          onChange={(e) => setNewCatNameFa(e.target.value)}
          placeholder="نام دسته‌بندی (مثلاً جشن عقد و نامزدی)"
          className="flex-1 rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
        />
        <input
          type="text"
          value={newCatSlug}
          onChange={(e) => setNewCatSlug(e.target.value)}
          placeholder="Slug (e.g. engagement-gala)"
          className="rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
        />
        <button
          type="button"
          onClick={() => {
            if (!newCatNameFa.trim()) return;
            void executeAdminAction('CREATE_CATEGORY', {
              nameFa: newCatNameFa,
              nameEn: newCatSlug || 'Engagement Gala',
              slug: newCatSlug || `cat-${Date.now()}`,
            });
            setNewCatNameFa('');
            setNewCatSlug('');
          }}
          className="rounded-lg bg-gold px-4 py-2 text-xs font-bold text-ink"
        >
          + ثبت دسته‌بندی
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {overview.categories.map((cat) => (
          <div
            key={cat.id}
            className="rounded-xl border border-white/10 bg-black/25 p-4 flex items-center justify-between"
          >
            <div>
              <p className="text-sm font-bold text-paper">{cat.nameFa}</p>
              <p className="text-xs text-gold font-mono">
                {cat.nameEn} • /{cat.slug}
              </p>
            </div>
            <span className="rounded bg-emerald-500/20 px-2.5 py-1 text-[11px] text-emerald-300">
              فعال
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
