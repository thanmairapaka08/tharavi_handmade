import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

const CartContext = createContext(null)

const CART_STORAGE_KEY = 'tharavi_cart'

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [validating, setValidating] = useState(false)

  // Load cart from localStorage on init
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        setCartItems(parsed)
      }
    } catch (error) {
      console.error('Error loading cart from localStorage:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (!loading) {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems))
      } catch (error) {
        console.error('Error saving cart to localStorage:', error)
      }
    }
  }, [cartItems, loading])

  const addToCart = useCallback(async (product, selectedVariant = {}) => {
    setCartItems(prev => {
      // Check if item already exists with same variant
      const existingIndex = prev.findIndex(item =>
        item.productId === product.id &&
        item.selectedColor === selectedVariant.color &&
        item.selectedSize === selectedVariant.size
      )

      if (existingIndex >= 0) {
        // Update quantity
        const updated = [...prev]
        const newQuantity = updated[existingIndex].quantity + (selectedVariant.quantity || 1)
        // Check stock
        const availableStock = selectedVariant.stockQuantity ?? product.stock_quantity
        if (newQuantity > availableStock && product.stock_status !== 'made_to_order') {
          return prev // Don't add if exceeds stock
        }
        updated[existingIndex].quantity = newQuantity
        updated[existingIndex].totalPrice = newQuantity * updated[existingIndex].unitPrice
        return updated
      } else {
        // Add new item
        const unitPrice = product.sale_price || product.regular_price
        const newItem = {
          id: `${product.id}-${Date.now()}`,
          productId: product.id,
          sku: product.sku,
          name: product.name,
          slug: product.slug,
          imageUrl: product.images?.[0]?.image_url || product.image_url,
          unitPrice,
          quantity: selectedVariant.quantity || 1,
          selectedColor: selectedVariant.color || null,
          selectedSize: selectedVariant.size || null,
          totalPrice: unitPrice * (selectedVariant.quantity || 1),
          stockStatus: product.stock_status,
          availableStock: selectedVariant.stockQuantity ?? product.stock_quantity,
          isCustomizable: product.is_customizable,
          preparationTimeDays: product.preparation_time_days,
          preparationTimeNote: product.preparation_time_note,
        }
        return [...prev, newItem]
      }
    })
  }, [])

  const updateQuantity = useCallback((itemId, quantity) => {
    if (quantity < 1) return

    setCartItems(prev => prev.map(item => {
      if (item.id !== itemId) return item

      // Check stock
      if (quantity > item.availableStock && item.stockStatus !== 'made_to_order') {
        return item
      }

      return {
        ...item,
        quantity,
        totalPrice: item.unitPrice * quantity,
      }
    }))
  }, [])

  const removeFromCart = useCallback((itemId) => {
    setCartItems(prev => prev.filter(item => item.id !== itemId))
  }, [])

  const clearCart = useCallback(() => {
    setCartItems([])
  }, [])

  const getCartTotal = useCallback(() => {
    return cartItems.reduce((sum, item) => sum + item.totalPrice, 0)
  }, [cartItems])

  const getCartItemCount = useCallback(() => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0)
  }, [cartItems])

  // Validate cart against current database prices and stock
  const validateCart = useCallback(async () => {
    if (cartItems.length === 0) return { valid: true, issues: [] }

    setValidating(true)
    const issues = []

    try {
      const productIds = [...new Set(cartItems.map(item => item.productId))]

      const { data: products, error } = await supabase
        .from('products')
        .select('id, sku, name, regular_price, sale_price, stock_quantity, stock_status, is_customizable, preparation_time_days, preparation_time_note, images:product_images(image_url)')
        .in('id', productIds)
        .eq('status', 'published')

      if (error) throw error

      const productMap = new Map(products.map(p => [p.id, p]))

      setCartItems(prev => prev.map(item => {
        const product = productMap.get(item.productId)
        if (!product) {
          issues.push({
            type: 'unavailable',
            itemId: item.id,
            message: `${item.name} is no longer available`
          })
          return { ...item, _removed: true }
        }

        const currentPrice = product.sale_price || product.regular_price
        const priceChanged = currentPrice !== item.unitPrice
        const stockChanged = product.stock_quantity !== item.availableStock
        const statusChanged = product.stock_status !== item.stockStatus

        if (priceChanged) {
          issues.push({
            type: 'price_changed',
            itemId: item.id,
            productName: item.name,
            oldPrice: item.unitPrice,
            newPrice: currentPrice,
            message: `Price updated for ${item.name}`
          })
        }

        if (stockChanged || statusChanged) {
          if (product.stock_status === 'out_of_stock') {
            issues.push({
              type: 'out_of_stock',
              itemId: item.id,
              productName: item.name,
              message: `${item.name} is now out of stock`
            })
          } else if (product.stock_quantity < item.quantity && product.stock_status !== 'made_to_order') {
            issues.push({
              type: 'low_stock',
              itemId: item.id,
              productName: item.name,
              available: product.stock_quantity,
              requested: item.quantity,
              message: `Only ${product.stock_quantity} left in stock for ${item.name}`
            })
          }
        }

        return {
          ...item,
          unitPrice: currentPrice,
          totalPrice: currentPrice * item.quantity,
          availableStock: product.stock_quantity,
          stockStatus: product.stock_status,
          isCustomizable: product.is_customizable,
          preparationTimeDays: product.preparation_time_days,
          preparationTimeNote: product.preparation_time_note,
          imageUrl: product.images?.[0]?.image_url || item.imageUrl,
        }
      }))

      // Remove unavailable items
      setCartItems(prev => prev.filter(item => !item._removed))

      return { valid: issues.length === 0, issues }
    } catch (error) {
      console.error('Error validating cart:', error)
      return { valid: false, issues: [{ type: 'error', message: 'Failed to validate cart' }] }
    } finally {
      setValidating(false)
    }
  }, [cartItems])

  const getCartForCheckout = useCallback(() => {
    return cartItems.map(item => ({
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
    }))
  }, [cartItems])

  const value = {
    cartItems,
    loading,
    validating,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartTotal,
    getCartItemCount,
    validateCart,
    getCartForCheckout,
    itemCount: getCartItemCount(),
    subtotal: getCartTotal(),
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}