export type EntityGroup =
  'auth_rbac' | 'templates_engine' | 'invitations_rsvp' | 'orders_payments' | 'admin_system';

export interface ColumnSpec {
  name: string;
  type: string;
  constraints: string;
  descriptionFa: string;
}

export interface DatabaseTableSpec {
  tableName: string;
  titleFa: string;
  group: EntityGroup;
  groupLabelFa: string;
  deletionPolicy: string;
  descriptionFa: string;
  columns: ColumnSpec[];
  indexes: string[];
  foreignKeys: string[];
}

export const DATABASE_TABLES_SPEC: DatabaseTableSpec[] = [
  {
    tableName: 'roles',
    titleFa: 'نقشهای کاربری',
    group: 'auth_rbac',
    groupLabelFa: 'احراز هویت و کنترل دسترسی',
    deletionPolicy: 'ON DELETE RESTRICT',
    descriptionFa:
      'تعریف نقشهای پایه سیستم شامل کاربر عادی (USER)، پشتیبان (SUPPORT)، مدیر (ADMIN) و مدیر ارشد (SUPER_ADMIN).',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه یکتای نقش' },
      {
        name: 'code',
        type: 'VARCHAR(50)',
        constraints: 'UNIQUE NOT NULL',
        descriptionFa: 'کد سیستمی نقش (USER, ADMIN, SUPER_ADMIN)',
      },
      {
        name: 'title_fa',
        type: 'VARCHAR(100)',
        constraints: 'NOT NULL',
        descriptionFa: 'عنوان فارسی نقش',
      },
      {
        name: 'created_at',
        type: 'TIMESTAMPTZ',
        constraints: 'NOT NULL DEFAULT NOW()',
        descriptionFa: 'زمان ایجاد',
      },
    ],
    indexes: ['UNIQUE(code)'],
    foreignKeys: [],
  },
  {
    tableName: 'permissions',
    titleFa: 'مجوزهای دسترسی ریزدانه',
    group: 'auth_rbac',
    groupLabelFa: 'احراز هویت و کنترل دسترسی',
    deletionPolicy: 'ON DELETE RESTRICT',
    descriptionFa: 'فهرست مجوزهای عملیاتی برای تفکیک دقیق دسترسی ادمینها از کاربران عادی.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه یکتای مجوز' },
      {
        name: 'code',
        type: 'VARCHAR(100)',
        constraints: 'UNIQUE NOT NULL',
        descriptionFa: 'کد مجوز (مانند pricing:manage یا templates:write)',
      },
      {
        name: 'module',
        type: 'VARCHAR(50)',
        constraints: 'NOT NULL',
        descriptionFa: 'ماژول مرتبط',
      },
      {
        name: 'title_fa',
        type: 'VARCHAR(150)',
        constraints: 'NOT NULL',
        descriptionFa: 'عنوان فارسی مجوز',
      },
    ],
    indexes: ['UNIQUE(code)', 'idx_permissions_module(module)'],
    foreignKeys: [],
  },
  {
    tableName: 'users',
    titleFa: 'کاربران سامانه',
    group: 'auth_rbac',
    groupLabelFa: 'احراز هویت و کنترل دسترسی',
    deletionPolicy: 'ON DELETE RESTRICT (حفظ سوابق مالی)',
    descriptionFa:
      'اطلاعات حساب کاربری میزبانان مراسم و مدیران سامانه بههمراه مکانیزم قفل موقت در برابر Brute Force.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه یکتای کاربر' },
      {
        name: 'role_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES roles(id)',
        descriptionFa: 'نقش کاربر',
      },
      {
        name: 'full_name',
        type: 'VARCHAR(120)',
        constraints: 'NOT NULL',
        descriptionFa: 'نام و نام خانوادگی',
      },
      {
        name: 'phone_number',
        type: 'VARCHAR(15)',
        constraints: 'UNIQUE NOT NULL',
        descriptionFa: 'شماره موبایل ایران (09xxxxxxxxx)',
      },
      {
        name: 'email',
        type: 'VARCHAR(255)',
        constraints: 'UNIQUE NULL',
        descriptionFa: 'پست الکترونیکی',
      },
      {
        name: 'password_hash',
        type: 'VARCHAR(255)',
        constraints: 'NOT NULL',
        descriptionFa: 'هش رمز عبور (Bcrypt / Argon2id)',
      },
      {
        name: 'status',
        type: 'VARCHAR(20)',
        constraints: "NOT NULL DEFAULT 'ACTIVE'",
        descriptionFa: 'وضعیت (ACTIVE, SUSPENDED)',
      },
      {
        name: 'failed_login_attempts',
        type: 'SMALLINT',
        constraints: 'NOT NULL DEFAULT 0',
        descriptionFa: 'تعداد تلاش ناموفق ورود',
      },
      {
        name: 'locked_until',
        type: 'TIMESTAMPTZ',
        constraints: 'NULL',
        descriptionFa: 'زمان رفع مسدودی موقت ورود',
      },
      {
        name: 'created_at',
        type: 'TIMESTAMPTZ',
        constraints: 'NOT NULL DEFAULT NOW()',
        descriptionFa: 'زمان ثبتنام',
      },
    ],
    indexes: ['idx_users_phone(phone_number)', 'idx_users_role_status(role_id, status)'],
    foreignKeys: ['role_id -> roles.id (ON DELETE RESTRICT)'],
  },
  {
    tableName: 'user_sessions',
    titleFa: 'نشستهای فعال کاربران',
    group: 'auth_rbac',
    groupLabelFa: 'احراز هویت و کنترل دسترسی',
    deletionPolicy: 'ON DELETE CASCADE',
    descriptionFa:
      'نگهداری هش توکنهای نوسازی (Refresh Tokens) با قابلیت ابطال آنی نشستها و مشاهده دستگاههای متصل.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه نشست' },
      {
        name: 'user_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES users(id)',
        descriptionFa: 'کاربر مالک نشست',
      },
      {
        name: 'refresh_token_hash',
        type: 'VARCHAR(255)',
        constraints: 'UNIQUE NOT NULL',
        descriptionFa: 'هش SHA-256 توکن نوسازی',
      },
      {
        name: 'ip_address',
        type: 'VARCHAR(45)',
        constraints: 'NOT NULL',
        descriptionFa: 'آدرس IP کاربر',
      },
      {
        name: 'is_revoked',
        type: 'BOOLEAN',
        constraints: 'NOT NULL DEFAULT FALSE',
        descriptionFa: 'وضعیت ابطال نشست',
      },
      {
        name: 'expires_at',
        type: 'TIMESTAMPTZ',
        constraints: 'NOT NULL',
        descriptionFa: 'زمان انقضای نشست',
      },
    ],
    indexes: ['idx_sessions_user_active(user_id, is_revoked, expires_at)'],
    foreignKeys: ['user_id -> users.id (ON DELETE CASCADE)'],
  },
  {
    tableName: 'template_categories',
    titleFa: 'دستهبندیهای قالب دعوتنامه',
    group: 'templates_engine',
    groupLabelFa: 'قالبها و موتور رندر',
    deletionPolicy: 'ON DELETE RESTRICT',
    descriptionFa:
      'شامل ۶ دستهبندی اصلی اولیه: عروسی، تولد، نامزدی، مهمانی، افتتاحیه و مناسبتهای دیگر.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه دستهبندی' },
      {
        name: 'slug',
        type: 'VARCHAR(60)',
        constraints: 'UNIQUE NOT NULL',
        descriptionFa: 'اسلاگ دسته (wedding, birthday, engagement, ...)',
      },
      {
        name: 'name_fa',
        type: 'VARCHAR(100)',
        constraints: 'NOT NULL',
        descriptionFa: 'عنوان فارسی دستهبندی',
      },
      {
        name: 'sort_order',
        type: 'SMALLINT',
        constraints: 'NOT NULL DEFAULT 0',
        descriptionFa: 'ترتیب نمایش',
      },
      {
        name: 'is_active',
        type: 'BOOLEAN',
        constraints: 'NOT NULL DEFAULT TRUE',
        descriptionFa: 'وضعیت فعال بودن',
      },
    ],
    indexes: ['UNIQUE(slug)', 'idx_template_cat_order(is_active, sort_order)'],
    foreignKeys: [],
  },
  {
    tableName: 'templates',
    titleFa: 'کاتالوگ قالبهای دعوتنامه',
    group: 'templates_engine',
    groupLabelFa: 'قالبها و موتور رندر',
    deletionPolicy: 'ON DELETE RESTRICT',
    descriptionFa:
      'مشخصات تجاری و کاتالوگ قالبها (مستقل از داده دعوتنامه کاربران) با قابلیت تعریف قیمت اختصاصی برای هر قالب.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه قالب' },
      {
        name: 'category_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES template_categories(id)',
        descriptionFa: 'دستهبندی قالب',
      },
      {
        name: 'slug',
        type: 'VARCHAR(80)',
        constraints: 'UNIQUE NOT NULL',
        descriptionFa: 'شناسه متنی قالب',
      },
      {
        name: 'name_fa',
        type: 'VARCHAR(150)',
        constraints: 'NOT NULL',
        descriptionFa: 'نام فارسی قالب',
      },
      {
        name: 'is_free',
        type: 'BOOLEAN',
        constraints: 'NOT NULL DEFAULT FALSE',
        descriptionFa: 'رایگان یا پولی',
      },
      {
        name: 'price_override_toman',
        type: 'INTEGER',
        constraints: 'NULL CHECK (price_override_toman >= 0)',
        descriptionFa: 'قیمت اختصاصی قالب (در صورت NULL استفاده از قیمت پایه ۵۰٬۰۰۰ تومان)',
      },
      {
        name: 'is_featured',
        type: 'BOOLEAN',
        constraints: 'NOT NULL DEFAULT FALSE',
        descriptionFa: 'برچسب محبوب',
      },
      {
        name: 'is_new',
        type: 'BOOLEAN',
        constraints: 'NOT NULL DEFAULT TRUE',
        descriptionFa: 'برچسب جدید',
      },
      {
        name: 'status',
        type: 'VARCHAR(20)',
        constraints: "NOT NULL DEFAULT 'PUBLISHED'",
        descriptionFa: 'وضعیت انتشار (DRAFT, PUBLISHED, ARCHIVED)',
      },
      {
        name: 'current_version_id',
        type: 'UUID',
        constraints: 'NULL',
        descriptionFa: 'آخرین نسخه فعال قالب',
      },
    ],
    indexes: [
      'idx_templates_cat_status(category_id, status)',
      'idx_templates_featured(is_featured, status)',
    ],
    foreignKeys: ['category_id -> template_categories.id (ON DELETE RESTRICT)'],
  },
  {
    tableName: 'template_versions',
    titleFa: 'نسخههای ساختار موتور قالب',
    group: 'templates_engine',
    groupLabelFa: 'قالبها و موتور رندر',
    deletionPolicy: 'ON DELETE RESTRICT',
    descriptionFa:
      'نگهداری نسخهبندیشده Layout، Typography، Colors، Animations و فیلدهای مجاز ویرایش بهصورت JSON امن.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه نسخه قالب' },
      {
        name: 'template_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES templates(id)',
        descriptionFa: 'قالب والد',
      },
      {
        name: 'version_number',
        type: 'INTEGER',
        constraints: 'NOT NULL CHECK (version_number >= 1)',
        descriptionFa: 'شماره نسخه (1, 2, 3...)',
      },
      {
        name: 'engine_schema_json',
        type: 'JSONB',
        constraints: 'NOT NULL',
        descriptionFa: 'تعریف ساختار بخشها، رنگها، فونتها و انیمیشنها',
      },
      {
        name: 'default_content_json',
        type: 'JSONB',
        constraints: 'NOT NULL',
        descriptionFa: 'محتوای پیشفرض جهت پیشنمایش زنده',
      },
      {
        name: 'supports_music',
        type: 'BOOLEAN',
        constraints: 'NOT NULL DEFAULT TRUE',
        descriptionFa: 'پشتیبانی از موسیقی',
      },
      {
        name: 'supports_animations',
        type: 'BOOLEAN',
        constraints: 'NOT NULL DEFAULT TRUE',
        descriptionFa: 'پشتیبانی از انیمیشن',
      },
    ],
    indexes: ['UNIQUE(template_id, version_number)'],
    foreignKeys: ['template_id -> templates.id (ON DELETE RESTRICT)'],
  },
  {
    tableName: 'invitations',
    titleFa: 'دعوتنامههای کاربران',
    group: 'invitations_rsvp',
    groupLabelFa: 'دعوتنامه، رسانه و مهمانان',
    deletionPolicy: 'ON DELETE RESTRICT',
    descriptionFa:
      'موجودیت اصلی دعوتنامه شامل اطلاعات مراسم، لینک اختصاصی (/i/:slug) و اسنپشات تغییرناپذیر نسخه قالب.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه دعوتنامه' },
      {
        name: 'user_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES users(id)',
        descriptionFa: 'کاربر مالک دعوتنامه',
      },
      {
        name: 'template_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES templates(id)',
        descriptionFa: 'قالب انتخابی',
      },
      {
        name: 'template_version_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES template_versions(id)',
        descriptionFa: 'نسخه قفلشده قالب',
      },
      {
        name: 'slug',
        type: 'VARCHAR(60)',
        constraints: 'UNIQUE NOT NULL',
        descriptionFa: 'آدرس اختصاصی عمومی (/i/dayan123)',
      },
      {
        name: 'status',
        type: 'VARCHAR(25)',
        constraints: "NOT NULL DEFAULT 'DRAFT'",
        descriptionFa: 'وضعیت (DRAFT, PENDING_PAYMENT, ACTIVE, EXPIRED)',
      },
      {
        name: 'event_title',
        type: 'VARCHAR(200)',
        constraints: 'NOT NULL',
        descriptionFa: 'عنوان مراسم',
      },
      {
        name: 'host_names',
        type: 'VARCHAR(200)',
        constraints: 'NOT NULL',
        descriptionFa: 'نام میزبانها',
      },
      {
        name: 'event_jalali_label',
        type: 'VARCHAR(100)',
        constraints: 'NOT NULL',
        descriptionFa: 'تاریخ شمسی مراسم',
      },
      {
        name: 'venue_address',
        type: 'TEXT',
        constraints: 'NOT NULL',
        descriptionFa: 'آدرس محل برگزاری',
      },
      {
        name: 'music_enabled',
        type: 'BOOLEAN',
        constraints: 'NOT NULL DEFAULT TRUE',
        descriptionFa: 'وضعیت موسیقی پسزمینه',
      },
      {
        name: 'animation_enabled',
        type: 'BOOLEAN',
        constraints: 'NOT NULL DEFAULT TRUE',
        descriptionFa: 'وضعیت انیمیشن قالب',
      },
      {
        name: 'template_snapshot_json',
        type: 'JSONB',
        constraints: 'NOT NULL',
        descriptionFa: 'اسنپشات کامل قالب در زمان انتشار',
      },
    ],
    indexes: ['UNIQUE(slug)', 'idx_invitations_user_status(user_id, status)'],
    foreignKeys: [
      'user_id -> users.id (ON DELETE RESTRICT)',
      'template_id -> templates.id (ON DELETE RESTRICT)',
      'template_version_id -> template_versions.id (ON DELETE RESTRICT)',
    ],
  },
  {
    tableName: 'media_assets',
    titleFa: 'فایلها و رسانههای آپلودشده',
    group: 'invitations_rsvp',
    groupLabelFa: 'دعوتنامه، رسانه و مهمانان',
    deletionPolicy: 'ON DELETE CASCADE',
    descriptionFa:
      'مدیریت تصاویر و فایلهای صوتی تاییدشده با بررسی Magic Bytes و سقف حجم ۵ مگابایت.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه فایل' },
      {
        name: 'user_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES users(id)',
        descriptionFa: 'کاربر آپلودکننده',
      },
      {
        name: 'storage_key',
        type: 'VARCHAR(400)',
        constraints: 'UNIQUE NOT NULL',
        descriptionFa: 'کلید فایل در Object Storage',
      },
      {
        name: 'mime_type',
        type: 'VARCHAR(80)',
        constraints: 'NOT NULL',
        descriptionFa: 'نوع MIME تاییدشده (image/webp, image/jpeg, audio/mpeg)',
      },
      {
        name: 'file_size_bytes',
        type: 'INTEGER',
        constraints: 'NOT NULL CHECK (file_size_bytes <= 5242880)',
        descriptionFa: 'حجم فایل به بایت',
      },
      {
        name: 'sha256_checksum',
        type: 'CHAR(64)',
        constraints: 'NOT NULL',
        descriptionFa: 'هش فایل جهت بررسی سلامت',
      },
    ],
    indexes: ['UNIQUE(storage_key)', 'idx_media_user(user_id)'],
    foreignKeys: ['user_id -> users.id (ON DELETE CASCADE)'],
  },
  {
    tableName: 'invitation_media',
    titleFa: 'اتصال رسانهها به جایگاههای دعوتنامه',
    group: 'invitations_rsvp',
    groupLabelFa: 'دعوتنامه، رسانه و مهمانان',
    deletionPolicy: 'ON DELETE CASCADE',
    descriptionFa:
      'نگاشت تصاویر و موسیقیهای انتخابی کاربر به جایگاههای مجاز قالب (hero_cover, gallery_1, ...).',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه رکورد' },
      {
        name: 'invitation_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES invitations(id)',
        descriptionFa: 'دعوتنامه مرتبط',
      },
      {
        name: 'media_asset_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES media_assets(id)',
        descriptionFa: 'فایل رسانهای',
      },
      {
        name: 'slot_key',
        type: 'VARCHAR(60)',
        constraints: 'NOT NULL',
        descriptionFa: 'نام جایگاه در قالب',
      },
    ],
    indexes: ['UNIQUE(invitation_id, slot_key)'],
    foreignKeys: [
      'invitation_id -> invitations.id (ON DELETE CASCADE)',
      'media_asset_id -> media_assets.id (ON DELETE RESTRICT)',
    ],
  },
  {
    tableName: 'invitation_views',
    titleFa: 'آمار بازدید صفحات عمومی دعوتنامه',
    group: 'invitations_rsvp',
    groupLabelFa: 'دعوتنامه، رسانه و مهمانان',
    deletionPolicy: 'ON DELETE CASCADE',
    descriptionFa: 'ثبت بازدیدهای کل و یکتای روزانه با هش ناشناس بدون ذخیره اطلاعات شخصی غیرضروری.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه بازدید' },
      {
        name: 'invitation_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES invitations(id)',
        descriptionFa: 'دعوتنامه بازدیدشده',
      },
      {
        name: 'visitor_fingerprint_hash',
        type: 'CHAR(64)',
        constraints: 'NOT NULL',
        descriptionFa: 'هش ناشناس روزانه بازدیدکننده',
      },
      {
        name: 'is_unique_daily',
        type: 'BOOLEAN',
        constraints: 'NOT NULL DEFAULT TRUE',
        descriptionFa: 'آیا بازدید یکتای روزانه است؟',
      },
      {
        name: 'device_type',
        type: 'VARCHAR(20)',
        constraints: 'NOT NULL',
        descriptionFa: 'نوع دستگاه (MOBILE, DESKTOP)',
      },
      {
        name: 'viewed_at',
        type: 'TIMESTAMPTZ',
        constraints: 'NOT NULL DEFAULT NOW()',
        descriptionFa: 'زمان بازدید',
      },
    ],
    indexes: ['idx_views_invitation_date(invitation_id, viewed_at)'],
    foreignKeys: ['invitation_id -> invitations.id (ON DELETE CASCADE)'],
  },
  {
    tableName: 'invitation_guests',
    titleFa: 'فهرست مهمانان تعریفشده توسط میزبان',
    group: 'invitations_rsvp',
    groupLabelFa: 'دعوتنامه، رسانه و مهمانان',
    deletionPolicy: 'ON DELETE CASCADE',
    descriptionFa:
      'مدیریت فهرست مهمانان اختصاصی و سقف همراهان مجاز برای هر مهمان (محرمانه و فقط قابلمشاهده توسط میزبان).',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه مهمان' },
      {
        name: 'invitation_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES invitations(id)',
        descriptionFa: 'دعوتنامه مرتبط',
      },
      {
        name: 'full_name',
        type: 'VARCHAR(120)',
        constraints: 'NOT NULL',
        descriptionFa: 'نام مهمان / خانواده',
      },
      {
        name: 'phone_number',
        type: 'VARCHAR(15)',
        constraints: 'NULL',
        descriptionFa: 'شماره تماس مهمان (محرمانه)',
      },
      {
        name: 'allowed_companions',
        type: 'SMALLINT',
        constraints: 'NOT NULL DEFAULT 2',
        descriptionFa: 'سقف همراه مجاز',
      },
    ],
    indexes: ['idx_guests_invitation(invitation_id)'],
    foreignKeys: ['invitation_id -> invitations.id (ON DELETE CASCADE)'],
  },
  {
    tableName: 'rsvp_responses',
    titleFa: 'پاسخهای حضور مهمانان (RSVP)',
    group: 'invitations_rsvp',
    groupLabelFa: 'دعوتنامه، رسانه و مهمانان',
    deletionPolicy: 'ON DELETE CASCADE',
    descriptionFa:
      'ثبت پاسخ مهمانان (حضور دارم / حضور ندارم، تعداد همراهان و پیام تبریک) با قید جلوگیری از ثبت پاسخ تکراری.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه پاسخ' },
      {
        name: 'invitation_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES invitations(id)',
        descriptionFa: 'دعوتنامه مرتبط',
      },
      {
        name: 'guest_id',
        type: 'UUID',
        constraints: 'NULL REFERENCES invitation_guests(id)',
        descriptionFa: 'اتصال اختیاری به مهمان',
      },
      {
        name: 'respondent_name',
        type: 'VARCHAR(120)',
        constraints: 'NOT NULL',
        descriptionFa: 'نام ثبتکننده پاسخ',
      },
      {
        name: 'respondent_phone_hash',
        type: 'CHAR(64)',
        constraints: 'NULL',
        descriptionFa: 'هش شماره/نشست جهت منع ثبت تکراری',
      },
      {
        name: 'attendance_status',
        type: 'VARCHAR(20)',
        constraints: 'NOT NULL',
        descriptionFa: 'وضعیت (ATTENDING, NOT_ATTENDING)',
      },
      {
        name: 'companions_count',
        type: 'SMALLINT',
        constraints: 'NOT NULL DEFAULT 0',
        descriptionFa: 'تعداد همراهان',
      },
      {
        name: 'guest_message',
        type: 'VARCHAR(500)',
        constraints: 'NULL',
        descriptionFa: 'پیام مهمان برای میزبان',
      },
    ],
    indexes: [
      'UNIQUE(invitation_id, respondent_phone_hash)',
      'idx_rsvp_invitation_status(invitation_id, attendance_status)',
    ],
    foreignKeys: [
      'invitation_id -> invitations.id (ON DELETE CASCADE)',
      'guest_id -> invitation_guests.id (ON DELETE SET NULL)',
    ],
  },
  {
    tableName: 'coupons',
    titleFa: 'کدهای تخفیف و کمپینها',
    group: 'orders_payments',
    groupLabelFa: 'سفارشها، پرداخت و تخفیف',
    deletionPolicy: 'ON DELETE RESTRICT',
    descriptionFa: 'تعریف کدهای تخفیف درصدی و مبلغ ثابت با سقف تعداد استفاده و بازه زمانی اعتبار.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه کوپن' },
      {
        name: 'code',
        type: 'VARCHAR(40)',
        constraints: 'UNIQUE NOT NULL',
        descriptionFa: 'کد تخفیف (مثلاً BAHAR20)',
      },
      {
        name: 'discount_type',
        type: 'VARCHAR(15)',
        constraints: 'NOT NULL',
        descriptionFa: 'نوع (PERCENTAGE, FIXED_TOMAN)',
      },
      {
        name: 'discount_value',
        type: 'INTEGER',
        constraints: 'NOT NULL CHECK (discount_value > 0)',
        descriptionFa: 'مقدار تخفیف',
      },
      {
        name: 'max_discount_toman',
        type: 'INTEGER',
        constraints: 'NULL',
        descriptionFa: 'سقف تخفیف به تومان',
      },
      {
        name: 'min_order_toman',
        type: 'INTEGER',
        constraints: 'NOT NULL DEFAULT 0',
        descriptionFa: 'حداقل مبلغ سفارش',
      },
      {
        name: 'usage_limit_total',
        type: 'INTEGER',
        constraints: 'NULL',
        descriptionFa: 'سقف کل دفعات مجاز',
      },
      {
        name: 'used_count',
        type: 'INTEGER',
        constraints: 'NOT NULL DEFAULT 0',
        descriptionFa: 'تعداد استفادهشده',
      },
      {
        name: 'expires_at',
        type: 'TIMESTAMPTZ',
        constraints: 'NOT NULL',
        descriptionFa: 'تاریخ انقضا',
      },
    ],
    indexes: ['UNIQUE(code)'],
    foreignKeys: [],
  },
  {
    tableName: 'orders',
    titleFa: 'سفارشهای خرید دعوتنامه',
    group: 'orders_payments',
    groupLabelFa: 'سفارشها، پرداخت و تخفیف',
    deletionPolicy: 'ON DELETE RESTRICT (غیرقابل حذف)',
    descriptionFa:
      'ثبت سفارش با قیمت محاسبهشده در سمت سرور و کلید یکتایی (Idempotency Key) جهت جلوگیری از سفارش تکراری.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه سفارش' },
      {
        name: 'order_number',
        type: 'VARCHAR(30)',
        constraints: 'UNIQUE NOT NULL',
        descriptionFa: 'شماره فاکتور (INV-1405-xxxxx)',
      },
      {
        name: 'user_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES users(id)',
        descriptionFa: 'کاربر خریدار',
      },
      {
        name: 'invitation_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES invitations(id)',
        descriptionFa: 'دعوتنامه مرتبط',
      },
      {
        name: 'coupon_id',
        type: 'UUID',
        constraints: 'NULL REFERENCES coupons(id)',
        descriptionFa: 'کوپن تخفیف',
      },
      {
        name: 'status',
        type: 'VARCHAR(25)',
        constraints: "NOT NULL DEFAULT 'PENDING'",
        descriptionFa: 'وضعیت (PENDING, PAID, FAILED, CANCELED)',
      },
      {
        name: 'subtotal_toman',
        type: 'INTEGER',
        constraints: 'NOT NULL CHECK (subtotal_toman >= 0)',
        descriptionFa: 'مبلغ پایه به تومان',
      },
      {
        name: 'discount_toman',
        type: 'INTEGER',
        constraints: 'NOT NULL DEFAULT 0',
        descriptionFa: 'مبلغ تخفیف به تومان',
      },
      {
        name: 'final_amount_toman',
        type: 'INTEGER',
        constraints: 'NOT NULL CHECK (final_amount_toman >= 0)',
        descriptionFa: 'مبلغ قابل پرداخت نهایی',
      },
      {
        name: 'idempotency_key',
        type: 'VARCHAR(80)',
        constraints: 'UNIQUE NOT NULL',
        descriptionFa: 'کلید منع ثبت تکراری',
      },
    ],
    indexes: [
      'UNIQUE(order_number)',
      'UNIQUE(idempotency_key)',
      'idx_orders_user_status(user_id, status)',
    ],
    foreignKeys: [
      'user_id -> users.id (ON DELETE RESTRICT)',
      'invitation_id -> invitations.id (ON DELETE RESTRICT)',
      'coupon_id -> coupons.id (ON DELETE RESTRICT)',
    ],
  },
  {
    tableName: 'order_items',
    titleFa: 'اقلام سفارش',
    group: 'orders_payments',
    groupLabelFa: 'سفارشها، پرداخت و تخفیف',
    deletionPolicy: 'ON DELETE CASCADE',
    descriptionFa: 'جزئیات ردیفهای فاکتور برای هر سفارش.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه ردیف سفارش' },
      {
        name: 'order_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES orders(id)',
        descriptionFa: 'سفارش والد',
      },
      {
        name: 'invitation_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES invitations(id)',
        descriptionFa: 'دعوتنامه مرتبط',
      },
      {
        name: 'title_fa',
        type: 'VARCHAR(200)',
        constraints: 'NOT NULL',
        descriptionFa: 'شرح آیتم فاکتور',
      },
      {
        name: 'unit_price_toman',
        type: 'INTEGER',
        constraints: 'NOT NULL',
        descriptionFa: 'قیمت واحد (تومان)',
      },
      {
        name: 'line_total_toman',
        type: 'INTEGER',
        constraints: 'NOT NULL',
        descriptionFa: 'مبلغ کل ردیف (تومان)',
      },
    ],
    indexes: ['idx_order_items_order(order_id)'],
    foreignKeys: [
      'order_id -> orders.id (ON DELETE CASCADE)',
      'invitation_id -> invitations.id (ON DELETE RESTRICT)',
    ],
  },
  {
    tableName: 'coupon_usages',
    titleFa: 'سوابق مصرف کدهای تخفیف',
    group: 'orders_payments',
    groupLabelFa: 'سفارشها، پرداخت و تخفیف',
    deletionPolicy: 'ON DELETE RESTRICT',
    descriptionFa:
      'ردیابی دقیق استفاده هر کاربر از کدهای تخفیف برای جلوگیری از مصرف بیش از سقف مجاز.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه رکورد مصرف' },
      {
        name: 'coupon_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES coupons(id)',
        descriptionFa: 'کوپن مرتبط',
      },
      {
        name: 'user_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES users(id)',
        descriptionFa: 'کاربر استفادهکننده',
      },
      {
        name: 'order_id',
        type: 'UUID',
        constraints: 'UNIQUE NOT NULL REFERENCES orders(id)',
        descriptionFa: 'سفارش مرتبط',
      },
      {
        name: 'discount_applied_toman',
        type: 'INTEGER',
        constraints: 'NOT NULL',
        descriptionFa: 'مبلغ تخفیف اعمالشده',
      },
    ],
    indexes: ['UNIQUE(order_id)', 'idx_coupon_usages_user(coupon_id, user_id)'],
    foreignKeys: [
      'coupon_id -> coupons.id (ON DELETE RESTRICT)',
      'user_id -> users.id (ON DELETE RESTRICT)',
      'order_id -> orders.id (ON DELETE CASCADE)',
    ],
  },
  {
    tableName: 'payments',
    titleFa: 'تراکنشهای درگاه پرداخت',
    group: 'orders_payments',
    groupLabelFa: 'سفارشها، پرداخت و تخفیف',
    deletionPolicy: 'ON DELETE RESTRICT (غیرقابل حذف)',
    descriptionFa:
      'نگهداری اطلاعات تراکنش بانکی، شناسه Authority، کد رهگیری RefID و وضعیت تایید سمت سرور.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه تراکنش' },
      {
        name: 'order_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES orders(id)',
        descriptionFa: 'سفارش مرتبط',
      },
      {
        name: 'user_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES users(id)',
        descriptionFa: 'کاربر پرداختکننده',
      },
      {
        name: 'gateway_provider',
        type: 'VARCHAR(30)',
        constraints: 'NOT NULL',
        descriptionFa: 'نام درگاه (ZARINPAL, ZIBAL, MOCK_SANDBOX)',
      },
      {
        name: 'authority_token',
        type: 'VARCHAR(120)',
        constraints: 'UNIQUE NOT NULL',
        descriptionFa: 'توکن ارجاع درگاه',
      },
      {
        name: 'amount_toman',
        type: 'INTEGER',
        constraints: 'NOT NULL CHECK (amount_toman > 0)',
        descriptionFa: 'مبلغ تراکنش به تومان',
      },
      {
        name: 'amount_rial',
        type: 'BIGINT',
        constraints: 'NOT NULL CHECK (amount_rial = amount_toman * 10)',
        descriptionFa: 'مبلغ ارسالی به درگاه به ریال',
      },
      {
        name: 'status',
        type: 'VARCHAR(25)',
        constraints: "NOT NULL DEFAULT 'INITIATED'",
        descriptionFa: 'وضعیت (INITIATED, VERIFIED, FAILED)',
      },
      {
        name: 'reference_id',
        type: 'VARCHAR(100)',
        constraints: 'NULL',
        descriptionFa: 'کد رهگیری بانکی پس از تایید سرور',
      },
    ],
    indexes: [
      'UNIQUE(authority_token)',
      'idx_payments_order(order_id)',
      'idx_payments_ref(reference_id)',
    ],
    foreignKeys: [
      'order_id -> orders.id (ON DELETE RESTRICT)',
      'user_id -> users.id (ON DELETE RESTRICT)',
    ],
  },
  {
    tableName: 'payment_events',
    titleFa: 'لاگ رویدادها و Callbackهای درگاه',
    group: 'orders_payments',
    groupLabelFa: 'سفارشها، پرداخت و تخفیف',
    deletionPolicy: 'ON DELETE RESTRICT (تغییرناپذیر)',
    descriptionFa:
      'ثبت کامل تمام رویدادهای ارتباط با درگاه پرداخت جهت ممیزی امنیتی و کشف Callbackهای تکراری یا جعلی.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه رویداد' },
      {
        name: 'payment_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES payments(id)',
        descriptionFa: 'تراکنش مرتبط',
      },
      {
        name: 'event_type',
        type: 'VARCHAR(40)',
        constraints: 'NOT NULL',
        descriptionFa:
          'نوع رویداد (TOKEN_REQUESTED, CALLBACK_RECEIVED, VERIFY_SUCCESS, REPLAY_BLOCKED)',
      },
      {
        name: 'raw_payload_json',
        type: 'JSONB',
        constraints: 'NOT NULL',
        descriptionFa: 'جزئیات پاسخ درگاه',
      },
      {
        name: 'source_ip',
        type: 'VARCHAR(45)',
        constraints: 'NULL',
        descriptionFa: 'آدرس IP درخواستدهنده',
      },
      {
        name: 'created_at',
        type: 'TIMESTAMPTZ',
        constraints: 'NOT NULL DEFAULT NOW()',
        descriptionFa: 'زمان ثبت',
      },
    ],
    indexes: ['idx_payment_events_payment(payment_id, created_at)'],
    foreignKeys: ['payment_id -> payments.id (ON DELETE RESTRICT)'],
  },
  {
    tableName: 'admin_logs',
    titleFa: 'لاگ ممیزی عملیات مدیران (Audit Logs)',
    group: 'admin_system',
    groupLabelFa: 'مدیریت سیستم و ممیزی',
    deletionPolicy: 'ON DELETE RESTRICT (تغییرناپذیر)',
    descriptionFa:
      'ثبت دقیق تمامی تغییرات حساس انجامشده توسط مدیران شامل تغییر قیمت پایه، ویرایش قالب و مسدودسازی کاربر.',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', descriptionFa: 'شناسه لاگ' },
      {
        name: 'actor_user_id',
        type: 'UUID',
        constraints: 'NOT NULL REFERENCES users(id)',
        descriptionFa: 'مدیر اقدامکننده',
      },
      {
        name: 'action',
        type: 'VARCHAR(80)',
        constraints: 'NOT NULL',
        descriptionFa: 'نام عملیات (PRICE_BASE_UPDATED, ...)',
      },
      {
        name: 'target_entity',
        type: 'VARCHAR(50)',
        constraints: 'NOT NULL',
        descriptionFa: 'جدول هدف',
      },
      {
        name: 'target_id',
        type: 'VARCHAR(80)',
        constraints: 'NOT NULL',
        descriptionFa: 'شناسه رکورد هدف',
      },
      {
        name: 'before_state_json',
        type: 'JSONB',
        constraints: 'NULL',
        descriptionFa: 'مقدار قبلی',
      },
      { name: 'after_state_json', type: 'JSONB', constraints: 'NULL', descriptionFa: 'مقدار جدید' },
      {
        name: 'created_at',
        type: 'TIMESTAMPTZ',
        constraints: 'NOT NULL DEFAULT NOW()',
        descriptionFa: 'زمان ثبت',
      },
    ],
    indexes: [
      'idx_admin_logs_actor(actor_user_id, created_at)',
      'idx_admin_logs_target(target_entity, target_id)',
    ],
    foreignKeys: ['actor_user_id -> users.id (ON DELETE RESTRICT)'],
  },
  {
    tableName: 'system_settings',
    titleFa: 'تنظیمات کلان و قیمت پایه پلتفرم',
    group: 'admin_system',
    groupLabelFa: 'مدیریت سیستم و ممیزی',
    deletionPolicy: 'ON DELETE RESTRICT',
    descriptionFa:
      'نگهداری تنظیمات پویا از جمله قیمت پایه هر دعوتنامه (پیشفرض ۵۰٬۰۰۰ تومان) با قابلیت ویرایش از پنل مدیریت.',
    columns: [
      {
        name: 'key',
        type: 'VARCHAR(80)',
        constraints: 'PRIMARY KEY',
        descriptionFa: 'کلید تنظیم (base_invitation_price_toman)',
      },
      {
        name: 'value_json',
        type: 'JSONB',
        constraints: 'NOT NULL',
        descriptionFa: 'مقدار تنظیم بهصورت JSON',
      },
      {
        name: 'description_fa',
        type: 'VARCHAR(250)',
        constraints: 'NOT NULL',
        descriptionFa: 'توضیح فارسی تنظیم',
      },
      {
        name: 'updated_by',
        type: 'UUID',
        constraints: 'NULL REFERENCES users(id)',
        descriptionFa: 'آخرین مدیر ویرایشگر',
      },
      {
        name: 'updated_at',
        type: 'TIMESTAMPTZ',
        constraints: 'NOT NULL DEFAULT NOW()',
        descriptionFa: 'زمان آخرین ویرایش',
      },
    ],
    indexes: ['PRIMARY KEY(key)'],
    foreignKeys: ['updated_by -> users.id (ON DELETE SET NULL)'],
  },
];
