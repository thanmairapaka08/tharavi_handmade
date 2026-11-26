import React, { useState, useEffect } from 'react'
import { ShoppingBag, Search, Filter, Eye, Package, DollarSign, Calendar } from 'lucide-react'
import { ordersApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { cn, debounce, formatPrice, getOrderStatusLabel, getOrderStatusBadgeClass, getPaymentStatusLabel, getPaymentStatusBadgeClass } from '../../utils/helpers'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminOrders = () => {
  const { isAdmin, loading: authLoading } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [selectedOrder, setSelectedOrder] = useState(null)

  const orderStatuses = [
    { value: 'all', label: 'All Status' },
    { value: 'enquiry', label: 'Enquiry' },
    { value: 'pending_confirmation', label: 'Pending Confirmation' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'ready_to_ship', label: 'Ready to Ship' },
    { value: 'shipped', label: 'Shipped' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled' },
  ]

  const paymentStatuses = [
    { value: 'all', label: 'All Payment' },
    { value: 'pending', label: 'Pending' },
    { value: 'partially_paid', label: 'Partially Paid' },
    { value: 'paid', label: 'Paid' },
    { value: 'refunded', label: 'Refunded' },
  ]

  useEffect(() => {
    if (!isAdmin && !authLoading) return
    fetchOrders()
  }, [isAdmin, authLoading, statusFilter, paymentFilter])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const result = await ordersApi.getAll({
        status: statusFilter === 'all' ? undefined : statusFilter,
        paymentStatus: paymentFilter === 'all' ? undefined : paymentFilter,
        search: search || undefined,
        limit: 20,
      })
      if (result.success) {
        setOrders(result.data.data || result.data)
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const result = await ordersApi.updateStatus(orderId, newStatus)
      if (result.success) {
        toast.success('Order status updated')
        fetchOrders()
      } else {
        toast.error(result.error || 'Failed to update status')
      }
    } catch (error) {
      toast.error('Failed to update status')
    }
  }

  const handlePaymentChange = async (orderId, newPaymentStatus) => {
    try {
      const result = await ordersApi.updateStatus(orderId, null, newPaymentStatus)
      if (result.success) {
        toast.success('Payment status updated')
        fetchOrders()
      } else {
        toast.error(result.error || 'Failed to update payment status')
      }
    } catch (error) {
      toast.error('Failed to update payment status')
    }
  }

  const formatPriceLocal = (amount) => formatPrice(amount)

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

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.order_status === 'enquiry' || o.order_status === 'pending_confirmation').length,
    confirmed: orders.filter(o => o.order_status === 'confirmed' || o.order_status === 'in_progress').length,
    delivered: orders.filter(o => o.order_status === 'delivered').length,
  }

  return (
    <div className="section">
      <div className="container-custom">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif text-2xl font-medium text-dark mb-2">
              Orders & Enquiries
            </h1>
            <p className="text-neutral-dark">{orders.length} orders</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-neutral-light p-4">
            <div className="text-2xl font-bold text-primary">{stats.total}</div>
            <div className="text-sm text-neutral-dark">Total Orders</div>
          </div>
          <div className="bg-white rounded-xl border border-neutral-light p-4">
            <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
            <div className="text-sm text-neutral-dark">Pending</div>
          </div>
          <div className="bg-white rounded-xl border border-neutral-light p-4">
            <div className="text-2xl font-bold text-blue-600">{stats.confirmed}</div>
            <div className="text-sm text-neutral-dark">In Progress</div>
          </div>
          <div className="bg-white rounded-xl border border-neutral-light p-4">
            <div className="text-2xl font-bold text-green-600">{stats.delivered}</div>
            <div className="text-sm text-neutral-dark">Delivered</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3.5 w-5 h-5 text-neutral-dark/50" />
            <input
              type="text"
              placeholder="Search orders..."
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
            {orderStatuses.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="input w-auto"
          >
            {paymentStatuses.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>

        {/* Orders Table */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse bg-white rounded-xl border border-neutral-light p-4">
                <div className="skeleton h-6 mb-3" />
                <div className="skeleton h-4 mb-2 w-3/4" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-neutral-light">
            <div className="w-16 h-16 bg-neutral-light rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-8 h-8 text-neutral-dark/50" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">No orders found</h3>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-neutral-light overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-neutral-light/50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">Order #</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-neutral-dark uppercase">Customer</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Items</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-neutral-dark uppercase">Total</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Order Status</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Payment</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-neutral-dark uppercase">Date</th>
                  <th className="px-4 py-3 text-right w-24">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders
                  .filter(o =>
                    o.order_number.toLowerCase().includes(search.toLowerCase()) ||
                    o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
                    o.customer_phone?.toLowerCase().includes(search.toLowerCase())
                  )
                  .map(order => (
                    <tr key={order.id} className="border-b border-neutral-light last:border-0 hover:bg-neutral-light/25">
                      <td className="px-4 py-3">
                        <div className="font-mono text-primary font-medium">#{order.order_number}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-dark">{order.customer_name}</div>
                        {order.customer_phone && (
                          <div className="text-xs text-neutral-dark">{order.customer_phone}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-sm text-neutral-dark">{order.items?.length || 0} items</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="font-medium text-dark">{formatPriceLocal(order.total_amount)}</div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <select
                          value={order.order_status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className={cn('px-2 py-1 text-xs font-medium rounded border', getOrderStatusBadgeClass(order.order_status))}
                        >
                          {orderStatuses.filter(s => s.value !== 'all').map(s => (
                            <option key={s.value} value={s.value}>{getOrderStatusLabel(s.value)}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <select
                          value={order.payment_status}
                          onChange={(e) => handlePaymentChange(order.id, e.target.value)}
                          className={cn('px-2 py-1 text-xs font-medium rounded border', getPaymentStatusBadgeClass(order.payment_status))}
                        >
                          {paymentStatuses.filter(s => s.value !== 'all').map(s => (
                            <option key={s.value} value={s.value}>{getPaymentStatusLabel(s.value)}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-center text-sm text-neutral-dark">
                        {new Date(order.order_date).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="p-1 text-neutral-dark hover:text-primary rounded hover:bg-neutral-light"
                          aria-label="View order details"
                        >
                          <Eye className="w-4 h-4" />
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

export default AdminOrders