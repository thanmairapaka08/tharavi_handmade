import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Package,
  ShoppingBag,
  Tag,
  TrendingUp,
  Star,
  Users,
  Calendar,
  AlertCircle,
  Settings
} from 'lucide-react'
import { dashboardApi } from '../../services/api'
import { useSettings } from '../../context/SettingsContext'
import { formatPrice } from '../../utils/helpers'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { cn } from '../../utils/helpers'

const AdminDashboard = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const { formatPrice: formatPriceSetting } = useSettings()

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    setLoading(true)
    try {
      const result = await dashboardApi.getStats()
      if (result.success) {
        setStats(result.data)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatPriceLocal = (amount) => formatPriceSetting(amount)

  const statCards = [
    {
      title: 'Total Products',
      value: stats?.totalProducts || 0,
      icon: Package,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      change: 'All time products',
    },
    {
      title: 'Published Products',
      value: stats?.publishedProducts || 0,
      icon: Star,
      color: 'text-secondary',
      bgColor: 'bg-secondary/10',
      change: 'Live on website',
    },
    {
      title: 'Draft Products',
      value: stats?.draftProducts || 0,
      icon: Calendar,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      change: 'Not yet published',
    },
    {
      title: 'In Stock Products',
      value: stats?.inStockProducts || 0,
      icon: ShoppingBag,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      change: 'Available for sale',
    },
    {
      title: 'Out of Stock Products',
      value: stats?.outOfStockProducts || 0,
      icon: AlertCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      change: 'Need restocking',
    },
    {
      title: 'Active Offers',
      value: stats?.activeOffers || 0,
      icon: Tag,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      change: 'Currently running',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl font-medium text-dark mb-2">
          Dashboard Overview
        </h1>
        <p className="text-neutral-dark">
          Welcome to your Tharavi Handmade admin dashboard
        </p>
      </div>

      {/* Stats Loading */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-white rounded-xl border border-neutral-light p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-neutral-light" />
                  <div className="flex-1">
                    <div className="skeleton h-4 mb-2" />
                    <div className="skeleton h-8 mb-1 w-16" />
                    <div className="skeleton h-3 w-20" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {statCards.map((stat) => (
              <div
                key={stat.title}
                className="bg-white rounded-xl border border-neutral-light p-6"
              >
                <div className="flex items-center gap-4">
                  <div className={cn('w-12 h-12 rounded-lg flex items-center justify-center', stat.bgColor)}>
                    <stat.icon className={cn('w-6 h-6', stat.color)} />
                  </div>
                  <div>
                    <p className="text-sm text-neutral-dark">{stat.title}</p>
                    <h3 className="font-serif text-2xl font-medium text-dark mt-1">
                      {typeof stat.value === 'number' && stat.value >= 1000
                        ? `${(stat.value / 1000).toFixed(1)}K`
                        : stat.value}
                    </h3>
                    <p className="text-xs text-neutral-dark mt-1">{stat.change}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Recent Orders Section */}
          <div className="bg-white rounded-xl border border-neutral-light p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-xl font-medium text-dark">
                Recent Orders
              </h2>
              <Link
                to="/admin/orders"
                className="text-sm text-primary hover:text-secondary underline"
              >
                View All →
              </Link>
            </div>

            {stats?.recentOrders?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="table w-full text-sm">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>Products</th>
                      <th>Status</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentOrders.map((order) => (
                      <tr key={order.id}>
                        <td className="font-medium text-primary">
                          #{order.order_number}
                        </td>
                        <td>{order.customer_name}</td>
                        <td>{order.items?.length || 0} items</td>
                        <td>
                          <span className="badge badge-warning text-xs">
                            {order.order_status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="font-medium">{formatPriceLocal(order.total_amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-neutral-dark">No recent orders</p>
              </div>
            )}
          </div>

          {/* Recent Products Section */}
          <div className="bg-white rounded-xl border border-neutral-light p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-xl font-medium text-dark">
                Recent Updates
              </h2>
              <Link
                to="/admin/products"
                className="text-sm text-primary hover:text-secondary underline"
              >
                View All →
              </Link>
            </div>

            {stats?.recentProducts?.length > 0 ? (
              <div className="space-y-3">
                {stats.recentProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 p-3 bg-neutral-light/50 rounded-lg"
                  >
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Package className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-dark line-clamp-1">{product.name}</p>
                      <p className="text-xs text-neutral-dark">
                        SKU: {product.sku} • {product.status}
                      </p>
                    </div>
                    <span className="text-xs text-neutral-dark">
                      {new Date(product.updated_at).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-neutral-dark">No recent updates</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-neutral-light p-6">
        <h2 className="font-serif text-xl font-medium text-dark mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/admin/products/add"
            className="flex items-center gap-3 p-4 border border-neutral-light rounded-lg hover:bg-neutral-light/50 transition-colors"
          >
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <Package className="w-5 h-5 text-primary" />
            </div>
            <span>Add Product</span>
          </Link>

          <Link
            to="/admin/products"
            className="flex items-center gap-3 p-4 border border-neutral-light rounded-lg hover:bg-neutral-light/50 transition-colors"
          >
            <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-secondary" />
            </div>
            <span>View Products</span>
          </Link>

          <Link
            to="/admin/offers"
            className="flex items-center gap-3 p-4 border border-neutral-light rounded-lg hover:bg-neutral-light/50 transition-colors"
          >
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
              <Tag className="w-5 h-5 text-purple-600" />
            </div>
            <span>Manage Offers</span>
          </Link>

          <Link
            to="/admin/settings"
            className="flex items-center gap-3 p-4 border border-neutral-light rounded-lg hover:bg-neutral-light/50 transition-colors"
          >
            <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
              <Settings className="w-5 h-5 text-amber-600" />
            </div>
            <span>Website Settings</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
