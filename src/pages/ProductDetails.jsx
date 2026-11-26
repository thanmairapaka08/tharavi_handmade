import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Heart, ShoppingBag, MessageCircle, CheckCircle, Shield, Minus, Plus } from 'lucide-react'
import { productsApi } from '../services/api'
import ProductImageGallery from '../components/product/ProductImageGallery'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useSettings } from '../context/SettingsContext'
import { cn, generateWhatsAppUrl, generateCheckoutMessage } from '../utils/helpers'
import toast from 'react-hot-toast'

const ProductDetails = () => {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [selectedColor, setSelectedColor] = useState(null)
  const [selectedSize, setSelectedSize] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [customisation, setCustomisation] = useState('')

  const { addToCart } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()
  const { formatPrice: formatPriceSetting, whatsappNumber, brandName } = useSettings()

  useEffect(() => {
    fetchProduct()
  }, [slug])

  const fetchProduct = async () => {
    setLoading(true)
    try {
      const result = await productsApi.getBySlug(slug)
      if (result.success) {
        setProduct(result.data)
        if (result.data.available_colors?.length > 0) {
          setSelectedColor(result.data.available_colors[0])
        }
        if (result.data.available_sizes?.length > 0) {
          setSelectedSize(result.data.available_sizes[0])
        }
      } else {
        toast.error('Product not found')
        navigate('/shop', { replace: true })
      }
    } catch (error) {
      console.error('Error fetching product:', error)
      toast.error('Failed to load product')
    } finally {
      setLoading(false)
    }
  }

  const formatPriceLocal = (amount) => formatPriceSetting(amount)

  if (loading) {
    return (
      <div className="section">
        <div className="container-custom grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="animate-pulse">
            <div className="aspect-square bg-neutral-light rounded-xl skeleton" />
          </div>
          <div className="space-y-4">
            <div className="skeleton h-10 mb-3" />
            <div className="skeleton h-6 mb-2" />
            <div className="skeleton h-6 mb-2 w-3/4" />
            <div className="skeleton h-8 w-24 mb-4" />
            <div className="skeleton h-12 w-full mb-3" />
            <div className="skeleton h-10 w-32 mb-2" />
            <div className="skeleton h-12 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="section bg-accent">
        <div className="container-custom text-center">
          <h1 className="font-serif text-3xl font-medium text-dark mb-4">
            Product Not Found
          </h1>
          <p className="text-neutral-dark mb-6">
            The product you're looking for doesn't exist or is no longer available.
          </p>
          <Link to="/shop" className="btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    )
  }

  const currentPrice = product.sale_price || product.regular_price
  const hasSalePrice = product.sale_price && product.sale_price < product.regular_price
  const isInStock = product.stock_status !== 'out_of_stock'
  const isMadeToOrder = product.stock_status === 'made_to_order'

  const handleAddToCart = () => {
    if (!isInStock) return

    addToCart(product, {
      color: selectedColor,
      size: selectedSize,
      quantity,
      stockQuantity: product.stock_quantity,
    })

    toast.success('Item added to cart!')
  }

  const handleWhatsAppCheckout = () => {
    const message = generateCheckoutMessage(
      [{
        productId: product.id,
        sku: product.sku,
        name: product.name,
        selectedColor: selectedColor,
        selectedSize: selectedSize,
        quantity,
        unitPrice: currentPrice,
        totalPrice: currentPrice * quantity,
        isCustomizable: product.is_customizable,
        preparationTimeDays: product.preparation_time_days,
        preparationTimeNote: product.preparation_time_note,
      }],
      {
        name: '',
        pincode: '',
        customisation,
        instructions: '',
      },
      { brandName, whatsappNumber },
      { discount: 0, appliedOffer: null },
      { eligible: false, remaining: 0 }
    )

    const url = generateWhatsAppUrl(whatsappNumber, message)
    window.open(url, '_blank')
  }

  const handleToggleWishlist = () => {
    toggleWishlist(product)
  }

  const images = product.images || []

  return (
    <div className="section">
      <div className="container-custom">
        {/* Breadcrumb */}
        <nav className="text-sm text-neutral-dark mb-6" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="mx-2">›</span>
          <Link to="/shop" className="hover:text-primary">Shop</Link>
          {product.category && (
            <>
              <span className="mx-2">›</span>
              <Link to={`/category/${product.category.slug}`} className="hover:text-primary">
                {product.category.name}
              </Link>
            </>
          )}
          <span className="mx-2">›</span>
          <span className="text-dark font-medium">{product.name}</span>
        </nav>

        {/* Product Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Product Images */}
          <div className="space-y-4">
            {/* Main Image with Gallery */}
            <div className="bg-white rounded-xl overflow-hidden shadow-sm">
              <ProductImageGallery images={images} productName={product.name} />
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-3 mt-4 overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={cn(
                      'relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all',
                      index === selectedImageIndex
                        ? 'border-primary'
                        : 'border-transparent hover:border-secondary/50'
                    )}
                  >
                    <img
                      src={image.image_url}
                      alt={`${product.name} - Image ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Product Title */}
            <h1 className="font-serif text-3xl font-medium text-dark">{product.name}</h1>

            {/* SKU */}
            {product.sku && (
              <p className="text-sm text-neutral-dark">
                SKU: <span className="font-medium">{product.sku}</span>
              </p>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3">
              {hasSalePrice ? (
                <>
                  <span className="price price-current">{formatPriceLocal(currentPrice)}</span>
                  <span className="price-sale">{formatPriceLocal(product.regular_price)}</span>
                </>
              ) : (
                <span className="price price-current">{formatPriceLocal(currentPrice)}</span>
              )}
            </div>

            {/* Stock Status */}
            <div className="flex items-center gap-2">
              {isInStock ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <Shield className="w-5 h-5 text-red-600" />
              )}
              <span className={cn(
                'font-medium',
                isMadeToOrder ? 'text-amber-600' : 'text-green-600'
              )}>
                {isMadeToOrder
                  ? `Made to Order • ${product.preparation_time_days || 5} days preparation`
                  : 'In Stock'
                }
              </span>
            </div>

            {/* Description */}
            {product.description && (
              <div className="prose prose-sm max-w-none text-neutral-dark">
                <p className="whitespace-pre-line">{product.description}</p>
              </div>
            )}

            {/* Options */}
            {isInStock && (
              <div className="space-y-4">
                {/* Color Selection */}
                {product.available_colors?.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">
                      Colour
                    </label>
                    <div className="flex gap-2 flex-wrap">
                      {product.available_colors.map(color => (
                        <button
                          key={color}
                          onClick={() => setSelectedColor(color)}
                          className={cn(
                            'px-4 py-2 rounded-lg border text-sm font-medium transition-all',
                            selectedColor === color
                              ? 'border-primary bg-primary/10 text-primary'
                              : 'border-neutral-dark/30 text-neutral-dark hover:bg-neutral-light'
                          )}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Size Selection */}
                {product.available_sizes?.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">
                      Size
                    </label>
                    <select
                      value={selectedSize || ''}
                      onChange={(e) => setSelectedSize(e.target.value)}
                      className="input w-full"
                    >
                      <option value="">Select Size</option>
                      {product.available_sizes.map(size => (
                        <option key={size} value={size}>{size}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Quantity */}
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">
                    Quantity
                  </label>
                  <div className="quantity-selector">
                    <button
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      className={cn('quantity-btn', quantity <= 1 && 'opacity-50 cursor-not-allowed')}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      min="1"
                      max={isMadeToOrder ? 99 : product.stock_quantity}
                      className="quantity-input text-center"
                      aria-label="Quantity"
                    />
                    <button
                      onClick={() => setQuantity(q => Math.min(isMadeToOrder ? 99 : product.stock_quantity, q + 1))}
                      className="quantity-btn"
                      disabled={quantity >= (isMadeToOrder ? 99 : product.stock_quantity)}
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Customisation */}
                {product.is_customizable && (
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">
                      Customisation (Optional)
                    </label>
                    <textarea
                      value={customisation}
                      onChange={(e) => setCustomisation(e.target.value)}
                      placeholder="Any specific requirements..."
                      rows={3}
                      className="input resize-y"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleAddToCart}
                disabled={!isInStock}
                className={cn(
                  'flex-1 btn-primary justify-center',
                  !isInStock && 'opacity-50 cursor-not-allowed'
                )}
              >
                <ShoppingBag className="w-5 h-5 mr-2" />
                Add to Cart
              </button>

              <button
                onClick={handleToggleWishlist}
                className="flex-1 sm:flex-none btn-outline justify-center"
                aria-label={isInWishlist(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart className="w-5 h-5 mr-2" />
                Wishlist
              </button>

              <button
                onClick={handleWhatsAppCheckout}
                disabled={!isInStock}
                className="btn-whatsapp flex-1 sm:flex-none"
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                WhatsApp
              </button>
            </div>

            {/* WhatsApp Note */}
            {!isMadeToOrder && (
              <p className="text-xs text-neutral-dark">
                Your order will be confirmed after availability, delivery charges and payment details are verified.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetails