CREATE TABLE "audit_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"actor_uid" text NOT NULL,
	"actor_email" text NOT NULL,
	"action_code" text NOT NULL,
	"target_entity" text NOT NULL,
	"target_id" text NOT NULL,
	"details_json" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "coupons" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"discount_type" text NOT NULL,
	"discount_value" integer NOT NULL,
	"max_uses" integer DEFAULT 100 NOT NULL,
	"used_count" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"expires_at_iso" text NOT NULL,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "coupons_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" serial PRIMARY KEY NOT NULL,
	"owner_uid" text NOT NULL,
	"template_id" integer NOT NULL,
	"slug" text NOT NULL,
	"title_fa" text NOT NULL,
	"title_en" text NOT NULL,
	"hosts_headline_fa" text NOT NULL,
	"hosts_headline_en" text NOT NULL,
	"event_date_jalali" text NOT NULL,
	"event_date_iso" text NOT NULL,
	"event_time_text" text NOT NULL,
	"venue_title_fa" text NOT NULL,
	"venue_address_fa" text NOT NULL,
	"latitude" text DEFAULT '35.8169' NOT NULL,
	"longitude" text DEFAULT '51.4714' NOT NULL,
	"status" text DEFAULT 'PUBLISHED' NOT NULL,
	"opening_scene_config_json" text NOT NULL,
	"audio_config_json" text NOT NULL,
	"canvas_state_json" text NOT NULL,
	"version_history_json" text DEFAULT '[]' NOT NULL,
	"views_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "events_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "guests" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_id" integer NOT NULL,
	"full_name" text NOT NULL,
	"salutation_fa" text NOT NULL,
	"phone_or_email" text DEFAULT '' NOT NULL,
	"max_companions" integer DEFAULT 2 NOT NULL,
	"vip_tag" text DEFAULT 'VIP' NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "invitation_tokens" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_id" integer NOT NULL,
	"guest_id" integer NOT NULL,
	"token" text NOT NULL,
	"opened_count" integer DEFAULT 0 NOT NULL,
	"last_opened_at" timestamp,
	"is_revoked" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "invitation_tokens_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "media_assets" (
	"id" serial PRIMARY KEY NOT NULL,
	"asset_type" text NOT NULL,
	"slug" text NOT NULL,
	"title_fa" text NOT NULL,
	"title_en" text NOT NULL,
	"category" text NOT NULL,
	"duration_seconds" integer DEFAULT 0 NOT NULL,
	"synth_preset_json" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "media_assets_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_number" text NOT NULL,
	"owner_uid" text NOT NULL,
	"event_id" integer,
	"plan_or_item_title" text NOT NULL,
	"base_amount_toman" integer DEFAULT 50000 NOT NULL,
	"discount_amount_toman" integer DEFAULT 0 NOT NULL,
	"final_amount_toman" integer DEFAULT 50000 NOT NULL,
	"coupon_code" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'PAID' NOT NULL,
	"gateway_provider" text DEFAULT 'ZARINPAL' NOT NULL,
	"gateway_ref_id" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "orders_order_number_unique" UNIQUE("order_number")
);
--> statement-breakpoint
CREATE TABLE "platform_settings" (
	"id" serial PRIMARY KEY NOT NULL,
	"setting_key" text NOT NULL,
	"setting_value" text NOT NULL,
	"label_fa" text NOT NULL,
	"category" text NOT NULL,
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "platform_settings_setting_key_unique" UNIQUE("setting_key")
);
--> statement-breakpoint
CREATE TABLE "rsvp_responses" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_id" integer NOT NULL,
	"guest_id" integer,
	"invitation_token" text DEFAULT 'PUBLIC' NOT NULL,
	"guest_name" text NOT NULL,
	"attendance_status" text NOT NULL,
	"guest_count" integer DEFAULT 1 NOT NULL,
	"dietary_or_custom_answer" text DEFAULT '' NOT NULL,
	"message_to_hosts" text DEFAULT '' NOT NULL,
	"submitted_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "subscriptions" (
	"id" serial PRIMARY KEY NOT NULL,
	"owner_uid" text NOT NULL,
	"tier_code" text NOT NULL,
	"title_fa" text NOT NULL,
	"price_monthly_toman" integer NOT NULL,
	"status" text DEFAULT 'ACTIVE' NOT NULL,
	"renews_at_iso" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "template_categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name_fa" text NOT NULL,
	"name_en" text NOT NULL,
	"name_ar" text NOT NULL,
	"description_fa" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "template_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "template_versions" (
	"id" serial PRIMARY KEY NOT NULL,
	"template_id" integer NOT NULL,
	"version_number" integer NOT NULL,
	"changelog" text NOT NULL,
	"schema_snapshot_json" text NOT NULL,
	"created_by_uid" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "templates" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"category_slug" text NOT NULL,
	"title_fa" text NOT NULL,
	"title_en" text NOT NULL,
	"title_ar" text NOT NULL,
	"price_toman" integer DEFAULT 50000 NOT NULL,
	"price_usd" integer DEFAULT 29 NOT NULL,
	"is_free" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'PUBLISHED' NOT NULL,
	"current_version" integer DEFAULT 1 NOT NULL,
	"opening_scene_type" text DEFAULT 'ROYAL_WAX_SEAL' NOT NULL,
	"primary_color_hex" text DEFAULT '#C5A059' NOT NULL,
	"accent_color_hex" text DEFAULT '#1E4D3B' NOT NULL,
	"background_color_hex" text DEFAULT '#FAF7F2' NOT NULL,
	"schema_json" text NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "templates_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"email" text NOT NULL,
	"full_name" text DEFAULT 'Host Member' NOT NULL,
	"phone_number" text DEFAULT '09120000000' NOT NULL,
	"role" text DEFAULT 'USER' NOT NULL,
	"status" text DEFAULT 'ACTIVE' NOT NULL,
	"subscription_plan" text DEFAULT 'ATELIER_PRO' NOT NULL,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "users_uid_unique" UNIQUE("uid")
);
--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_template_id_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."templates"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guests" ADD CONSTRAINT "guests_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invitation_tokens" ADD CONSTRAINT "invitation_tokens_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invitation_tokens" ADD CONSTRAINT "invitation_tokens_guest_id_guests_id_fk" FOREIGN KEY ("guest_id") REFERENCES "public"."guests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rsvp_responses" ADD CONSTRAINT "rsvp_responses_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_versions" ADD CONSTRAINT "template_versions_template_id_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."templates"("id") ON DELETE no action ON UPDATE no action;