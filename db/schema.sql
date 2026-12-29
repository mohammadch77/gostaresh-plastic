-- Gostaresh Plastic E-Commerce & Admin BI PostgreSQL 16 Schema
-- Architected for 10,000+ SKUs, Multi-Variant Confectionery Catalog, Bilingual FA/TR/EN,
-- Customer Tiers, Affiliate Commissions, QR Codes, Coupons, Orders & Telegram/Bale Bots

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 1. Users (Customers & Admin RBAC Staff)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  phone VARCHAR(20) UNIQUE NOT NULL,
  full_name VARCHAR(120) NOT NULL DEFAULT '',
  email VARCHAR(160),
  password_hash TEXT,
  role VARCHAR(30) NOT NULL DEFAULT 'customer', -- customer | super_admin | warehouse | order_operator | accountant
  customer_tier VARCHAR(30) NOT NULL DEFAULT 'home', -- home | loyal | pro_baker | wholesale
  tier_discount_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  city VARCHAR(80) DEFAULT 'تهران',
  address TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. OTP Codes (SMS Authentication)
CREATE TABLE IF NOT EXISTS otp_codes (
  id SERIAL PRIMARY KEY,
  phone VARCHAR(20) NOT NULL,
  code VARCHAR(10) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  consumed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_otp_phone_created ON otp_codes (phone, created_at DESC);

-- 3. Categories (Hierarchical MegaMenu, Bilingual FA / TR / EN)
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  parent_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  slug VARCHAR(120) UNIQUE NOT NULL,
  name_fa VARCHAR(150) NOT NULL,
  name_tr VARCHAR(150) NOT NULL DEFAULT '',
  name_en VARCHAR(150) NOT NULL DEFAULT '',
  icon VARCHAR(32) NOT NULL DEFAULT '🧁',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 4. Products (Indexed for 10,000+ SKUs)
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  sku VARCHAR(60) UNIQUE NOT NULL,
  slug VARCHAR(160) UNIQUE NOT NULL,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  brand VARCHAR(100) NOT NULL DEFAULT 'گسترش پلاستیک',
  title_fa VARCHAR(240) NOT NULL,
  title_tr VARCHAR(240) NOT NULL DEFAULT '',
  title_en VARCHAR(240) NOT NULL DEFAULT '',
  subtitle_en VARCHAR(240) NOT NULL DEFAULT '',
  description_fa TEXT NOT NULL DEFAULT '',
  description_tr TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  usage_guide_fa TEXT NOT NULL DEFAULT '',
  emoji_visual VARCHAR(32) NOT NULL DEFAULT '🧁',
  image_url TEXT NOT NULL DEFAULT '',
  gallery_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  specs_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  tags_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_perishable BOOLEAN NOT NULL DEFAULT FALSE,
  expiry_date DATE,
  low_stock_threshold INTEGER NOT NULL DEFAULT 5,
  is_amazing BOOLEAN NOT NULL DEFAULT FALSE,
  amazing_ends_at TIMESTAMPTZ,
  express_today BOOLEAN NOT NULL DEFAULT TRUE,
  express_tabriz BOOLEAN NOT NULL DEFAULT FALSE,
  tabriz_express_note TEXT NOT NULL DEFAULT '',
  rating_avg NUMERIC(3,2) NOT NULL DEFAULT 4.8,
  review_count INTEGER NOT NULL DEFAULT 0,
  sales_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products (category_id);
CREATE INDEX IF NOT EXISTS idx_products_amazing ON products (is_amazing, is_active);
CREATE INDEX IF NOT EXISTS idx_products_sales ON products (sales_count DESC);
CREATE INDEX IF NOT EXISTS idx_products_expiry ON products (expiry_date) WHERE expiry_date IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_products_title_fa_trgm ON products USING gin (title_fa gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_products_title_tr_trgm ON products USING gin (title_tr gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_products_title_en_trgm ON products USING gin (title_en gin_trgm_ops);

-- 5. Product Variants (Weight / Mold Size / Pack / Carton + Tiered B2B Wholesale Pricing)
CREATE TABLE IF NOT EXISTS product_variants (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_sku VARCHAR(80) UNIQUE NOT NULL,
  label_fa VARCHAR(140) NOT NULL,
  label_tr VARCHAR(140) NOT NULL DEFAULT '',
  label_en VARCHAR(140) NOT NULL DEFAULT '',
  weight_grams INTEGER NOT NULL DEFAULT 500,
  price BIGINT NOT NULL, -- Toman
  compare_at_price BIGINT, -- Old strikethrough price
  wholesale_price BIGINT, -- Pro Baker / Carton price
  wholesale_min_qty INTEGER NOT NULL DEFAULT 5,
  cost_price BIGINT NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 0,
  is_default BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants (product_id);
CREATE INDEX IF NOT EXISTS idx_variants_price ON product_variants (price);
CREATE INDEX IF NOT EXISTS idx_variants_stock ON product_variants (stock);

-- 6. Coupons & Discount Codes
CREATE TABLE IF NOT EXISTS coupons (
  id SERIAL PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  title_fa VARCHAR(160) NOT NULL,
  discount_type VARCHAR(20) NOT NULL DEFAULT 'percent', -- percent | fixed | free_shipping
  discount_value BIGINT NOT NULL DEFAULT 0,
  min_order_amount BIGINT NOT NULL DEFAULT 0,
  max_discount_amount BIGINT,
  allowed_tier VARCHAR(30), -- NULL = all tiers
  usage_limit INTEGER NOT NULL DEFAULT 1000,
  used_count INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Affiliates (همکاری در فروش با لینک و کد اختصاصی و پورسانت خودکار)
CREATE TABLE IF NOT EXISTS affiliates (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  ref_code VARCHAR(40) UNIQUE NOT NULL,
  commission_percent NUMERIC(5,2) NOT NULL DEFAULT 5.0,
  iban VARCHAR(34) DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'active', -- pending | active | suspended
  total_sales BIGINT NOT NULL DEFAULT 0,
  total_commission BIGINT NOT NULL DEFAULT 0,
  paid_commission BIGINT NOT NULL DEFAULT 0,
  orders_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Orders (Multi-Payment & Multi-Delivery Methods)
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_number VARCHAR(40) UNIQUE NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_phone VARCHAR(20) NOT NULL,
  customer_tier VARCHAR(30) NOT NULL DEFAULT 'home',
  city VARCHAR(80) NOT NULL DEFAULT 'تهران',
  address TEXT NOT NULL DEFAULT '',
  postal_code VARCHAR(20) DEFAULT '',
  payment_method VARCHAR(40) NOT NULL DEFAULT 'shaparak_online', -- shaparak_online | card_to_card | cod_approved
  payment_status VARCHAR(30) NOT NULL DEFAULT 'pending', -- pending | paid | verified | failed
  payment_receipt_ref VARCHAR(120) DEFAULT '',
  delivery_method VARCHAR(40) NOT NULL DEFAULT 'city_express', -- in_store_pickup | city_express | post_pishtaz | tipax_freight
  tracking_code VARCHAR(80) DEFAULT '',
  status VARCHAR(30) NOT NULL DEFAULT 'pending', -- pending | preparing | packed | shipped | delivered | cancelled
  subtotal BIGINT NOT NULL DEFAULT 0,
  tier_discount BIGINT NOT NULL DEFAULT 0,
  coupon_code VARCHAR(50) DEFAULT '',
  coupon_discount BIGINT NOT NULL DEFAULT 0,
  shipping_cost BIGINT NOT NULL DEFAULT 0,
  total_amount BIGINT NOT NULL DEFAULT 0,
  affiliate_id INTEGER REFERENCES affiliates(id) ON DELETE SET NULL,
  affiliate_code VARCHAR(40) DEFAULT '',
  affiliate_commission BIGINT NOT NULL DEFAULT 0,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders (customer_phone);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  variant_id INTEGER REFERENCES product_variants(id) ON DELETE SET NULL,
  product_title VARCHAR(240) NOT NULL,
  variant_label VARCHAR(140) NOT NULL,
  sku VARCHAR(80) NOT NULL,
  qty INTEGER NOT NULL,
  unit_price BIGINT NOT NULL,
  line_total BIGINT NOT NULL
);

-- 9. Reviews & Q&A
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  author_name VARCHAR(120) NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5,
  comment TEXT NOT NULL,
  is_question BOOLEAN NOT NULL DEFAULT FALSE,
  admin_reply TEXT DEFAULT '',
  is_approved BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Custom QR Codes Registry (ساخت و ذخیره کیوآرکدهای اختصاصی سایت و قفسه مغازه)
CREATE TABLE IF NOT EXISTS qr_codes (
  id SERIAL PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  target_url TEXT NOT NULL,
  entity_type VARCHAR(30) NOT NULL DEFAULT 'product', -- site | category | product | affiliate | location
  entity_slug VARCHAR(160) DEFAULT '',
  scans_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Site Settings (Phones, Neshan/Bale Location, Bilingual Second Language, Descriptions, Banners, Bot Config)
CREATE TABLE IF NOT EXISTS site_settings (
  key VARCHAR(80) PRIMARY KEY,
  value_json JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Bot Notification & Audit Logs
CREATE TABLE IF NOT EXISTS bot_logs (
  id SERIAL PRIMARY KEY,
  channel VARCHAR(20) NOT NULL, -- telegram | bale | sms
  event_type VARCHAR(50) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'queued', -- sent | demo_logged | failed
  response_text TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
