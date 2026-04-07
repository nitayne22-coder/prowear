-- ============================================================
-- ProWear Database Schema
-- Run this in your Supabase project → SQL Editor
-- ============================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ── PRODUCTS ────────────────────────────────────────────────
create table if not exists products (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  name          text not null,
  sub           text not null,
  cat           text not null check (cat in ('workwear','branded','promo','safety')),
  price         numeric(10,2) not null,
  orig_price    numeric(10,2),
  emoji         text not null default '👕',
  image_url     text,
  colors        text[] not null default '{}',
  color_names   text[] not null default '{}',
  sizes         text[] not null default '{}',
  badge         text,
  rating        numeric(3,2) not null default 4.5,
  review_count  int not null default 0,
  description   text not null default '',
  features      text[] not null default '{}',
  bulk_prices   jsonb not null default '[]',
  brandable     boolean not null default true,
  active        boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ── REVIEWS ─────────────────────────────────────────────────
create table if not exists reviews (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid references products(id) on delete set null,
  reviewer_name text not null,
  company       text,
  text          text not null,
  rating        int not null check (rating between 1 and 5),
  visible       boolean not null default true,
  created_at    timestamptz not null default now()
);

-- ── INQUIRIES ───────────────────────────────────────────────
create table if not exists inquiries (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  company     text,
  email       text not null,
  phone       text,
  subject     text not null default 'כללי',
  message     text not null,
  status      text not null default 'new' check (status in ('new','in_progress','done')),
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── SITE CONTENT ────────────────────────────────────────────
create table if not exists site_content (
  id          uuid primary key default gen_random_uuid(),
  key         text not null unique,
  value       text not null,
  updated_at  timestamptz not null default now()
);

-- ── AUTO-UPDATE updated_at ───────────────────────────────────
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger products_updated_at before update on products
  for each row execute function update_updated_at();

create trigger inquiries_updated_at before update on inquiries
  for each row execute function update_updated_at();

create trigger site_content_updated_at before update on site_content
  for each row execute function update_updated_at();

-- ── ROW LEVEL SECURITY ──────────────────────────────────────
-- Public can READ products, reviews, site_content
alter table products enable row level security;
alter table reviews enable row level security;
alter table inquiries enable row level security;
alter table site_content enable row level security;

-- Products: public read active, service_role full access
create policy "Public read active products"
  on products for select using (active = true);

create policy "Service role full access on products"
  on products for all using (auth.role() = 'service_role');

-- Reviews: public read visible, service_role full access
create policy "Public read visible reviews"
  on reviews for select using (visible = true);

create policy "Service role full access on reviews"
  on reviews for all using (auth.role() = 'service_role');

-- Inquiries: public can insert, service_role full access
create policy "Public insert inquiries"
  on inquiries for insert with check (true);

create policy "Service role full access on inquiries"
  on inquiries for all using (auth.role() = 'service_role');

-- Site content: public read
create policy "Public read site_content"
  on site_content for select using (true);

create policy "Service role full access on site_content"
  on site_content for all using (auth.role() = 'service_role');

-- ── SEED: Default site content ──────────────────────────────
insert into site_content (key, value) values
  ('hero_title_line1', 'ביגוד מקצועי'),
  ('hero_title_line2', 'עם המיתוג שלך'),
  ('hero_subtitle', 'הדפסה, רקמה והתאמה אישית לביגוד עבודה, חולצות ממותגות ומוצרי פרסום. מינימום נמוך, איכות גבוהה, משלוח מהיר לכל הארץ.'),
  ('hero_badge', '✨ ספק ביגוד תעסוקתי מוביל בישראל'),
  ('branding_title', 'רוצה את הלוגו שלך על כל דבר?'),
  ('branding_subtitle', 'הדפסה דיגיטלית, רקמה, הדפס סיטו – אנו מציעים את כל שיטות המיתוג. מינימום הזמנה נמוך, מחירים תחרותיים, זמן אספקה מהיר.'),
  ('about_headline', 'מאז 2008 אנו מספקים ביגוד תעסוקתי ומוצרי מיתוג לאלפי עסקים בישראל.'),
  ('whatsapp_number', '972501234567'),
  ('phone_number', '03-1234567'),
  ('email_address', 'info@prowear.co.il'),
  ('address', 'רחוב התעשייה 15, תל אביב')
on conflict (key) do nothing;

-- ── SEED: Migrate existing products from static data ────────
insert into products (slug, name, sub, cat, price, orig_price, emoji, colors, color_names, sizes, badge, rating, review_count, description, features, bulk_prices, brandable) values
('polo-shirt-pro','חולצת פולו מקצועית','ביגוד עבודה','workwear',89,120,'👕',
  array['#0f2543','#ffffff','#333333','#c8921a','#e85d04','#059669'],
  array['נייבי','לבן','שחור','זהב','כתום','ירוק'],
  array['XS','S','M','L','XL','XXL','3XL'],
  'מבצע',4.8,142,
  'חולצת פולו מקצועית עשויה מפוליאסטר 100% מנדף זיעה עם טכנולוגיית DryFit.',
  array['פוליאסטר 100% מנדף זיעה','עמיד לכביסה 60°','צווארון מחוזק','מתאים להדפסה ורקמה'],
  '[{"qty":"1–9","price":89},{"qty":"10–49","price":75},{"qty":"50–99","price":62},{"qty":"100+","price":52}]',
  true),
('tshirt-cotton','חולצת T כותנה פרמיום','ביגוד ממותג','branded',45,null,'👔',
  array['#0f2543','#ffffff','#e85d04','#059669','#7c3aed','#dc2626'],
  array['נייבי','לבן','כתום','ירוק','סגול','אדום'],
  array['XS','S','M','L','XL','XXL'],
  'חדש',4.6,89,
  'חולצת T כותנה 180 גרם קומבד, נוחה ועמידה. בסיס מושלם להדפסת לוגו.',
  array['כותנה 180gr קומבד','ללא כיווץ','צוואר מחוזק','מגוון 30 צבעים'],
  '[{"qty":"1–19","price":45},{"qty":"20–49","price":38},{"qty":"50–99","price":32},{"qty":"100+","price":26}]',
  true),
('safety-vest','אפוד בטיחות EN ISO 20471','ציוד בטיחות','safety',65,80,'🦺',
  array['#f48c06','#e85d04','#facc15'],array['כתום','אדום-כתום','צהוב'],
  array['S','M','L','XL','XXL','3XL'],null,4.9,203,
  'אפוד בטיחות תקני EN ISO 20471 Class 2. רצועות רפלקטיביות 5 ס"מ, 3 כיסים.',
  array['תקן EN ISO 20471 Class 2','רצועות רפלקטיביות 5 ס"מ','3 כיסים + כיס רוכסן','מתאים להדפסת לוגו'],
  '[{"qty":"1–9","price":65},{"qty":"10–49","price":55},{"qty":"50–99","price":46},{"qty":"100+","price":38}]',
  true),
('baseball-cap','כובע בייסבול ממותג','ביגוד ממותג','branded',55,null,'🧢',
  array['#0f2543','#333333','#ffffff','#c8921a','#e85d04'],
  array['נייבי','שחור','לבן','זהב','כתום'],
  array['One Size'],'חדש',4.7,67,
  'כובע בייסבול 6 פאנל מכותנה 100%. סוגר מתכוונן אחורי.',
  array['כותנה 100%','סוגר מתכוונן','מגן שמש מחוזק','אידיאלי לרקמה'],
  '[{"qty":"1–9","price":55},{"qty":"10–49","price":46},{"qty":"50–99","price":39},{"qty":"100+","price":32}]',
  true),
('thermo-mug','כוס תרמית נירוסטה ממותגת','מוצרי פרסום','promo',85,110,'☕',
  array['#0f2543','#333333','#c8921a','#e85d04','#ffffff'],
  array['נייבי','שחור','זהב','כתום','לבן'],
  array['300ml','450ml','600ml'],'מבצע',4.7,88,
  'כוס תרמית נירוסטה כפולת דפנות. שומרת חם 8 שעות, קר 12 שעות.',
  array['נירוסטה כפולת דפנות','חם 8 שעות / קר 12 שעות','הדפסה 360° צבעוני','BPA Free'],
  '[{"qty":"1–9","price":85},{"qty":"10–49","price":72},{"qty":"50–99","price":62},{"qty":"100+","price":52}]',
  true)
on conflict (slug) do nothing;

-- ── SEED: Reviews ────────────────────────────────────────────
insert into reviews (reviewer_name, company, text, rating, visible) values
('דוד כהן','חברת בנייה ABC','הזמנו 200 חולצות עם הלוגו שלנו. האיכות מדהימה, זמן האספקה היה 3 ימים! ממליץ בחום.',5,true),
('שרה לוי','רשת מסעדות הגן','מחירים הוגנים, שירות אדיב ומקצועי. נחזור שוב!',5,true),
('יוסי מזרחי','חברת ניקיון CleanPro','ציוד הבטיחות שקיבלנו עמד בכל התקנים. הצוות עזר לנו לבחור את הדגמים המתאימים.',5,true)
on conflict do nothing;
