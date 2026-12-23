import { z } from 'zod';
import { CanvasElementSchemaZod, OpeningSceneSequenceSchemaZod, type ValidatedTemplateSpec, type CanvasElementSpec } from './template-schema.ts';

const PortableTemplateSchema = z.object({
  format: z.literal('eyvan-template-v1'),
  baseSlug: z.string(),
  openingSequence: OpeningSceneSequenceSchemaZod,
  elements: CanvasElementSchemaZod.array().min(1).max(500),
}).strict();

export function exportPortableTemplate(template: ValidatedTemplateSpec, elements: CanvasElementSpec[]) {
  // Uploaded assets are account-scoped, so never export their URLs.
  const { bodyArtwork: _body, liningArtwork: _lining, ...portableDesign } = template.openingSequence.design ?? {};
  return JSON.stringify({ format: 'eyvan-template-v1', baseSlug: template.slug,
    openingSequence: { ...template.openingSequence, design: template.openingSequence.design ? portableDesign : undefined },
    elements: elements.map(({ imageUrl: _imageUrl, ...layer }) => layer),
  }, null, 2);
}

export function importPortableTemplate(raw: string, template: ValidatedTemplateSpec) {
  if (raw.length > 1_000_000) throw new Error('فایل بیش از حد بزرگ است.');
  const parsed = PortableTemplateSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) throw new Error('ساختار قالب معتبر نیست.');
  const data = parsed.data;
  if (data.openingSequence.design?.bodyArtwork || data.openingSequence.design?.liningArtwork) throw new Error('طرح وارداتی نباید حاوی آدرس تصویر شخصی باشد.');
  if (data.baseSlug !== template.slug) throw new Error('ابتدا قالب پایه منطبق را انتخاب کنید.');
  if (new Set(data.elements.map((e) => e.id)).size !== data.elements.length) throw new Error('شناسه لایه‌ها تکراری است.');
  for (const layer of data.elements) {
    if (layer.imageUrl || Math.abs(layer.x) > template.canvasWidth * 3 || Math.abs(layer.y) > template.canvasHeight * 3 || layer.width > template.canvasWidth * 3 || layer.height > template.canvasHeight * 3) {
      throw new Error('لایه حاوی تصویر خارجی یا ابعاد نامعتبر است.');
    }
  }
  return data;
}
