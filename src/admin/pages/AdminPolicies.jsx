import React, { useState, useEffect } from 'react'
import { FileText, Edit, Save, Eye, Search, Plus, Shield, Loader2, Trash2, X } from 'lucide-react'
import { policiesApi, faqsApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { cn, debounce } from '../../utils/helpers'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminPolicies = () => {
  const { isAdmin, loading: authLoading } = useAuth()
  const [policies, setPolicies] = useState([])
  const [faqs, setFaqs] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('policies')
  const [editingItem, setEditingItem] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [showModal, setShowModal] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    content: '',
    is_published: false,
    requires_approval: true,
  })

  useEffect(() => {
    if (!isAdmin && !authLoading) return
    fetchData()
  }, [isAdmin, authLoading])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [policiesResult, faqsResult] = await Promise.all([
        policiesApi.getAll(),
        faqsApi.getAll()
      ])
      if (policiesResult.success) setPolicies(policiesResult.data)
      if (faqsResult.success) setFaqs(faqsResult.data)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      slug: '',
      content: '',
      is_published: false,
      requires_approval: true,
    })
    setEditingItem(null)
  }

  const handleEdit = (item, type) => {
    if (type === 'policy') {
      setEditingItem({ ...item, type: 'policy' })
      setFormData({
        title: item.title,
        slug: item.slug,
        content: item.content,
        is_published: item.is_published,
        requires_approval: item.requires_approval,
      })
    } else {
      setEditingItem({ ...item, type: 'faq' })
      setFormData({
        title: item.question,
        slug: '',
        content: item.answer,
        is_published: item.is_active,
        requires_approval: false,
      })
    }
    setShowModal(true)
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
    if (!formData.title) {
      toast.error('Title is required')
      return
    }
    if (editingItem?.type === 'policy' && !formData.slug) {
      toast.error('Slug is required for policies')
      return
    }

    setSubmitting(true)
    try {
      if (editingItem?.type === 'policy') {
        if (editingItem.id) {
          const result = await policiesApi.update(editingItem.id, formData)
          if (result.success) toast.success('Policy updated')
          else toast.error(result.error || 'Failed to update policy')
        } else {
          const result = await policiesApi.create(formData)
          if (result.success) toast.success('Policy created')
          else toast.error(result.error || 'Failed to create policy')
        }
      } else {
        const faqData = {
          question: formData.title,
          answer: formData.content,
          is_active: formData.is_published,
          display_order: formData.display_order || 0,
        }
        if (editingItem?.id) {
          const result = await faqsApi.update(editingItem.id, faqData)
          if (result.success) toast.success('FAQ updated')
          else toast.error(result.error || 'Failed to update FAQ')
        } else {
          const result = await faqsApi.create(faqData)
          if (result.success) toast.success('FAQ created')
          else toast.error(result.error || 'Failed to create FAQ')
        }
      }
      setEditingItem(null)
      resetForm()
      fetchData()
    } catch (error) {
      console.error('Error saving:', error)
      toast.error('Failed to save')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id, type, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        if (type === 'policy') {
          const result = await policiesApi.delete(id)
          if (result.success) {
            toast.success('Policy deleted')
            fetchData()
          } else toast.error(result.error || 'Failed to delete')
        } else {
          const result = await faqsApi.delete(id)
          if (result.success) {
            toast.success('FAQ deleted')
            fetchData()
          } else toast.error(result.error || 'Failed to delete')
        }
      } catch (error) {
        toast.error('Failed to delete')
      }
    }
  }

  const handleTogglePublish = async (id, type, currentStatus) => {
    try {
      if (type === 'policy') {
        const result = await policiesApi.togglePublished(id, !currentStatus)
        if (result.success) {
          toast.success(!currentStatus ? 'Published' : 'Unpublished')
          fetchData()
        } else toast.error(result.error || 'Failed to update')
      } else {
        const result = await faqsApi.update(id, { is_active: !currentStatus })
        if (result.success) {
          toast.success(!currentStatus ? 'Activated' : 'Deactivated')
          fetchData()
        } else toast.error(result.error || 'Failed to update')
      }
    } catch (error) {
      toast.error('Failed to update')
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

  const publishedPolicies = policies.filter(p => p.is_published).length
  const activeFaqs = faqs.filter(f => f.is_active).length

  return (
    <div className="section">
      <div className="container-custom">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif text-2xl font-medium text-dark mb-2">
              Policies & FAQs
            </h1>
            <p className="text-neutral-dark">
              {policies.length} policies ({publishedPolicies} published) • {faqs.length} FAQs ({activeFaqs} active)
            </p>
          </div>
          <button onClick={() => { resetForm(); setEditingItem(activeTab === 'policies' ? { type: 'policy' } : { type: 'faq' }); setShowModal(true); }} className="btn-primary inline-flex items-center gap-2">
            <Plus className="w-5 h-5" />
            {activeTab === 'policies' ? 'Add Policy' : 'Add FAQ'}
          </button>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-neutral-light">
          <nav className="flex gap-1" aria-label="Content tabs">
            <button
              onClick={() => setActiveTab('policies')}
              className={cn(
                'flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-t-lg transition-colors',
                activeTab === 'policies'
                  ? 'bg-white border-b-2 border-primary text-primary'
                  : 'text-neutral-dark hover:text-primary hover:bg-neutral-light/50'
              )}
            >
              <FileText className="w-4 h-4" />
              Policies
            </button>
            <button
              onClick={() => setActiveTab('faqs')}
              className={cn(
                'flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-t-lg transition-colors',
                activeTab === 'faqs'
                  ? 'bg-white border-b-2 border-primary text-primary'
                  : 'text-neutral-dark hover:text-primary hover:bg-neutral-light/50'
              )}
            >
              <Shield className="w-4 h-4" />
              FAQs
            </button>
          </nav>
        </div>

        {/* Policies Tab */}
        {activeTab === 'policies' && (
          <div className="space-y-6">
            {/* Policies Table */}
            {loading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse bg-white rounded-xl border border-neutral-light p-4">
                    <div className="skeleton h-6 mb-3" />
                  </div>
                ))}
              </div>
            ) : policies.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border border-neutral-light">
                <div className="w-16 h-16 bg-neutral-light rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-neutral-dark/50" />
                </div>
                <h3 className="font-serif text-lg font-medium text-dark mb-2">No policies yet</h3>
                <button onClick={() => { resetForm(); setEditingItem({ type: 'policy' }); }} className="btn-primary">Add First Policy</button>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-neutral-light overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-neutral-light/50">
                      <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">Title</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">Slug</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Status</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Approval</th>
                      <th className="px-4 py-3 text-right w-24">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {policies.map(policy => (
                      <tr key={policy.id} className="border-b border-neutral-light last:border-0 hover:bg-neutral-light/25">
                        <td className="px-4 py-3">
                          <div className="font-medium text-dark">{policy.title}</div>
                          <div className="text-xs text-neutral-dark line-clamp-1">{policy.content?.replace(/<[^>]*>/g, '').slice(0, 100)}...</div>
                        </td>
                        <td className="px-4 py-3 text-sm font-mono text-neutral-dark">{policy.slug}</td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleTogglePublish(policy.id, 'policy', policy.is_published)}
                            className={cn('px-2 py-1 text-xs font-medium rounded', policy.is_published ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800')}
                          >
                            {policy.is_published ? 'Published' : 'Draft'}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={cn('px-2 py-0.5 text-xs font-medium rounded', policy.requires_approval ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800')}>
                            {policy.requires_approval ? 'Required' : 'Not Required'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center gap-1 justify-end">
                            <button onClick={() => handleEdit(policy, 'policy')} className="p-1 text-neutral-dark hover:text-primary rounded hover:bg-neutral-light"><Edit className="w-4 h-4" /></button>
                            <button onClick={() => handleDelete(policy.id, 'policy', policy.title)} className="p-1 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* FAQs Tab */}
        {activeTab === 'faqs' && (
          <div className="space-y-6">
            {/* FAQs Table */}
            {loading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse bg-white rounded-xl border border-neutral-light p-4">
                    <div className="skeleton h-6 mb-3" />
                  </div>
                ))}
              </div>
            ) : faqs.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border border-neutral-light">
                <div className="w-16 h-16 bg-neutral-light rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-neutral-dark/50" />
                </div>
                <h3 className="font-serif text-lg font-medium text-dark mb-2">No FAQs yet</h3>
                <button onClick={() => { resetForm(); setEditingItem({ type: 'faq' }); }} className="btn-primary">Add First FAQ</button>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-neutral-light overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-neutral-light/50">
                      <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">Question</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Category</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Order</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Status</th>
                      <th className="px-4 py-3 text-right w-24">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {faqs.map(faq => (
                      <tr key={faq.id} className="border-b border-neutral-light last:border-0 hover:bg-neutral-light/25">
                        <td className="px-4 py-3">
                          <div className="font-medium text-dark">{faq.question}</div>
                          <div className="text-xs text-neutral-dark line-clamp-1">{faq.answer?.slice(0, 100)}...</div>
                        </td>
                        <td className="px-4 py-3 text-center text-sm text-neutral-dark">{faq.category || 'General'}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="text-sm font-medium">{faq.display_order}</span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleTogglePublish(faq.id, 'faq', faq.is_active)}
                            className={cn('px-2 py-1 text-xs font-medium rounded', faq.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800')}
                          >
                            {faq.is_active ? 'Active' : 'Inactive'}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center gap-1 justify-end">
                            <button onClick={() => handleEdit(faq, 'faq')} className="p-1 text-neutral-dark hover:text-primary rounded hover:bg-neutral-light"><Edit className="w-4 h-4" /></button>
                            <button onClick={() => handleDelete(faq.id, 'faq', faq.question)} className="p-1 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Edit Modal */}
        {(editingItem || activeTab === 'policies') && showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => { setEditingItem(null); }}>
            <div className="bg-white rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="p-6 border-b border-neutral-light flex items-center justify-between">
                <h2 className="font-serif text-xl font-medium text-dark">
                  {editingItem ? (editingItem.type === 'policy' ? 'Edit Policy' : 'Edit FAQ') : (activeTab === 'policies' ? 'Add Policy' : 'Add FAQ')}
                </h2>
                <button onClick={() => { setEditingItem(null); }} className="p-2 text-neutral-dark hover:bg-neutral-light rounded-lg"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {activeTab === 'policies' ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-dark mb-2">Title *</label>
                        <input type="text" name="title" value={formData.title} onChange={handleInputChange} className="input" required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-dark mb-2">Slug *</label>
                        <input type="text" name="slug" value={formData.slug} onChange={handleInputChange} className="input" required />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-dark mb-2">Content *</label>
                      <textarea
                        name="content"
                        value={formData.content}
                        onChange={handleInputChange}
                        className="input"
                        rows="10"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" name="is_published" checked={formData.is_published} onChange={handleInputChange} className="rounded border-neutral-dark/30 text-primary" />
                        <span className="text-sm text-dark">Published</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" name="requires_approval" checked={formData.requires_approval} onChange={handleInputChange} className="rounded border-neutral-dark/30 text-primary" />
                        <span className="text-sm text-dark">Requires Approval</span>
                      </label>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-dark mb-2">Question *</label>
                      <input type="text" name="title" value={formData.title} onChange={handleInputChange} className="input" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-dark mb-2">Answer *</label>
                      <textarea
                        name="content"
                        value={formData.content}
                        onChange={handleInputChange}
                        className="input"
                        rows="8"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-dark mb-2">Category</label>
                        <input type="text" name="category" value={formData.category || ''} onChange={handleInputChange} className="input" placeholder="General" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-dark mb-2">Display Order</label>
                        <input type="number" name="display_order" value={formData.display_order || 0} onChange={handleInputChange} className="input" min="0" />
                      </div>
                      <label className="flex items-center gap-2 mt-6">
                        <input type="checkbox" name="is_published" checked={formData.is_published} onChange={handleInputChange} className="rounded border-neutral-dark/30 text-primary" />
                        <span className="text-sm text-dark">Active</span>
                      </label>
                    </div>
                  </>
                )}
                <div className="flex justify-end gap-3 pt-4 border-t border-neutral-light">
                  <button type="button" onClick={() => { setEditingItem(null); }} className="btn-outline">Cancel</button>
                  <button type="submit" disabled={submitting} className={cn('btn-primary', submitting && 'opacity-50')}>
                    {submitting ? 'Saving...' : (editingItem ? 'Update' : 'Create')}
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

export default AdminPolicies