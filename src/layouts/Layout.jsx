import React, { useState, useEffect } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useSettings } from '../context/SettingsContext'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import AnnouncementBar from '../components/layout/AnnouncementBar'
import CartDrawer from '../components/cart/CartDrawer'
import MobileMenu from '../components/layout/MobileMenu'
import WhatsAppFloat from '../components/ui/WhatsAppFloat'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const Layout = () => {
  const location = useLocation()
  const { getCartItemCount } = useCart()
  const { count: wishlistCount } = useWishlist()
  const { settings, loading: settingsLoading } = useSettings()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  if (settingsLoading || !mounted) {
    return (
      <div className="min-h-screen bg-accent flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-accent">
      {/* Announcement Bar */}
      <AnnouncementBar />

      {/* Header */}
      <Header
        cartCount={getCartItemCount()}
        wishlistCount={wishlistCount}
        onCartClick={() => setIsCartDrawerOpen(true)}
        onWishlistClick={() => {}}
        onMobileMenuClick={() => setIsMobileMenuOpen(true)}
      />

      {/* Mobile Menu */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartDrawerOpen}
        onClose={() => setIsCartDrawerOpen(false)}
      />

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />

      {/* WhatsApp Float Button */}
      <WhatsAppFloat />
    </div>
  )
}

export default Layout