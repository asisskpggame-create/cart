export * from './database-tables';
export * from './api-endpoints';
export * from './adr-records';
export * from './roadmap-phases';

export const BASE_INVITATION_PRICE_TOMAN = 50000;

export const RESERVED_SLUGS = new Set([
  'admin',
  'api',
  'auth',
  'login',
  'register',
  'logout',
  'dashboard',
  'settings',
  'templates',
  'orders',
  'payments',
  'callback',
  'health',
  'assets',
  'static',
  'public',
  'support',
  'help',
  'terms',
  'privacy',
  'i',
  'root',
  'system',
]);

export interface SlugValidationResult {
  isValid: boolean;
  normalizedSlug: string;
  publicUrl: string;
  errorCode?:
    'EMPTY' | 'TOO_SHORT' | 'TOO_LONG' | 'INVALID_FORMAT' | 'RESERVED_WORD' | 'ALREADY_TAKEN';
  messageFa: string;
  suggestions: string[];
}

/**
 * اعتبارسنجی آدرس اختصاصی دعوتنامه (/i/:slug) و پیشنهاد خودکار در صورت برخورد با اسلاگ تکراری یا رزروشده
 */
export function validateInvitationSlug(
  rawInput: string,
  existingSlugs: Iterable<string> = [],
  baseDomain = 'https://example.ir'
): SlugValidationResult {
  const normalized = rawInput.trim().toLowerCase();

  if (!normalized) {
    return {
      isValid: false,
      normalizedSlug: '',
      publicUrl: `${baseDomain}/i/`,
      errorCode: 'EMPTY',
      messageFa: 'لطفاً شناسه لینک اختصاصی دعوتنامه را وارد کنید.',
      suggestions: ['dayan123', 'ali-sara-1405'],
    };
  }

  if (normalized.length < 4) {
    return {
      isValid: false,
      normalizedSlug: normalized,
      publicUrl: `${baseDomain}/i/${normalized}`,
      errorCode: 'TOO_SHORT',
      messageFa: 'آدرس اختصاصی باید حداقل ۴ کاراکتر باشد.',
      suggestions: [`${normalized}-1405`, `${normalized}-wedding`],
    };
  }

  if (normalized.length > 50) {
    const trimmed = normalized.slice(0, 45).replace(/-+$/, '');
    return {
      isValid: false,
      normalizedSlug: normalized,
      publicUrl: `${baseDomain}/i/${normalized}`,
      errorCode: 'TOO_LONG',
      messageFa: 'آدرس اختصاصی نمیتواند بیشتر از ۵۰ کاراکتر باشد.',
      suggestions: [trimmed],
    };
  }

  const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  if (!slugRegex.test(normalized)) {
    const cleaned = normalized
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    const fallback = cleaned.length >= 4 ? cleaned : 'eyvan-event-1405';
    return {
      isValid: false,
      normalizedSlug: normalized,
      publicUrl: `${baseDomain}/i/${normalized}`,
      errorCode: 'INVALID_FORMAT',
      messageFa:
        'فقط حروف انگلیسی کوچک (a-z)، اعداد (0-9) و خط تیره (-) مجاز هستند (بدون خط تیره در ابتدا یا انتها).',
      suggestions: [fallback, `${fallback}-1405`],
    };
  }

  if (RESERVED_SLUGS.has(normalized)) {
    return {
      isValid: false,
      normalizedSlug: normalized,
      publicUrl: `${baseDomain}/i/${normalized}`,
      errorCode: 'RESERVED_WORD',
      messageFa:
        'این عبارت جزو مسیرهای رزروشده سیستم است و نمیتواند بهعنوان لینک دعوتنامه استفاده شود.',
      suggestions: [`${normalized}-invitation`, `my-${normalized}-1405`],
    };
  }

  const takenSet = new Set(Array.from(existingSlugs, (s) => s.toLowerCase()));
  if (takenSet.has(normalized)) {
    const candidates = [
      `${normalized}-1405`,
      `${normalized}-wedding`,
      `${normalized}-jashn`,
      `${normalized}-vip`,
    ].filter((c) => !takenSet.has(c));

    return {
      isValid: false,
      normalizedSlug: normalized,
      publicUrl: `${baseDomain}/i/${normalized}`,
      errorCode: 'ALREADY_TAKEN',
      messageFa: 'این آدرس اختصاصی قبلاً توسط کاربر دیگری ثبت شده است.',
      suggestions: candidates,
    };
  }

  return {
    isValid: true,
    normalizedSlug: normalized,
    publicUrl: `${baseDomain}/i/${normalized}`,
    messageFa: 'آدرس اختصاصی معتبر و آزاد است.',
    suggestions: [],
  };
}

export interface CouponRule {
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED_TOMAN';
  discountValue: number;
  maxDiscountToman: number | null;
  minOrderToman: number;
  isActive: boolean;
  isExpired: boolean;
  usageLimitTotal: number | null;
  usedCount: number;
}

export interface ServerOrderPricingInput {
  systemBasePriceToman: number;
  templateIsFree: boolean;
  templatePriceOverrideToman: number | null;
  couponCode?: string;
  availableCoupons?: CouponRule[];
}

export interface ServerOrderPricingResult {
  subtotalToman: number;
  discountToman: number;
  finalAmountToman: number;
  finalAmountRial: number;
  requiresGatewayRedirect: boolean;
  couponApplied: boolean;
  couponStatusMessageFa: string;
}

/**
 * محاسبه امن قیمت سفارش در سمت سرور (عدم اعتماد به قیمت ارسالی مرورگر)
 */
export function calculateServerOrderPricing(
  input: ServerOrderPricingInput
): ServerOrderPricingResult {
  const safeSystemBase = Math.max(0, Math.trunc(input.systemBasePriceToman));

  let subtotalToman = safeSystemBase;
  if (input.templateIsFree) {
    subtotalToman = 0;
  } else if (
    typeof input.templatePriceOverrideToman === 'number' &&
    input.templatePriceOverrideToman >= 0
  ) {
    subtotalToman = Math.trunc(input.templatePriceOverrideToman);
  }

  if (subtotalToman === 0) {
    return {
      subtotalToman: 0,
      discountToman: 0,
      finalAmountToman: 0,
      finalAmountRial: 0,
      requiresGatewayRedirect: false,
      couponApplied: false,
      couponStatusMessageFa: 'این قالب رایگان است و نیازی به پرداخت ندارد.',
    };
  }

  const normalizedCode = (input.couponCode || '').trim().toUpperCase();
  if (!normalizedCode) {
    return {
      subtotalToman,
      discountToman: 0,
      finalAmountToman: subtotalToman,
      finalAmountRial: subtotalToman * 10,
      requiresGatewayRedirect: true,
      couponApplied: false,
      couponStatusMessageFa: 'بدون کد تخفیف',
    };
  }

  const matchedCoupon = (input.availableCoupons || []).find(
    (c) => c.code.toUpperCase() === normalizedCode
  );

  if (!matchedCoupon) {
    return {
      subtotalToman,
      discountToman: 0,
      finalAmountToman: subtotalToman,
      finalAmountRial: subtotalToman * 10,
      requiresGatewayRedirect: true,
      couponApplied: false,
      couponStatusMessageFa: 'کد تخفیف واردشده یافت نشد.',
    };
  }

  if (!matchedCoupon.isActive || matchedCoupon.isExpired) {
    return {
      subtotalToman,
      discountToman: 0,
      finalAmountToman: subtotalToman,
      finalAmountRial: subtotalToman * 10,
      requiresGatewayRedirect: true,
      couponApplied: false,
      couponStatusMessageFa: 'مهلت استفاده از این کد تخفیف به پایان رسیده یا غیرفعال است.',
    };
  }

  if (
    matchedCoupon.usageLimitTotal !== null &&
    matchedCoupon.usedCount >= matchedCoupon.usageLimitTotal
  ) {
    return {
      subtotalToman,
      discountToman: 0,
      finalAmountToman: subtotalToman,
      finalAmountRial: subtotalToman * 10,
      requiresGatewayRedirect: true,
      couponApplied: false,
      couponStatusMessageFa: 'ظرفیت استفاده از این کد تخفیف تکمیل شده است.',
    };
  }

  if (subtotalToman < matchedCoupon.minOrderToman) {
    return {
      subtotalToman,
      discountToman: 0,
      finalAmountToman: subtotalToman,
      finalAmountRial: subtotalToman * 10,
      requiresGatewayRedirect: true,
      couponApplied: false,
      couponStatusMessageFa: `حداقل مبلغ سفارش برای این کد ${formatPersianNumber(matchedCoupon.minOrderToman)} تومان است.`,
    };
  }

  let rawDiscount: number;
  if (matchedCoupon.discountType === 'PERCENTAGE') {
    const pct = Math.min(100, Math.max(0, matchedCoupon.discountValue));
    rawDiscount = Math.floor((subtotalToman * pct) / 100);
    if (matchedCoupon.maxDiscountToman !== null && rawDiscount > matchedCoupon.maxDiscountToman) {
      rawDiscount = matchedCoupon.maxDiscountToman;
    }
  } else {
    rawDiscount = Math.trunc(matchedCoupon.discountValue);
  }

  const discountToman = Math.min(subtotalToman, Math.max(0, rawDiscount));
  const finalAmountToman = subtotalToman - discountToman;

  return {
    subtotalToman,
    discountToman,
    finalAmountToman,
    finalAmountRial: finalAmountToman * 10,
    requiresGatewayRedirect: finalAmountToman > 0,
    couponApplied: true,
    couponStatusMessageFa: `کد تخفیف ${matchedCoupon.code} با موفقیت اعمال شد (${formatPersianNumber(discountToman)} تومان کسر گردید).`,
  };
}

export interface TemplateEngineDefinition {
  templateId: string;
  versionNumber: number;
  fontFamily: string;
  primaryColorHex: string;
  backgroundColorHex: string;
  sections: string[];
  animationPreset: 'floral-reveal' | 'fade-up' | 'envelope-gold' | 'none';
}

export interface InvitationTemplateSnapshot {
  snapshotCreatedAtIso: string;
  lockedTemplateId: string;
  lockedVersionNumber: number;
  engineConfig: Readonly<TemplateEngineDefinition>;
}

/**
 * ایجاد اسنپشات تغییرناپذیر (Immutable Snapshot) از نسخه قالب هنگام انتشار دعوتنامه
 * تا ویرایشهای بعدی قالب توسط ادمین ظاهر دعوتنامههای قبلی را تغییر ندهد
 */
export function createImmutableTemplateSnapshot(
  definition: TemplateEngineDefinition,
  timestampIso = '2026-11-06T12:00:00.000Z'
): Readonly<InvitationTemplateSnapshot> {
  const clonedConfig: TemplateEngineDefinition = {
    templateId: String(definition.templateId),
    versionNumber: Number(definition.versionNumber),
    fontFamily: String(definition.fontFamily),
    primaryColorHex: String(definition.primaryColorHex),
    backgroundColorHex: String(definition.backgroundColorHex),
    sections: [...definition.sections],
    animationPreset: definition.animationPreset,
  };

  Object.freeze(clonedConfig.sections);
  Object.freeze(clonedConfig);

  const snapshot: InvitationTemplateSnapshot = {
    snapshotCreatedAtIso: timestampIso,
    lockedTemplateId: clonedConfig.templateId,
    lockedVersionNumber: clonedConfig.versionNumber,
    engineConfig: clonedConfig,
  };

  return Object.freeze(snapshot);
}

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] || d);
}

export function formatPersianNumber(amount: number): string {
  const formatted = Math.trunc(amount).toLocaleString('en-US');
  return toPersianDigits(formatted.replace(/,/g, '٬'));
}

export function formatToman(amount: number): string {
  return `${formatPersianNumber(amount)} تومان`;
}

export const SAMPLE_COUPONS: CouponRule[] = [
  {
    code: 'BAHAR20',
    discountType: 'PERCENTAGE',
    discountValue: 20,
    maxDiscountToman: 25000,
    minOrderToman: 30000,
    isActive: true,
    isExpired: false,
    usageLimitTotal: 100,
    usedCount: 14,
  },
  {
    code: 'EYVAN15',
    discountType: 'FIXED_TOMAN',
    discountValue: 15000,
    maxDiscountToman: null,
    minOrderToman: 40000,
    isActive: true,
    isExpired: false,
    usageLimitTotal: 50,
    usedCount: 8,
  },
  {
    code: 'VIP100',
    discountType: 'PERCENTAGE',
    discountValue: 100,
    maxDiscountToman: null,
    minOrderToman: 0,
    isActive: true,
    isExpired: false,
    usageLimitTotal: 10,
    usedCount: 2,
  },
  {
    code: 'EXPIRED99',
    discountType: 'PERCENTAGE',
    discountValue: 50,
    maxDiscountToman: null,
    minOrderToman: 0,
    isActive: false,
    isExpired: true,
    usageLimitTotal: 10,
    usedCount: 10,
  },
];
