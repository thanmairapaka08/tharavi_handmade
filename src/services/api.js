import { supabase, handleSupabaseError, handleSupabaseSuccess } from '../lib/supabase'

// ============================================
// CATEGORIES API
// ============================================

export const categoriesApi = {
  // Get all active categories for public view
  getActive: async () => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .eq('is_visible', true)
      .order('display_order', { ascending: true })

    if (error) return handleSupabaseError(error, 'getActive categories')
    return handleSupabaseSuccess(data)
  },

  // Get all categories for admin (including inactive)
  getAll: async () => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true })

    if (error) return handleSupabaseError(error, 'getAll categories')
    return handleSupabaseSuccess(data)
  },

  // Get single category by slug
  getBySlug: async (slug) => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .eq('is_visible', true)
      .single()

    if (error) return handleSupabaseError(error, 'getBySlug category')
    return handleSupabaseSuccess(data)
  },

  // Create category (admin)
  create: async (categoryData) => {
    const { data, error } = await supabase
      .from('categories')
      .insert(categoryData)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'create category')
    return handleSupabaseSuccess(data)
  },

  // Update category (admin)
  update: async (id, updates) => {
    const { data, error } = await supabase
      .from('categories')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'update category')
    return handleSupabaseSuccess(data)
  },

  // Delete category (admin)
  delete: async (id) => {
    // Check if category has products first
    const { data: products, error: checkError } = await supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .eq('category_id', id)

    if (checkError) return handleSupabaseError(checkError, 'check category products')

    if (products && products.length > 0) {
      return { success: false, error: 'Cannot delete category with products. Move or delete products first.' }
    }

    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)

    if (error) return handleSupabaseError(error, 'delete category')
    return handleSupabaseSuccess({ id })
  },

  // Reorder categories (admin)
  reorder: async (categoryOrders) => {
    // categoryOrders = [{ id, display_order }, ...]
    const updates = categoryOrders.map(({ id, display_order }) =>
      supabase.from('categories').update({ display_order }).eq('id', id)
    )

    const results = await Promise.all(updates)
    const errors = results.filter(r => r.error)

    if (errors.length > 0) {
      return handleSupabaseError(errors[0].error, 'reorder categories')
    }
    return handleSupabaseSuccess({ updated: categoryOrders.length })
  },
}

// ============================================
// PRODUCTS API
// ============================================

export const productsApi = {
  // Get published products with filters (public)
  getPublished: async (options = {}) => {
    let query = supabase
      .from('products')
      .select(`
        *,
        category:categories(id, name, slug),
        images:product_images(image_url, alt_text, display_order, is_primary)
      `)
      .eq('status', 'published')
      .order('created_at', { ascending: false })

    if (options.categoryId) {
      query = query.eq('category_id', options.categoryId)
    }

    if (options.categorySlug) {
      const { data: cat } = await supabase
        .from('categories')
        .select('id')
        .eq('slug', options.categorySlug)
        .single()
      if (cat) query = query.eq('category_id', cat.id)
    }

    if (options.featured) {
      query = query.eq('is_featured', true)
    }

    if (options.bestseller) {
      query = query.eq('is_bestseller', true)
    }

    if (options.newArrival) {
      query = query.eq('is_new_arrival', true)
    }

    if (options.onSale) {
      query = query.not('sale_price', 'is', null)
    }

    if (options.minPrice !== undefined) {
      query = query.gte('regular_price', options.minPrice)
    }

    if (options.maxPrice !== undefined) {
      query = query.lte('regular_price', options.maxPrice)
    }

    if (options.inStock) {
      query = query.in('stock_status', ['in_stock', 'low_stock', 'made_to_order'])
    }

    if (options.search) {
      query = query.textSearch('name', options.search)
    }

    // Sorting
    switch (options.sort) {
      case 'price_asc':
        query = query.order('regular_price', { ascending: true })
        break
      case 'price_desc':
        query = query.order('regular_price', { ascending: false })
        break
      case 'newest':
      default:
        query = query.order('created_at', { ascending: false })
        break
    }

    // Pagination
    if (options.limit) {
      query = query.limit(options.limit)
    }
    if (options.offset) {
      query = query.range(options.offset, options.offset + (options.limit || 10) - 1)
    }

    const { data, error, count } = await query

    if (error) return handleSupabaseError(error, 'getPublished products')
    return handleSupabaseSuccess({ data, count })
  },

  // Get single product by slug (public)
  getBySlug: async (slug) => {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        category:categories(id, name, slug),
        images:product_images(image_url, alt_text, display_order, is_primary),
        variants:product_variants(id, sku, color, size, price_adjustment, stock_quantity, is_active)
      `)
      .eq('slug', slug)
      .eq('status', 'published')
      .single()

    if (error) return handleSupabaseError(error, 'getBySlug product')
    return handleSupabaseSuccess(data)
  },

  // Get product by ID (admin)
  getById: async (id) => {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        category:categories(id, name, slug),
        images:product_images(image_url, alt_text, display_order, is_primary),
        variants:product_variants(id, sku, color, size, price_adjustment, stock_quantity, is_active)
      `)
      .eq('id', id)
      .single()

    if (error) return handleSupabaseError(error, 'getById product')
    return handleSupabaseSuccess(data)
  },

  // Get all products for admin (with filters)
  getAll: async (options = {}) => {
    let query = supabase
      .from('products')
      .select(`
        *,
        category:categories(id, name, slug),
        images:product_images(image_url, alt_text, display_order, is_primary)
      `, { count: 'exact' })
      .order('created_at', { ascending: false })

    if (options.status) {
      query = query.eq('status', options.status)
    }

    if (options.categoryId) {
      query = query.eq('category_id', options.categoryId)
    }

    if (options.search) {
      query = query.or(`name.ilike.%${options.search}%,sku.ilike.%${options.search}%`)
    }

    if (options.featured !== undefined) {
      query = query.eq('is_featured', options.featured)
    }

    if (options.bestseller !== undefined) {
      query = query.eq('is_bestseller', options.bestseller)
    }

    if (options.lowStock) {
      query = query.eq('stock_status', 'low_stock')
    }

    if (options.outOfStock) {
      query = query.eq('stock_status', 'out_of_stock')
    }

    // Pagination
    if (options.limit) {
      query = query.limit(options.limit)
    }
    if (options.offset) {
      query = query.range(options.offset, options.offset + (options.limit || 20) - 1)
    }

    const { data, error, count } = await query

    if (error) return handleSupabaseError(error, 'getAll products')
    return handleSupabaseSuccess({ data, count })
  },

  // Create product (admin)
  create: async (productData) => {
    const { data, error } = await supabase
      .from('products')
      .insert(productData)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'create product')
    return handleSupabaseSuccess(data)
  },

  // Update product (admin)
  update: async (id, updates) => {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'update product')
    return handleSupabaseSuccess(data)
  },

  // Delete product (admin)
  delete: async (id) => {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)

    if (error) return handleSupabaseError(error, 'delete product')
    return handleSupabaseSuccess({ id })
  },

  // Duplicate product (admin)
  duplicate: async (id) => {
    const { data: product, error: fetchError } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single()

    if (fetchError) return handleSupabaseError(fetchError, 'fetch product for duplicate')

    const { images, variants, ...productData } = product
    const newProductData = {
      ...productData,
      sku: productData.sku ? `${productData.sku}-COPY` : null,
      slug: `${productData.slug}-copy-${Date.now()}`,
      name: `${productData.name} (Copy)`,
      status: 'draft',
      is_featured: false,
      is_bestseller: false,
      is_new_arrival: false,
      created_at: undefined,
      updated_at: undefined,
      published_at: undefined,
    }

    const { data: newProduct, error } = await supabase
      .from('products')
      .insert(newProductData)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'duplicate product')

    // Duplicate images
    if (images && images.length > 0) {
      const imageInserts = images.map(img => ({
        product_id: newProduct.id,
        image_url: img.image_url,
        alt_text: img.alt_text,
        display_order: img.display_order,
        is_primary: img.is_primary,
      }))
      await supabase.from('product_images').insert(imageInserts)
    }

    // Duplicate variants
    if (variants && variants.length > 0) {
      const variantInserts = variants.map(v => ({
        product_id: newProduct.id,
        sku: v.sku ? `${v.sku}-COPY` : null,
        color: v.color,
        size: v.size,
        price_adjustment: v.price_adjustment,
        stock_quantity: v.stock_quantity,
        is_active: v.is_active,
      }))
      await supabase.from('product_variants').insert(variantInserts)
    }

    return handleSupabaseSuccess(newProduct)
  },

  // Toggle featured status
  toggleFeatured: async (id, isFeatured) => {
    return productsApi.update(id, { is_featured: isFeatured })
  },

  // Toggle bestseller status
  toggleBestseller: async (id, isBestseller) => {
    return productsApi.update(id, { is_bestseller: isBestseller })
  },

  // Toggle new arrival status
  toggleNewArrival: async (id, isNewArrival) => {
    return productsApi.update(id, { is_new_arrival: isNewArrival })
  },

  // Publish/Unpublish
  setStatus: async (id, status) => {
    const updates = { status }
    if (status === 'published') {
      updates.published_at = new Date().toISOString()
    }
    return productsApi.update(id, updates)
  },

  // Search products
  search: async (query, options = {}) => {
    let q = supabase
      .from('products')
      .select(`
        *,
        category:categories(id, name, slug),
        images:product_images(image_url, alt_text, display_order, is_primary)
      `)
      .eq('status', 'published')
      .textSearch('name', query)
      .order('created_at', { ascending: false })

    if (options.limit) q = q.limit(options.limit)

    const { data, error } = await q

    if (error) return handleSupabaseError(error, 'search products')
    return handleSupabaseSuccess(data)
  },
}

// ============================================
// PRODUCT IMAGES API
// ============================================

export const productImagesApi = {
  // Upload image to Supabase Storage
  upload: async (file, bucket = 'product-images', path) => {
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
    const filePath = path ? `${path}/${fileName}` : fileName

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      })

    if (error) return handleSupabaseError(error, 'upload image')

    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path)

    return handleSupabaseSuccess({ path: data.path, publicUrl })
  },

  // Delete image from Supabase Storage
  delete: async (path, bucket = 'product-images') => {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path])

    if (error) return handleSupabaseError(error, 'delete image')
    return handleSupabaseSuccess({ path })
  },

  // Get product images from database
  getByProductId: async (productId) => {
    const { data, error } = await supabase
      .from('product_images')
      .select('*')
      .eq('product_id', productId)
      .order('display_order', { ascending: true })

    if (error) return handleSupabaseError(error, 'get product images')
    return handleSupabaseSuccess(data)
  },

  // Add image record to database
  create: async (imageData) => {
    const { data, error } = await supabase
      .from('product_images')
      .insert(imageData)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'create image record')
    return handleSupabaseSuccess(data)
  },

  // Update image record
  update: async (id, updates) => {
    const { data, error } = await supabase
      .from('product_images')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'update image record')
    return handleSupabaseSuccess(data)
  },

  // Delete image record
  deleteRecord: async (id) => {
    const { error } = await supabase
      .from('product_images')
      .delete()
      .eq('id', id)

    if (error) return handleSupabaseError(error, 'delete image record')
    return handleSupabaseSuccess({ id })
  },

  // Reorder images
  reorder: async (imageOrders) => {
    // imageOrders = [{ id, display_order, is_primary }, ...]
    const updates = imageOrders.map(({ id, display_order, is_primary }) =>
      supabase.from('product_images').update({ display_order, is_primary }).eq('id', id)
    )

    const results = await Promise.all(updates)
    const errors = results.filter(r => r.error)

    if (errors.length > 0) {
      return handleSupabaseError(errors[0].error, 'reorder images')
    }
    return handleSupabaseSuccess({ updated: imageOrders.length })
  },
}

// ============================================
// OFFERS API
// ============================================

export const offersApi = {
  // Get active offers for public
  getActive: async () => {
    const now = new Date().toISOString()
    const { data, error } = await supabase
      .from('offers')
      .select('*')
      .eq('is_active', true)
      .lte('starts_at', now)
      .gte('ends_at', now)
      .order('priority', { ascending: false })

    if (error) return handleSupabaseError(error, 'getActive offers')
    return handleSupabaseSuccess(data)
  },

  // Get all offers for admin
  getAll: async () => {
    const { data, error } = await supabase
      .from('offers')
      .select('*')
      .order('priority', { ascending: false })

    if (error) return handleSupabaseError(error, 'getAll offers')
    return handleSupabaseSuccess(data)
  },

  // Get offer by ID
  getById: async (id) => {
    const { data, error } = await supabase
      .from('offers')
      .select('*')
      .eq('id', id)
      .single()

    if (error) return handleSupabaseError(error, 'getById offer')
    return handleSupabaseSuccess(data)
  },

  // Create offer (admin)
  create: async (offerData) => {
    const { data, error } = await supabase
      .from('offers')
      .insert(offerData)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'create offer')
    return handleSupabaseSuccess(data)
  },

  // Update offer (admin)
  update: async (id, updates) => {
    const { data, error } = await supabase
      .from('offers')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'update offer')
    return handleSupabaseSuccess(data)
  },

  // Delete offer (admin)
  delete: async (id) => {
    const { error } = await supabase
      .from('offers')
      .delete()
      .eq('id', id)

    if (error) return handleSupabaseError(error, 'delete offer')
    return handleSupabaseSuccess({ id })
  },

  // Calculate discount for cart
  calculateDiscount: async (subtotal, productIds = [], categoryIds = []) => {
    const { data: offers, error } = await supabase
      .from('offers')
      .select('*')
      .eq('is_active', true)
      .lte('starts_at', new Date().toISOString())
      .gte('ends_at', new Date().toISOString())
      .order('priority', { ascending: false })

    if (error) return handleSupabaseError(error, 'calculateDiscount')

    if (!offers || offers.length === 0) {
      return handleSupabaseSuccess({ discount: 0, appliedOffer: null })
    }

    // Find the best applicable offer
    for (const offer of offers) {
      // Check category eligibility
      if (offer.applicable_categories && offer.applicable_categories.length > 0) {
        const hasEligibleCategory = categoryIds.some(catId =>
          offer.applicable_categories.includes(catId)
        )
        if (!hasEligibleCategory) continue
      }

      // Check product eligibility
      if (offer.applicable_products && offer.applicable_products.length > 0) {
        const hasEligibleProduct = productIds.some(prodId =>
          offer.applicable_products.includes(prodId)
        )
        if (!hasEligibleProduct) continue
      }

      // Check minimum order amount
      if (offer.minimum_order_amount && subtotal < offer.minimum_order_amount) {
        continue
      }

      // Calculate discount based on type
      let discount = 0
      if (offer.discount_type === 'tiered' && offer.discount_config?.tiers) {
        // Find highest applicable tier
        for (const tier of offer.discount_config.tiers.sort((a, b) => b.min_amount - a.min_amount)) {
          if (subtotal >= tier.min_amount) {
            discount = Math.round(subtotal * tier.discount_percentage / 100)
            if (offer.maximum_discount_amount) {
              discount = Math.min(discount, offer.maximum_discount_amount)
            }
            break
          }
        }
      } else if (offer.discount_type === 'percentage') {
        discount = Math.round(subtotal * (offer.discount_config?.percentage || 0) / 100)
        if (offer.maximum_discount_amount) {
          discount = Math.min(discount, offer.maximum_discount_amount)
        }
      } else if (offer.discount_type === 'fixed_amount') {
        discount = offer.discount_config?.amount || 0
      }

      if (discount > 0) {
        return handleSupabaseSuccess({
          discount,
          appliedOffer: {
            id: offer.id,
            name: offer.name,
            discount_type: offer.discount_type,
          }
        })
      }
    }

    return handleSupabaseSuccess({ discount: 0, appliedOffer: null })
  },
}

// ============================================
// SHIPPING SETTINGS API
// ============================================

export const shippingApi = {
  getSettings: async () => {
    const { data, error } = await supabase
      .from('shipping_settings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        // No settings found, return defaults
        return handleSupabaseSuccess({
          is_free_shipping_enabled: false,
          free_shipping_threshold: 99900,
          calculate_after_discount: true,
          eligible_regions: ['India'],
          default_shipping_charge: 0,
          shipping_charge_note: 'Shipping charges will be confirmed based on your delivery location.',
        })
      }
      return handleSupabaseError(error, 'getSettings shipping')
    }
    return handleSupabaseSuccess(data)
  },

  updateSettings: async (settings) => {
    // Try to update existing first
    const { data: existing } = await supabase
      .from('shipping_settings')
      .select('id')
      .limit(1)
      .single()

    let result
    if (existing) {
      result = await supabase
        .from('shipping_settings')
        .update(settings)
        .eq('id', existing.id)
        .select()
        .single()
    } else {
      result = await supabase
        .from('shipping_settings')
        .insert(settings)
        .select()
        .single()
    }

    if (result.error) return handleSupabaseError(result.error, 'updateSettings shipping')
    return handleSupabaseSuccess(result.data)
  },

  checkFreeShipping: async (subtotal, afterDiscount = true) => {
    const { data: settings } = await shippingApi.getSettings()
    if (!settings?.is_free_shipping_enabled) {
      return { eligible: false, remaining: settings?.free_shipping_threshold || 99900 }
    }

    const threshold = settings.free_shipping_threshold
    const eligible = afterDiscount ? subtotal >= threshold : subtotal >= threshold
    const remaining = eligible ? 0 : Math.max(0, threshold - subtotal)

    return { eligible, remaining, threshold }
  },
}

// ============================================
// HOMEPAGE BANNERS API
// ============================================

export const bannersApi = {
  getActive: async () => {
    const now = new Date().toISOString()
    const { data, error } = await supabase
      .from('homepage_banners')
      .select('*')
      .eq('is_active', true)
      .or(`starts_at.is.null,starts_at.lte.${now}`)
      .or(`ends_at.is.null,ends_at.gte.${now}`)
      .order('display_order', { ascending: true })

    if (error) return handleSupabaseError(error, 'getActive banners')
    return handleSupabaseSuccess(data)
  },

  getAll: async () => {
    const { data, error } = await supabase
      .from('homepage_banners')
      .select('*')
      .order('display_order', { ascending: true })

    if (error) return handleSupabaseError(error, 'getAll banners')
    return handleSupabaseSuccess(data)
  },

  create: async (bannerData) => {
    const { data, error } = await supabase
      .from('homepage_banners')
      .insert(bannerData)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'create banner')
    return handleSupabaseSuccess(data)
  },

  update: async (id, updates) => {
    const { data, error } = await supabase
      .from('homepage_banners')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'update banner')
    return handleSupabaseSuccess(data)
  },

  delete: async (id) => {
    const { error } = await supabase
      .from('homepage_banners')
      .delete()
      .eq('id', id)

    if (error) return handleSupabaseError(error, 'delete banner')
    return handleSupabaseSuccess({ id })
  },

  reorder: async (bannerOrders) => {
    const updates = bannerOrders.map(({ id, display_order }) =>
      supabase.from('homepage_banners').update({ display_order }).eq('id', id)
    )

    const results = await Promise.all(updates)
    const errors = results.filter(r => r.error)

    if (errors.length > 0) {
      return handleSupabaseError(errors[0].error, 'reorder banners')
    }
    return handleSupabaseSuccess({ updated: bannerOrders.length })
  },
}

// ============================================
// ANNOUNCEMENTS API
// ============================================

export const announcementsApi = {
  getActive: async () => {
    const now = new Date().toISOString()
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .eq('is_active', true)
      .or(`starts_at.is.null,starts_at.lte.${now}`)
      .or(`ends_at.is.null,ends_at.gte.${now}`)
      .order('display_order', { ascending: true })

    if (error) return handleSupabaseError(error, 'getActive announcements')
    return handleSupabaseSuccess(data)
  },

  getAll: async () => {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('display_order', { ascending: true })

    if (error) return handleSupabaseError(error, 'getAll announcements')
    return handleSupabaseSuccess(data)
  },

  create: async (announcementData) => {
    const { data, error } = await supabase
      .from('announcements')
      .insert(announcementData)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'create announcement')
    return handleSupabaseSuccess(data)
  },

  update: async (id, updates) => {
    const { data, error } = await supabase
      .from('announcements')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'update announcement')
    return handleSupabaseSuccess(data)
  },

  delete: async (id) => {
    const { error } = await supabase
      .from('announcements')
      .delete()
      .eq('id', id)

    if (error) return handleSupabaseError(error, 'delete announcement')
    return handleSupabaseSuccess({ id })
  },
}

// ============================================
// CUSTOMER REVIEWS API
// ============================================

export const reviewsApi = {
  getApproved: async (productId = null) => {
    let query = supabase
      .from('customer_reviews')
      .select('*')
      .eq('is_approved', true)
      .order('review_date', { ascending: false })

    if (productId) {
      query = query.eq('product_id', productId)
    }

    const { data, error } = await query

    if (error) return handleSupabaseError(error, 'getApproved reviews')
    return handleSupabaseSuccess(data)
  },

  getAll: async () => {
    const { data, error } = await supabase
      .from('customer_reviews')
      .select('*, product:products(name, slug)')
      .order('created_at', { ascending: false })

    if (error) return handleSupabaseError(error, 'getAll reviews')
    return handleSupabaseSuccess(data)
  },

  create: async (reviewData) => {
    const { data, error } = await supabase
      .from('customer_reviews')
      .insert(reviewData)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'create review')
    return handleSupabaseSuccess(data)
  },

  update: async (id, updates) => {
    const { data, error } = await supabase
      .from('customer_reviews')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'update review')
    return handleSupabaseSuccess(data)
  },

  delete: async (id) => {
    const { error } = await supabase
      .from('customer_reviews')
      .delete()
      .eq('id', id)

    if (error) return handleSupabaseError(error, 'delete review')
    return handleSupabaseSuccess({ id })
  },

  toggleApproved: async (id, isApproved) => {
    return reviewsApi.update(id, { is_approved: isApproved })
  },

  toggleFeatured: async (id, isFeatured) => {
    return reviewsApi.update(id, { is_featured: isFeatured })
  },
}

// ============================================
// WEBSITE SETTINGS API
// ============================================

export const settingsApi = {
  getAll: async (publicOnly = true) => {
    let query = supabase
      .from('website_settings')
      .select('*')
      .order('setting_key', { ascending: true })

    if (publicOnly) {
      query = query.eq('is_public', true)
    }

    const { data, error } = await query

    if (error) return handleSupabaseError(error, 'getAll settings')
    return handleSupabaseSuccess(data)
  },

  getByKey: async (key) => {
    const { data, error } = await supabase
      .from('website_settings')
      .select('*')
      .eq('setting_key', key)
      .single()

    if (error) return handleSupabaseError(error, 'getByKey settings')
    return handleSupabaseSuccess(data)
  },

  update: async (key, value, description = null) => {
    const updates = { setting_value: value }
    if (description) updates.description = description

    const { data, error } = await supabase
      .from('website_settings')
      .update(updates)
      .eq('setting_key', key)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'update settings')
    return handleSupabaseSuccess(data)
  },

  // Bulk update
  bulkUpdate: async (settingsArray) => {
    // settingsArray = [{ setting_key, setting_value, description? }, ...]
    const results = []
    for (const setting of settingsArray) {
      const result = await settingsApi.update(setting.setting_key, setting.setting_value, setting.description)
      if (!result.success) return result
      results.push(result.data)
    }
    return handleSupabaseSuccess(results)
  },
}

// ============================================
// FAQs API
// ============================================

export const faqsApi = {
  getActive: async () => {
    const { data, error } = await supabase
      .from('faqs')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true })

    if (error) return handleSupabaseError(error, 'getActive FAQs')
    return handleSupabaseSuccess(data)
  },

  getAll: async () => {
    const { data, error } = await supabase
      .from('faqs')
      .select('*')
      .order('display_order', { ascending: true })

    if (error) return handleSupabaseError(error, 'getAll FAQs')
    return handleSupabaseSuccess(data)
  },

  create: async (faqData) => {
    const { data, error } = await supabase
      .from('faqs')
      .insert(faqData)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'create FAQ')
    return handleSupabaseSuccess(data)
  },

  update: async (id, updates) => {
    const { data, error } = await supabase
      .from('faqs')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'update FAQ')
    return handleSupabaseSuccess(data)
  },

  delete: async (id) => {
    const { error } = await supabase
      .from('faqs')
      .delete()
      .eq('id', id)

    if (error) return handleSupabaseError(error, 'delete FAQ')
    return handleSupabaseSuccess({ id })
  },

  reorder: async (faqOrders) => {
    const updates = faqOrders.map(({ id, display_order }) =>
      supabase.from('faqs').update({ display_order }).eq('id', id)
    )

    const results = await Promise.all(updates)
    const errors = results.filter(r => r.error)

    if (errors.length > 0) {
      return handleSupabaseError(errors[0].error, 'reorder FAQs')
    }
    return handleSupabaseSuccess({ updated: faqOrders.length })
  },
}

// ============================================
// POLICIES API
// ============================================

export const policiesApi = {
  getPublished: async () => {
    const { data, error } = await supabase
      .from('policies')
      .select('*')
      .eq('is_published', true)
      .order('title', { ascending: true })

    if (error) return handleSupabaseError(error, 'getPublished policies')
    return handleSupabaseSuccess(data)
  },

  getAll: async () => {
    const { data, error } = await supabase
      .from('policies')
      .select('*')
      .order('title', { ascending: true })

    if (error) return handleSupabaseError(error, 'getAll policies')
    return handleSupabaseSuccess(data)
  },

  getBySlug: async (slug) => {
    const { data, error } = await supabase
      .from('policies')
      .select('*')
      .eq('slug', slug)
      .single()

    if (error) return handleSupabaseError(error, 'getBySlug policy')
    return handleSupabaseSuccess(data)
  },

  create: async (policyData) => {
    const { data, error } = await supabase
      .from('policies')
      .insert(policyData)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'create policy')
    return handleSupabaseSuccess(data)
  },

  update: async (id, updates) => {
    const { data, error } = await supabase
      .from('policies')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'update policy')
    return handleSupabaseSuccess(data)
  },

  delete: async (id) => {
    const { error } = await supabase
      .from('policies')
      .delete()
      .eq('id', id)

    if (error) return handleSupabaseError(error, 'delete policy')
    return handleSupabaseSuccess({ id })
  },

  togglePublished: async (id, isPublished) => {
    return policiesApi.update(id, { is_published: isPublished })
  },
}

// ============================================
// ORDERS API
// ============================================

export const ordersApi = {
  // Create order from WhatsApp checkout
  create: async (orderData) => {
    const { data, error } = await supabase
      .from('orders')
      .insert(orderData)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'create order')
    return handleSupabaseSuccess(data)
  },

  // Get all orders for admin
  getAll: async (options = {}) => {
    let query = supabase
      .from('orders')
      .select(`
        *,
        items:order_items(*)
      `, { count: 'exact' })
      .order('order_date', { ascending: false })

    if (options.status) {
      query = query.eq('order_status', options.status)
    }

    if (options.paymentStatus) {
      query = query.eq('payment_status', options.paymentStatus)
    }

    if (options.search) {
      query = query.or(`order_number.ilike.%${options.search}%,customer_name.ilike.%${options.search}%,customer_phone.ilike.%${options.search}%`)
    }

    if (options.limit) {
      query = query.limit(options.limit)
    }
    if (options.offset) {
      query = query.range(options.offset, options.offset + (options.limit || 20) - 1)
    }

    const { data, error, count } = await query

    if (error) return handleSupabaseError(error, 'getAll orders')
    return handleSupabaseSuccess({ data, count })
  },

  // Get order by ID
  getById: async (id) => {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        items:order_items(*)
      `)
      .eq('id', id)
      .single()

    if (error) return handleSupabaseError(error, 'getById order')
    return handleSupabaseSuccess(data)
  },

  // Get order by order number
  getByOrderNumber: async (orderNumber) => {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        items:order_items(*)
      `)
      .eq('order_number', orderNumber)
      .single()

    if (error) return handleSupabaseError(error, 'getByOrderNumber order')
    return handleSupabaseSuccess(data)
  },

  // Update order (admin)
  update: async (id, updates) => {
    const { data, error } = await supabase
      .from('orders')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'update order')
    return handleSupabaseSuccess(data)
  },

  // Update order status
  updateStatus: async (id, orderStatus, paymentStatus = null) => {
    const updates = { order_status: orderStatus }
    if (paymentStatus) updates.payment_status = paymentStatus
    if (orderStatus === 'confirmed') updates.confirmed_at = new Date().toISOString()
    if (orderStatus === 'shipped') updates.shipped_at = new Date().toISOString()
    if (orderStatus === 'delivered') updates.delivered_at = new Date().toISOString()

    return ordersApi.update(id, updates)
  },
}

// ============================================
// CUSTOM ORDER ENQUIRIES API
// ============================================

export const customOrdersApi = {
  create: async (enquiryData) => {
    const { data, error } = await supabase
      .from('custom_order_enquiries')
      .insert(enquiryData)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'create custom order enquiry')
    return handleSupabaseSuccess(data)
  },

  getAll: async (options = {}) => {
    let query = supabase
      .from('custom_order_enquiries')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })

    if (options.status) {
      query = query.eq('status', options.status)
    }

    if (options.limit) {
      query = query.limit(options.limit)
    }
    if (options.offset) {
      query = query.range(options.offset, options.offset + (options.limit || 20) - 1)
    }

    const { data, error, count } = await query

    if (error) return handleSupabaseError(error, 'getAll custom orders')
    return handleSupabaseSuccess({ data, count })
  },

  getById: async (id) => {
    const { data, error } = await supabase
      .from('custom_order_enquiries')
      .select('*')
      .eq('id', id)
      .single()

    if (error) return handleSupabaseError(error, 'getById custom order')
    return handleSupabaseSuccess(data)
  },

  update: async (id, updates) => {
    const { data, error } = await supabase
      .from('custom_order_enquiries')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'update custom order')
    return handleSupabaseSuccess(data)
  },

  updateStatus: async (id, status) => {
    return customOrdersApi.update(id, { status })
  },
}

// ============================================
// ADMIN USERS API
// ============================================

export const adminUsersApi = {
  getAll: async () => {
    const { data, error } = await supabase
      .from('admin_users')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) return handleSupabaseError(error, 'getAll admin users')
    return handleSupabaseSuccess(data)
  },

  create: async (adminData) => {
    const { data, error } = await supabase
      .from('admin_users')
      .insert(adminData)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'create admin user')
    return handleSupabaseSuccess(data)
  },

  update: async (id, updates) => {
    const { data, error } = await supabase
      .from('admin_users')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return handleSupabaseError(error, 'update admin user')
    return handleSupabaseSuccess(data)
  },

  delete: async (id) => {
    const { error } = await supabase
      .from('admin_users')
      .delete()
      .eq('id', id)

    if (error) return handleSupabaseError(error, 'delete admin user')
    return handleSupabaseSuccess({ id })
  },
}

// ============================================
// DASHBOARD STATS API
// ============================================

export const dashboardApi = {
  getStats: async () => {
    const [
      { data: totalProducts },
      { data: publishedProducts },
      { data: draftProducts },
      { data: inStockProducts },
      { data: outOfStockProducts },
      { data: activeOffers },
      { data: recentOrders },
      { data: recentProducts },
    ] = await Promise.all([
      supabase.from('products').select('id', { count: 'exact', head: true }),
      supabase.from('products').select('id', { count: 'exact', head: true }).eq('status', 'published'),
      supabase.from('products').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
      supabase.from('products').select('id', { count: 'exact', head: true }).in('stock_status', ['in_stock', 'low_stock']),
      supabase.from('products').select('id', { count: 'exact', head: true }).eq('stock_status', 'out_of_stock'),
      supabase.from('offers').select('id', { count: 'exact', head: true })
        .eq('is_active', true)
        .lte('starts_at', new Date().toISOString())
        .gte('ends_at', new Date().toISOString()),
      supabase.from('orders').select('id, order_number, customer_name, total_amount, order_status, order_date')
        .order('order_date', { ascending: false })
        .limit(5),
      supabase.from('products').select('id, name, sku, status, updated_at')
        .order('updated_at', { ascending: false })
        .limit(5),
    ])

    return handleSupabaseSuccess({
      totalProducts: totalProducts?.length || 0,
      publishedProducts: publishedProducts?.length || 0,
      draftProducts: draftProducts?.length || 0,
      inStockProducts: inStockProducts?.length || 0,
      outOfStockProducts: outOfStockProducts?.length || 0,
      activeOffers: activeOffers?.length || 0,
      recentOrders: recentOrders || [],
      recentProducts: recentProducts || [],
    })
  },
}