-- Tharavi Handmade - Initial Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ADMIN USERS TABLE
-- ============================================
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for faster lookups
CREATE INDEX idx_admin_users_user_id ON admin_users(user_id);
CREATE INDEX idx_admin_users_email ON admin_users(email);

-- ============================================
-- CATEGORIES TABLE
-- ============================================
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for ordering and visibility
CREATE INDEX idx_categories_display_order ON categories(display_order);
CREATE INDEX idx_categories_is_active ON categories(is_active);

-- ============================================
-- PRODUCTS TABLE
-- ============================================
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sku TEXT UNIQUE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  regular_price INTEGER NOT NULL, -- Price in paise (INR * 100)
  sale_price INTEGER, -- Price in paise, nullable
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  stock_status TEXT NOT NULL DEFAULT 'in_stock' CHECK (stock_status IN ('in_stock', 'out_of_stock', 'made_to_order', 'low_stock')),
  low_stock_threshold INTEGER NOT NULL DEFAULT 5,
  available_colors TEXT[] DEFAULT '{}',
  available_sizes TEXT[] DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_bestseller BOOLEAN NOT NULL DEFAULT false,
  is_new_arrival BOOLEAN NOT NULL DEFAULT false,
  is_customizable BOOLEAN NOT NULL DEFAULT false,
  preparation_time_days INTEGER,
  preparation_time_note TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  meta_title TEXT,
  meta_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at TIMESTAMPTZ
);

-- Indexes for products
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_is_featured ON products(is_featured);
CREATE INDEX idx_products_is_bestseller ON products(is_bestseller);
CREATE INDEX idx_products_is_new_arrival ON products(is_new_arrival);
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_created_at ON products(created_at DESC);
CREATE INDEX idx_products_published_at ON products(published_at DESC);
CREATE INDEX idx_products_regular_price ON products(regular_price);

-- Full text search index
CREATE INDEX idx_products_search ON products USING GIN (
  to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, '') || ' ' || coalesce(sku, ''))
);

-- ============================================
-- PRODUCT IMAGES TABLE
-- ============================================
CREATE TABLE product_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_product_images_product_id ON product_images(product_id);
CREATE INDEX idx_product_images_display_order ON product_images(display_order);

-- ============================================
-- PRODUCT VARIANTS TABLE (for size/color combinations with specific pricing/stock)
-- ============================================
CREATE TABLE product_variants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku TEXT,
  color TEXT,
  size TEXT,
  price_adjustment INTEGER NOT NULL DEFAULT 0, -- Additional price in paise (can be negative)
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_product_variants_product_id ON product_variants(product_id);

-- ============================================
-- OFFERS/DISCOUNTS TABLE
-- ============================================
CREATE TABLE offers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  banner_image_url TEXT,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('tiered', 'percentage', 'fixed_amount')),
  discount_config JSONB NOT NULL DEFAULT '{}', -- Configuration for discount tiers/rules
  applicable_categories UUID[] DEFAULT '{}', -- Empty means all categories
  applicable_products UUID[] DEFAULT '{}', -- Empty means all products
  minimum_order_amount INTEGER, -- In paise
  maximum_discount_amount INTEGER, -- In paise, null for no limit
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_combinable_with_product_discount BOOLEAN NOT NULL DEFAULT false,
  priority INTEGER NOT NULL DEFAULT 0, -- Higher priority wins
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_offers_is_active ON offers(is_active);
CREATE INDEX idx_offers_starts_ends ON offers(starts_at, ends_at);
CREATE INDEX idx_offers_priority ON offers(priority DESC);

-- ============================================
-- FREE SHIPPING SETTINGS
-- ============================================
CREATE TABLE shipping_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  is_free_shipping_enabled BOOLEAN NOT NULL DEFAULT false,
  free_shipping_threshold INTEGER NOT NULL DEFAULT 99900, -- In paise
  calculate_after_discount BOOLEAN NOT NULL DEFAULT true,
  eligible_regions TEXT[] DEFAULT '{"India"}',
  default_shipping_charge INTEGER NOT NULL DEFAULT 0, -- In paise
  shipping_charge_note TEXT,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- HOMEPAGE BANNERS
-- ============================================
CREATE TABLE homepage_banners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT,
  subtitle TEXT,
  image_url TEXT NOT NULL,
  link_url TEXT,
  link_text TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_homepage_banners_active ON homepage_banners(is_active, display_order);

-- ============================================
-- ANNOUNCEMENTS
-- ============================================
CREATE TABLE announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'sale', 'shipping', 'custom')),
  link_url TEXT,
  link_text TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_announcements_active ON announcements(is_active, display_order);

-- ============================================
-- CUSTOMER REVIEWS
-- ============================================
CREATE TABLE customer_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_name TEXT NOT NULL,
  customer_location TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  image_url TEXT,
  is_approved BOOLEAN NOT NULL DEFAULT false,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  review_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_customer_reviews_approved ON customer_reviews(is_approved);
CREATE INDEX idx_customer_reviews_product_id ON customer_reviews(product_id);
CREATE INDEX idx_customer_reviews_featured ON customer_reviews(is_featured);

-- ============================================
-- WEBSITE SETTINGS
-- ============================================
CREATE TABLE website_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  setting_key TEXT NOT NULL UNIQUE,
  setting_value JSONB NOT NULL,
  description TEXT,
  is_public BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Insert default settings
INSERT INTO website_settings (setting_key, setting_value, description, is_public) VALUES
('brand_name', '"Tharavi Handmade"', 'Brand name displayed across the website', true),
('brand_slogan', '"Handcrafted with Love, Worn with Pride"', 'Brand slogan/tagline', true),
('instagram_url', '"https://www.instagram.com/tharavi_handmade/"', 'Instagram profile URL', true),
('whatsapp_number', '"91XXXXXXXXXX"', 'WhatsApp business number in international format', true),
('business_email', '"hello@tharavihandmade.com"', 'Business contact email', true),
('business_location', '"Warangal, Telangana, India"', 'Business location', true),
('currency', '"INR"', 'Currency code', true),
('currency_symbol', '"₹"', 'Currency symbol', true),
('footer_description', '"Handcrafted jewellery and accessories made with love in Warangal, Telangana. Specializing in silk thread bangles, bridal jewellery, and traditional accessories."', 'Footer description', true),
('hero_banner_image', '""', 'Hero section banner image URL', true),
('hero_banner_title', '"Discover Timeless Elegance"', 'Hero banner title', true),
('hero_banner_subtitle', '"Handcrafted jewellery that tells your story"', 'Hero banner subtitle', true);

-- ============================================
-- FAQs
-- ============================================
CREATE TABLE faqs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_faqs_active ON faqs(is_active, display_order);

-- ============================================
-- POLICIES
-- ============================================
CREATE TABLE policies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  content TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT false,
  requires_approval BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Insert default policy templates
INSERT INTO policies (title, slug, content, is_published, requires_approval) VALUES
('Shipping and Delivery Policy', 'shipping-delivery', '<h2>Shipping and Delivery Policy</h2><p>This policy needs to be reviewed and approved before publishing.</p>', false, true),
('Returns and Cancellation Policy', 'returns-cancellation', '<h2>Returns and Cancellation Policy</h2><p>This policy needs to be reviewed and approved before publishing.</p>', false, true),
('Custom Order Policy', 'custom-orders', '<h2>Custom Order Policy</h2><p>This policy needs to be reviewed and approved before publishing.</p>', false, true),
('Privacy Policy', 'privacy', '<h2>Privacy Policy</h2><p>This policy needs to be reviewed and approved before publishing.</p>', false, true),
('Terms and Conditions', 'terms-conditions', '<h2>Terms and Conditions</h2><p>This policy needs to be reviewed and approved before publishing.</p>', false, true);

-- ============================================
-- ORDERS TABLE (Manual WhatsApp Orders)
-- ============================================
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  customer_email TEXT,
  delivery_pincode TEXT,
  delivery_address TEXT,
  subtotal INTEGER NOT NULL DEFAULT 0, -- In paise
  discount_amount INTEGER NOT NULL DEFAULT 0, -- In paise
  shipping_charge INTEGER NOT NULL DEFAULT 0, -- In paise
  total_amount INTEGER NOT NULL DEFAULT 0, -- In paise
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'partially_paid', 'paid', 'refunded')),
  order_status TEXT NOT NULL DEFAULT 'enquiry' CHECK (order_status IN ('enquiry', 'pending_confirmation', 'confirmed', 'in_progress', 'ready_to_ship', 'shipped', 'delivered', 'cancelled')),
  tracking_number TEXT,
  customisation_notes TEXT,
  notes TEXT,
  whatsapp_message_id TEXT,
  order_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  confirmed_at TIMESTAMPTZ,
  shipped_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_customer_phone ON orders(customer_phone);
CREATE INDEX idx_orders_order_status ON orders(order_status);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_order_date ON orders(order_date DESC);

-- ============================================
-- ORDER ITEMS TABLE
-- ============================================
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  product_sku TEXT,
  product_name TEXT NOT NULL,
  selected_color TEXT,
  selected_size TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price INTEGER NOT NULL, -- In paise
  total_price INTEGER NOT NULL, -- In paise
  customisation_details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);

-- ============================================
-- CUSTOM ORDER ENQUIRIES
-- ============================================
CREATE TABLE custom_order_enquiries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  customer_email TEXT,
  product_category TEXT,
  preferred_color TEXT,
  bangle_size TEXT,
  quantity INTEGER,
  occasion TEXT,
  required_delivery_date DATE,
  approximate_budget INTEGER, -- In paise
  additional_requirements TEXT,
  reference_images TEXT[], -- URLs or descriptions
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'quoted', 'confirmed', 'in_progress', 'completed', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_custom_order_enquiries_status ON custom_order_enquiries(status);
CREATE INDEX idx_custom_order_enquiries_created_at ON custom_order_enquiries(created_at DESC);

-- ============================================
-- UPDATED_AT TRIGGER FUNCTION
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_admin_users_updated_at BEFORE UPDATE ON admin_users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_product_variants_updated_at BEFORE UPDATE ON product_variants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_offers_updated_at BEFORE UPDATE ON offers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_shipping_settings_updated_at BEFORE UPDATE ON shipping_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_homepage_banners_updated_at BEFORE UPDATE ON homepage_banners FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_announcements_updated_at BEFORE UPDATE ON announcements FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customer_reviews_updated_at BEFORE UPDATE ON customer_reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_website_settings_updated_at BEFORE UPDATE ON website_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_faqs_updated_at BEFORE UPDATE ON faqs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_policies_updated_at BEFORE UPDATE ON policies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_custom_order_enquiries_updated_at BEFORE UPDATE ON custom_order_enquiries FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipping_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE homepage_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_order_enquiries ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PUBLIC READ POLICIES
-- ============================================

-- Categories: Public can read active, visible categories
CREATE POLICY "Public can read active categories" ON categories
  FOR SELECT USING (is_active = true AND is_visible = true);

-- Products: Public can read published products
CREATE POLICY "Public can read published products" ON products
  FOR SELECT USING (status = 'published');

-- Product Images: Public can read images of published products
CREATE POLICY "Public can read product images" ON product_images
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM products
      WHERE products.id = product_images.product_id
      AND products.status = 'published'
    )
  );

-- Product Variants: Public can read variants of published products
CREATE POLICY "Public can read product variants" ON product_variants
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM products
      WHERE products.id = product_variants.product_id
      AND products.status = 'published'
      AND product_variants.is_active = true
    )
  );

-- Offers: Public can read active offers within date range
CREATE POLICY "Public can read active offers" ON offers
  FOR SELECT USING (
    is_active = true
    AND starts_at <= NOW() AT TIME ZONE timezone
    AND ends_at >= NOW() AT TIME ZONE timezone
  );

-- Shipping Settings: Public can read active settings
CREATE POLICY "Public can read shipping settings" ON shipping_settings
  FOR SELECT USING (true);

-- Homepage Banners: Public can read active banners within date range
CREATE POLICY "Public can read active banners" ON homepage_banners
  FOR SELECT USING (
    is_active = true
    AND (starts_at IS NULL OR starts_at <= NOW())
    AND (ends_at IS NULL OR ends_at >= NOW())
  );

-- Announcements: Public can read active announcements within date range
CREATE POLICY "Public can read active announcements" ON announcements
  FOR SELECT USING (
    is_active = true
    AND (starts_at IS NULL OR starts_at <= NOW())
    AND (ends_at IS NULL OR ends_at >= NOW())
  );

-- Customer Reviews: Public can read approved reviews
CREATE POLICY "Public can read approved reviews" ON customer_reviews
  FOR SELECT USING (is_approved = true);

-- Website Settings: Public can read public settings
CREATE POLICY "Public can read public settings" ON website_settings
  FOR SELECT USING (is_public = true);

-- FAQs: Public can read active FAQs
CREATE POLICY "Public can read active FAQs" ON faqs
  FOR SELECT USING (is_active = true);

-- Policies: Public can read published policies
CREATE POLICY "Public can read published policies" ON policies
  FOR SELECT USING (is_published = true);

-- ============================================
-- ADMIN POLICIES (Full access for authenticated admins)
-- ============================================

-- Admin Users: Admins can read all admin users
CREATE POLICY "Admins can read admin users" ON admin_users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- Categories: Admins can manage all categories
CREATE POLICY "Admins can manage categories" ON categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- Products: Admins can manage all products
CREATE POLICY "Admins can manage products" ON products
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- Product Images: Admins can manage all product images
CREATE POLICY "Admins can manage product images" ON product_images
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- Product Variants: Admins can manage all product variants
CREATE POLICY "Admins can manage product variants" ON product_variants
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- Offers: Admins can manage all offers
CREATE POLICY "Admins can manage offers" ON offers
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- Shipping Settings: Admins can manage shipping settings
CREATE POLICY "Admins can manage shipping settings" ON shipping_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- Homepage Banners: Admins can manage all banners
CREATE POLICY "Admins can manage homepage banners" ON homepage_banners
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- Announcements: Admins can manage all announcements
CREATE POLICY "Admins can manage announcements" ON announcements
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- Customer Reviews: Admins can manage all reviews
CREATE POLICY "Admins can manage customer reviews" ON customer_reviews
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- Website Settings: Admins can manage all settings
CREATE POLICY "Admins can manage website settings" ON website_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- FAQs: Admins can manage all FAQs
CREATE POLICY "Admins can manage FAQs" ON faqs
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- Policies: Admins can manage all policies
CREATE POLICY "Admins can manage policies" ON policies
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- Orders: Admins can manage all orders
CREATE POLICY "Admins can manage orders" ON orders
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- Order Items: Admins can manage all order items
CREATE POLICY "Admins can manage order items" ON order_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- Custom Order Enquiries: Admins can manage all enquiries
CREATE POLICY "Admins can manage custom order enquiries" ON custom_order_enquiries
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- ============================================
-- PUBLIC INSERT POLICIES (for contact forms)
-- ============================================

-- Custom Order Enquiries: Public can create enquiries
CREATE POLICY "Public can create custom order enquiries" ON custom_order_enquiries
  FOR INSERT WITH CHECK (true);

-- Orders: Public can create orders (for WhatsApp checkout tracking)
CREATE POLICY "Public can create orders" ON orders
  FOR INSERT WITH CHECK (true);

-- Order Items: Public can create order items
CREATE POLICY "Public can create order items" ON order_items
  FOR INSERT WITH CHECK (true);