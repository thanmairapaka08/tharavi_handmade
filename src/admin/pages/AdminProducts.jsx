import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Package, Search, RefreshCw, Plus, Edit, Trash2, Star, TrendingUp } from 'lucide-react'
import { productsApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { cn, debounce } from '../../utils/helpers'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminProducts = () => {
  const location = useLocation()
  const { isAdmin, loading: authLoading } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [searchParams, setSearchParams] = useState(new URLSearchParams(location.search))

  useEffect(() => {
    // Initialize search params from URL
    const sp = new URLSearchParams(location.search)
    const searchTerm = sp.get('search') || ''
    const searchStatus = sp.get('status') || ''
    setSearch(searchTerm)
    setSearchParams(sp)
    fetchProducts(searchTerm, searchStatus)
  }, [location.search])

  useEffect(() => {
    if (!isAdmin && !authLoading) {
      // Redirect or show message
      return
    }
  }, [isAdmin, authLoading])

  const fetchProducts = async (searchTerm = '', status = '') => {
    setLoading(true)
    try {
      const options = {
        search: searchTerm || undefined,
        status: status || undefined,
        page,
        limit: 20,
      }

      const result = await productsApi.getAll(options)
      if (result.success) {
        setProducts(result.data.data || result.data)
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearchChange = debounce((e) => {
    setSearch(e.target.value)
    setPage(1)
    const sp = new URLSearchParams()
    if (e.target.value) sp.set('search', e.target.value)
    setSearchParams(sp)
  }, 300)

  const handleDelete = async (productId, productName) => {
    if (window.confirm(`Are you sure you want to delete "${productName}"?`)) {
      try {
        const result = await productsApi.delete(productId)
        if (result.success) {
          toast.success('Product deleted')
          fetchProducts()
        } else {
          toast.error(result.error || 'Failed to delete product')
        }
      } catch (error) {
        console.error('Error deleting product:', error)
        toast.error('Failed to delete product')
      }
    }
  }

  const toggleStatus = async (product) => {
    try {
      const newStatus = product.status === 'published' ? 'draft' : 'published'
      const result = await productsApi.update(product.id, { status: newStatus })
      if (result.success) {
        toast.success(`Product ${newStatus === 'published' ? 'published' : 'unpublished'}`)
        fetchProducts()
      }
    } catch (error) {
      toast.error('Failed to update product')
    }
  }

  const toggleFeatured = async (product) => {
    try {
      const result = await productsApi.toggleFeatured(product.id, !product.is_featured)
      if (result.success) {
        toast.success('Updated featured status')
        fetchProducts()
      }
    } catch (error) {
      toast.error('Failed to update product')
    }
  }

  if (authLoading) {
    return (
      <div className="section bg-accent">
        <div className="container-custom text-center">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return null
  }

  return (
    <div className="section">
      <div className="container-custom">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif text-2xl font-medium text-dark mb-2">
              Products
            </h1>
            <p className="text-neutral-dark">{products.length} products</p>
          </div>
          <Link
            to="/admin/products/add"
            className="btn-primary inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Product
          </Link>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3.5 w-5 h-5 text-neutral-dark/50" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={handleSearchChange}
              className="input pl-10"
            />
          </div>

          {/* Refresh */}
          <button
            onClick={() => fetchProducts()}
            disabled={loading}
            className="p-2 text-neutral-dark hover:bg-neutral-light rounded-lg"
            aria-label="Refresh products"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>

        {/* Products Table */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="animate-pulse bg-white rounded-xl border border-neutral-light p-4">
                <div className="skeleton h-6 mb-3" />
                <div className="skeleton h-4 mb-2 w-3/4" />
                <div className="skeleton h-4 mb-2 w-1/2" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-neutral-light">
            <div className="w-16 h-16 bg-neutral-light rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-neutral-dark/50" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">No products found</h3>
            <p className="text-neutral-dark mb-4">
              {search || (searchParams.get('status'))
                ? 'Try adjusting your search or filters'
                : 'Add your first product to get started'}
            </p>
            <Link to="/admin/products/add" className="btn-primary">
              Add First Product
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-neutral-light overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-neutral-light/50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">
                    Product
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">
                    SKU
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">
                    Category
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-neutral-dark uppercase">
                    Price
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">
                    Status
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">
                    Featured
                  </th>
                  <th className="px-4 py-3 text-right w-24">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.id} className="border-b border-neutral-light last:border-0 hover:bg-neutral-light/25">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-neutral-light rounded-lg flex items-center justify-center">
                          <Package className="w-5 h-5 text-neutral-dark/50" />
                        </div>
                        <div>
                          <Link to={`/product/${product.slug}`} className="font-medium text-dark hover:text-primary">
                            {product.name}
                          </Link>
                          <p className="text-xs text-neutral-dark">
                            {product.regular_price ? `₹${(product.regular_price / 100).toFixed(2)}` : 'Contact for Price'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm font-mono text-neutral-dark">
                      {product.sku || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/categories`}
                        className="text-sm text-primary hover:underline"
                      >
                        {product.category?.name || 'Uncategorized'}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="font-medium text-dark">
                        {product.regular_price
                          ? `₹${(product.regular_price / 100).toFixed(2)}`
                          : 'Contact for Price'}
                      </div>
                      {product.sale_price && product.sale_price < product.regular_price && (
                        <div className="text-xs text-secondary">
                          ₹{(product.sale_price / 100).toFixed(2)} (Sale)
                        </div>
                      )}
                      {product.stock_quantity !== undefined && (
                        <div className="text-xs text-neutral-dark">
                          Stock: {product.stock_quantity}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn(
                        'px-2 py-0.5 text-xs font-medium rounded',
                        product.status === 'published'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-amber-100 text-amber-800'
                      )}>
                        {product.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => toggleFeatured(product)}
                        className={cn(
                          'p-1 rounded transition-colors',
                          product.is_featured ? 'bg-secondary/10 text-secondary' : 'text-neutral-dark/50 hover:bg-neutral-light'
                        )}
                        aria-label={product.is_featured ? 'Unmark as featured' : 'Mark as featured'}
                      >
                        <Star className="w-4 h-4" fill={product.is_featured ? 'currentColor' : 'none'} />
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center gap-1 justify-end">
                        <Link
                          to={`/admin/products/edit/${product.id}`}
                          className="p-1 text-neutral-dark hover:text-primary rounded hover:bg-neutral-light"
                          aria-label="Edit product"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(product.id, product.name)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminProducts