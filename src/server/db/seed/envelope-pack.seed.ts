import { createPool, db } from '../client.ts';
import { templates, templateVersions } from '../schema.ts';
import { EXTRA_ENVELOPE_TEMPLATES } from '../../../modules/template-engine/template-catalog.ts';
import { TemplateSchemaZod } from '../../../modules/template-engine/template-schema.ts';

// Explicit, additive deployment; never replace an existing template or its version.
async function seed() {
  const validated = EXTRA_ENVELOPE_TEMPLATES.map(template => TemplateSchemaZod.parse(template));
  await db.transaction(async tx => {
    const existing = await tx.select({id: templates.id}).from(templates).limit(1);
    if (!existing.length) throw new Error('Initialize the base catalog before installing the envelope pack.');
    for (const tpl of validated) {
      const [row] = await tx.insert(templates).values({
        slug: tpl.slug, categorySlug: tpl.categorySlug, titleFa: tpl.localizedMeta.fa.title,
        titleEn: tpl.localizedMeta.en.title, titleAr: tpl.localizedMeta.ar.title,
        priceToman: tpl.priceToman, priceUsd: tpl.priceUsd, isFree: tpl.isFree, status: tpl.status,
        currentVersion: tpl.versionNumber, openingSceneType: tpl.openingSequence.envelopeStyle,
        primaryColorHex: tpl.palette.accentGoldHex, accentColorHex: tpl.palette.accentSecondaryHex,
        backgroundColorHex: tpl.palette.backgroundHex, schemaJson: JSON.stringify(tpl),
      }).onConflictDoNothing().returning();
      if (row) await tx.insert(templateVersions).values({ templateId: row.id, versionNumber: tpl.versionNumber,
        changelog: 'Envelope pack v1', schemaSnapshotJson: JSON.stringify(tpl), createdByUid: 'system-envelope-pack-v1' });
    }
  });
  console.log('Envelope pack templates registered; existing rows unchanged.');
}
seed().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => createPool().end());
