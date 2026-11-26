import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingBag, Tag, Sparkles, Truck } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'
import { useSettings } from '../../context/SettingsContext'
import { formatPrice, getStockStatusLabel, getStockStatusBadgeClass, cn } from '../../utils/helpers'
import LoadingSpinner from '../ui/LoadingSpinner'

const ProductCard = ({ product, variant = 'default' }) => {
  const { addToCart } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()
  const { formatPrice: formatPriceSetting } = useSettings()

  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(false)
  const [addingToCart, setAddingToCart] = useState(false)
  const [addingToWishlist, setAddingToWishlist] = useState(false)

  const primaryImage = product.images?.find(img => img.is_primary)?.image_url
    || product.images?.[0]?.image_url
    || product.image_url

  const inWishlist = isInWishlist(product.id)
  const currentPrice = product.sale_price || product.regular_price
  const hasSalePrice = product.sale_price && product.sale_price < product.regular_price
  const isOutOfStock = product.stock_status === 'out_of_stock'
  const isMadeToOrder = product.stock_status === 'made_to_order'

  const handleAddToCart = async (e) => {
    e.preventDefault()
    e.stopPropagation()

    if (isOutOfStock) return

    setAddingToCart(true)
    try {
      await addToCart(product)
    } finally {
      setAddingToCart(false)
    }
  }

  const handleToggleWishlist = async (e) => {
    e.preventDefault()
    e.stopPropagation()

    setAddingToWishlist(true)
    try {
      await toggleWishlist(product)
    } finally {
      setAddingToWishlist(false)
    }
  }

  const formatPriceLocal = (amount) => formatPriceSetting(amount)

  // Variant styles
  const variantStyles = {
    default: 'card card-hover aspect-product',
    compact: 'card card-hover aspect-square',
    featured: 'card card-hover aspect-product',
  }

  const imageStyles = {
    default: 'aspect-product',
    compact: 'aspect-square',
    featured: 'aspect-product',
  }

  return (
    <article className={cn(variantStyles[variant], 'relative group')}>
      {/* Product Image */}
      <Link to={`/product/${product.slug}`} className="block relative overflow-hidden" aria-label={`View ${product.name}`}>
        <div className={cn(imageStyles[variant], 'relative overflow-hidden bg-neutral-light')}>
          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 flex items-center justify-center">
              <LoadingSpinner size="md" color="secondary" />
            </div>
          )}

          {primaryImage && !imageError ? (
            <img
              src={primaryImage}
              alt={product.name}
              className={cn(
                'w-full h-full object-cover transition-transform duration-500 ease-out',
                imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105',
                'group-hover:scale-105'
              )}
              onLoad={() => setImageLoaded(true)}
              onError={() => { setImageError(true); setImageLoaded(true); }}
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-neutral-light text-neutral-dark/50">
              <span className="text-4xl">💍</span>
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.is_new_arrival && (
              <span className="badge-new">New Arrival</span>
            )}
            {hasSalePrice && (
              <span className="badge-sale">Sale</span>
            )}
            {product.is_featured && variant === 'featured' && (
              <span className="badge bg-secondary/10 text-secondary">Featured</span>
            )}
            {product.is_bestseller && (
              <span className="badge bg-amber-100 text-amber-800">Bestseller</span>
            )}
            {product.is_customizable && (
              <span className="badge-custom flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Customizable
              </span>
            )}
            {isMadeToOrder && (
              <span className="badge-made-to-order flex items-center gap-1">
                <Truck className="w-3 h-3" />
                Made to Order
              </span>
            )}
          </div>

          {/* Wishlist Button */}
          <button
            onClick={handleToggleWishlist}
            disabled={addingToWishlist}
            className={cn(
              'absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center',
              'transition-all duration-200 hover:scale-110',
              inWishlist ? 'text-primary' : 'text-neutral-dark hover:text-primary',
              'group-hover:opacity-100 opacity-0'
            )}
            aria-label={inWishlist ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            aria-pressed={inWishlist}
          >
            <Heart
              className={cn('w-5 h-5 transition-colors', inWishlist ? 'fill-current' : '')}
              fill={inWishlist ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth={2}
            />
            {addingToWishlist && <LoadingSpinner size="sm" color="primary" />}
          </button>

          {/* Quick Add to Cart */}
          {!isOutOfStock && !isMadeToOrder && (
            <button
              onClick={handleAddToCart}
              disabled={addingToCart}
              className={cn(
                'absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-2 bg-white/90 backdrop-blur-sm rounded-lg',
                'text-sm font-medium text-dark shadow-lg',
                'transition-all duration-200 hover:bg-white hover:shadow-xl',
                'group-hover:opacity-100 group-hover:translate-x-[-50%] group-hover:translate-y-0',
                'opacity-0 translate-y-2'
              )}
              aria-label={`Add ${product.name} to cart`}
            >
              {addingToCart ? (
                <LoadingSpinner size="sm" color="primary" />
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 inline-block mr-1" />
                  Add to Cart
                </>
              )}
            </button>
          )}

          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium text-sm">
                Out of Stock
              </span>
            </div>
          )}

          {isMadeToOrder && (
            <div className="absolute bottom-3 left-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg text-center text-xs text-amber-800">
              Made to order - {product.preparation_time_days || 'Custom'} days preparation
            </div>
          )}
        </div>
      </Link>

      {/* Product Info */}
      <div className="p-4 pt-3">
        {/* Category */}
        {product.category && (
          <Link
            to={`/category/${product.category.slug}`}
            className="text-xs text-secondary font-medium hover:underline mb-1.5 inline-block"
          >
            {product.category.name}
          </Link>
        )}

        {/* Name */}
        <Link to={`/product/${product.slug}`} className="block group" aria-label={`View ${product.name}`}>
          <h3 className="font-serif text-base font-medium text-dark group-hover:text-primary transition-colors line-clamp-2 mb-2">
            {product.name}
          </h3>
        </Link>

        {/* SKU */}
        {product.sku && (
          <p className="text-xs text-neutral-dark mb-2">SKU: {product.sku}</p>
        )}

        {/* Price */}
        <div className="flex items-baseline gap-2">
          {hasSalePrice ? (
            <>
              <span className="price price-current">{formatPriceLocal(currentPrice)}</span>
              <span className="price-sale">{formatPriceLocal(product.regular_price)}</span>
            </>
          ) : (
            <span className="price price-current">{formatPriceLocal(currentPrice)}</span>
          )}

          {product.stock_status === 'low_stock' && (
            <span className="ml-auto text-xs text-amber-600">Only {product.stock_quantity} left</span>
          )}
        </div>

        {/* Stock Status */}
        <div className="mt-2">
          <span className={cn('badge', getStockStatusBadgeClass(product.stock_status))}>
            {getStockStatusLabel(product.stock_status)}
          </span>
        </div>

        {/* View Details Button for Made to Order / Out of Stock */}
        {(isMadeToOrder || isOutOfStock) && (
          <Link
            to={`/product/${product.slug}`}
            className="mt-3 block w-full text-center btn-outline text-sm py-2"
          >
            View Details
          </Link>
        )}
      </div>
    </article>
  )
}

export default ProductCard