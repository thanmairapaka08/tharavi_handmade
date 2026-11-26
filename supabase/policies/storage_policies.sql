-- Tharavi Handmade - Supabase Storage Configuration
-- Run this in Supabase SQL Editor AFTER creating the database schema

-- ============================================
-- STORAGE BUCKETS
-- ============================================

-- Create storage buckets
-- Note: These need to be created via Supabase Dashboard or API
-- This file documents the required buckets and policies

/*
BUCKETS TO CREATE IN SUPABASE DASHBOARD > STORAGE:

1. product-images (Public)
   - For product photographs
   - Public read access
   - Admin write access

2. category-images (Public)
   - For category images
   - Public read access
   - Admin write access

3. homepage-banners (Public)
   - For homepage hero and promotional banners
   - Public read access
   - Admin write access

4. offer-banners (Public)
   - For sale/promotional banners
   - Public read access
   - Admin write access

5. review-images (Public)
   - For customer review photos
   - Public read access
   - Admin write access

6. website-assets (Public)
   - For logo, favicon, general website assets
   - Public read access
   - Admin write access
*/

-- ============================================
-- STORAGE POLICIES
-- ============================================

-- Enable RLS on storage.objects (if not already enabled)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PRODUCT IMAGES BUCKET POLICIES
-- ============================================

-- Public read access for product images
CREATE POLICY "Public read access for product images" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

-- Admin write access for product images
CREATE POLICY "Admin write access for product images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'product-images'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- Admin update access for product images
CREATE POLICY "Admin update access for product images" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'product-images'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- Admin delete access for product images
CREATE POLICY "Admin delete access for product images" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'product-images'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- ============================================
-- CATEGORY IMAGES BUCKET POLICIES
-- ============================================

CREATE POLICY "Public read access for category images" ON storage.objects
  FOR SELECT USING (bucket_id = 'category-images');

CREATE POLICY "Admin write access for category images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'category-images'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

CREATE POLICY "Admin update access for category images" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'category-images'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

CREATE POLICY "Admin delete access for category images" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'category-images'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- ============================================
-- HOMEPAGE BANNERS BUCKET POLICIES
-- ============================================

CREATE POLICY "Public read access for homepage banners" ON storage.objects
  FOR SELECT USING (bucket_id = 'homepage-banners');

CREATE POLICY "Admin write access for homepage banners" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'homepage-banners'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

CREATE POLICY "Admin update access for homepage banners" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'homepage-banners'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

CREATE POLICY "Admin delete access for homepage banners" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'homepage-banners'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- ============================================
-- OFFER BANNERS BUCKET POLICIES
-- ============================================

CREATE POLICY "Public read access for offer banners" ON storage.objects
  FOR SELECT USING (bucket_id = 'offer-banners');

CREATE POLICY "Admin write access for offer banners" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'offer-banners'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

CREATE POLICY "Admin update access for offer banners" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'offer-banners'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

CREATE POLICY "Admin delete access for offer banners" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'offer-banners'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- ============================================
-- REVIEW IMAGES BUCKET POLICIES
-- ============================================

CREATE POLICY "Public read access for review images" ON storage.objects
  FOR SELECT USING (bucket_id = 'review-images');

CREATE POLICY "Admin write access for review images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'review-images'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

CREATE POLICY "Admin update access for review images" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'review-images'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

CREATE POLICY "Admin delete access for review images" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'review-images'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- ============================================
-- WEBSITE ASSETS BUCKET POLICIES
-- ============================================

CREATE POLICY "Public read access for website assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'website-assets');

CREATE POLICY "Admin write access for website assets" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'website-assets'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

CREATE POLICY "Admin update access for website assets" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'website-assets'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

CREATE POLICY "Admin delete access for website assets" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'website-assets'
    AND EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.is_active = true
    )
  );

-- ============================================
-- FILE SIZE LIMITS (Configure in Supabase Dashboard)
-- ============================================

/*
RECOMMENDED FILE SIZE LIMITS IN SUPABASE DASHBOARD > STORAGE > BUCKETS > SETTINGS:

product-images: 10MB per file
category-images: 5MB per file
homepage-banners: 10MB per file
offer-banners: 10MB per file
review-images: 5MB per file
website-assets: 5MB per file

ALLOWED MIME TYPES:
- image/jpeg
- image/jpg
- image/png
- image/webp
*/

-- ============================================
-- HELPER FUNCTION: Get public URL for an object
-- ============================================

/*
Usage in application code:

const { data } = supabase.storage
  .from('product-images')
  .getPublicKey('path/to/image.jpg')

const publicUrl = data.publicUrl
*/

-- ============================================
-- CLEANUP POLICY (Optional - for removing orphaned images)
-- ============================================

/*
-- This would be a scheduled function (Edge Function) to clean up
-- images not referenced in any table after 30 days
-- Not implemented in this migration - requires Supabase Edge Functions
*/