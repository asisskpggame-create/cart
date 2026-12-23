import { ownsMedia } from './media-owner.ts';
import { readEventDetails, legacyEventDetails } from '../../../modules/template-engine/event-details.ts';
import { eq, desc, and, sql, inArray } from 'drizzle-orm';
import { db } from '../../db/client.ts';
import {
  users,
  templateCategories,
  templates,
  templateVersions,
  mediaAssets,
  events,
  guests,
  invitationTokens,
  rsvpResponses,
  orders,
  subscriptions,
  coupons,
  platformSettings,
  auditLogs,
} from '../../db/schema.ts';
import {
  CanvasElementSchemaZod,
  AudioConfigurationSchemaZod,
  OpeningSceneSequenceSchemaZod,
  INITIAL_MASTER_TEMPLATES,
  validateTemplateSchema,
} from '../../../modules/template-engine/template-schema.ts';

let isSeeded = false;

export async function ensureInviteDatabaseSeeded(): Promise<void> {
  if (isSeeded) return;
  try {
    const existingTemplates = await db.select().from(templates).limit(1);
    if (existingTemplates.length > 0) {
      isSeeded = true;
      return;
    }

    // 1. Seed Users (Admin + Creator) matching src/server/db/schema.ts
    const [adminUser] = await db
      .insert(users)
      .values({
        uid: 'seed_admin_uid_001',
        email: 'admin@invite-luxury.ir',
        fullName: 'سهراب سپهری (مدیر ارشد پلتفرم)',
        phoneNumber: '09121112233',
        role: 'SUPER_ADMIN',
        status: 'ACTIVE',
        subscriptionPlan: 'STUDIO_AGENCY',
      })
      .onConflictDoNothing()
      .returning();

    const [hostUser] = await db
      .insert(users)
      .values({
        uid: 'seed_host_uid_002',
        email: 'dorsa.kaveh@invite-luxury.ir',
        fullName: 'درسا و کاوه (میزبان عروسی سلطنتی)',
        phoneNumber: '09123334455',
        role: 'USER',
        status: 'ACTIVE',
        subscriptionPlan: 'ATELIER_PRO',
      })
      .onConflictDoNothing()
      .returning();

    const adminUid = adminUser?.uid || 'seed_admin_uid_001';
    const adminEmail = adminUser?.email || 'admin@invite-luxury.ir';
    const hostUid = hostUser?.uid || 'seed_host_uid_002';

    // 2. Seed Template Categories
    await db
      .insert(templateCategories)
      .values([
        {
          slug: 'wedding',
          nameFa: 'عروسی سلطنتی و کلاسیک ایرانی',
          nameEn: 'Royal Persian Wedding',
          nameAr: 'حفل زفاف ملكي فارسي',
          descriptionFa:
            'طراحی‌های فاخر با تذهیب زرین، تایپوگرافی نستعلیق و پالت عاجی و طلایی شامپاینی',
          sortOrder: 1,
          isActive: true,
        },
        {
          slug: 'minimal',
          nameFa: 'عروسی مینیمال اروپایی',
          nameEn: 'Minimal Editorial Wedding',
          nameAr: 'زفاف مينيمالي أنيق',
          descriptionFa: 'چیدمان‌های خلوت مجله‌ای با فضای سفید سخاوتمندانه و تایپوگرافی مدرن',
          sortOrder: 2,
          isActive: true,
        },
        {
          slug: 'emerald-luxury',
          nameFa: 'مراسم لوکس زمردی و نامزدی',
          nameEn: 'Emerald Luxury & Gala',
          nameAr: 'حفلات الزمرد الفاخرة',
          descriptionFa: 'ترکیب باشکوه سبز زمردی تیره (#1E4D3B) و طلایی شامپاینی برای شب‌های مجلل',
          sortOrder: 3,
          isActive: true,
        },
        {
          slug: 'floral-romantic',
          nameFa: 'عاشقانه و گل‌آرایی آبرنگی',
          nameEn: 'Floral Romantic Garden',
          nameAr: 'حديقة الزهور الرومانسية',
          descriptionFa: 'طرح‌های لطیف باغ رز، شکوفه‌های بهاری و پاکت‌های موم‌دار دست‌ساز',
          sortOrder: 4,
          isActive: true,
        },
        {
          slug: 'birthday',
          nameFa: 'تولد و سالگرد مدرن اختصاصی',
          nameEn: 'Modern Soirée & Milestone',
          nameAr: 'أعياد ميلاد واحتفالات خاصة',
          descriptionFa: 'دعوت‌نامه‌های شبانه و مدرن برای جشن‌های تولد و سالگردهای خاص',
          sortOrder: 5,
          isActive: true,
        },
      ])
      .onConflictDoNothing();

    // 3. Seed the 5 Validated Master Templates & Template Versions
    for (const masterTpl of INITIAL_MASTER_TEMPLATES) {
      const validation = validateTemplateSchema(masterTpl);
      const validSchema = validation.valid && validation.data ? validation.data : masterTpl;

      const [insertedTpl] = await db
        .insert(templates)
        .values({
          slug: validSchema.slug,
          categorySlug: validSchema.categorySlug,
          titleFa: validSchema.localizedMeta.fa.title,
          titleEn: validSchema.localizedMeta.en.title,
          titleAr: validSchema.localizedMeta.ar.title,
          priceToman: validSchema.priceToman,
          priceUsd: validSchema.priceUsd,
          isFree: validSchema.isFree,
          status: validSchema.status,
          currentVersion: validSchema.versionNumber,
          openingSceneType: validSchema.openingSequence.envelopeStyle,
          primaryColorHex: validSchema.palette.accentGoldHex,
          accentColorHex: validSchema.palette.accentSecondaryHex,
          backgroundColorHex: validSchema.palette.backgroundHex,
          schemaJson: JSON.stringify(validSchema),
        })
        .onConflictDoNothing()
        .returning();

      if (insertedTpl) {
        await db.insert(templateVersions).values({
          templateId: insertedTpl.id,
          versionNumber: validSchema.versionNumber,
          changelog: 'نسخه اولیه استاندارد موتور قالب با اعتبارسنجی Zod',
          schemaSnapshotJson: JSON.stringify(validSchema),
          createdByUid: adminUid,
        });
      }
    }

    // 4. Seed Media Assets (Music, Sound Effects, Fonts, Ornamental Assets)
    await db
      .insert(mediaAssets)
      .values([
        {
          assetType: 'MUSIC',
          slug: 'persian-santoor-serenade',
          titleFa: 'سپیده‌دم · سازهای زهی شبیه‌سازی‌شده',
          titleEn: 'Dawn — original instrumental',
          category: 'Iranian Classical',
          durationSeconds: 104,
          synthPresetJson: JSON.stringify({ bpm: 68, key: 'D Minor', defaultVolume: 0.75 }),
          isActive: true,
        },
        {
          assetType: 'MUSIC',
          slug: 'ambient-champagne-piano',
          titleFa: 'عاج · ملودی آرام',
          titleEn: 'Ivory — original instrumental',
          category: 'Modern Minimal',
          durationSeconds: 123,
          synthPresetJson: JSON.stringify({ bpm: 74, key: 'C Major', defaultVolume: 0.7 }),
          isActive: true,
        },
        {
          assetType: 'SFX',
          slug: 'sfx-wax-seal-crack',
          titleFa: 'صدای شکستن مُهر موم طلایی (3D Wax Seal Crack)',
          titleEn: 'Luxury Wax Seal Crisp Fracture',
          category: 'Envelope Interaction',
          durationSeconds: 1,
          synthPresetJson: JSON.stringify({ triggerScene: 'SCENE_2_WAX_SEAL_BREAKING' }),
          isActive: true,
        },
        {
          assetType: 'SFX',
          slug: 'sfx-envelope-flap-rustle',
          titleFa: 'خش‌خش کاغذ کتان سلطنتی (Cotton Paper Rustle)',
          titleEn: 'Cotton Envelope Flap Rustle',
          category: 'Paper Interaction',
          durationSeconds: 1,
          synthPresetJson: JSON.stringify({ triggerScene: 'SCENE_3_FLAP_OPENING' }),
          isActive: true,
        },
        {
          assetType: 'FONT',
          slug: 'font-vazirmatn-variable',
          titleFa: 'فونت وزیرمتن (Vazirmatn Variable — Persian & Arabic)',
          titleEn: 'Vazirmatn Variable Persian/Arabic',
          category: 'Persian Typography',
          durationSeconds: 0,
          synthPresetJson: JSON.stringify({ script: 'Persian/Arabic', rtl: true }),
          isActive: true,
        },
        {
          assetType: 'FONT',
          slug: 'font-cormorant-garamond',
          titleFa: 'فونت Cormorant Garamond (Luxury Editorial Serif)',
          titleEn: 'Cormorant Garamond Luxury Serif',
          category: 'Latin Typography',
          durationSeconds: 0,
          synthPresetJson: JSON.stringify({ script: 'Latin', rtl: false }),
          isActive: true,
        },
        {
          assetType: 'ASSET',
          slug: 'asset-royal-gold-arch',
          titleFa: 'کادر اسلیمی و طاق زرکوب ایرانی',
          titleEn: 'Royal Persian Gold Foil Arch',
          category: 'Ornamental Vector',
          durationSeconds: 0,
          synthPresetJson: JSON.stringify({ borderStyle: 'PERSIAN_ARCH' }),
          isActive: true,
        },
      ])
      .onConflictDoNothing();

    // 5. Seed Initial Luxury Event (User Project Instance)
    const allTplRows = await db.select().from(templates);
    const royalTemplate = allTplRows[0];
    const royalSchema = INITIAL_MASTER_TEMPLATES[0];

    const [seededEvent] = await db
      .insert(events)
      .values({
        ownerUid: hostUid,
        templateId: royalTemplate.id,
        slug: 'royal-niavaran-1405',
        titleFa: 'آیین پیوند درسا و کاوه — عمارت باغ فردوس نیاوران',
        titleEn: 'Royal Wedding of Dorsa & Kaveh — Niavaran Gardens',
        hostsHeadlineFa: 'درسا فرهمند و کاوه نیاوران',
        hostsHeadlineEn: 'Dorsa Farahmand & Kaveh Niavaran',
        eventDateJalali: 'پنج‌شنبه ۲۴ اردیبهشت ۱۴۰۵',
        eventDateIso: '2026-05-14T19:30:00.000Z',
        eventTimeText: 'ساعت ۱۹:۳۰ الی ۲۳:۳۰',
        venueTitleFa: 'عمارت تاریخی باغ فردوس نیاوران، تالار آینه',
        venueAddressFa: 'تهران، خیابان ولیعصر، نرسیده به میدان تجریش، عمارت باغ فردوس',
        latitude: '35.8026',
        longitude: '51.4258',
        status: 'PUBLISHED',
        openingSceneConfigJson: JSON.stringify(royalSchema.openingSequence),
        audioConfigJson: JSON.stringify(royalSchema.audioConfig),
        canvasStateJson: JSON.stringify({
          version: 1,
          canvasWidth: royalSchema.canvasWidth,
          canvasHeight: royalSchema.canvasHeight,
          elements: royalSchema.elements,
        }),
        versionHistoryJson: JSON.stringify([
          {
            versionId: 'v_init_1',
            label: 'ایجاد اولیه از قالب عروسی سلطنتی ایرانی',
            savedAt: new Date().toISOString(),
          },
        ]),
        viewsCount: 148,
      })
      .onConflictDoNothing()
      .returning();

    if (seededEvent) {
      // 6. Seed Private Guests & Unique Invitation Tokens (Never expose private guest list publicly!)
      const [guest1, guest2, guest3] = await db
        .insert(guests)
        .values([
          {
            eventId: seededEvent.id,
            fullName: 'جناب آقای دکتر سهراب سپهری و بانو',
            salutationFa: 'حضور گرامی جناب آقای دکتر سهراب سپهری و خانواده محترم',
            phoneOrEmail: '09121002030',
            maxCompanions: 4,
            vipTag: 'VIP_ROYAL',
          },
          {
            eventId: seededEvent.id,
            fullName: 'سرکار خانم آناهیتا رادمهر',
            salutationFa: 'دیدارتان مایه شادمانی ماست، سرکار خانم آناهیتا رادمهر عزیز',
            phoneOrEmail: '09124005060',
            maxCompanions: 2,
            vipTag: 'VIP',
          },
          {
            eventId: seededEvent.id,
            fullName: 'جناب آقای مهندس امیرحسین تابش',
            salutationFa: 'مقدم فرخنده جناب آقای مهندس امیرحسین تابش گرامی',
            phoneOrEmail: '09127008090',
            maxCompanions: 3,
            vipTag: 'STANDARD',
          },
        ])
        .returning();

      await db
        .insert(invitationTokens)
        .values([
          {
            eventId: seededEvent.id,
            guestId: guest1.id,
            token: 'inv_tok_sepehri',
            openedCount: 5,
            lastOpenedAt: new Date(),
            isRevoked: false,
          },
          {
            eventId: seededEvent.id,
            guestId: guest2.id,
            token: 'inv_tok_radmehr',
            openedCount: 2,
            lastOpenedAt: new Date(),
            isRevoked: false,
          },
          {
            eventId: seededEvent.id,
            guestId: guest3.id,
            token: 'inv_tok_tabesh',
            openedCount: 0,
            isRevoked: false,
          },
        ])
        .onConflictDoNothing();

      // 7. Seed Initial RSVP Responses
      await db.insert(rsvpResponses).values([
        {
          eventId: seededEvent.id,
          guestId: guest1.id,
          invitationToken: 'inv_tok_sepehri',
          guestName: 'دکتر سهراب سپهری و بانو',
          attendanceStatus: 'ATTENDING',
          guestCount: 2,
          dietaryOrCustomAnswer: 'پذیرایی کامل سلطنتی (معمول) | رزرو پارکینگ VIP',
          messageToHosts: 'با آرزوی خوشبختی ابدی و روزگاری پر از مهر برای درسا و کاوه عزیز.',
        },
        {
          eventId: seededEvent.id,
          guestId: guest2.id,
          invitationToken: 'inv_tok_radmehr',
          guestName: 'آناهیتا رادمهر',
          attendanceStatus: 'ATTENDING',
          guestCount: 2,
          dietaryOrCustomAnswer: 'منوی گیاه‌خواری (Vegetarian) | رزرو پارکینگ VIP',
          messageToHosts: 'بی‌صبرانه منتظر دیدار شما در این شب رویایی هستم!',
        },
      ]);

      // 8. Seed Orders, Subscriptions, Coupons, Platform Settings, and Audit Logs
      await db
        .insert(orders)
        .values([
          {
            orderNumber: 'INV-1405-8841',
            ownerUid: hostUid,
            eventId: seededEvent.id,
            planOrItemTitle: 'قالب عروسی سلطنتی ایرانی — پکیج کامل',
            baseAmountToman: 50000,
            discountAmountToman: 0,
            finalAmountToman: 50000,
            couponCode: '',
            status: 'PAID',
            gatewayProvider: 'ZARINPAL',
            gatewayRefId: 'ZP_9948271645',
          },
          {
            orderNumber: 'INV-1405-8842',
            ownerUid: adminUid,
            eventId: seededEvent.id,
            planOrItemTitle: 'قالب زمردی مجلل — با کد تخفیف INVITE20',
            baseAmountToman: 95000,
            discountAmountToman: 19000,
            finalAmountToman: 76000,
            couponCode: 'INVITE20',
            status: 'PAID',
            gatewayProvider: 'ZIBAL',
            gatewayRefId: 'ZB_773190442',
          },
        ])
        .onConflictDoNothing();
    }

    await db.insert(subscriptions).values([
      {
        ownerUid: hostUid,
        tierCode: 'ATELIER_PRO',
        titleFa: 'اشتراک میزبان سلطنتی (پشتیبانی از توکن اختصاصی مهمان و استودیوی ۳بعدی)',
        priceMonthlyToman: 250000,
        status: 'ACTIVE',
        renewsAtIso: new Date(Date.now() + 365 * 86400000).toISOString(),
      },
      {
        ownerUid: adminUid,
        tierCode: 'STUDIO_AGENCY',
        titleFa: 'اشتراک آتلیه و تشریفات مجالس (نامحدود)',
        priceMonthlyToman: 1450000,
        status: 'ACTIVE',
        renewsAtIso: new Date(Date.now() + 365 * 86400000).toISOString(),
      },
    ]);

    await db
      .insert(coupons)
      .values([
        {
          code: 'INVITE20',
          discountType: 'PERCENTAGE',
          discountValue: 20,
          maxUses: 200,
          usedCount: 14,
          isActive: true,
          expiresAtIso: new Date(Date.now() + 90 * 86400000).toISOString(),
        },
        {
          code: 'ROYAL50',
          discountType: 'PERCENTAGE',
          discountValue: 50,
          maxUses: 50,
          usedCount: 8,
          isActive: true,
          expiresAtIso: new Date(Date.now() + 90 * 86400000).toISOString(),
        },
      ])
      .onConflictDoNothing();

    await db
      .insert(platformSettings)
      .values([
        {
          settingKey: 'base_invitation_price_toman',
          settingValue: JSON.stringify({ value: 50000, currency: 'TOMAN', usdEquivalent: 29 }),
          labelFa: 'قیمت پایه هر دعوت‌نامه دیجیتال در بازار ایران و بین‌الملل',
          category: 'PRICING',
        },
        {
          settingKey: 'supported_locales_and_rtl',
          settingValue: JSON.stringify({
            defaultLocale: 'fa',
            locales: ['fa', 'en', 'ar'],
            rtlLocales: ['fa', 'ar'],
          }),
          labelFa: 'پشتیبانی کامل چندزبانه و راست‌به‌چپ (RTL / LTR)',
          category: 'LOCALIZATION',
        },
      ])
      .onConflictDoNothing();

    await db.insert(auditLogs).values([
      {
        actorUid: adminUid,
        actorEmail: adminEmail,
        actionCode: 'SEED_PLATFORM_TEMPLATES',
        targetEntity: 'templates',
        targetId: 'all_5_master_templates',
        detailsJson: JSON.stringify({
          count: 5,
          templates: INITIAL_MASTER_TEMPLATES.map((t) => t.slug),
        }),
      },
    ]);

    isSeeded = true;
  } catch (err) {
    console.error('Failed to seed invitation PostgreSQL database:', err);
  }
}

export const inviteService = {
  async getPublicBootstrapData() {
    await ensureInviteDatabaseSeeded();
    // Public catalog must never enumerate customer invitations, including published ones.
    // They are accessible by their dedicated share link; drafts remain owner-only.
    const [catRows, tplRows, assetRows, settingRows] = await Promise.all([
      db.select().from(templateCategories).where(eq(templateCategories.isActive, true)).orderBy(templateCategories.sortOrder),
      db.select().from(templates).where(eq(templates.status, 'PUBLISHED')).orderBy(desc(templates.updatedAt)),
      db.select().from(mediaAssets).where(eq(mediaAssets.isActive, true)).orderBy(desc(mediaAssets.createdAt)),
      db.select().from(platformSettings).where(inArray(platformSettings.settingKey, [
        'base_invitation_price_toman', 'supported_locales_and_rtl',
      ])),
    ]);
    const activeCategories = new Set(catRows.map(row => row.slug));

    return {
      categories: catRows,
      templates: tplRows.filter(row => activeCategories.has(row.categorySlug)),
      mediaAssets: assetRows,
      events: [], // Keep the legacy response shape without disclosing customer data.
      settings: settingRows,
    };
  },

  async getPublicInvitationBySlug(slug: string, invitationToken?: string) {
    await ensureInviteDatabaseSeeded();
    const eventRows = await db.select().from(events).where(eq(events.slug, slug)).limit(1);
    const allEvents = eventRows;
    const rawEvent = allEvents[0];
    if (!rawEvent || rawEvent.status !== 'PUBLISHED') {
      return null;
    }

    let personalizedGuest: {
      guestName: string;
      salutation: string;
      maxAllowedGuests: number;
      vipTier: string;
      token: string;
      tokenStatus: string;
    } | null = null;

    if (invitationToken) {
      const tokenRows = await db
        .select()
        .from(invitationTokens)
        .where(
          and(
            eq(invitationTokens.token, invitationToken),
            eq(invitationTokens.eventId, rawEvent.id),
            eq(invitationTokens.isRevoked, false)
          )
        )
        .limit(1);

      if (tokenRows.length > 0 && tokenRows[0].guestId) {
        const guestRows = await db
          .select()
          .from(guests)
          .where(eq(guests.id, tokenRows[0].guestId))
          .limit(1);

        if (guestRows.length > 0) {
          const g = guestRows[0];
          personalizedGuest = {
            guestName: g.fullName,
            salutation: g.salutationFa,
            maxAllowedGuests: g.maxCompanions,
            vipTier: g.vipTag,
            token: tokenRows[0].token,
            tokenStatus: tokenRows[0].isRevoked ? 'revoked' : 'active',
          };
        }
      }
    }

    // Fetch public RSVP summary statistics only (never expose private guest list!)
    const rsvpRows = await db
      .select()
      .from(rsvpResponses)
      .where(eq(rsvpResponses.eventId, rawEvent.id))
      .orderBy(desc(rsvpResponses.submittedAt));

    const attendingTotal = rsvpRows
      .filter((r) => r.attendanceStatus.toUpperCase() === 'ATTENDING')
      .reduce((acc, r) => acc + r.guestCount, 0);

    const canvas = JSON.parse(rawEvent.canvasStateJson);
    return {
      design: canvas.templateSlug
        ? {
            templateSlug: canvas.templateSlug,
            locale: canvas.locale,
            elements: CanvasElementSchemaZod.array().parse(canvas.elements),
            audioConfig: AudioConfigurationSchemaZod.parse(JSON.parse(rawEvent.audioConfigJson)),
            openingSequence: OpeningSceneSequenceSchemaZod.parse(
              JSON.parse(rawEvent.openingSceneConfigJson)
            ),
          }
        : null,
      event: {
        id: rawEvent.id,
        slug: rawEvent.slug,
        title: rawEvent.titleFa,
        ...readEventDetails(canvas.eventDetails, legacyEventDetails(rawEvent)),
        isPublished: rawEvent.status === 'PUBLISHED',
      },
      personalizedGuest,
      publicStats: {
        totalResponses: rsvpRows.length,
        attendingGuestsCount: attendingTotal,
      },
    };
  },

  async submitGuestRsvp(payload: {
    eventId: number;
    token?: string;
    respondentName: string;
    attendanceStatus: string;
    guestCount: number;
    dietaryNotes?: string;
    customAnswersJson?: Record<string, unknown>;
    messageToHosts?: string;
  }) {
    await ensureInviteDatabaseSeeded();
    const [event] = await db
      .select()
      .from(events)
      .where(and(eq(events.id, payload.eventId), eq(events.status, 'PUBLISHED')))
      .limit(1);
    if (!event) return null;
    let guestId: number | null = null;
    if (payload.token) {
      const [token] = await db
        .select()
        .from(invitationTokens)
        .where(
          and(
            eq(invitationTokens.token, payload.token),
            eq(invitationTokens.eventId, payload.eventId),
            eq(invitationTokens.isRevoked, false)
          )
        )
        .limit(1);
      if (!token) return null;
      const [guest] = await db
        .select()
        .from(guests)
        .where(and(eq(guests.id, token.guestId), eq(guests.eventId, payload.eventId)))
        .limit(1);
      if (
        !guest ||
        (payload.attendanceStatus !== 'declined' && payload.guestCount > guest.maxCompanions)
      )
        return null;
      guestId = guest.id;
    } else if (payload.attendanceStatus !== 'declined' && payload.guestCount > 4) return null;

    const normalizedStatus =
      payload.attendanceStatus.toLowerCase() === 'declined'
        ? 'NOT_ATTENDING'
        : payload.attendanceStatus.toLowerCase() === 'maybe'
          ? 'MAYBE'
          : 'ATTENDING';

    return db.transaction(async (tx) => {
      if (guestId !== null) {
        await tx.execute(
          sql`select pg_advisory_xact_lock(${payload.eventId}::int, ${guestId}::int)`
        );
        const [existing] = await tx
          .select()
          .from(rsvpResponses)
          .where(
            and(eq(rsvpResponses.eventId, payload.eventId), eq(rsvpResponses.guestId, guestId))
          )
          .limit(1);
        if (existing) return existing;
      }
      const [createdRsvp] = await tx
        .insert(rsvpResponses)
        .values({
          eventId: payload.eventId,
          guestId,
          invitationToken: payload.token || 'PUBLIC',
          guestName: payload.respondentName,
          attendanceStatus: normalizedStatus,
          guestCount: normalizedStatus === 'NOT_ATTENDING' ? 0 : Math.max(1, payload.guestCount),
          dietaryOrCustomAnswer:
            payload.dietaryNotes || JSON.stringify(payload.customAnswersJson ?? {}),
          messageToHosts: payload.messageToHosts ?? '',
        })
        .returning();

      return createdRsvp;
    });
  },

  async saveStudioProject(
    payload: {
      eventId?: number;
      templateId?: number;
      title?: string;
      hostNames?: string;
      eventDateDisplay?: string;
      venueName?: string;
      venueAddress?: string;
      locale?: string;
      envelopeStyle?: string;
      waxSealMonogram?: string;
      canvasStateJson: Record<string, unknown>;
      openingSceneConfigJson?: Record<string, unknown>;
      audioConfigJson?: Record<string, unknown>;
      versionLabel?: string;
    },
    ownerUid: string
  ) {
    await ensureInviteDatabaseSeeded();
    const existingRows = payload.eventId
      ? await db
          .select()
          .from(events)
          .where(and(eq(events.id, payload.eventId), eq(events.ownerUid, ownerUid)))
          .limit(1)
      : [];
    if (payload.eventId !== undefined && !existingRows.length) return null;

    const slug = payload.canvasStateJson.templateSlug;
    if (typeof slug !== 'string') return null;
    const [tpl] = await db
      .select()
      .from(templates)
      .where(and(eq(templates.slug, slug), eq(templates.status, 'PUBLISHED')));
    if (!tpl) return null;
    const elements = CanvasElementSchemaZod.array()
      .max(500)
      .safeParse(payload.canvasStateJson.elements);
    const audio = AudioConfigurationSchemaZod.safeParse(payload.audioConfigJson ?? {});
    const opening = OpeningSceneSequenceSchemaZod.safeParse(payload.openingSceneConfigJson);
    if (!elements.success || !audio.success || !opening.success) return null;
    const enteredDetails = readEventDetails(payload.canvasStateJson.eventDetails);
    const eventDateDisplay = enteredDetails.eventDateDisplay.trim() ? enteredDetails.eventDateDisplay : payload.eventDateDisplay;
    const hostNames = enteredDetails.hostNames.trim() ? enteredDetails.hostNames : payload.hostNames;
    const venueName = enteredDetails.venueName.trim() ? enteredDetails.venueName : payload.venueName;
    const venueAddress = enteredDetails.venueAddress.trim() ? enteredDetails.venueAddress : payload.venueAddress;
    const canvasStateJson = JSON.stringify({ ...payload.canvasStateJson, elements: elements.data,
      locale: ['fa','en','ar'].includes(String(payload.canvasStateJson.locale)) ? payload.canvasStateJson.locale : 'fa' });
    const legacy = new Set<string>();
    const prior = existingRows[0];
    if (prior) {
      legacy.add(JSON.parse(prior.audioConfigJson).customMusicUrl);
      for (const el of JSON.parse(prior.canvasStateJson).elements ?? []) legacy.add(el.imageUrl);
    }
    const urls = new Set<string>();
    if (audio.data.customMusicUrl) urls.add(audio.data.customMusicUrl);
    for (const el of elements.data)
      if (el.imageUrl) {
        if (!/\.(png|jpg)$/.test(el.imageUrl)) return null;
        urls.add(el.imageUrl);
      }
    for (const url of urls) if (!(await ownsMedia(url, ownerUid, legacy))) return null;
    // New envelope artwork always needs real ownership; legacy unowned URLs are not accepted here.
    for (const artwork of [opening.data.design?.bodyArtwork, opening.data.design?.liningArtwork])
      if (artwork && !(await ownsMedia(artwork.url, ownerUid, new Set()))) return null;
    if (existingRows.length > 0) {
      if (JSON.parse(existingRows[0].canvasStateJson).templateSlug !== slug) return null;
      const target = existingRows[0];
      let currentHistory: unknown[] = [];
      try {
        currentHistory = JSON.parse(target.versionHistoryJson || '[]');
      } catch {
        currentHistory = [];
      }
      const nextHistory = [
        {
          versionId: `v_${Date.now()}`,
          label: payload.versionLabel || 'ذخیره خودکار در استودیوی طراحی',
          savedAt: new Date().toISOString(),
        },
        ...currentHistory.slice(0, 14),
      ];

      const [updated] = await db
        .update(events)
        .set({
          templateId: tpl.id,
          ...(target.templateId !== tpl.id ? { status: 'DRAFT' } : {}),
          titleFa: payload.title ?? target.titleFa,
          hostsHeadlineFa: hostNames ?? target.hostsHeadlineFa,
          venueTitleFa: venueName ?? target.venueTitleFa,
          venueAddressFa: venueAddress ?? target.venueAddressFa,
          ...(eventDateDisplay?.trim() ? { eventDateJalali: eventDateDisplay, eventTimeText: '' } : {}),
          canvasStateJson,
          openingSceneConfigJson: JSON.stringify(opening.data),
          audioConfigJson: payload.audioConfigJson ? JSON.stringify(audio.data) : target.audioConfigJson,
          versionHistoryJson: JSON.stringify(nextHistory),
          updatedAt: new Date(),
        })
        .where(and(eq(events.id, target.id), eq(events.ownerUid, ownerUid)))
        .returning();

      return updated;
    }

    const [created] = await db
      .insert(events)
      .values({
        ownerUid,
        templateId: tpl.id,
        slug: `invite-${Date.now()}`,
        titleFa: payload.title || 'پروژه دعوت‌نامه اختصاصی جدید',
        titleEn: 'Custom Luxury Invitation Project',
        hostsHeadlineFa: hostNames || 'میزبانان مراسم',
        hostsHeadlineEn: 'Event Hosts',
        eventDateJalali: eventDateDisplay || 'پنج‌شنبه ۲۴ اردیبهشت ۱۴۰۵',
        eventDateIso: new Date(Date.now() + 30 * 86400000).toISOString(),
        eventTimeText: eventDateDisplay?.trim() ? '' : 'ساعت ۱۹:۳۰',
        venueTitleFa: venueName || 'عمارت باغ فردوس نیاوران',
        venueAddressFa: venueAddress || 'تهران، نیاوران',
        status: 'DRAFT',
        openingSceneConfigJson: JSON.stringify(opening.data),
        audioConfigJson: JSON.stringify(audio.data),
        canvasStateJson,
        versionHistoryJson: JSON.stringify([
          {
            versionId: `v_${Date.now()}`,
            label: payload.versionLabel || 'ایجاد پروژه در استودیو',
            savedAt: new Date().toISOString(),
          },
        ]),
      })
      .returning();

    return created;
  },

  async toggleEventPublish(
    eventId: number,
    isPublished: boolean,
    actorEmail: string,
    ownerUid: string
  ) {
    await ensureInviteDatabaseSeeded();
    const [updated] = await db
      .update(events)
      .set({
        status: isPublished ? 'PUBLISHED' : 'UNPUBLISHED',
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(events.id, eventId),
          eq(events.ownerUid, ownerUid),
          isPublished
            ? sql`exists (
          select 1 from templates t where t.id = ${events.templateId}
          and t.status = 'PUBLISHED'
          and t.slug = (${events.canvasStateJson}::jsonb ->> 'templateSlug')
          and (t.is_free or exists (
            select 1 from orders o where o.event_id = ${events.id}
            and o.owner_uid = ${events.ownerUid} and o.status = 'PAID'
            and o.gateway_provider = 'ZARINPAL_V4'
            and o.plan_or_item_title = 'publication:' || t.id::text
            and o.gateway_ref_id <> ''
          )))`
            : undefined
        )
      )
      .returning();

    if (!updated) return null;
    await db.insert(auditLogs).values({
      actorUid: ownerUid,
      actorEmail,
      actionCode: isPublished ? 'PUBLISH_INVITATION_EVENT' : 'UNPUBLISH_INVITATION_EVENT',
      targetEntity: 'events',
      targetId: String(eventId),
      detailsJson: JSON.stringify({ isPublished }),
    });

    return {
      id: updated.id,
      slug: updated.slug,
      title: updated.titleFa,
      ...readEventDetails(JSON.parse(updated.canvasStateJson).eventDetails, legacyEventDetails(updated)),
      isPublished: updated.status === 'PUBLISHED',
    };
  },

  async getAdminDashboardFullData() {
    await ensureInviteDatabaseSeeded();
    const [
      userRows,
      catRows,
      tplRows,
      verRows,
      assetRows,
      eventRows,
      guestRows,
      tokenRows,
      rsvpRows,
      orderRows,
      subRows,
      couponRows,
      settingRows,
      auditRows,
    ] = await Promise.all([
      db.select().from(users).orderBy(desc(users.createdAt)),
      db.select().from(templateCategories).orderBy(templateCategories.sortOrder),
      db.select().from(templates).orderBy(desc(templates.updatedAt)),
      db.select().from(templateVersions).orderBy(desc(templateVersions.createdAt)),
      db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt)),
      db.select().from(events).orderBy(desc(events.updatedAt)),
      db.select().from(guests).orderBy(desc(guests.createdAt)),
      db.select().from(invitationTokens),
      db.select().from(rsvpResponses).orderBy(desc(rsvpResponses.submittedAt)),
      db.select().from(orders).orderBy(desc(orders.createdAt)),
      db.select().from(subscriptions).orderBy(desc(subscriptions.createdAt)),
      db.select().from(coupons).orderBy(desc(coupons.createdAt)),
      db.select().from(platformSettings),
      db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(50),
    ]);

    const totalRevenueToman = orderRows
      .filter((o) => o.status.toUpperCase() === 'PAID' && !o.ownerUid.startsWith('seed_'))
      .reduce((acc, o) => acc + o.finalAmountToman, 0);

    const totalRsvpAttending = rsvpRows
      .filter((r) => r.attendanceStatus.toUpperCase() === 'ATTENDING')
      .reduce((acc, r) => acc + r.guestCount, 0);

    return {
      analytics: {
        totalRevenueToman,
        totalOrdersCount: orderRows.length,
        publishedTemplatesCount: tplRows.filter((t) => t.status.toUpperCase() === 'PUBLISHED')
          .length,
        totalTemplatesCount: tplRows.length,
        activeUsersCount: userRows.length,
        activeSubscriptionsCount: subRows.filter((s) => s.status.toUpperCase() === 'ACTIVE').length,
        totalGuestsCount: guestRows.length,
        totalRsvpResponsesCount: rsvpRows.length,
        totalAttendingHeadcount: totalRsvpAttending,
      },
      users: userRows.map((u) => ({
        id: u.id,
        email: u.email,
        displayName: u.fullName,
        mobileNumber: u.phoneNumber,
        role: u.role.toLowerCase(),
        status: u.status.toLowerCase(),
      })),
      categories: catRows,
      templates: tplRows.map((t) => ({
        id: t.id,
        slug: t.slug,
        nameFa: t.titleFa,
        nameEn: t.titleEn,
        status: t.status.toLowerCase(),
        priceToman: t.priceToman,
        currentVersion: t.currentVersion,
        envelopeStyle: t.openingSceneType,
        schemaJson: (() => {
          try {
            return JSON.parse(t.schemaJson);
          } catch {
            return {};
          }
        })(),
      })),
      templateVersions: verRows.map((v) => ({
        id: v.id,
        templateId: v.templateId,
        versionNumber: v.versionNumber,
        changelog: v.changelog,
        createdByEmail: v.createdByUid,
        createdAt: v.createdAt?.toISOString() || '',
      })),
      mediaAssets: assetRows.map((a) => ({
        id: a.id,
        name: a.titleFa,
        assetType: a.assetType.toLowerCase(),
        category: a.category,
        url: a.slug,
        mimeType: a.assetType,
        durationSeconds: a.durationSeconds,
      })),
      events: eventRows,
      guests: guestRows.map((g) => ({
        id: g.id,
        fullName: g.fullName,
        salutation: g.salutationFa,
        maxAllowedGuests: g.maxCompanions,
        vipTier: g.vipTag,
      })),
      invitationTokens: tokenRows.map((tk) => ({
        id: tk.id,
        guestId: tk.guestId,
        token: tk.token,
        status: tk.isRevoked ? 'revoked' : 'active',
        openedCount: tk.openedCount,
      })),
      rsvpResponses: rsvpRows.map((r) => ({
        id: r.id,
        respondentName: r.guestName,
        attendanceStatus: r.attendanceStatus.toLowerCase(),
        guestCount: r.guestCount,
        dietaryNotes: r.dietaryOrCustomAnswer,
        messageToHosts: r.messageToHosts,
      })),
      orders: orderRows.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customerEmail: userRows.find((u) => u.uid === o.ownerUid)?.email || o.ownerUid,
        finalAmountToman: o.finalAmountToman,
        status: o.status.toLowerCase(),
        gatewayProvider: o.gatewayProvider,
        couponCode: o.couponCode || null,
      })),
      subscriptions: subRows.map((s) => ({
        id: s.id,
        userEmail: s.ownerUid,
        planName: s.titleFa,
        status: s.status.toLowerCase(),
        priceToman: s.priceMonthlyToman,
        maxEventsAllowed: s.tierCode === 'STUDIO_AGENCY' ? 100 : 5,
      })),
      coupons: couponRows.map((c) => ({
        id: c.id,
        code: c.code,
        description: `کد تخفیف ${c.discountValue}% (${c.discountType})`,
        discountPercent: c.discountValue,
        maxDiscountToman: 100000,
        usedCount: c.usedCount,
        usageLimit: c.maxUses,
        isActive: c.isActive,
      })),
      settings: settingRows.map((st) => ({
        id: st.id,
        settingKey: st.settingKey,
        settingValueJson: (() => {
          try {
            return JSON.parse(st.settingValue);
          } catch {
            return { raw: st.settingValue };
          }
        })(),
        description: st.labelFa,
        updatedByEmail: 'admin@invite-luxury.ir',
      })),
      auditLogs: auditRows.map((al) => ({
        id: al.id,
        actorEmail: al.actorEmail,
        actorRole: al.actorUid,
        action: al.actionCode,
        targetType: al.targetEntity,
        targetId: al.targetId,
        createdAt: al.createdAt?.toISOString() || '',
      })),
    };
  },

  async executeAdminOperation(
    actorEmail: string,
    actorRole: string,
    operation: {
      actionType: string;
      payload: Record<string, unknown>;
    }
  ) {
    await ensureInviteDatabaseSeeded();
    const { actionType, payload } = operation;
    let resultData: unknown = null;

    if (actionType === 'UPDATE_TEMPLATE_STATUS') {
      const templateId = Number(payload.templateId);
      const status = String(payload.status || 'PUBLISHED').toUpperCase();
      const [updated] = await db
        .update(templates)
        .set({ status, updatedAt: new Date() })
        .where(eq(templates.id, templateId))
        .returning();
      resultData = updated;
    } else if (actionType === 'CREATE_OR_UPDATE_TEMPLATE') {
      const baseTpl = INITIAL_MASTER_TEMPLATES[0];
      const slug = String(payload.slug || `royal-custom-${Date.now()}`);
      const nameFa = String(payload.nameFa || 'قالب سفارشی جدید');
      const nameEn = String(payload.nameEn || 'Custom Luxury Template');
      const priceToman = Number(payload.priceToman || 75000);

      const [createdTpl] = await db
        .insert(templates)
        .values({
          slug,
          categorySlug: 'wedding',
          titleFa: nameFa,
          titleEn: nameEn,
          titleAr: nameFa,
          priceToman,
          priceUsd: 35,
          isFree: false,
          status: 'PUBLISHED',
          currentVersion: 1,
          openingSceneType: 'ROYAL_WAX_SEAL',
          primaryColorHex: '#C5A059',
          accentColorHex: '#1E4D3B',
          backgroundColorHex: '#FAF7F2',
          schemaJson: JSON.stringify({
            ...baseTpl,
            id: `tpl_${Date.now()}`,
            slug,
            priceToman,
          }),
        })
        .returning();

      await db.insert(templateVersions).values({
        templateId: createdTpl.id,
        versionNumber: 1,
        changelog: 'ایجاد نسخه ۱.۰ از طریق ماژول مدیریت قالب پنل ادمین',
        schemaSnapshotJson: createdTpl.schemaJson,
        createdByUid: actorEmail,
      });
      resultData = createdTpl;
    } else if (actionType === 'CREATE_CATEGORY') {
      const [cat] = await db
        .insert(templateCategories)
        .values({
          slug: String(payload.slug || `cat-${Date.now()}`),
          nameFa: String(payload.nameFa || 'دسته‌بندی جدید'),
          nameEn: String(payload.nameEn || 'New Category'),
          nameAr: String(payload.nameFa || 'فئة جديدة'),
          descriptionFa: String(payload.description || 'دسته‌بندی ایجادشده در پنل ادمین'),
          sortOrder: Number(payload.sortOrder || 10),
          isActive: true,
        })
        .returning();
      resultData = cat;
    } else if (actionType === 'CREATE_MEDIA_ASSET') {
      const [asset] = await db
        .insert(mediaAssets)
        .values({
          assetType: String(payload.assetType || 'MUSIC').toUpperCase(),
          slug: `asset-${Date.now()}`,
          titleFa: String(payload.name || 'دارایی چندرسانه‌ای جدید'),
          titleEn: String(payload.name || 'New Media Asset'),
          category: 'Luxury Collection',
          durationSeconds: 120,
          synthPresetJson: JSON.stringify({ url: payload.url || 'synth://persian-santoor' }),
          isActive: true,
        })
        .returning();
      resultData = asset;
    } else if (actionType === 'CREATE_COUPON') {
      const code = String(payload.code ?? '')
        .trim()
        .toUpperCase();
      const discount = Number(payload.discountPercent);
      if (
        !/^[A-Z0-9_-]{3,32}$/.test(code) ||
        !Number.isInteger(discount) ||
        discount < 5 ||
        discount > 90
      )
        throw new Error('Invalid coupon');
      const [coupon] = await db
        .insert(coupons)
        .values({
          code,
          discountType: 'PERCENTAGE',
          discountValue: discount,
          maxUses: 100,
          usedCount: 0,
          isActive: true,
          expiresAtIso: new Date(Date.now() + 90 * 86400000).toISOString(),
        })
        .returning();
      resultData = coupon;
    } else if (actionType === 'UPDATE_USER_ROLE') {
      const userId = Number(payload.userId);
      const role = String(payload.role || 'ADMIN').toUpperCase();
      const [updatedUser] = await db
        .update(users)
        .set({ role })
        .where(eq(users.id, userId))
        .returning();
      resultData = updatedUser;
    } else if (actionType === 'UPDATE_PLATFORM_SETTING') {
      const settingKey = String(payload.settingKey || 'base_invitation_price_toman');
      const existing = await db
        .select()
        .from(platformSettings)
        .where(eq(platformSettings.settingKey, settingKey))
        .limit(1);

      if (existing.length > 0) {
        const [updated] = await db
          .update(platformSettings)
          .set({
            settingValue: JSON.stringify(payload.settingValueJson ?? {}),
            updatedAt: new Date(),
          })
          .where(eq(platformSettings.id, existing[0].id))
          .returning();
        resultData = updated;
      }
    } else if (actionType === 'CREATE_GUEST_AND_TOKEN') {
      const eventRows = await db.select().from(events).limit(1);
      const eventId = Number(payload.eventId || eventRows[0]?.id || 1);
      const [newGuest] = await db
        .insert(guests)
        .values({
          eventId,
          fullName: String(payload.fullName || 'مهمان ویژه جدید'),
          salutationFa: `مقدم گرامی ${String(payload.fullName || 'مهمان عزیز')}`,
          phoneOrEmail: '09120000000',
          maxCompanions: Number(payload.maxAllowedGuests || 2),
          vipTag: 'VIP',
        })
        .returning();

      const tokenStr = `inv_tok_${Math.random().toString(36).slice(2, 9)}`;
      const [newToken] = await db
        .insert(invitationTokens)
        .values({
          eventId,
          guestId: newGuest.id,
          token: tokenStr,
          openedCount: 0,
          isRevoked: false,
        })
        .returning();

      resultData = { guest: newGuest, invitationToken: newToken };
    }

    // Record Audit Log in PostgreSQL for every administrative operation
    await db.insert(auditLogs).values({
      actorUid: actorRole,
      actorEmail,
      actionCode: actionType,
      targetEntity: 'admin_operation',
      targetId: String(payload.templateId || payload.userId || payload.code || 'system'),
      detailsJson: JSON.stringify(payload),
    });

    return resultData;
  },
};
