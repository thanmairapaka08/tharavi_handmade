import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

const WishlistContext = createContext(null)

const WISHLIST_STORAGE_KEY = 'tharavi_wishlist'

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState([])
  const [loading, setLoading] = useState(true)

  // Load wishlist from localStorage on init
  useEffect(() => {
    try {
      const stored = localStorage.getItem(WISHLIST_STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        setWishlistItems(parsed)
      }
    } catch (error) {
      console.error('Error loading wishlist from localStorage:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  // Save wishlist to localStorage whenever it changes
  useEffect(() => {
    if (!loading) {
      try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistItems))
      } catch (error) {
        console.error('Error saving wishlist to localStorage:', error)
      }
    }
  }, [wishlistItems, loading])

  const addToWishlist = useCallback((product) => {
    setWishlistItems(prev => {
      if (prev.some(item => item.productId === product.id)) {
        return prev // Already in wishlist
      }
      return [...prev, {
        productId: product.id,
        sku: product.sku,
        name: product.name,
        slug: product.slug,
        imageUrl: product.images?.[0]?.image_url || product.image_url,
        price: product.sale_price || product.regular_price,
        addedAt: new Date().toISOString(),
      }]
    })
  }, [])

  const removeFromWishlist = useCallback((productId) => {
    setWishlistItems(prev => prev.filter(item => item.productId !== productId))
  }, [])

  const toggleWishlist = useCallback((product) => {
    setWishlistItems(prev => {
      if (prev.some(item => item.productId === product.id)) {
        return prev.filter(item => item.productId !== product.id)
      }
      return [...prev, {
        productId: product.id,
        sku: product.sku,
        name: product.name,
        slug: product.slug,
        imageUrl: product.images?.[0]?.image_url || product.image_url,
        price: product.sale_price || product.regular_price,
        addedAt: new Date().toISOString(),
      }]
    })
  }, [])

  const isInWishlist = useCallback((productId) => {
    return wishlistItems.some(item => item.productId === productId)
  }, [wishlistItems])

  const clearWishlist = useCallback(() => {
    setWishlistItems([])
  }, [])

  const moveToCart = useCallback((productId, addToCart) => {
    const item = wishlistItems.find(i => item.productId === productId)
    if (item) {
      // We need to fetch full product data for cart
      // This will be handled by the component using this context
      removeFromWishlist(productId)
      return item
    }
    return null
  }, [wishlistItems, removeFromWishlist])

  const getWishlistCount = useCallback(() => {
    return wishlistItems.length
  }, [wishlistItems])

  const value = {
    wishlistItems,
    loading,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist,
    clearWishlist,
    moveToCart,
    getWishlistCount,
    count: getWishlistCount(),
  }

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  )
}

export const useWishlist = () => {
  const context = useContext(WishlistContext)
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider')
  }
  return context
}