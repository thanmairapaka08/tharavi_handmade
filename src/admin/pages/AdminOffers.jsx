import React, { useState, useEffect } from 'react'
import { Tag, Plus, Edit, Trash2, Calendar, Star, ArrowUp, ArrowDown, Search, X } from 'lucide-react'
import { offersApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { cn, debounce } from '../../utils/helpers'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminOffers = () => {
  const { isAdmin, loading: authLoading } = useAuth()
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingOffer, setEditingOffer] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    discount_type: 'tiered',
    discount_config: { tiers: [{ min_amount: 75000, discount_percentage: 5 }, { min_amount: 125000, discount_percentage: 7 }, { min_amount: 150000, discount_percentage: 10 }] },
    applicable_categories: [],
    applicable_products: [],
    minimum_order_amount: 75000,
    maximum_discount_amount: null,
    is_combinable_with_product_discount: false,
    priority: 0,
    is_active: true,
    starts_at: new Date().toISOString().slice(0, 16),
    ends_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
  })

  useEffect(() => {
    if (!isAdmin && !authLoading) return
    fetchOffers()
  }, [isAdmin, authLoading])

  const fetchOffers = async () => {
    setLoading(true)
    try {
      const result = await offersApi.getAll()
      if (result.success) {
        setOffers(result.data)
      }
    } catch (error) {
      console.error('Error fetching offers:', error)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      description: '',
      discount_type: 'tiered',
      discount_config: { tiers: [{ min_amount: 75000, discount_percentage: 5 }, { min_amount: 125000, discount_percentage: 7 }, { min_amount: 150000, discount_percentage: 10 }] },
      applicable_categories: [],
      applicable_products: [],
      minimum_order_amount: 75000,
      maximum_discount_amount: null,
      is_combinable_with_product_discount: false,
      priority: 0,
      is_active: true,
      starts_at: new Date().toISOString().slice(0, 16),
      ends_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
    })
    setEditingOffer(null)
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    if (name === 'discount_config') {
      // Handle tier inputs
      return
    }
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleTierChange = (index, field, value) => {
    const newTiers = [...formData.discount_config.tiers]
    newTiers[index] = { ...newTiers[index], [field]: parseInt(value) || 0 }
    setFormData(prev => ({
      ...prev,
      discount_config: { ...prev.discount_config, tiers: newTiers }
    }))
  }

  const addTier = () => {
    const newTiers = [...formData.discount_config.tiers, { min_amount: 0, discount_percentage: 0 }]
    setFormData(prev => ({ ...prev, discount_config: { ...prev.discount_config, tiers: newTiers } }))
  }

  const removeTier = (index) => {
    if (formData.discount_config.tiers.length <= 1) return
    const newTiers = formData.discount_config.tiers.filter((_, i) => i !== index)
    setFormData(prev => ({ ...prev, discount_config: { ...prev.discount_config, tiers: newTiers } }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name || !formData.slug) {
      toast.error('Please fill in required fields (Name, Slug)')
      return
    }

    // Generate slug from name if empty
    if (!formData.slug && formData.name) {
      setFormData(prev => ({ ...prev, slug: prev.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') }))
    }

    setSubmitting(true)
    try {
      const offerData = {
        ...formData,
        discount_config: formData.discount_type === 'tiered' ? formData.discount_config : undefined,
      }

      if (editingOffer) {
        const result = await offersApi.update(editingOffer.id, offerData)
        if (result.success) toast.success('Offer updated')
        else toast.error(result.error || 'Failed to update offer')
      } else {
        const result = await offersApi.create(offerData)
        if (result.success) toast.success('Offer created')
        else toast.error(result.error || 'Failed to create offer')
      }
      setShowModal(false)
      resetForm()
      fetchOffers()
    } catch (error) {
      console.error('Error saving offer:', error)
      toast.error('Failed to save offer')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (offer) => {
    setEditingOffer(offer)
    setFormData({
      ...offer,
      discount_config: offer.discount_config || { tiers: [] },
      starts_at: offer.starts_at ? new Date(offer.starts_at).toISOString().slice(0, 16) : '',
      ends_at: offer.ends_at ? new Date(offer.ends_at).toISOString().slice(0, 16) : '',
    })
    setShowModal(true)
  }

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        const result = await offersApi.delete(id)
        if (result.success) {
          toast.success('Offer deleted')
          fetchOffers()
        } else {
          toast.error(result.error || 'Failed to delete offer')
        }
      } catch (error) {
        toast.error('Failed to delete offer')
      }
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

  const activeOffers = offers.filter(o => o.is_active && new Date(o.starts_at) <= new Date() && new Date(o.ends_at) >= new Date())

  return (
    <div className="section">
      <div className="container-custom">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif text-2xl font-medium text-dark mb-2">
              Offers & Discounts
            </h1>
            <p className="text-neutral-dark">
              {offers.length} offers ({activeOffers.length} active)
            </p>
          </div>
          <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary inline-flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Create Offer
          </button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-3.5 w-5 h-5 text-neutral-dark/50" />
            <input type="text" placeholder="Search offers..." value={search} onChange={debounce((e) => setSearch(e.target.value), 300)} className="input pl-10" />
          </div>
        </div>

        {/* Offers Table */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse bg-white rounded-xl border border-neutral-light p-4">
                <div className="skeleton h-6 mb-3" />
              </div>
            ))}
          </div>
        ) : offers.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-neutral-light">
            <div className="w-16 h-16 bg-neutral-light rounded-full flex items-center justify-center mx-auto mb-4">
              <Tag className="w-8 h-8 text-neutral-dark/50" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">No offers yet</h3>
            <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary">Create First Offer</button>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-neutral-light overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-neutral-light/50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">Offer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">Type</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Discount</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Min Order</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Validity</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Status</th>
                  <th className="px-4 py-3 text-right w-24">Actions</th>
                </tr>
              </thead>
              <tbody>
                {offers
                  .filter(o => o.name.toLowerCase().includes(search.toLowerCase()))
                  .map(offer => (
                    <tr key={offer.id} className="border-b border-neutral-light last:border-0 hover:bg-neutral-light/25">
                      <td className="px-4 py-3">
                        <div className="font-medium text-dark">{offer.name}</div>
                        {offer.description && <div className="text-xs text-neutral-dark line-clamp-1">{offer.description}</div>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn('px-2 py-0.5 text-xs font-medium rounded',
                          offer.discount_type === 'tiered' ? 'bg-purple-100 text-purple-800' :
                          offer.discount_type === 'percentage' ? 'bg-blue-100 text-blue-800' :
                          'bg-green-100 text-green-800'
                        )}>
                          {offer.discount_type.charAt(0).toUpperCase() + offer.discount_type.slice(1)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {offer.discount_type === 'tiered' && offer.discount_config?.tiers ? (
                          <span className="text-sm text-dark">
                            {offer.discount_config.tiers.map(t => `${t.discount_percentage}% ≥ ₹${(t.min_amount/100).toFixed(0)}`).join(', ')}
                          </span>
                        ) : offer.discount_type === 'percentage' ? (
                          <span className="text-sm text-dark">{offer.discount_config?.percentage}%</span>
                        ) : (
                          <span className="text-sm text-dark">₹{(offer.discount_config?.amount/100).toFixed(0)}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-sm text-neutral-dark">₹{(offer.minimum_order_amount/100).toFixed(0)}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="text-xs text-neutral-dark">
                          {new Date(offer.starts_at).toLocaleDateString('en-IN')} - {new Date(offer.ends_at).toLocaleDateString('en-IN')}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {(() => {
                          const isActive = offer.is_active && new Date(offer.starts_at) <= new Date() && new Date(offer.ends_at) >= new Date()
                          return (
                            <span className={cn('px-2 py-0.5 text-xs font-medium rounded', isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800')}>
                              {isActive ? 'Active' : 'Inactive'}
                            </span>
                          )
                        })()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <button onClick={() => handleEdit(offer)} className="p-1 text-neutral-dark hover:text-primary rounded hover:bg-neutral-light"><Edit className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete(offer.id, offer.name)} className="p-1 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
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
            <div className="bg-white rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="p-6 border-b border-neutral-light flex items-center justify-between">
                <h2 className="font-serif text-xl font-medium text-dark">{editingOffer ? 'Edit Offer' : 'Create Offer'}</h2>
                <button onClick={() => setShowModal(false)} className="p-2 text-neutral-dark hover:bg-neutral-light rounded-lg"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Name *</label>
                    <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="input" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Slug *</label>
                    <input type="text" name="slug" value={formData.slug} onChange={handleInputChange} className="input" required />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleInputChange} className="input" rows="3" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">Discount Type</label>
                  <select name="discount_type" value={formData.discount_type} onChange={handleInputChange} className="input">
                    <option value="tiered">Tiered (slabs)</option>
                    <option value="percentage">Percentage</option>
                    <option value="fixed_amount">Fixed Amount</option>
                  </select>
                </div>
                {formData.discount_type === 'tiered' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="block text-sm font-medium text-dark">Discount Tiers</label>
                      <button type="button" onClick={addTier} className="btn-outline text-sm py-1 px-3"><Plus className="w-4 h-4 mr-1" />Add Tier</button>
                    </div>
                    {formData.discount_config.tiers.map((tier, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-neutral-light/50 rounded-lg">
                        <div className="flex-1">
                          <label className="block text-xs text-neutral-dark mb-1">Min Order Amount (₹)</label>
                          <input type="number" value={tier.min_amount/100} onChange={(e) => handleTierChange(index, 'min_amount', e.target.value * 100)} className="input" min="0" step="1" />
                        </div>
                        <div className="flex-1">
                          <label className="block text-xs text-neutral-dark mb-1">Discount %</label>
                          <input type="number" value={tier.discount_percentage} onChange={(e) => handleTierChange(index, 'discount_percentage', e.target.value)} className="input" min="0" max="100" step="1" />
                        </div>
                        {formData.discount_config.tiers.length > 1 && (
                          <button type="button" onClick={() => removeTier(index)} className="p-1 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {formData.discount_type === 'percentage' && (
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Discount Percentage</label>
                    <input type="number" name="discount_config.percentage" value={formData.discount_config.percentage || 0} onChange={(e) => setFormData(prev => ({ ...prev, discount_config: { ...prev.discount_config, percentage: parseInt(e.target.value) || 0 } }))} className="input" min="0" max="100" />
                  </div>
                )}
                {formData.discount_type === 'fixed_amount' && (
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Discount Amount (₹)</label>
                    <input type="number" name="discount_config.amount" value={formData.discount_config.amount || 0} onChange={(e) => setFormData(prev => ({ ...prev, discount_config: { ...prev.discount_config, amount: parseInt(e.target.value) * 100 || 0 } }))} className="input" min="0" step="1" />
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Minimum Order Amount (₹)</label>
                    <input type="number" name="minimum_order_amount" value={formData.minimum_order_amount/100} onChange={(e) => setFormData(prev => ({ ...prev, minimum_order_amount: parseInt(e.target.value) * 100 || 0 }))} className="input" min="0" step="1" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Maximum Discount (₹) - Optional</label>
                    <input type="number" name="maximum_discount_amount" value={formData.maximum_discount_amount ? formData.maximum_discount_amount/100 : ''} onChange={(e) => setFormData(prev => ({ ...prev, maximum_discount_amount: e.target.value ? parseInt(e.target.value) * 100 : null }))} className="input" min="0" step="1" placeholder="No limit" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Start Date & Time</label>
                    <input type="datetime-local" name="starts_at" value={formData.starts_at} onChange={handleInputChange} className="input" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">End Date & Time</label>
                    <input type="datetime-local" name="ends_at" value={formData.ends_at} onChange={handleInputChange} className="input" required />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="is_active" checked={formData.is_active} onChange={handleInputChange} className="rounded border-neutral-dark/30 text-primary" />
                    <span className="text-sm text-dark">Active</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="is_combinable_with_product_discount" checked={formData.is_combinable_with_product_discount} onChange={handleInputChange} className="rounded border-neutral-dark/30 text-primary" />
                    <span className="text-sm text-dark">Combinable with product discount</span>
                  </label>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Priority</label>
                    <input type="number" name="priority" value={formData.priority} onChange={handleInputChange} className="input" />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-neutral-light">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-outline">Cancel</button>
                  <button type="submit" disabled={submitting} className={cn('btn-primary', submitting && 'opacity-50')}>
                    {submitting ? 'Saving...' : (editingOffer ? 'Update' : 'Create')} Offer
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

export default AdminOffers