import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { X, Plus, Minus, Trash2, Truck, Tag, CheckCircle, AlertCircle } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useSettings } from '../../context/SettingsContext'
import { shippingApi, offersApi } from '../../services/api'
import { formatPrice, generateWhatsAppUrl, generateCheckoutMessage } from '../../utils/helpers'
import { cn } from '../../utils/helpers'
import LoadingSpinner from '../ui/LoadingSpinner'
import toast from 'react-hot-toast'

const CartDrawer = ({ isOpen, onClose }) => {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    getCartTotal,
    getCartItemCount,
    validateCart,
    getCartForCheckout,
    validating,
  } = useCart()

  const { formatPrice: formatPriceSetting, whatsappNumber, brandName } = useSettings()
  const navigate = useNavigate()

  const [discountInfo, setDiscountInfo] = useState({ discount: 0, appliedOffer: null })
  const [shippingInfo, setShippingInfo] = useState({ eligible: false, remaining: 0 })
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [validationIssues, setValidationIssues] = useState([])

  // Calculate totals
  const subtotal = getCartTotal()
  const itemCount = getCartItemCount()

  // Validate cart on open
  useEffect(() => {
    if (isOpen && cartItems.length > 0) {
      validateCart().then(result => {
        setValidationIssues(result.issues || [])
      })
    }
  }, [isOpen, cartItems, validateCart])

  // Calculate discount
  useEffect(() => {
    if (cartItems.length > 0) {
      const productIds = cartItems.map(item => item.productId)
      // We'd need category IDs too, but for now use product IDs
      offersApi.calculateDiscount(subtotal, productIds, []).then(result => {
        if (result.success) {
          setDiscountInfo(result.data)
        }
      })
    } else {
      setDiscountInfo({ discount: 0, appliedOffer: null })
    }
  }, [cartItems, subtotal])

  // Check free shipping
  useEffect(() => {
    if (cartItems.length > 0) {
      shippingApi.checkFreeShipping(subtotal - (discountInfo.discount || 0), true).then(result => {
        setShippingInfo(result)
      })
    } else {
      setShippingInfo({ eligible: false, remaining: 0 })
    }
  }, [cartItems, subtotal, discountInfo.discount])

  const estimatedTotal = subtotal - (discountInfo.discount || 0)

  const handleCheckout = async () => {
    if (cartItems.length === 0) return

    setCheckoutLoading(true)
    try {
      // Validate cart one more time
      const validation = await validateCart()
      if (!validation.valid && validation.issues.some(i => i.type === 'out_of_stock' || i.type === 'unavailable')) {
        toast.error('Some items are no longer available. Please review your cart.')
        return
      }

      const cartForCheckout = getCartForCheckout()

      // Prepare customer info (in real app, this would come from a form)
      // For now, we'll prompt for basic info
      const customerName = prompt('Please enter your name:')
      if (!customerName) {
        setCheckoutLoading(false)
        return
      }

      const pincode = prompt('Please enter your delivery PIN code:')
      if (!pincode) {
        setCheckoutLoading(false)
        return
      }

      const customisation = prompt('Any customisation requirements? (Optional)')
      const instructions = prompt('Any additional instructions? (Optional)')

      const customerInfo = { name: customerName.trim(), pincode: pincode.trim(), customisation, instructions }

      // Generate WhatsApp message
      const message = generateCheckoutMessage(
        cartForCheckout,
        customerInfo,
        {
          brandName,
          whatsappNumber,
        },
        discountInfo,
        shippingInfo
      )

      const whatsappUrl = generateWhatsAppUrl(whatsappNumber, message)
      window.open(whatsappUrl, '_blank')

      toast.success('WhatsApp opened with your order details!')
    } catch (error) {
      console.error('Checkout error:', error)
      toast.error('Failed to open WhatsApp. Please try again.')
    } finally {
      setCheckoutLoading(false)
    }
  }

  const formatPriceLocal = (amount) => formatPriceSetting(amount)

  if (!isOpen) return null

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Cart Drawer */}
      <aside
        className={cn(
          'cart-drawer fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-xl flex flex-col',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-neutral-light">
          <h2 className="font-serif text-xl font-medium text-dark">Shopping Cart</h2>
          <button
            onClick={onClose}
            className="p-2 text-neutral-dark hover:text-primary transition-colors"
            aria-label="Close cart"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {validationIssues.length > 0 && (
            <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <h4 className="font-medium text-amber-800 mb-2 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Cart Updates
              </h4>
              <ul className="space-y-1 text-sm text-amber-700">
                {validationIssues.map((issue, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="flex-shrink-0">•</span>
                    <span>{issue.message}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <ShoppingBag className="w-16 h-16 text-neutral-light mb-4" />
              <h3 className="font-serif text-lg font-medium text-dark mb-2">Your cart is empty</h3>
              <p className="text-neutral-dark text-sm mb-6">Add some beautiful jewellery to get started</p>
              <button
                onClick={() => { onClose(); navigate('/shop'); }}
                className="btn-primary"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 p-3 bg-neutral-light/50 rounded-xl"
                >
                  {/* Product Image */}
                  <div className="w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-neutral-light relative">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-neutral-light">
                        <span className="text-2xl">💍</span>
                      </div>
                    )}
                    {item.stockStatus === 'out_of_stock' && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="text-white text-xs font-medium px-2 py-1 bg-red-600 rounded">Out of Stock</span>
                      </div>
                    )}
                  </div>

                  {/* Product Details */}
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={onClose}
                      className="font-medium text-dark hover:text-primary transition-colors line-clamp-2 mb-1 block"
                    >
                      {item.name}
                    </Link>

                    <div className="flex items-center gap-2 text-sm text-neutral-dark mb-2">
                      {item.selectedColor && (
                        <span className="px-2 py-0.5 bg-neutral/50 rounded text-xs">{item.selectedColor}</span>
                      )}
                      {item.selectedSize && (
                        <span className="px-2 py-0.5 bg-neutral/50 rounded text-xs">{item.selectedSize}</span>
                      )}
                      {item.isCustomizable && (
                        <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded text-xs">Customizable</span>
                      )}
                      {item.preparationTimeDays && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs">
                          {item.preparationTimeDays} days prep
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="price price-current">{formatPriceLocal(item.unitPrice)}</span>

                      {/* Quantity Selector */}
                      <div className="quantity-selector">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="quantity-btn"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 1)}
                          min="1"
                          max={item.stockStatus === 'made_to_order' ? 99 : item.availableStock}
                          className="quantity-input"
                          aria-label="Quantity"
                        />
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.stockStatus !== 'made_to_order' && item.quantity >= item.availableStock}
                          className="quantity-btn"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Remove & Price */}
                  <div className="flex flex-col items-end justify-between">
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="p-1 text-neutral-dark hover:text-red-600 transition-colors"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <span className="font-semibold text-dark">{formatPriceLocal(item.totalPrice)}</span>
                  </div>
                </div>
              ))}

              {/* Cart Summary */}
              <div className="border-t border-neutral-light pt-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-dark">Subtotal ({itemCount} items)</span>
                  <span className="font-medium text-dark">{formatPriceLocal(subtotal)}</span>
                </div>

                {discountInfo.discount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Discount ({discountInfo.appliedOffer?.name || 'Special Offer'})</span>
                    <span className="font-medium">-{formatPriceLocal(discountInfo.discount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span className="text-neutral-dark">Shipping</span>
                  <span className="font-medium text-dark">
                    {shippingInfo.eligible ? (
                      <span className="flex items-center gap-1 text-green-600">
                        <CheckCircle className="w-4 h-4" />
                        Free
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <Truck className="w-4 h-4" />
                        Calculated at checkout
                      </span>
                    )}
                  </span>
                </div>

                {!shippingInfo.eligible && shippingInfo.remaining > 0 && (
                  <div className="progress">
                    <div
                      className="progress-bar"
                      style={{ width: `${Math.min(100, ((subtotal - (discountInfo.discount || 0)) / shippingInfo.threshold) * 100)}%` }}
                    />
                  </div>
                )}

                <div className="flex justify-between text-lg font-semibold pt-2 border-t border-neutral-light">
                  <span>Estimated Total</span>
                  <span className="price price-current">{formatPriceLocal(estimatedTotal)}</span>
                </div>

                {!shippingInfo.eligible && (
                  <p className="text-xs text-neutral-dark text-center">
                    Shipping charges will be confirmed based on your delivery location.
                  </p>
                )}

                {discountInfo.appliedOffer && (
                  <p className="text-xs text-secondary text-center">
                    Applied: {discountInfo.appliedOffer.name}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-4 border-t border-neutral-light space-y-3">
          {cartItems.length > 0 && (
            <>
              <button
                onClick={handleCheckout}
                disabled={checkoutLoading}
                className="btn-whatsapp w-full justify-center"
              >
                <MessageCircle className="w-5 h-5" />
                {checkoutLoading ? (
                  <>
                    <LoadingSpinner size="sm" className="text-white" />
                    Processing...
                  </>
                ) : (
                  'Proceed to WhatsApp Checkout'
                )}
              </button>

              <button
                onClick={() => { onClose(); navigate('/shop'); }}
                className="btn-outline w-full justify-center"
              >
                Continue Shopping
              </button>
            </>
          )}
        </div>
      </aside>
    </>
  )
}

export default CartDrawer