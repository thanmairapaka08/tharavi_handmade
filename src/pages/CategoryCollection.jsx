import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { productsApi, categoriesApi } from '../services/api'
import ProductCard from '../components/product/ProductCard'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { cn } from '../utils/helpers'

const CategoryCollection = () => {
  const { slug } = useParams()
  const [category, setCategory] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const limit = 12

  useEffect(() => {
    fetchCategoryAndProducts()
  }, [slug, page])

  const fetchCategoryAndProducts = async () => {
    setLoading(true)
    try {
      const categoryResult = await categoriesApi.getBySlug(slug)
      if (categoryResult.success) {
        setCategory(categoryResult.data)
      }

      const productsResult = await productsApi.getPublished({
        categorySlug: slug,
        limit,
        offset: (page - 1) * limit,
      })

      if (productsResult.success) {
        setProducts(productsResult.data.data || productsResult.data)
      }
    } catch (error) {
      console.error('Error fetching category:', error)
    } finally {
      setLoading(false)
    }
  }

  const totalCount = category?.product_count || products.length

  if (loading) {
    return (
      <div className="section">
        <div className="container-custom">
          <div className="animate-pulse">
            <div className="h-8 bg-neutral-light rounded mb-4 skeleton" />
            <div className="h-4 bg-neutral-light rounded mb-6 skeleton w-1/2" />
            <div className="product-grid">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="skeleton">
                  <div className="aspect-square bg-neutral-light rounded-xl mb-3 skeleton" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!category) {
    return (
      <div className="section bg-accent">
        <div className="container-custom text-center">
          <h1 className="font-serif text-3xl font-medium text-dark mb-4">
            Category Not Found
          </h1>
          <p className="text-neutral-dark mb-6">
            The category you're looking for doesn't exist.
          </p>
          <Link to="/shop" className="btn-primary">
            View All Categories
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="section">
      <div className="container-custom">
        {/* Breadcrumb */}
        <nav className="text-sm text-neutral-dark mb-6" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="mx-2">›</span>
          <Link to="/shop" className="hover:text-primary">Shop</Link>
          <span className="mx-2">›</span>
          <span className="text-dark font-medium">{category.name}</span>
        </nav>

        {/* Header */}
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-medium text-dark mb-2">
            {category.name}
          </h1>
          {category.description && (
            <p className="text-neutral-dark max-w-2xl">
              {category.description}
            </p>
          )}
        </div>

        {/* Category Banner */}
        {category.image_url && (
          <div className="mb-6">
            <img
              src={category.image_url}
              alt={category.name}
              className="w-full rounded-xl max-h-64 object-cover"
            />
          </div>
        )}

        {/* Products */}
        {products.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-neutral-light rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-12 h-12 text-neutral-dark/50" />
            </div>
            <h3 className="font-serif text-xl font-medium text-dark mb-2">
              No products in this category
            </h3>
            <p className="text-neutral-dark mb-4">
              Check back soon for new arrivals or browse other categories.
            </p>
            <Link to="/shop" className="btn-outline">
              View All Categories
            </Link>
          </div>
        ) : (
          <div className="product-grid">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default CategoryCollection