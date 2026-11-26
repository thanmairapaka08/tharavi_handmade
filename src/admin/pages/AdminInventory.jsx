import React, { useState, useEffect } from 'react'
import { Box, AlertCircle, Plus, Minus, Edit, Search, Filter, Download } from 'lucide-react'
import { productsApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { cn, debounce } from '../../utils/helpers'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminInventory = () => {
  const { isAdmin, loading: authLoading } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [editingProduct, setEditingProduct] = useState(null)

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'in_stock', label: 'In Stock' },
    { value: 'out_of_stock', label: 'Out of Stock' },
    { value: 'made_to_order', label: 'Made to Order' },
    { value: 'low_stock', label: 'Low Stock' },
  ]

  useEffect(() => {
    if (!isAdmin && !authLoading) return
    fetchProducts()
  }, [isAdmin, authLoading])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const result = await productsApi.getAll({ limit: 50, status: statusFilter === 'all' ? undefined : statusFilter })
      if (result.success) {
        setProducts(result.data.data || result.data)
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleStockChange = async (product, newQuantity) => {
    if (newQuantity < 0) return

    try {
      let newStatus = product.stock_status
      if (newQuantity === 0) newStatus = 'out_of_stock'
      else if (newQuantity <= (product.low_stock_threshold || 5)) newStatus = 'low_stock'
      else if (product.stock_status === 'made_to_order') newStatus = 'made_to_order'
      else newStatus = 'in_stock'

      const result = await productsApi.update(product.id, {
        stock_quantity: newQuantity,
        stock_status: newStatus,
      })

      if (result.success) {
        toast.success('Stock updated')
        fetchProducts()
      } else {
        toast.error(result.error || 'Failed to update stock')
      }
    } catch (error) {
      toast.error('Failed to update stock')
    }
  }

  const handleStatusChange = async (product, newStatus) => {
    try {
      const result = await productsApi.update(product.id, { stock_status: newStatus })
      if (result.success) {
        toast.success('Status updated')
        fetchProducts()
      } else {
        toast.error(result.error || 'Failed to update status')
      }
    } catch (error) {
      toast.error('Failed to update status')
    }
  }

  const handleMadeToOrder = async (product, isMadeToOrder) => {
    try {
      const result = await productsApi.update(product.id, {
        stock_status: isMadeToOrder ? 'made_to_order' : 'in_stock',
      })
      if (result.success) {
        toast.success(isMadeToOrder ? 'Marked as Made to Order' : 'Marked as In Stock')
        fetchProducts()
      } else {
        toast.error(result.error || 'Failed to update')
      }
    } catch (error) {
      toast.error('Failed to update')
    }
  }

  const getStockBadge = (status) => {
    const badges = {
      in_stock: 'bg-green-100 text-green-800',
      out_of_stock: 'bg-red-100 text-red-800',
      made_to_order: 'bg-amber-100 text-amber-800',
      low_stock: 'bg-orange-100 text-orange-800',
    }
    return badges[status] || 'bg-gray-100 text-gray-800'
  }

  const getStockLabel = (status) => {
    const labels = {
      in_stock: 'In Stock',
      out_of_stock: 'Out of Stock',
      made_to_order: 'Made to Order',
      low_stock: 'Low Stock',
    }
    return labels[status] || status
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

  if (!isAdmin) return null

  const lowStockCount = products.filter(p => p.stock_status === 'low_stock').length
  const outOfStockCount = products.filter(p => p.stock_status === 'out_of_stock').length
  const madeToOrderCount = products.filter(p => p.stock_status === 'made_to_order').length

  return (
    <div className="section">
      <div className="container-custom">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif text-2xl font-medium text-dark mb-2">
              Inventory Management
            </h1>
            <p className="text-neutral-dark">{products.length} products</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-neutral-light p-4">
            <div className="text-2xl font-bold text-amber-600">{lowStockCount}</div>
            <div className="text-sm text-neutral-dark">Low Stock</div>
          </div>
          <div className="bg-white rounded-xl border border-neutral-light p-4">
            <div className="text-2xl font-bold text-red-600">{outOfStockCount}</div>
            <div className="text-sm text-neutral-dark">Out of Stock</div>
          </div>
          <div className="bg-white rounded-xl border border-neutral-light p-4">
            <div className="text-2xl font-bold text-amber-600">{madeToOrderCount}</div>
            <div className="text-sm text-neutral-dark">Made to Order</div>
          </div>
          <div className="bg-white rounded-xl border border-neutral-light p-4">
            <div className="text-2xl font-bold text-green-600">
              {products.filter(p => p.stock_status === 'in_stock').length}
            </div>
            <div className="text-sm text-neutral-dark">In Stock</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3.5 w-5 h-5 text-neutral-dark/50" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={debounce((e) => setSearch(e.target.value), 300)}
              className="input pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); fetchProducts(); }}
            className="input w-auto"
          >
            {statusOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Products Table */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse bg-white rounded-xl border border-neutral-light p-4">
                <div className="skeleton h-6 mb-3" />
                <div className="skeleton h-4 mb-2 w-3/4" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-neutral-light">
            <div className="w-16 h-16 bg-neutral-light rounded-full flex items-center justify-center mx-auto mb-4">
              <Box className="w-8 h-8 text-neutral-dark/50" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">No products found</h3>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-neutral-light overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-neutral-light/50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">Product</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Stock Qty</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Status</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Low Stock Alert</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Made to Order</th>
                  <th className="px-4 py-3 text-right w-24">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products
                  .filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
                  .map(product => (
                    <tr key={product.id} className="border-b border-neutral-light last:border-0 hover:bg-neutral-light/25">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {product.images?.[0]?.image_url ? (
                            <img src={product.images[0].image_url} alt={product.name} className="w-10 h-10 rounded-lg object-cover" />
                          ) : (
                            <div className="w-10 h-10 bg-neutral-light rounded-lg flex items-center justify-center">
                              <Box className="w-5 h-5 text-neutral-dark/50" />
                            </div>
                          )}
                          <div>
                            <div className="font-medium text-dark">{product.name}</div>
                            <div className="text-xs text-neutral-dark">{product.sku || '-'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleStockChange(product, Math.max(0, product.stock_quantity - 1))}
                            className="p-1 text-neutral-dark hover:text-red-600 disabled:opacity-50"
                            disabled={product.stock_quantity <= 0 || product.stock_status === 'made_to_order'}
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="font-mono text-lg font-medium w-16 text-center">
                            {product.stock_status === 'made_to_order' ? 'MTO' : product.stock_quantity}
                          </span>
                          <button
                            onClick={() => handleStockChange(product, product.stock_quantity + 1)}
                            className="p-1 text-neutral-dark hover:text-green-600"
                            disabled={product.stock_status === 'made_to_order'}
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <select
                          value={product.stock_status}
                          onChange={(e) => handleStatusChange(product, e.target.value)}
                          className={cn('px-2 py-1 text-xs font-medium rounded border', getStockBadge(product.stock_status))}
                        >
                          <option value="in_stock">In Stock</option>
                          <option value="out_of_stock">Out of Stock</option>
                          <option value="low_stock">Low Stock</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {product.low_stock_threshold ? (
                          <span className="text-sm text-neutral-dark">{product.low_stock_threshold}</span>
                        ) : (
                          <span className="text-xs text-neutral-dark/50">Not set</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <label className="switch">
                          <input
                            type="checkbox"
                            checked={product.stock_status === 'made_to_order'}
                            onChange={(e) => handleMadeToOrder(product, e.target.checked)}
                          />
                          <span className="switch-track" />
                          <span className="switch-thumb" />
                        </label>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setEditingProduct(product)}
                          className="p-1 text-neutral-dark hover:text-primary rounded hover:bg-neutral-light"
                          aria-label="Edit product"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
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

export default AdminInventory