import React, { useState } from 'react'
import { Outlet, Link, useLocation, NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Box,
  Tag,
  Settings,
  Shield,
  LogOut,
  Grid,
  FileText,
  Star,
  Image,
  Users,
  Bell,
  Menu,
  X,
  Plus,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { cn } from '../utils/helpers'

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const { logout, adminProfile } = useAuth()

  const navigation = [
    { name: 'Overview', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Products', href: '/admin/products', icon: Package },
    { name: 'Add Product', href: '/admin/products/add', icon: Plus },
    { name: 'Categories', href: '/admin/categories', icon: Grid },
    { name: 'Inventory', href: '/admin/inventory', icon: Box },
    { name: 'Orders & Enquiries', href: '/admin/orders', icon: ShoppingBag },
    { name: 'Offers', href: '/admin/offers', icon: Tag },
    { name: 'Shipping', href: '/admin/shipping', icon: Shield },
    { name: 'Banners', href: '/admin/banners', icon: Image },
    { name: 'Reviews', href: '/admin/reviews', icon: Star },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
    { name: 'Policies', href: '/admin/policies', icon: FileText },
    { name: 'Account', href: '/admin/account', icon: Users },
  ]

  return (
    <div className="admin-content min-h-screen bg-accent">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className="admin-sidebar fixed inset-y-0 left-0 z-40 w-64 bg-dark text-accent transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:translate-x-0">
        <div className={cn('translate-x-[-100%] lg:translate-x-0', sidebarOpen && 'translate-x-0')}>
          {/* Logo */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-light">
            <Link to="/" className="flex items-center gap-3" aria-label="Tharavi Handmade - Home">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-accent font-serif font-bold text-lg">T</span>
              </div>
              <span className="font-serif text-xl font-medium text-accent">{adminProfile?.full_name || 'Admin'}</span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 text-accent hover:bg-neutral-light/10 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-1">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary/20 text-primary'
                    : 'text-neutral-dark hover:bg-neutral-light/10 hover:text-accent'
                )}
              >
                <item.icon className="w-5 h-5" />
                {item.name}
              </NavLink>
            ))}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-neutral-light">
            <button
              onClick={logout}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-dark hover:bg-red-50 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:ml-64 min-h-screen bg-accent">
        {/* Header */}
        <header className="admin-header sticky top-0 z-30">
          <div className="flex items-center justify-between px-6 py-4">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-neutral-dark hover:bg-neutral-light rounded-lg"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Breadcrumb */}
            <div className="text-sm text-neutral-dark" aria-label="Breadcrumb">
              <span className="text-primary font-medium">{location.pathname}</span>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4">
              <button
                className="p-2 text-neutral-dark hover:bg-neutral-light rounded-lg"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
              </button>
              <button
                className="p-2 text-neutral-dark hover:bg-neutral-light rounded-lg"
                aria-label="Settings"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout