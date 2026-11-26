import React, { useState, useEffect, useMemo } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Filter, SortDesc, ShoppingBag, X } from 'lucide-react'
import { productsApi, categoriesApi } from '../services/api'
import ProductCard from '../components/product/ProductCard'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { cn, debounce } from '../utils/helpers'

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [showFilters, setShowFilters] = useState(false)

  // Get filter params from URL
  const categorySlug = searchParams.get('category')
  const searchQuery = searchParams.get('search')
  const sortBy = searchParams.get('sort') || 'newest'
  const minPrice = searchParams.get('minPrice') ? parseInt(searchParams.get('minPrice')) : null
  const maxPrice = searchParams.get('maxPrice') ? parseInt(searchParams.get('maxPrice')) : null
  const inStock = searchParams.get('inStock') === 'true'
  const onSale = searchParams.get('onSale') === 'true'

  const [page, setPage] = useState(1)
  const limit = 12

  useEffect(() => {
    fetchProducts()
    fetchCategories()
  }, [categorySlug, searchQuery, sortBy, minPrice, maxPrice, inStock, onSale, page])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const options = {
        categorySlug,
        search: searchQuery,
        sort: sortBy,
        limit,
        offset: (page - 1) * limit,
        minPrice,
        maxPrice,
        inStock,
        onSale,
      }

      const result = await productsApi.getPublished(options)
      if (result.success) {
        setProducts(result.data.data || result.data)
        setTotalCount(result.data.count || (Array.isArray(result.data) ? result.data.length : 0))
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    const result = await categoriesApi.getActive()
    if (result.success) {
      setCategories(result.data)
    }
  }

  const clearFilters = () => {
    setSearchParams({})
    setPage(1)
  }

  const hasFilters = categorySlug || searchQuery || minPrice || maxPrice || inStock || onSale

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
  ]

  return (
    <div className="section">
      <div className="container-custom">
        {/* Header */}
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-medium text-dark mb-2">
            {categorySlug
              ? categories.find(c => c.slug === categorySlug)?.name || 'Shop by Category'
              : 'Shop All Products'
            }
          </h1>
          {totalCount > 0 && (
            <p className="text-neutral-dark">
              {totalCount} product{totalCount !== 1 ? 's' : ''} available
            </p>
          )}
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          {/* Filter Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 border border-neutral-dark/30 rounded-lg text-neutral-dark hover:bg-neutral-light transition-colors"
          >
            <Filter className="w-4 h-4" />
            <span>Filter</span>
            {hasFilters && (
              <span className="w-2 h-2 bg-primary rounded-full"></span>
            )}
          </button>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => {
              setSearchParams({ ...Object.fromEntries(searchParams), sort: e.target.value }, { replace: true })
              setPage(1)
            }}
            className="input w-auto bg-white"
          >
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>
                Sort by {option.label}
              </option>
            ))}
          </select>

          {/* Clear Filters */}
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="text-sm text-primary hover:text-secondary underline"
            >
              Clear All Filters
            </button>
          )}
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mb-6 p-4 border border-neutral-light rounded-xl bg-white">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Category Filter */}
              {categories.length > 0 && (
                <div>
                  <h3 className="font-medium text-dark mb-2">Category</h3>
                  <select
                    value={categorySlug || ''}
                    onChange={(e) => {
                      setSearchParams({ ...Object.fromEntries(searchParams), category: e.target.value || undefined }, { replace: true })
                      setPage(1)
                    }}
                    className="input w-full"
                  >
                    <option value="">All Categories</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.slug}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Price Filter */}
              <div>
                <h3 className="font-medium text-dark mb-2">Price Range (₹)</h3>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice || ''}
                    onChange={(e) => {
                      const val = e.target.value ? parseInt(e.target.value) : null
                      setSearchParams({ ...Object.fromEntries(searchParams), minPrice: val || undefined }, { replace: true })
                      setPage(1)
                    }}
                    className="input w-full"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice || ''}
                    onChange={(e) => {
                      const val = e.target.value ? parseInt(e.target.value) : null
                      setSearchParams({ ...Object.fromEntries(searchParams), maxPrice: val || undefined }, { replace: true })
                      setPage(1)
                    }}
                    className="input w-full"
                  />
                </div>
              </div>

              {/* Options */}
              <div className="space-y-2">
                <h3 className="font-medium text-dark mb-2">Options</h3>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={onSale}
                    onChange={(e) => {
                      setSearchParams({ ...Object.fromEntries(searchParams), onSale: e.target.checked }, { replace: true })
                      setPage(1)
                    }}
                    className="rounded border-neutral-dark/30"
                  />
                  <span className="text-sm">On Sale</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={inStock}
                    onChange={(e) => {
                      setSearchParams({ ...Object.fromEntries(searchParams), inStock: e.target.checked }, { replace: true })
                      setPage(1)
                    }}
                    className="rounded border-neutral-dark/30"
                  />
                  <span className="text-sm">In Stock Only</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square bg-neutral-light rounded-xl mb-3 skeleton" />
                <div className="skeleton-title mb-2" />
                <div className="skeleton-text mb-1" />
                <div className="skeleton-text mb-2 w-3/4" />
                <div className="skeleton h-9 w-full" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-neutral-light rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-12 h-12 text-neutral-dark/50" />
            </div>
            <h3 className="font-serif text-xl font-medium text-dark mb-2">
              No products found
            </h3>
            <p className="text-neutral-dark mb-4">
              {hasFilters
                ? 'Try adjusting your filters or clear all filters to browse all products.'
                : 'Browse our collection or check back soon for new arrivals.'
              }
            </p>
            <Link to="/" className="btn-outline">
              Return to Home
            </Link>
          </div>
        ) : (
          <div className="product-grid">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalCount > 0 && Math.ceil(totalCount / limit) > 1 && (
          <div className="mt-12 flex justify-center">
            <nav className="pagination">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="pagination-btn"
                aria-label="Previous page"
              >
                ← Prev
              </button>

              {[...Array(Math.min(5, Math.ceil(totalCount / limit)))].map((_, i) => {
                const pageNum = i + 1
                if (pageNum !== page && (pageNum < 2 || pageNum >= Math.ceil(totalCount / limit) - 1)) {
                  return i === 1 ? (
                    <span key={i} className="px-2">...</span>
                  ) : null
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={cn('pagination-btn', pageNum === page && 'pagination-btn.active')}
                    aria-current={pageNum === page ? 'page' : undefined}
                  >
                    {pageNum}
                  </button>
                )
              })}

              <button
                onClick={() => setPage(p => Math.min(Math.ceil(totalCount / limit), p + 1))}
                disabled={page === Math.ceil(totalCount / limit)}
                className="pagination-btn"
                aria-label="Next page"
              >
                Next →
              </button>
            </nav>
          </div>
        )}
      </div>
    </div>
  )
}

export default Shop