import React, { useState, useEffect } from 'react'
import { Star, Edit, Trash2, CheckCircle, XCircle, Eye, Search, Filter, Link, X } from 'lucide-react'
import { reviewsApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { cn, debounce } from '../../utils/helpers'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminReviews = () => {
  const { isAdmin, loading: authLoading } = useAuth()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [selectedReview, setSelectedReview] = useState(null)

  const statusOptions = [
    { value: 'all', label: 'All' },
    { value: 'approved', label: 'Approved' },
    { value: 'pending', label: 'Pending' },
    { value: 'featured', label: 'Featured' },
  ]

  useEffect(() => {
    if (!isAdmin && !authLoading) return
    fetchReviews()
  }, [isAdmin, authLoading])

  const fetchReviews = async () => {
    setLoading(true)
    try {
      const result = await reviewsApi.getAll()
      if (result.success) {
        setReviews(result.data)
      }
    } catch (error) {
      console.error('Error fetching reviews:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (id, isApproved) => {
    try {
      const result = await reviewsApi.toggleApproved(id, !isApproved)
      if (result.success) {
        toast.success(!isApproved ? 'Review approved' : 'Review unapproved')
        fetchReviews()
      } else {
        toast.error(result.error || 'Failed to update review')
      }
    } catch (error) {
      toast.error('Failed to update review')
    }
  }

  const handleFeature = async (id, isFeatured) => {
    try {
      const result = await reviewsApi.toggleFeatured(id, !isFeatured)
      if (result.success) {
        toast.success(!isFeatured ? 'Review featured' : 'Review unfeatured')
        fetchReviews()
      } else {
        toast.error(result.error || 'Failed to update review')
      }
    } catch (error) {
      toast.error('Failed to update review')
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        const result = await reviewsApi.delete(id)
        if (result.success) {
          toast.success('Review deleted')
          fetchReviews()
        } else {
          toast.error(result.error || 'Failed to delete review')
        }
      } catch (error) {
        toast.error('Failed to delete review')
      }
    }
  }

  const getRatingStars = (rating) => {
    if (!rating) return 'Not rated'
    return '★'.repeat(rating) + '☆'.repeat(5 - rating)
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

  const approvedCount = reviews.filter(r => r.is_approved).length
  const pendingCount = reviews.filter(r => !r.is_approved).length
  const featuredCount = reviews.filter(r => r.is_featured).length

  return (
    <div className="section">
      <div className="container-custom">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif text-2xl font-medium text-dark mb-2">
              Customer Reviews
            </h1>
            <p className="text-neutral-dark">{reviews.length} reviews</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-neutral-light p-4">
            <div className="text-2xl font-bold text-primary">{reviews.length}</div>
            <div className="text-sm text-neutral-dark">Total Reviews</div>
          </div>
          <div className="bg-white rounded-xl border border-neutral-light p-4">
            <div className="text-2xl font-bold text-green-600">{approvedCount}</div>
            <div className="text-sm text-neutral-dark">Approved</div>
          </div>
          <div className="bg-white rounded-xl border border-neutral-light p-4">
            <div className="text-2xl font-bold text-amber-600">{pendingCount}</div>
            <div className="text-sm text-neutral-dark">Pending</div>
          </div>
          <div className="bg-white rounded-xl border border-neutral-light p-4">
            <div className="text-2xl font-bold text-secondary">{featuredCount}</div>
            <div className="text-sm text-neutral-dark">Featured</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3.5 w-5 h-5 text-neutral-dark/50" />
            <input
              type="text"
              placeholder="Search reviews..."
              value={search}
              onChange={debounce((e) => setSearch(e.target.value), 300)}
              className="input pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input w-auto"
          >
            {statusOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>

        {/* Reviews Table */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse bg-white rounded-xl border border-neutral-light p-4">
                <div className="skeleton h-6 mb-3" />
                <div className="skeleton h-4 mb-2 w-3/4" />
              </div>
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-neutral-light">
            <div className="w-16 h-16 bg-neutral-light rounded-full flex items-center justify-center mx-auto mb-4">
              <Star className="w-8 h-8 text-neutral-dark/50" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">No reviews yet</h3>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-neutral-light overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-neutral-light/50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">Product</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Rating</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">Review</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Status</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Featured</th>
                  <th className="px-4 py-3 text-right w-24">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews
                  .filter(r =>
                    (r.customer_name || '').toLowerCase().includes(search.toLowerCase()) ||
                    (r.review_text || '').toLowerCase().includes(search.toLowerCase()) ||
                    (r.product?.name || '').toLowerCase().includes(search.toLowerCase())
                  )
                  .filter(r => {
                    if (statusFilter === 'all') return true
                    if (statusFilter === 'approved') return r.is_approved
                    if (statusFilter === 'pending') return !r.is_approved
                    if (statusFilter === 'featured') return r.is_featured
                    return true
                  })
                  .map(review => (
                    <tr key={review.id} className="border-b border-neutral-light last:border-0 hover:bg-neutral-light/25">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-sm">
                            {review.customer_name?.charAt(0) || 'C'}
                          </div>
                          <div>
                            <div className="font-medium text-dark">{review.customer_name || 'Anonymous'}</div>
                            {review.customer_location && <div className="text-xs text-neutral-dark">{review.customer_location}</div>}
                            <div className="text-xs text-neutral-dark">{new Date(review.review_date).toLocaleDateString('en-IN')}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {review.product ? (
                          <Link to={`/product/${review.product.slug}`} className="text-primary hover:underline text-sm">
                            {review.product.name}
                          </Link>
                        ) : (
                          <span className="text-xs text-neutral-dark">General Review</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-secondary font-medium">{getRatingStars(review.rating)}</span>
                        <div className="text-xs text-neutral-dark">({review.rating || 0}/5)</div>
                      </td>
                      <td className="px-4 py-3 max-w-xs">
                        <p className="text-sm text-neutral-dark line-clamp-2">{review.review_text}</p>
                        {review.image_url && (
                          <img src={review.image_url} alt="Review image" className="w-16 h-16 mt-2 rounded-lg object-cover" />
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleApprove(review.id, review.is_approved)}
                          className={cn('px-2 py-1 text-xs font-medium rounded', review.is_approved ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800')}
                        >
                          {review.is_approved ? 'Approved' : 'Pending'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleFeature(review.id, review.is_featured)}
                          className={cn('px-2 py-1 text-xs font-medium rounded', review.is_featured ? 'bg-secondary/10 text-secondary' : 'bg-neutral-light text-neutral-dark')}
                        >
                          {review.is_featured ? 'Featured' : 'Normal'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <button onClick={() => setSelectedReview(review)} className="p-1 text-neutral-dark hover:text-primary rounded hover:bg-neutral-light"><Eye className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete(review.id)} className="p-1 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Review Detail Modal */}
        {selectedReview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setSelectedReview(null)}>
            <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="p-6 border-b border-neutral-light flex items-center justify-between">
                <h2 className="font-serif text-xl font-medium text-dark">Review Details</h2>
                <button onClick={() => setSelectedReview(null)} className="p-2 text-neutral-dark hover:bg-neutral-light rounded-lg"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">
                    {selectedReview.customer_name?.charAt(0) || 'C'}
                  </div>
                  <div>
                    <h3 className="font-medium text-dark">{selectedReview.customer_name || 'Anonymous'}</h3>
                    <p className="text-sm text-neutral-dark">{selectedReview.customer_location || ''}</p>
                  </div>
                </div>
                {selectedReview.product && (
                  <Link to={`/product/${selectedReview.product.slug}`} className="text-primary hover:underline text-sm">
                    {selectedReview.product.name}
                  </Link>
                )}
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-secondary fill-current" />
                  <span className="font-medium text-dark">{getRatingStars(selectedReview.rating)}</span>
                  <span className="text-neutral-dark">({selectedReview.rating || 0}/5)</span>
                </div>
                <div className="bg-neutral-light/50 p-4 rounded-lg">
                  <p className="text-neutral-dark whitespace-pre-line">{selectedReview.review_text}</p>
                </div>
                {selectedReview.image_url && (
                  <img src={selectedReview.image_url} alt="Review image" className="w-full max-h-64 object-cover rounded-lg" />
                )}
                <div className="flex items-center gap-4 text-sm text-neutral-dark">
                  <span>Status: <span className={cn('font-medium', selectedReview.is_approved ? 'text-green-600' : 'text-amber-600')}>{selectedReview.is_approved ? 'Approved' : 'Pending'}</span></span>
                  <span>Featured: <span className={cn('font-medium', selectedReview.is_featured ? 'text-secondary' : 'text-neutral-dark')}>{selectedReview.is_featured ? 'Yes' : 'No'}</span></span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminReviews