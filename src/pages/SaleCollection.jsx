import React, { useState, useEffect } from 'react'
import { Tag, Clock, ShoppingBag, Star } from 'lucide-react'
import { productsApi, offersApi } from '../services/api'
import ProductCard from '../components/product/ProductCard'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const SaleCollection = () => {
  const [saleProducts, setSaleProducts] = useState([])
  const [activeOffer, setActiveOffer] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSaleData()
  }, [])

  const fetchSaleData = async () => {
    setLoading(true)
    try {
      // Get active offers
      const offersResult = await offersApi.getActive()
      if (offersResult.success && offersResult.data.length > 0) {
        setActiveOffer(offersResult.data[0])
      }

      // Get products on sale
      const productsResult = await productsApi.getPublished({ onSale: true, limit: 20 })
      if (productsResult.success) {
        setSaleProducts(productsResult.data.data || productsResult.data)
      }
    } catch (error) {
      console.error('Error fetching sale data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDiscountPercentage = (product) => {
    if (!product.sale_price || product.sale_price >= product.regular_price) return 0
    return Math.round(((product.regular_price - product.sale_price) / product.regular_price) * 100)
  }

  if (loading) {
    return (
      <div className="section">
        <div className="container-custom text-center">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    )
  }

  return (
    <div className="section">
      <div className="container-custom">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-serif text-3xl font-medium text-dark mb-4 flex items-center justify-center gap-3">
            <Tag className="w-8 h-8 text-primary" />
            Sale Collection
          </h1>
          <p className="text-neutral-dark max-w-2xl mx-auto">
            Discover beautiful handcrafted jewellery at special prices. Limited time offers!
          </p>
        </div>

        {/* Active Offer Banner */}
        {activeOffer && (
          <div className="bg-gradient-to-r from-primary to-secondary rounded-2xl p-6 md:p-8 text-center text-accent mb-10">
            <h2 className="font-serif text-2xl md:text-3xl font-bold mb-3">
              {activeOffer.name}
            </h2>
            <p className="text-accent/90 mb-4 max-w-2xl mx-auto">
              {activeOffer.description || 'Enjoy special discounts on selected items.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
              <span className="bg-accent/20 px-4 py-2 rounded-full">
                <Clock className="w-4 h-4 inline mr-1" />
                Valid: {new Date(activeOffer.starts_at).toLocaleDateString('en-IN')} - {new Date(activeOffer.ends_at).toLocaleDateString('en-IN')}
              </span>
              {activeOffer.discount_config?.tiers && activeOffer.discount_config.tiers.length > 0 && (
                <span className="bg-accent/20 px-4 py-2 rounded-full">
                  Up to {activeOffer.discount_config.tiers[0]?.discount_percentage || 10}% OFF
                </span>
              )}
            </div>
          </div>
        )}

        {/* Sale Products */}
        {saleProducts.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-neutral-light rounded-full flex items-center justify-center mx-auto mb-4">
              <Tag className="w-12 h-12 text-neutral-dark/50" />
            </div>
            <h3 className="font-serif text-xl font-medium text-dark mb-2">
              No Sale Items Currently
            </h3>
            <p className="text-neutral-dark mb-6">
              Check back later for special offers and discounts.
            </p>
            <a href="/shop" className="btn-outline">
              Browse All Products
            </a>
          </div>
        ) : (
          <>
            <p className="text-center text-neutral-dark mb-8">
              {saleProducts.length} product{saleProducts.length !== 1 ? 's' : ''} on sale
            </p>

            <div className="product-grid">
              {saleProducts.map(product => (
                <div key={product.id} className="relative group">
                  <ProductCard product={product} />
                  {product.sale_price && product.sale_price < product.regular_price && (
                    <div className="absolute top-3 right-3 z-10">
                      <span className="bg-secondary text-dark text-xs font-bold px-2 py-1 rounded-full">
                        -{getDiscountPercentage(product)}%
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {/* Why Shop Sale */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-neutral-light p-6 text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Tag className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">Handcrafted Quality</h3>
            <p className="text-sm text-neutral-dark">Same premium quality, special prices</p>
          </div>

          <div className="bg-white rounded-xl border border-neutral-light p-6 text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Clock className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">Limited Time</h3>
            <p className="text-sm text-neutral-dark">Offers valid while stocks last</p>
          </div>

          <div className="bg-white rounded-xl border border-neutral-light p-6 text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">Easy WhatsApp Order</h3>
            <p className="text-sm text-neutral-dark">Simple checkout via WhatsApp</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SaleCollection