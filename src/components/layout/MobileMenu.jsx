import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { X, Instagram, MessageCircle, ShoppingBag, Heart, Search, ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '../../utils/helpers'
import { useSettings } from '../../context/SettingsContext'

const MobileMenu = ({ isOpen, onClose }) => {
  const location = useLocation()
  const { brandName, brandSlogan, instagramUrl, whatsappNumber, businessLocation } = useSettings()
  const [expandedCategories, setExpandedCategories] = React.useState(false)

  const navItems = [
    { path: '/', label: 'Home', icon: null },
    { path: '/shop', label: 'Shop All', icon: ShoppingBag },
    { path: '/custom-orders', label: 'Custom Orders', icon: null },
    { path: '/about', label: 'About Us', icon: null },
    { path: '/contact', label: 'Contact', icon: null },
  ]

  const categories = [
    { slug: 'silk-thread-bangles', label: 'Silk Thread Bangles' },
    { slug: 'bridal-jewellery', label: 'Bridal Jewellery' },
    { slug: 'jada-billa', label: 'Jada Billa' },
    { slug: 'traditional-hair-accessories', label: 'Traditional Hair Accessories' },
    { slug: 'earrings', label: 'Earrings' },
    { slug: 'brooch-pins', label: 'Brooch Pins' },
    { slug: 'jewellery-combos', label: 'Jewellery Combos' },
    { slug: 'return-gifts', label: 'Return Gifts' },
    { slug: 'customised-jewellery', label: 'Customised Jewellery' },
    { slug: 'bulk-orders', label: 'Bulk Orders' },
  ]

  const isActive = (path) => location.pathname === path

  // Safe WhatsApp URL
  const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/\D/g, '')}`

  if (!isOpen) return null

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Mobile Menu Panel */}
      <aside
        className="mobile-menu mobile-menu-open lg:hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile menu"
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-neutral-light">
            <Link to="/" className="flex items-center gap-3" onClick={onClose}>
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-accent font-serif font-bold text-lg">T</span>
              </div>
              <span className="font-serif text-xl font-medium text-dark">{brandName}</span>
            </Link>
            <button
              onClick={onClose}
              className="p-2 text-neutral-dark hover:text-primary transition-colors"
              aria-label="Close menu"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-1" aria-label="Main navigation">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors',
                  isActive(item.path)
                    ? 'bg-primary/10 text-primary'
                    : 'text-dark-dark hover:bg-neutral-light hover:text-primary'
                )}
                aria-current={isActive(item.path) ? 'page' : undefined}
              >
                {item.icon && <item.icon className="w-5 h-5 flex-shrink-0" />}
                {item.label}
              </Link>
            ))}

            {/* Categories Section */}
            <div className="border-t border-neutral-light pt-4 mt-2">
              <button
                onClick={() => setExpandedCategories(!expandedCategories)}
                className="flex items-center justify-between w-full px-4 py-3 text-base font-medium text-dark-dark hover:text-primary transition-colors"
                aria-expanded={expandedCategories}
              >
                <span className="flex items-center gap-3">
                  <Search className="w-5 h-5" />
                  Shop by Category
                </span>
                {expandedCategories ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>

              {expandedCategories && (
                <ul className="mt-2 space-y-1 pl-4" role="list">
                  {categories.map((cat) => (
                    <li key={cat.slug}>
                      <Link
                        to={`/category/${cat.slug}`}
                        onClick={onClose}
                        className="block px-4 py-2 text-sm text-neutral-dark hover:text-primary hover:bg-neutral-light rounded-lg transition-colors"
                      >
                        {cat.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </nav>

          {/* Footer Actions */}
          <div className="p-4 border-t border-neutral-light space-y-3">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 px-4 py-3 bg-neutral-light text-dark rounded-lg font-medium transition-colors hover:bg-neutral"
            >
              <Instagram className="w-5 h-5" />
              Follow us on Instagram
            </a>

            <a
              href={`https://wa.me/${whatsappNumber.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 px-4 py-3 bg-green-600 text-white rounded-lg font-medium transition-colors hover:bg-green-700"
            >
              <MessageCircle className="w-5 h-5" />
              Chat on WhatsApp
            </a>

            <div className="pt-4 text-center text-sm text-neutral-dark">
              <p>{businessLocation}</p>
              <p className="mt-1">© {new Date().getFullYear()} {brandName}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

export default MobileMenu