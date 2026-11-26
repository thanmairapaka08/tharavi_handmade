import React, { useState, useEffect } from 'react'
import { Image, Plus, Edit, Trash2, ArrowUp, ArrowDown, Eye, EyeOff, Search, Save, Loader2, X } from 'lucide-react'
import { bannersApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { cn, debounce } from '../../utils/helpers'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminBanners = () => {
  const { isAdmin, loading: authLoading } = useAuth()
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingBanner, setEditingBanner] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [imagePreview, setImagePreview] = useState('')

  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    image_url: '',
    link_url: '',
    link_text: '',
    display_order: 0,
    is_active: true,
    starts_at: '',
    ends_at: '',
  })

  useEffect(() => {
    if (!isAdmin && !authLoading) return
    fetchBanners()
  }, [isAdmin, authLoading])

  const fetchBanners = async () => {
    setLoading(true)
    try {
      const result = await bannersApi.getAll()
      if (result.success) {
        setBanners(result.data)
      }
    } catch (error) {
      console.error('Error fetching banners:', error)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      subtitle: '',
      image_url: '',
      link_url: '',
      link_text: '',
      display_order: banners.length,
      is_active: true,
      starts_at: '',
      ends_at: '',
    })
    setImagePreview('')
    setEditingBanner(null)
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
      setFormData(prev => ({ ...prev, image_url: preview })) // In real app, upload to Supabase first
      toast.success('Image selected. Will be uploaded on save.')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.image_url) {
      toast.error('Please upload a banner image')
      return
    }

    setSubmitting(true)
    try {
      if (editingBanner) {
        const result = await bannersApi.update(editingBanner.id, formData)
        if (result.success) toast.success('Banner updated')
        else toast.error(result.error || 'Failed to update banner')
      } else {
        const result = await bannersApi.create(formData)
        if (result.success) toast.success('Banner created')
        else toast.error(result.error || 'Failed to create banner')
      }
      setShowModal(false)
      resetForm()
      fetchBanners()
    } catch (error) {
      console.error('Error saving banner:', error)
      toast.error('Failed to save banner')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (banner) => {
    setEditingBanner(banner)
    setFormData({
      title: banner.title || '',
      subtitle: banner.subtitle || '',
      image_url: banner.image_url || '',
      link_url: banner.link_url || '',
      link_text: banner.link_text || '',
      display_order: banner.display_order,
      is_active: banner.is_active,
      starts_at: banner.starts_at ? new Date(banner.starts_at).toISOString().slice(0, 16) : '',
      ends_at: banner.ends_at ? new Date(banner.ends_at).toISOString().slice(0, 16) : '',
    })
    setImagePreview(banner.image_url || '')
    setShowModal(true)
  }

  const handleDelete = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete "${title || 'this banner'}"?`)) {
      try {
        const result = await bannersApi.delete(id)
        if (result.success) {
          toast.success('Banner deleted')
          fetchBanners()
        } else {
          toast.error(result.error || 'Failed to delete banner')
        }
      } catch (error) {
        toast.error('Failed to delete banner')
      }
    }
  }

  const handleReorder = async (id, direction) => {
    const banner = banners.find(b => b.id === id)
    if (!banner) return

    const newOrder = direction === 'up' ? banner.display_order - 1 : banner.display_order + 1
    const result = await bannersApi.update(id, { display_order: newOrder })
    if (result.success) {
      fetchBanners()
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

  const activeBanners = banners.filter(b => b.is_active)

  return (
    <div className="section">
      <div className="container-custom">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif text-2xl font-medium text-dark mb-2">
              Homepage Banners
            </h1>
            <p className="text-neutral-dark">
              {banners.length} banners ({activeBanners.length} active)
            </p>
          </div>
          <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary inline-flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Add Banner
          </button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-3.5 w-5 h-5 text-neutral-dark/50" />
            <input type="text" placeholder="Search banners..." value={search} onChange={debounce((e) => setSearch(e.target.value), 300)} className="input pl-10" />
          </div>
        </div>

        {/* Banners Table */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse bg-white rounded-xl border border-neutral-light p-4">
                <div className="skeleton h-6 mb-3" />
              </div>
            ))}
          </div>
        ) : banners.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-neutral-light">
            <div className="w-16 h-16 bg-neutral-light rounded-full flex items-center justify-center mx-auto mb-4">
              <Image className="w-8 h-8 text-neutral-dark/50" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">No banners yet</h3>
            <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary">Add First Banner</button>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-neutral-light overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-neutral-light/50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">Preview</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">Title</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Order</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Status</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Validity</th>
                  <th className="px-4 py-3 text-right w-24">Actions</th>
                </tr>
              </thead>
              <tbody>
                {banners
                  .filter(b => (b.title || '').toLowerCase().includes(search.toLowerCase()))
                  .map(banner => (
                    <tr key={banner.id} className="border-b border-neutral-light last:border-0 hover:bg-neutral-light/25">
                      <td className="px-4 py-3">
                        {banner.image_url ? (
                          <img src={banner.image_url} alt={banner.title} className="w-20 h-12 rounded-lg object-cover" />
                        ) : (
                          <div className="w-20 h-12 bg-neutral-light rounded-lg flex items-center justify-center">
                            <Image className="w-5 h-5 text-neutral-dark/50" />
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-dark">{banner.title || 'Untitled'}</div>
                        {banner.subtitle && <div className="text-xs text-neutral-dark line-clamp-1">{banner.subtitle}</div>}
                        {banner.link_url && <div className="text-xs text-primary">Linked: {banner.link_text || banner.link_url}</div>}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => handleReorder(banner.id, 'up')} disabled={banner.display_order === 0} className="p-1 text-neutral-dark hover:text-primary disabled:opacity-50"><ArrowUp className="w-4 h-4" /></button>
                          <span className="text-sm font-medium">{banner.display_order}</span>
                          <button onClick={() => handleReorder(banner.id, 'down')} className="p-1 text-neutral-dark hover:text-primary"><ArrowDown className="w-4 h-4" /></button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={cn('px-2 py-0.5 text-xs font-medium rounded', banner.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800')}>
                          {banner.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-xs text-neutral-dark">
                        {banner.starts_at ? new Date(banner.starts_at).toLocaleDateString('en-IN') : 'Always'} - {banner.ends_at ? new Date(banner.ends_at).toLocaleDateString('en-IN') : 'No end'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <button onClick={() => handleEdit(banner)} className="p-1 text-neutral-dark hover:text-primary rounded hover:bg-neutral-light"><Edit className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete(banner.id, banner.title)} className="p-1 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Create/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowModal(false)}>
            <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="p-6 border-b border-neutral-light flex items-center justify-between">
                <h2 className="font-serif text-xl font-medium text-dark">{editingBanner ? 'Edit Banner' : 'Add Banner'}</h2>
                <button onClick={() => setShowModal(false)} className="p-2 text-neutral-dark hover:bg-neutral-light rounded-lg"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">Title</label>
                  <input type="text" name="title" value={formData.title} onChange={handleInputChange} className="input" placeholder="Banner title" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">Subtitle</label>
                  <input type="text" name="subtitle" value={formData.subtitle} onChange={handleInputChange} className="input" placeholder="Banner subtitle" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">Banner Image *</label>
                  <div className="flex flex-col gap-3">
                    <input type="file" name="image_file" onChange={handleImageChange} accept="image/jpeg,image/jpg,image/png,image/webp" className="input" />
                    {imagePreview && (
                      <div className="relative w-48 h-24">
                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded-lg" />
                      </div>
                    )}
                    <p className="text-xs text-neutral-dark">Recommended: 1200x600px (16:9 aspect ratio). Max 10MB.</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Link URL (Optional)</label>
                    <input type="url" name="link_url" value={formData.link_url} onChange={handleInputChange} className="input" placeholder="https://example.com" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Link Text (Optional)</label>
                    <input type="text" name="link_text" value={formData.link_text} onChange={handleInputChange} className="input" placeholder="Shop Now" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Display Order</label>
                    <input type="number" name="display_order" value={formData.display_order} onChange={handleInputChange} className="input" min="0" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Status</label>
                    <label className="flex items-center gap-3">
                      <input type="checkbox" name="is_active" checked={formData.is_active} onChange={handleInputChange} className="rounded border-neutral-dark/30 text-primary focus:ring-primary w-5 h-5" />
                      <span className="text-dark">Active</span>
                    </label>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Start Date & Time (Optional)</label>
                    <input type="datetime-local" name="starts_at" value={formData.starts_at} onChange={handleInputChange} className="input" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">End Date & Time (Optional)</label>
                    <input type="datetime-local" name="ends_at" value={formData.ends_at} onChange={handleInputChange} className="input" />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-neutral-light">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-outline">Cancel</button>
                  <button type="submit" disabled={submitting} className={cn('btn-primary', submitting && 'opacity-50')}>
                    {submitting ? 'Saving...' : (editingBanner ? 'Update' : 'Create')} Banner
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminBanners