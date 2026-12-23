-- Correct the built-in catalog without replacing custom administrator metadata.
UPDATE media_assets SET title_fa='سپیده‌دم · سازهای زهی شبیه‌سازی‌شده', title_en='Dawn — original instrumental', duration_seconds=104
WHERE slug='persian-santoor-serenade' AND title_en='Persian Santoor & Harp Serenade';
--> statement-breakpoint
UPDATE media_assets SET title_fa='عاج · ملودی آرام', title_en='Ivory — original instrumental', duration_seconds=123
WHERE slug='ambient-champagne-piano' AND title_en='Ambient Champagne Grand Piano';
--> statement-breakpoint
INSERT INTO media_assets(asset_type,slug,title_fa,title_en,category,duration_seconds,synth_preset_json)
VALUES
('MUSIC','persian-santoor-serenade','سپیده‌دم · سازهای زهی شبیه‌سازی‌شده','Dawn — original instrumental','Iranian Classical',104,'{"bpm":68,"defaultVolume":0.75}'),
('MUSIC','ambient-champagne-piano','عاج · ملودی آرام','Ivory — original instrumental','Modern Minimal',123,'{"bpm":74,"defaultVolume":0.7}'),
('MUSIC','classical-string-quartet','باغ · قطعه زهی شبیه‌سازی‌شده','Garden — original instrumental','Orchestral Luxury',110,'{"defaultVolume":0.75}'),
('MUSIC','romantic-evening-waltz','والس شبانه · قطعه اختصاصی','Evening Waltz — original instrumental','Romantic Waltz',72,'{"defaultVolume":0.75}')
ON CONFLICT (slug) DO NOTHING;
