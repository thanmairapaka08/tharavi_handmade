import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ShoppingBag, Heart, Search, Menu, X, Instagram, MessageCircle } from 'lucide-react'
import { cn } from '../../utils/helpers'
import { useSettings } from '../../context/SettingsContext'
const Header = ({
  cartCount = 0,
  wishlistCount = 0,
  onCartClick,
  onWishlistClick,
  onMobileMenuClick,
}) => {
  const settings = useSettings()
  const location = useLocation()
  const isActive = (path) => location.pathname === path

  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/shop', label: 'Shop' },
    { path: '/custom-orders', label: 'Custom Orders' },
    { path: '/about', label: 'About' },
    { path: '/contact', label: 'Contact' },
  ]

  // Safe accessors with fallbacks
 const instagramUrl = 'https://www.instagram.com/tharavi_handmade/'

const whatsappNumber =
  import.meta.env.VITE_WHATSAPP_NUMBER || '916309763162'
  const businessLocation = settings?.businessLocation || 'Warangal, Telangana, India'
  const currencySymbol = settings?.currencySymbol || '₹'
  const brandName = settings?.brandName || 'Tharavi Handmade'
  const brandSlogan = settings?.brandSlogan || 'Handcrafted with Love, Worn with Pride'

  // Safe WhatsApp URL
const whatsappUrl = `https://wa.me/${String(whatsappNumber).replace(/\D/g, '')}`
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-neutral-light">
      {/* Top Bar - Contact Info */}
      <div className="hidden md:flex items-center justify-between px-6 py-2 bg-dark text-accent text-sm">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-1">
            <Instagram className="w-4 h-4" />
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-secondary transition-colors"
            >
              @tharavi_handmade
            </a>
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle className="w-4 h-4" />
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-secondary transition-colors"
            >
              WhatsApp Us
            </a>
          </span>
        </div>
        <div className="flex items-center gap-4 text-neutral-light">
          <span>{businessLocation}</span>
          <span className="hidden sm:inline">|</span>
          <span className="hidden sm:inline">{currencySymbol} INR</span>
        </div>
      </div>

      {/* Main Header */}
      <div className="px-4 md:px-6 py-4">
        <div className="container-custom flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0" aria-label={`${brandName} - Home`}>
            <div className="flex items-center gap-3">
              {/* Logo Placeholder - Replace with actual logo */}
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-accent font-serif font-bold text-lg">T</span>
              </div>
              <div className="hidden sm:block">
                <h1 className="font-serif text-xl font-medium text-dark">{brandName}</h1>
                <p className="text-xs text-neutral-dark font-sans">{brandSlogan}</p>
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'px-4 py-2 text-sm font-medium rounded-lg transition-colors',
                  isActive(item.path)
                    ? 'text-primary bg-primary/5'
                    : 'text-gray-900 hover:text-primary hover:bg-neutral-light'
                )}
                aria-current={isActive(item.path) ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Search */}
            <div className="hidden md:block relative">
              <button
                className="relative p-2 text-neutral-dark hover:text-primary transition-colors"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>
            </div>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="relative p-2 text-neutral-dark hover:text-primary transition-colors"
              aria-label={`Wishlist ${wishlistCount > 0 ? `(${wishlistCount} items)` : ''}`}
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-accent text-xs font-medium rounded-full flex items-center justify-center">
                  {wishlistCount > 9 ? '9+' : wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <button
              onClick={onCartClick}
              className="relative p-2 text-neutral-dark hover:text-primary transition-colors"
              aria-label={`Shopping cart ${cartCount > 0 ? `(${cartCount} items)` : ''}`}
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-accent text-xs font-medium rounded-full flex items-center justify-center">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={onMobileMenuClick}
              className="md:hidden p-2 text-neutral-dark hover:text-primary transition-colors"
              aria-label="Open menu"
              aria-expanded="false"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header