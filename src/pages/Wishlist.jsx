import React from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingBag, Trash2, Package, AlertCircle } from 'lucide-react'
import { useWishlist } from '../context/WishlistContext'
import { useCart } from '../context/CartContext'
import { useSettings } from '../context/SettingsContext'
import ProductCard from '../components/product/ProductCard'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { cn } from '../utils/helpers'

const Wishlist = () => {
  const { wishlistItems, removeFromWishlist, clearWishlist, count } = useWishlist()
  const { addToCart, getCartItemCount } = useCart()
  const { formatPrice } = useSettings()

  const handleMoveToCart = (product) => {
    addToCart(product)
    removeFromWishlist(product.id)
  }

  const formatPriceLocal = (amount) => formatPrice(amount)

  if (wishlistItems.length === 0) {
    return (
      <div className="section bg-accent">
        <div className="container-custom text-center">
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6">
            <Heart className="w-12 h-12 text-primary" />
          </div>

          <h1 className="font-serif text-3xl font-medium text-dark mb-4">
            Your Wishlist is Empty
          </h1>

          <p className="text-neutral-dark mb-8">
            Save your favourite pieces here for later. Browse our collections and add items to your wishlist.
          </p>

          <Link
            to="/shop"
            className="btn-primary inline-flex items-center gap-2"
          >
            <ShoppingBag className="w-5 h-5" />
            Start Shopping
          </Link>
        </div>
      </div>
    )
  }

  // Convert wishlist to product-like format for display
  const products = wishlistItems.map(item => ({
    id: item.productId,
    name: item.name,
    slug: item.slug,
    price: item.price,
    sale_price: null,
    regular_price: item.price,
    images: item.imageUrl ? [{ image_url: item.imageUrl }] : [],
    image_url: item.imageUrl,
    category: null,
    stock_status: 'available',
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: false,
    is_customizable: true,
    stock_quantity: 1,
    available_colors: [],
    available_sizes: [],
    preparation_time_days: null,
  }))

  return (
    <div className="section">
      <div className="container-custom">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-serif text-3xl font-medium text-dark flex items-center gap-3">
            <Heart className="w-8 h-8 text-primary" />
            <span>Wishlist ({count})</span>
          </h1>

          <div className="flex items-center gap-3">
            {count > 0 && (
              <button
                onClick={clearWishlist}
                className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 border border-red-200 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Clear All
              </button>
            )}
            <Link
              to="/cart"
              className="btn-primary inline-flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              Cart ({getCartItemCount()})
            </Link>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlistItems.map(item => (
            <div key={item.productId} className="relative">
              <ProductCard product={{
                id: item.productId,
                name: item.name,
                slug: item.slug,
                price: item.price,
                regular_price: item.price,
                images: item.imageUrl ? [{ image_url: item.imageUrl }] : [],
                is_customizable: true,
              }} />

              {/* Action Buttons */}
              <div className="absolute inset-x-0 bottom-3 flex gap-2 justify-center px-4">
                <button
                  onClick={() => handleMoveToCart(wishlistItems.find(i => i.productId === item.productId))}
                  className="flex-1 btn-outline text-sm py-2"
                >
                  Move to Cart
                </button>
                <button
                  onClick={() => removeFromWishlist(item.productId)}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center text-red-600 hover:bg-red-50 transition-colors"
                  aria-label={`Remove from wishlist`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State for Individual Items */}
        <div className="text-center mt-12 py-12 bg-white rounded-xl border border-neutral-light">
          <div className="w-16 h-16 bg-neutral-light rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-neutral-dark/50" />
          </div>
          <h3 className="font-serif text-lg font-medium text-dark mb-2">
            Ready to check out?
          </h3>
          <p className="text-neutral-dark mb-4">
            Items in your wishlist are not reserved. Add them to cart when you're ready to buy.
          </p>
          <Link
            to="/cart"
            className="btn-primary inline-flex items-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" />
            View Cart
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Wishlist