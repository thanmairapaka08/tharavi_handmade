import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Grid, Plus, Edit, Trash2, Eye, EyeOff, ArrowUp, ArrowDown, Image, Loader2 } from 'lucide-react'
import { categoriesApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { cn, debounce } from '../../utils/helpers'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminCategories = () => {
  const { isAdmin, loading: authLoading } = useAuth()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    display_order: 0,
    is_active: true,
    is_visible: true,
    image_url: '',
  })

  const [imagePreview, setImagePreview] = useState('')

  useEffect(() => {
    if (!isAdmin && !authLoading) return
    fetchCategories()
  }, [isAdmin, authLoading])

  const fetchCategories = async () => {
    setLoading(true)
    try {
      const result = await categoriesApi.getAll()
      if (result.success) {
        setCategories(result.data)
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
        toast.error('Please upload a valid image (JPEG, PNG, WebP)')
        return
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Image size should be less than 10MB')
        return
      }
      const preview = URL.createObjectURL(file)
      setImagePreview(preview)
      // In real implementation, upload to Supabase Storage and set formData.image_url
      toast.success('Image selected. Will be uploaded on save.')
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      description: '',
      display_order: categories.length,
      is_active: true,
      is_visible: true,
      image_url: '',
    })
    setImagePreview('')
    setEditingCategory(null)
  }

  const handleEdit = (category) => {
    setEditingCategory(category)
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      display_order: category.display_order,
      is_active: category.is_active,
      is_visible: category.is_visible,
      image_url: category.image_url || '',
    })
    setImagePreview(category.image_url || '')
    setShowAddModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name || !formData.slug) {
      toast.error('Please fill in required fields (Name, Slug)')
      return
    }

    setSubmitting(true)
    try {
      if (editingCategory) {
        const result = await categoriesApi.update(editingCategory.id, formData)
        if (result.success) {
          toast.success('Category updated')
        } else {
          toast.error(result.error || 'Failed to update category')
        }
      } else {
        const result = await categoriesApi.create(formData)
        if (result.success) {
          toast.success('Category created')
        } else {
          toast.error(result.error || 'Failed to create category')
        }
      }
      setShowAddModal(false)
      resetForm()
      fetchCategories()
    } catch (error) {
      console.error('Error saving category:', error)
      toast.error('Failed to save category')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        const result = await categoriesApi.delete(id)
        if (result.success) {
          toast.success('Category deleted')
          fetchCategories()
        } else {
          toast.error(result.error || 'Cannot delete category with products')
        }
      } catch (error) {
        toast.error('Failed to delete category')
      }
    }
  }

  const handleReorder = async (id, direction) => {
    const category = categories.find(c => c.id === id)
    if (!category) return

    const newOrder = direction === 'up' ? category.display_order - 1 : category.display_order + 1
    const result = await categoriesApi.update(id, { display_order: newOrder })
    if (result.success) {
      fetchCategories()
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

  if (!isAdmin) return null

  return (
    <div className="section">
      <div className="container-custom">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif text-2xl font-medium text-dark mb-2">
              Categories
            </h1>
            <p className="text-neutral-dark">{categories.length} categories</p>
          </div>
          <button
            onClick={() => { resetForm(); setShowAddModal(true); }}
            className="btn-primary inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Category
          </button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Grid className="absolute left-3 top-3.5 w-5 h-5 text-neutral-dark/50" />
            <input
              type="text"
              placeholder="Search categories..."
              value={search}
              onChange={debounce((e) => setSearch(e.target.value), 300)}
              className="input pl-10"
            />
          </div>
        </div>

        {/* Categories Table */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse bg-white rounded-xl border border-neutral-light p-4">
                <div className="skeleton h-6 mb-3" />
                <div className="skeleton h-4 mb-2 w-3/4" />
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-neutral-light">
            <div className="w-16 h-16 bg-neutral-light rounded-full flex items-center justify-center mx-auto mb-4">
              <Grid className="w-8 h-8 text-neutral-dark/50" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">No categories yet</h3>
            <button onClick={() => { resetForm(); setShowAddModal(true); }} className="btn-primary">
              Add First Category
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-neutral-light overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-neutral-light/50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">Image</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">Slug</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Order</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Status</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Visibility</th>
                  <th className="px-4 py-3 text-right w-32">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories
                  .filter(c => c.name.toLowerCase().includes(search.toLowerCase()))
                  .map(category => (
                    <tr key={category.id} className="border-b border-neutral-light last:border-0 hover:bg-neutral-light/25">
                      <td className="px-4 py-3">
                        {category.image_url ? (
                          <img src={category.image_url} alt={category.name} className="w-12 h-12 rounded-lg object-cover" />
                        ) : (
                          <div className="w-12 h-12 bg-neutral-light rounded-lg flex items-center justify-center">
                            <Grid className="w-6 h-6 text-neutral-dark/50" />
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-dark">{category.name}</div>
                        {category.description && (
                          <div className="text-xs text-neutral-dark line-clamp-1">{category.description}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm font-mono text-neutral-dark">{category.slug}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleReorder(category.id, 'up')}
                            disabled={category.display_order === 0}
                            className="p-1 text-neutral-dark hover:text-primary disabled:opacity-50"
                          ><ArrowUp className="w-4 h-4" /></button>
                          <span className="text-sm font-medium">{category.display_order}</span>
                          <button
                            onClick={() => handleReorder(category.id, 'down')}
                            className="p-1 text-neutral-dark hover:text-primary"
                          ><ArrowDown className="w-4 h-4" /></button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={cn(
                          'px-2 py-0.5 text-xs font-medium rounded',
                          category.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        )}>
                          {category.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={cn(
                          'px-2 py-0.5 text-xs font-medium rounded',
                          category.is_visible ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                        )}>
                          {category.is_visible ? 'Visible' : 'Hidden'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <button
                            onClick={() => handleEdit(category)}
                            className="p-1 text-neutral-dark hover:text-primary rounded hover:bg-neutral-light"
                            aria-label="Edit category"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(category.id, category.name)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                            aria-label={`Delete ${category.name}`}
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

export default AdminCategories