import React, { useState } from 'react';
import { Plus, Archive, Eye } from 'lucide-react';
import {
  INITIAL_MASTER_TEMPLATES,
  type ValidatedTemplateSpec,
} from '../../../modules/template-engine/template-schema';
import { TemplateSchemaRenderer } from '../../../modules/template-engine/TemplateSchemaRenderer';
import type { AdminOverviewData, ExecuteAdminAction } from '../admin-types';

interface TemplatesPanelProps {
  overview: AdminOverviewData;
  executeAdminAction: ExecuteAdminAction;
}

export const TemplatesPanel: React.FC<TemplatesPanelProps> = ({ overview, executeAdminAction }) => {
  const [newTplNameFa, setNewTplNameFa] = useState<string>('');
  const [newTplNameEn, setNewTplNameEn] = useState<string>('');
  const [newTplPrice, setNewTplPrice] = useState<number>(65000);
  const [previewTemplateSchema, setPreviewTemplateSchema] = useState<ValidatedTemplateSpec | null>(
    null
  );
  const [templateStatusFilter, setTemplateStatusFilter] = useState<string>('all');

  const filteredTemplates = overview.templates.filter((t) =>
    templateStatusFilter === 'all' ? true : t.status === templateStatusFilter
  );
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-gold">
            ۲. مدیریت چرخه حیات قالب‌ها (بدون نیاز به تغییر کد منبع)
          </h3>
          <p className="text-xs text-parchment/65">
            ایجاد، پیش‌نمایش زنده، انتشار (Publish)، توقف انتشار (Unpublish) و آرشیو قالب‌ها
          </p>
        </div>

        <div className="flex items-center gap-2">
          {['all', 'published', 'unpublished', 'archived'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setTemplateStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                templateStatusFilter === st ? 'bg-gold text-ink' : 'bg-white/5 text-parchment/70'
              }`}
            >
              {st === 'all'
                ? 'همه قالب‌ها'
                : st === 'published'
                  ? 'منتشرشده'
                  : st === 'unpublished'
                    ? 'متوقف‌شده'
                    : 'آرشیوشده'}
            </button>
          ))}
        </div>
      </div>

      {/* Create New Dynamic Template Form */}
      <div className="rounded-xl border border-gold/30 bg-black/30 p-4">
        <h4 className="text-xs font-bold text-gold mb-3">
          + افزودن قالب جدید به مارکت‌پلیس (ذخیره اسکیمای JSON در PostgreSQL):
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            value={newTplNameFa}
            onChange={(e) => setNewTplNameFa(e.target.value)}
            placeholder="نام فارسی قالب (مثلاً عروسی قصر زرین)"
            className="rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={newTplNameEn}
            onChange={(e) => setNewTplNameEn(e.target.value)}
            placeholder="English Title (e.g. Golden Palace)"
            className="rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
          />
          <input
            type="number"
            value={newTplPrice}
            onChange={(e) => setNewTplPrice(Number(e.target.value))}
            placeholder="قیمت (تومان)"
            className="rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
          />
          <button
            type="button"
            onClick={() => {
              if (!newTplNameFa.trim()) return;
              void executeAdminAction('CREATE_OR_UPDATE_TEMPLATE', {
                nameFa: newTplNameFa,
                nameEn: newTplNameEn || 'Royal Custom Template',
                priceToman: newTplPrice,
                status: 'PUBLISHED',
              });
              setNewTplNameFa('');
              setNewTplNameEn('');
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-gold px-4 py-2 text-xs font-bold text-ink"
          >
            <Plus className="h-4 w-4" />
            <span>ایجاد و انتشار قالب</span>
          </button>
        </div>
      </div>

      {/* Templates Table */}
      <div className="space-y-2.5">
        {filteredTemplates.map((tpl) => (
          <div
            key={tpl.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/25 p-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-paper">{tpl.nameFa}</span>
                <span className="text-xs text-parchment/60">({tpl.nameEn})</span>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                    tpl.status === 'published'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : tpl.status === 'unpublished'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {tpl.status.toUpperCase()}
                </span>
              </div>
              <p className="mt-1 text-xs text-parchment/65">
                اسلاگ: <span className="font-mono text-gold">{tpl.slug}</span> • قیمت:{' '}
                <strong>{tpl.priceToman.toLocaleString('fa-IR')} تومان</strong> • نسخه: v
                {tpl.currentVersion}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const found =
                    INITIAL_MASTER_TEMPLATES.find((m) => m.slug === tpl.slug) ??
                    INITIAL_MASTER_TEMPLATES[0];
                  setPreviewTemplateSchema(found);
                }}
                className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs hover:border-gold"
              >
                <Eye className="h-3.5 w-3.5 text-gold" />
                <span>پیش‌نمایش زنده</span>
              </button>

              {tpl.status !== 'published' && (
                <button
                  type="button"
                  onClick={() =>
                    void executeAdminAction('UPDATE_TEMPLATE_STATUS', {
                      templateId: tpl.id,
                      status: 'PUBLISHED',
                    })
                  }
                  className="rounded-lg bg-emerald-600/25 border border-emerald-500/40 px-3 py-1.5 text-xs font-bold text-emerald-300"
                >
                  انتشار (Publish)
                </button>
              )}

              {tpl.status === 'published' && (
                <button
                  type="button"
                  onClick={() =>
                    void executeAdminAction('UPDATE_TEMPLATE_STATUS', {
                      templateId: tpl.id,
                      status: 'UNPUBLISHED',
                    })
                  }
                  className="rounded-lg bg-amber-600/25 border border-amber-500/40 px-3 py-1.5 text-xs font-bold text-amber-300"
                >
                  توقف انتشار (Unpublish)
                </button>
              )}

              {tpl.status !== 'archived' && (
                <button
                  type="button"
                  onClick={() =>
                    void executeAdminAction('UPDATE_TEMPLATE_STATUS', {
                      templateId: tpl.id,
                      status: 'ARCHIVED',
                    })
                  }
                  className="flex items-center gap-1 rounded-lg bg-rose-600/20 border border-rose-500/40 px-3 py-1.5 text-xs font-bold text-rose-300"
                >
                  <Archive className="h-3.5 w-3.5" />
                  <span>آرشیو</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Live Schema Preview Drawer inside Admin */}
      {previewTemplateSchema && (
        <div className="rounded-2xl border border-gold bg-black/50 p-5">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-xs font-bold text-gold">
              پیش‌نمایش زنده موتور رندر قالب: {previewTemplateSchema.localizedMeta.fa.title}
            </h4>
            <button
              type="button"
              onClick={() => setPreviewTemplateSchema(null)}
              className="rounded-lg bg-white/10 px-3 py-1 text-xs"
            >
              بستن پیش‌نمایش ×
            </button>
          </div>
          <div className="flex justify-center">
            <TemplateSchemaRenderer template={previewTemplateSchema} locale="fa" scale={0.55} />
          </div>
        </div>
      )}
    </div>
  );
};
