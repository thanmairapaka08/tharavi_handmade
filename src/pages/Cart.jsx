import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, Trash2, Plus, Minus, MessageCircle, Tag, Truck, CheckCircle } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useSettings } from '../context/SettingsContext'
import { useAuth } from '../context/AuthContext'
import { formatPrice, generateWhatsAppUrl, generateCheckoutMessage } from '../utils/helpers'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, getCartTotal, getCartItemCount, validateCart } = useCart()
  const { formatPrice: formatPriceSetting, whatsappNumber, brandName } = useSettings()
  const navigate = useNavigate()

  const subtotal = getCartTotal()
  const itemCount = getCartItemCount()

  const formatPriceLocalFn = (amount) => formatPriceSetting(amount)

  if (cartItems.length === 0) {
    return (
      <div className="section bg-accent">
        <div className="container-custom text-center">
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-12 h-12 text-primary" />
          </div>

          <h1 className="font-serif text-3xl font-medium text-dark mb-4">
            Your Cart is Empty
          </h1>

          <p className="text-neutral-dark mb-8">
            Your shopping cart is empty. Start adding items from our collection.
          </p>

          <Link
            to="/shop"
            className="btn-primary inline-flex items-center gap-2"
          >
            <ShoppingBag className="w-5 h-5" />
            Continue Shopping
          </Link>
        </div>
      </div>
    )
  }

  const handleQuantityChange = (item, newQuantity) => {
    if (newQuantity < 1) return
    updateQuantity(item.id, newQuantity)
  }

  const handleRemoveItem = (item) => {
    removeFromCart(item.id)
    toast.success(`${item.name} removed from cart`)
  }

  const handleCheckout = () => {
    // Open WhatsApp with checkout message
    const customerInfo = {
      name: '',
      pincode: '',
      customisation: '',
      instructions: '',
    }

    const message = generateCheckoutMessage(
      cartItems.map(item => ({
        productId: item.productId,
        sku: item.sku,
        name: item.name,
        selectedColor: item.selectedColor,
        selectedSize: item.selectedSize,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
        isCustomizable: item.isCustomizable,
        preparationTimeDays: item.preparationTimeDays,
        preparationTimeNote: item.preparationTimeNote,
      })),
      customerInfo,
      { brandName, whatsappNumber },
      { discount: 0, appliedOffer: null },
      { eligible: false, remaining: 0 }
    )

    const whatsappUrl = generateWhatsAppUrl(whatsappNumber, message)
    window.open(whatsappUrl, '_blank')
  }

  return (
    <div className="section">
      <div className="container-custom">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-serif text-3xl font-medium text-dark flex items-center gap-3">
            <ShoppingBag className="w-8 h-8 text-primary" />
            <span>Shopping Cart ({itemCount} items)</span>
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 p-4 border border-neutral-light rounded-xl bg-white"
                >
                  {/* Product Image */}
                  <div className="w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-neutral-light">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">💍</div>
                    )}
                  </div>

                  {/* Product Details */}
                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${item.slug}`} className="font-medium text-dark hover:text-primary line-clamp-2">
                      {item.name}
                    </Link>

                    {item.selectedColor && (
                      <p className="text-sm text-neutral-dark">Colour: {item.selectedColor}</p>
                    )}
                    {item.selectedSize && (
                      <p className="text-sm text-neutral-dark">Size: {item.selectedSize}</p>
                    )}

                    <div className="mt-2 flex items-center center gap-4">
                      <div className="quantity-selector">
                        <button
                          onClick={() => handleQuantityChange(item, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="quantity-btn"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item, parseInt(e.target.value) || 1)}
                          min="1"
                          className="quantity-input"
                        />
                        <button
                          onClick={() => handleQuantityChange(item, item.quantity + 1)}
                          disabled={item.quantity >= (item.availableStock || 10)}
                          className="quantity-btn"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <button
                        onClick={() => handleRemoveItem(item)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Price and Total */}
                  <div className="flex flex-col items-end justify-between">
                    <div className="text-right">
                      <p className="price price-current">{formatPriceLocalFn(item.totalPrice)}</p>
                      {item.quantity > 1 && (
                        <p className="text-xs text-neutral-dark">
                          {item.quantity} × {formatPriceLocalFn(item.unitPrice)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-neutral-light rounded-xl p-6">
              <h2 className="font-serif text-xl font-medium text-dark mb-4">
                Order Summary
              </h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-neutral-dark">Subtotal ({itemCount} items)</span>
                  <span className="font-medium text-dark">{formatPriceLocalFn(subtotal)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-neutral-dark">Shipping</span>
                  <span className="font-medium text-dark">Calculated at checkout</span>
                </div>

                <div className="border-t border-neutral-light pt-3">
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Estimated Total</span>
                    <span className="price price-current">{formatPriceLocalFn(subtotal)}</span>
                  </div>
                </div>
              </div>

              {/* Shipping Info */}
              <div className="mb-6 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-amber-800 font-medium mb-1">
                      Shipping charges will be confirmed based on your delivery location
                    </p>
                    <p className="text-xs text-amber-700">
                      We offer Pan-India shipping. Final shipping cost will be shared via WhatsApp.
                    </p>
                  </div>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={handleCheckout}
                className="btn-whatsapp w-full justify-center"
              >
                <MessageCircle className="w-5 h-5" />
                Proceed to WhatsApp Checkout
              </button>

              <Link
                to="/shop"
                className="w-full text-center btn-outline mt-3"
              >
                Continue Shopping
              </Link>

              <div className="mt-6 pt-4 border-t border-neutral-light text-xs text-neutral-dark text-center">
                <p>Your order will be confirmed after availability, delivery charges and payment details are verified.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart