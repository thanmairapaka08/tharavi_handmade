import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag, Tag, Sparkles, Shield, Truck, RotateCcw, Heart, Instagram } from 'lucide-react'
import { useSettings } from '../context/SettingsContext'
import {
  productsApi,
  categoriesApi,
  bannersApi,
  reviewsApi,
  offersApi
} from '../services/api'
import ProductCard from '../components/product/ProductCard'
import CategoryCard from '../components/product/CategoryCard'
import { formatPrice, generateId } from '../utils/helpers'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const Home = () => {
  const settings = useSettings()
  const formatPriceSetting = settings.formatPrice
  const [heroBanners, setHeroBanners] = useState([])
  const [categories, setCategories] = useState([])
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [newArrivals, setNewArrivals] = useState([])
  const [bestsellers, setBestsellers] = useState([])
  const [reviews, setReviews] = useState([])
  const [activeOffers, setActiveOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
  
    try {
      const results = await Promise.allSettled([
        bannersApi.getActive(),
        categoriesApi.getActive(),
        productsApi.getPublished({
          featured: true,
          limit: 8
        }),
        productsApi.getPublished({
          newArrival: true,
          limit: 6
        }),
        productsApi.getPublished({
          bestseller: true,
          limit: 8
        }),
        reviewsApi.getApproved(),
        offersApi.getActive()
      ])
  
      const getData = (result, name) => {
        if (result.status === 'rejected') {
          console.error(name, result.reason)
          return []
        }
  
        if (!result.value?.success) {
          console.error(name, result.value?.error)
          return []
        }
  
        const data = result.value.data
  
        if (Array.isArray(data)) return data
        if (Array.isArray(data?.data)) return data.data
  
        return []
      }
  
      setHeroBanners(
        filterActiveBanners(getData(results[0], 'Banners'))
      )
  
      setCategories(getData(results[1], 'Categories'))
  
      setFeaturedProducts(
        getData(results[2], 'Featured products')
      )
  
      setNewArrivals(
        getData(results[3], 'New arrivals')
      )
  
      setBestsellers(
        getData(results[4], 'Bestsellers')
      )
  
      setReviews(getData(results[5], 'Reviews'))
  
      setActiveOffers(getData(results[6], 'Offers'))
  
    } catch (error) {
      console.error('Error fetching home data:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterActiveBanners = (banners) => {
    if (!banners || banners.length === 0) return []
    const now = new Date()
    return banners.filter(banner => {
      const startsAt = banner.starts_at ? new Date(banner.starts_at) : null
      const endsAt = banner.ends_at ? new Date(banner.ends_at) : null
      return (!startsAt || now >= startsAt) && (!endsAt || now <= endsAt)
    })
  }

  useEffect(() => {
    if (heroBanners.length > 0) {
      const timer = setInterval(() => {
        setCurrentBannerIndex(prev => (prev + 1) % heroBanners.length)
      }, 5000)
      return () => clearInterval(timer)
    }
  }, [heroBanners.length])

  const formatPriceLocal = (amount) => formatPriceSetting(amount)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-accent">
        <LoadingSpinner size="xl" />
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative">
        <div className="relative h-80 sm:h-96 md:h-[28rem] lg:h-[32rem] xl:h-[40rem] overflow-hidden">
          <div className="absolute inset-0">
            {heroBanners.length > 0 ? (
              <img
                src={heroBanners[currentBannerIndex].image_url}
                alt={heroBanners[currentBannerIndex].title || 'Hero Banner'}
                className="w-full h-full object-cover transition-all duration-1000"
                key={heroBanners[currentBannerIndex].id}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center">
                <div className="text-center text-accent">
                  <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
                    {settings.brandName}
                  </h1>
                  <p className="text-xl md:text-2xl font-medium mb-6 max-w-md mx-auto">
                    {settings.brandSlogan}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-dark/80 via-dark/20 to-transparent" />

          {/* Hero Content */}
          <div className="absolute inset-0 p-4 sm:p-6 lg:p-8">
            <div className="h-full flex flex-col justify-end max-w-2xl">
              <div className="bg-white/90 backdrop-blur-sm rounded-xl p-4 sm:p-6 lg:p-8">
                <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-dark mb-3">
                  {heroBanners[currentBannerIndex]?.title || settings.heroBannerTitle || 'Discover Timeless Elegance'}
                </h2>
                <p className="text-sm sm:text-base text-neutral-dark mb-4">
                  {heroBanners[currentBannerIndex]?.subtitle || settings.heroBannerSubtitle || 'Handcrafted jewellery that tells your story'}
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Link to="/shop" className="btn-primary text-center">
                    Shop All
                  </Link>
                  <Link to="/custom-orders" className="btn-secondary text-center">
                    Custom Orders
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Banner Navigation */}
          {heroBanners.length > 1 && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
              {heroBanners.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentBannerIndex(index)}
                  className="w-3 h-3 rounded-full transition-all"
                  aria-label={`Go to banner ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Active Offers Banner */}
      {activeOffers.length > 0 && (
        <section className="bg-primary text-accent py-4">
          <div className="container-custom text-center">
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <Tag className="w-6 h-6 flex-shrink-0" />
              <div className="font-serif text-lg sm:text-xl font-semibold">
                {activeOffers.map(offer => (
                  <span key={offer.id} className="block sm:inline-block sm:mx-4">
                    {offer.name} - Get {offer.discount_config?.percentage || offer.discount_config?.tiers?.[0]?.discount_percentage || 10}% OFF
                  </span>
                ))}
              </div>
              <Link
                to="/sale"
                className="underline hover:text-secondary transition-colors"
              >
                Shop Sale
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Shop by Category */}
      <section className="section">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-medium text-dark mb-4">
              Shop by Category
            </h2>
            <p className="text-neutral-dark">Explore our handcrafted collections</p>
          </div>

          <div className="category-grid">
            {categories.slice(0, 8).map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>

          {categories.length > 8 && (
            <div className="text-center mt-8">
              <Link to="/shop" className="btn-outline inline-flex items-center gap-2">
                View All Categories
                <ShoppingBag className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="section bg-white">
          <div className="container-custom">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl font-medium text-dark mb-4">
                Featured Collection
              </h2>
              <p className="text-neutral-dark">Handpicked favourites</p>
            </div>

            <div className="product-grid">
              {featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="text-center mt-8">
              <Link to="/shop#featured" className="btn-outline">
                View All Featured
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="section">
          <div className="container-custom">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl font-medium text-dark mb-4">
                New Arrivals
              </h2>
              <p className="text-neutral-dark">Freshly crafted pieces</p>
            </div>

            <div className="product-grid">
              {newArrivals.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="text-center mt-8">
              <Link to="/shop" className="btn-outline">
                See All New Arrivals
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Bestsellers */}
      {bestsellers.length > 0 && (
        <section className="section bg-white">
          <div className="container-custom">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl font-medium text-dark mb-4">
                Bestsellers
              </h2>
              <p className="text-neutral-dark">Our most loved pieces</p>
            </div>

            <div className="product-grid">
              {bestsellers.slice(0, 8).map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="text-center mt-8">
              <Link to="/shop" className="btn-outline">
                View All Bestsellers
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Why Tharavi Handmade? */}
      <section className="section bg-secondary">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-medium text-dark mb-4">
              Why Choose Tharavi Handmade?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Sparkles,
                title: 'Handmade with Care',
                description: 'Each piece is crafted with attention to detail by artisans'
              },
              {
                icon: Shield,
                title: 'Traditional Craftsmanship',
                description: 'Time-honored techniques passed down through generations'
              },
              {
                icon: Truck,
                title: 'Pan-India Shipping',
                description: 'Delivered to your doorstep across India'
              },
              {
                icon: Heart,
                title: 'Customisation Available',
                description: 'Personalise your jewellery to your taste'
              }
            ].map((item, index) => (
              <div key={index} className="text-center p-6 bg-white rounded-xl">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <item.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-serif text-lg font-medium text-dark mb-2">{item.title}</h3>
                <p className="text-sm text-neutral-dark">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      {reviews.length > 0 && (
        <section className="section">
          <div className="container-custom">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl font-medium text-dark mb-4">
                What Our Customers Say
              </h2>
              <p className="text-neutral-dark">Real reviews from real customers</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.slice(0, 6).map(review => (
                <div key={review.id} className="bg-white rounded-xl p-6 shadow-sm border border-neutral-light">
                  <div className="flex items-center gap-3 mb-3">
                    {review.customer_name && (
                      <>
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                          {review.customer_name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-dark">{review.customer_name}</p>
                          {review.rating && (
                            <div className="flex items-center gap-0.5">
                              {[...Array(5)].map((_, i) => (
                                <svg
                                  key={i}
                                  className={`w-4 h-4 ${i < review.rating ? 'text-secondary fill-current' : 'text-neutral-dark/30'}`}
                                  fill="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                </svg>
                              ))}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                  {review.review_text && (
                    <p className="text-sm text-neutral-dark line-clamp-4 mb-3">
                      {review.review_text}
                    </p>
                  )}
                  {review.image_url && (
                    <img
                      src={review.image_url}
                      alt="Customer review"
                      className="w-full h-32 object-cover rounded-lg"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

{/* Instagram Section */}
<section className="section bg-white">
  <div className="container-custom text-center">
    <a
      href="https://www.instagram.com/tharavi_handmade/"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-3 mb-8"
    >
      <Instagram className="w-8 h-8 text-primary" />
      <h2 className="font-serif text-3xl font-medium text-dark">
        Follow Us on Instagram
      </h2>
    </a>

    <p className="text-neutral-dark max-w-2xl mx-auto mb-8">
      Get inspiration from our latest handmade pieces
      and behind-the-scenes crafting moments.
    </p>

    <a
      href="https://www.instagram.com/tharavi_handmade/"
      target="_blank"
      rel="noopener noreferrer"
      className="btn-primary inline-flex items-center gap-2"
    >
      <Instagram className="w-5 h-5" />
      @tharavi_handmade
    </a>
  </div>
</section>
    </div>
  )
}

export default Home