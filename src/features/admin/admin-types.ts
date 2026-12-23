import type { ComponentType } from 'react';
import {
  BarChart3,
  LayoutTemplate,
  FolderTree,
  GitBranch,
  Image as ImageIcon,
  Music,
  Volume2,
  Type,
  Users,
  ShoppingBag,
  CreditCard,
  TicketPercent,
  UserCheck,
  Settings,
} from 'lucide-react';

export type AdminModuleId =
  | 'analytics'
  | 'templates'
  | 'categories'
  | 'versions'
  | 'assets'
  | 'music'
  | 'sfx'
  | 'fonts'
  | 'users'
  | 'orders'
  | 'subscriptions'
  | 'coupons'
  | 'guests'
  | 'settings';

export const ADMIN_MODULES: Array<{
  id: AdminModuleId;
  number: number;
  titleFa: string;
  titleEn: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'analytics',
    number: 1,
    titleFa: 'تحلیل و آمار کلان',
    titleEn: 'Dashboard Analytics',
    icon: BarChart3,
  },
  {
    id: 'templates',
    number: 2,
    titleFa: 'مدیریت قالب‌ها (بدون تغییر کد)',
    titleEn: 'Template Management',
    icon: LayoutTemplate,
  },
  {
    id: 'categories',
    number: 3,
    titleFa: 'دسته‌بندی قالب‌ها',
    titleEn: 'Template Categories',
    icon: FolderTree,
  },
  {
    id: 'versions',
    number: 4,
    titleFa: 'نسخه‌بندی قالب‌ها',
    titleEn: 'Template Versioning',
    icon: GitBranch,
  },
  {
    id: 'assets',
    number: 5,
    titleFa: 'مدیریت دارایی‌های گرافیکی',
    titleEn: 'Asset Management',
    icon: ImageIcon,
  },
  {
    id: 'music',
    number: 6,
    titleFa: 'مدیریت موسیقی متن',
    titleEn: 'Music Management',
    icon: Music,
  },
  {
    id: 'sfx',
    number: 7,
    titleFa: 'مدیریت افکت‌های صوتی',
    titleEn: 'Sound Effects',
    icon: Volume2,
  },
  { id: 'fonts', number: 8, titleFa: 'مدیریت فونت‌ها', titleEn: 'Font Management', icon: Type },
  {
    id: 'users',
    number: 9,
    titleFa: 'مدیریت کاربران و نقش‌ها',
    titleEn: 'User Management',
    icon: Users,
  },
  {
    id: 'orders',
    number: 10,
    titleFa: 'مدیریت سفارش‌ها و تراکنش',
    titleEn: 'Order Management',
    icon: ShoppingBag,
  },
  {
    id: 'subscriptions',
    number: 11,
    titleFa: 'مدیریت اشتراک‌های سازمانی',
    titleEn: 'Subscriptions',
    icon: CreditCard,
  },
  {
    id: 'coupons',
    number: 12,
    titleFa: 'مدیریت کدهای تخفیف',
    titleEn: 'Coupon Management',
    icon: TicketPercent,
  },
  {
    id: 'guests',
    number: 13,
    titleFa: 'آمار مهمانان و توکن‌های RSVP',
    titleEn: 'Guest Analytics',
    icon: UserCheck,
  },
  {
    id: 'settings',
    number: 14,
    titleFa: 'تنظیمات کلان پلتفرم و Audit Log',
    titleEn: 'Platform Settings',
    icon: Settings,
  },
];

export interface AdminOverviewData {
  analytics: {
    totalRevenueToman: number;
    totalOrdersCount: number;
    publishedTemplatesCount: number;
    totalTemplatesCount: number;
    activeUsersCount: number;
    activeSubscriptionsCount: number;
    totalGuestsCount: number;
    totalRsvpResponsesCount: number;
    totalAttendingHeadcount: number;
  };
  users: Array<{
    id: number;
    email: string;
    displayName: string;
    mobileNumber: string;
    role: string;
    status: string;
  }>;
  categories: Array<{
    id: number;
    slug: string;
    nameFa: string;
    nameEn: string;
    sortOrder: number;
    isActive: boolean;
  }>;
  templates: Array<{
    id: number;
    slug: string;
    nameFa: string;
    nameEn: string;
    status: string;
    priceToman: number;
    currentVersion: number;
    envelopeStyle: string;
    schemaJson: Record<string, unknown>;
  }>;
  templateVersions: Array<{
    id: number;
    templateId: number;
    versionNumber: number;
    changelog: string;
    createdByEmail: string;
    createdAt: string;
  }>;
  mediaAssets: Array<{
    id: number;
    name: string;
    assetType: string;
    category: string;
    url: string;
    mimeType: string;
    durationSeconds: number;
  }>;
  guests: Array<{
    id: number;
    fullName: string;
    salutation: string;
    maxAllowedGuests: number;
    vipTier: string;
  }>;
  invitationTokens: Array<{
    id: number;
    guestId: number;
    token: string;
    status: string;
    openedCount: number;
  }>;
  rsvpResponses: Array<{
    id: number;
    respondentName: string;
    attendanceStatus: string;
    guestCount: number;
    dietaryNotes: string;
    messageToHosts: string;
  }>;
  orders: Array<{
    id: number;
    orderNumber: string;
    customerEmail: string;
    finalAmountToman: number;
    status: string;
    gatewayProvider: string;
    couponCode: string | null;
  }>;
  subscriptions: Array<{
    id: number;
    userEmail: string;
    planName: string;
    status: string;
    priceToman: number;
    maxEventsAllowed: number;
  }>;
  coupons: Array<{
    id: number;
    code: string;
    description: string;
    discountPercent: number;
    maxDiscountToman: number;
    usedCount: number;
    usageLimit: number;
    isActive: boolean;
  }>;
  settings: Array<{
    id: number;
    settingKey: string;
    settingValueJson: Record<string, unknown>;
    description: string;
    updatedByEmail: string;
  }>;
  auditLogs: Array<{
    id: number;
    actorEmail: string;
    actorRole: string;
    action: string;
    targetType: string;
    targetId: string;
    createdAt: string;
  }>;
}

export type ExecuteAdminAction = (
  actionType: string,
  payload: Record<string, unknown>
) => Promise<void>;
