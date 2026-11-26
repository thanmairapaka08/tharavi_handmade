import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Package, Tag, LayoutDashboard, Save, X } from 'lucide-react'
import { productsApi, categoriesApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { cn, generateSlug, generateSKU } from '../../utils/helpers'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminAddProduct = () => {
  const navigate = useNavigate()
  const { isAdmin, loading: authLoading } = useAuth()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState([])

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    description: '',
    category_id: '',
    regular_price: '',
    sale_price: '',
    stock_quantity: 0,
    stock_status: 'in_stock',
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: false,
    is_customizable: false,
    preparation_time_days: 5,
    status: 'draft',
  })

  const [customColors, setCustomColors] = useState('')
  const [customSizes, setCustomSizes] = useState('')

  useEffect(() => {
    if (!isAdmin && !authLoading) {
      navigate('/admin/login')
      return
    }

    fetchCategories()
  }, [isAdmin, authLoading, navigate])

  const fetchCategories = async () => {
    const result = await categoriesApi.getAll()
    if (result.success) {
      setCategories(result.data)
    }
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name || !formData.regular_price) {
      toast.error('Please fill in required fields (Name, Price)')
      return
    }

    setLoading(true)
    try {
      const productData = {
        ...formData,
        sku: formData.sku || generateSKU(),
        slug: generateSlug(formData.name),
        regular_price: parseInt(formData.regular_price) * 100, // Convert to paise
        sale_price: formData.sale_price ? parseInt(formData.sale_price) * 100 : null,
        available_colors: customColors ? customColors.split(',').map(c => c.trim()).filter(Boolean) : [],
        available_sizes: customSizes ? customSizes.split(',').map(s => s.trim()).filter(Boolean) : [],
      }

      const result = await productsApi.create(productData)
      if (result.success) {
        toast.success('Product created successfully!')
        navigate('/admin/products')
      } else {
        toast.error(result.error || 'Failed to create product')
      }
    } catch (error) {
      console.error('Error creating product:', error)
      toast.error('Failed to create product')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    navigate('/admin/products')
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
    return null // Redirect handled in useEffect
  }

  return (
    <div className="section">
      <div className="container-custom">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif text-2xl font-medium text-dark mb-2">
              Add New Product
            </h1>
            <p className="text-neutral-dark">Create a new product listing</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Product Details */}
          <div className="bg-white rounded-xl border border-neutral-light p-6">
            <h2 className="font-serif text-xl font-medium text-dark mb-4">
              Product Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Product Name */}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Product Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="input"
                  placeholder="e.g., Traditional Silk Bangles Set"
                  required
                />
              </div>

              {/* SKU */}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  SKU (Optional)
                </label>
                <input
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleInputChange}
                  className="input"
                  placeholder="Auto-generated if left empty"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Category *
                </label>
                <select
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleInputChange}
                  className="input"
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Regular Price */}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Regular Price (₹) *
                </label>
                <input
                  type="number"
                  name="regular_price"
                  value={formData.regular_price}
                  onChange={handleInputChange}
                  className="input"
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              {/* Sale Price */}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Sale Price (₹) - Optional
                </label>
                <input
                  type="number"
                  name="sale_price"
                  value={formData.sale_price}
                  onChange={handleInputChange}
                  className="input"
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                />
              </div>

              {/* Stock Status */}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Stock Status
                </label>
                <select
                  name="stock_status"
                  value={formData.stock_status}
                  onChange={handleInputChange}
                  className="input"
                >
                  <option value="in_stock">In Stock</option>
                  <option value="out_of_stock">Out of Stock</option>
                  <option value="made_to_order">Made to Order</option>
                  <option value="low_stock">Low Stock</option>
                </select>
              </div>

              {/* Stock Quantity */}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Stock Quantity
                </label>
                <input
                  type="number"
                  name="stock_quantity"
                  value={formData.stock_quantity}
                  onChange={handleInputChange}
                  className="input"
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* Product Options */}
          <div className="bg-white rounded-xl border border-neutral-light p-6">
            <h2 className="font-serif text-xl font-medium text-dark mb-4">
              Product Options
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Preparation Time */}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Preparation Time (Days)
                </label>
                <input
                  type="number"
                  name="preparation_time_days"
                  value={formData.preparation_time_days}
                  onChange={handleInputChange}
                  className="input"
                  min="1"
                />
                <p className="text-xs text-neutral-dark mt-1">
                  Only applicable for Made-to-Order items
                </p>
              </div>

              {/* Available Colors */}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Available Colors (comma separated)
                </label>
                <input
                  type="text"
                  value={customColors}
                  onChange={(e) => setCustomColors(e.target.value)}
                  className="input"
                  placeholder="Gold, Silver, Red, Blue"
                />
              </div>

              {/* Available Sizes */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-dark mb-2">
                  Available Sizes (comma separated)
                </label>
                <input
                  type="text"
                  value={customSizes}
                  onChange={(e) => setCustomSizes(e.target.value)}
                  className="input"
                  placeholder="Small, Medium, Large, 14, 16, 18"
                />
              </div>

              {/* Options */}
              <div className="md:col-span-2">
                <div className="space-y-3">
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      name="is_featured"
                      checked={formData.is_featured}
                      onChange={handleInputChange}
                      className="rounded border-neutral-dark/30 text-primary focus:ring-primary"
                    />
                    <span className="text-sm text-dark">Mark as Featured</span>
                  </label>

                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      name="is_bestseller"
                      checked={formData.is_bestseller}
                      onChange={handleInputChange}
                      className="rounded border-neutral-dark/30 text-primary focus:ring-primary"
                    />
                    <span className="text-sm text-dark">Mark as Bestseller</span>
                  </label>

                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      name="is_new_arrival"
                      checked={formData.is_new_arrival}
                      onChange={handleInputChange}
                      className="rounded border-neutral-dark/30 text-primary focus:ring-primary"
                    />
                    <span className="text-sm text-dark">Mark as New Arrival</span>
                  </label>

                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      name="is_customizable"
                      checked={formData.is_customizable}
                      onChange={handleInputChange}
                      className="rounded border-neutral-dark/30 text-primary focus:ring-primary"
                    />
                    <span className="text-sm text-dark">Customizable</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="bg-white rounded-xl border border-neutral-light p-6">
            <h2 className="font-serif text-xl font-medium text-dark mb-4">
              Product Description
            </h2>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              className="input"
              rows="6"
              placeholder="Detailed product description..."
            />
          </div>

          {/* Status */}
          <div className="bg-white rounded-xl border border-neutral-light p-6">
            <h2 className="font-serif text-xl font-medium text-dark mb-4">
              Status
            </h2>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="status"
                  checked={formData.status === 'draft'}
                  onChange={() => setFormData(prev => ({ ...prev, status: 'draft' }))}
                  className="text-primary"
                />
                <span className="text-sm text-dark">Draft (Not Published)</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="status"
                  checked={formData.status === 'published'}
                  onChange={() => setFormData(prev => ({ ...prev, status: 'published' }))}
                  className="text-primary"
                />
                <span className="text-sm text-dark">Publish</span>
              </label>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={handleCancel}
              className="btn-outline"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={cn(
                'btn-primary justify-center',
                loading && 'opacity-50 cursor-not-allowed'
              )}
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" className="text-white" />
                  Creating...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5 mr-2" />
                  Save Product
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AdminAddProduct