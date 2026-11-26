import React from 'react'
import { Link } from 'react-router-dom'
import {
  Instagram,
  MessageCircle,
  Truck,
  Shield,
  RotateCcw,
  Heart
} from 'lucide-react'
import { useSettings } from '../../context/SettingsContext'

const Footer = () => {
  const settings = useSettings()
  const currentYear = new Date().getFullYear()

  // Instagram URL
  const instagramUrl = 'https://www.instagram.com/tharavi_handmade/'

  // WhatsApp number validation
  const cleanNumber = (value) =>
    String(value || '').replace(/\D/g, '')

  const dbNumber = cleanNumber(settings?.whatsappNumber)

  const whatsappNumber = /^91\d{10}$/.test(dbNumber)
    ? dbNumber
    : cleanNumber(
        import.meta.env.VITE_WHATSAPP_NUMBER || '916309763162'
      )

  const businessLocation =
    settings?.businessLocation || 'Warangal, Telangana, India'

  const brandName =
    settings?.brandName || 'Tharavi Handmade'

  const brandSlogan =
    settings?.brandSlogan || 'Handcrafted with Love, Worn with Pride'

  const footerDescription =
    settings?.footerDescription ||
    'Handcrafted jewellery and accessories made with love in Warangal, Telangana.'

  const whatsappUrl = `https://wa.me/${whatsappNumber}`
  const footerLinks = {
    shop: [
      { label: 'All Products', path: '/shop' },
      { label: 'Silk Thread Bangles', path: '/category/silk-thread-bangles' },
      { label: 'Bridal Jewellery', path: '/category/bridal-jewellery' },
      { label: 'Jada Billa', path: '/category/jada-billa' },
      { label: 'Hair Accessories', path: '/category/traditional-hair-accessories' },
      { label: 'Earrings', path: '/category/earrings' },
      { label: 'Brooch Pins', path: '/category/brooch-pins' },
      { label: 'Jewellery Combos', path: '/category/jewellery-combos' },
      { label: 'Return Gifts', path: '/category/return-gifts' },
      { label: 'Customised Jewellery', path: '/custom-orders' },
      { label: 'Bulk Orders', path: '/custom-orders' },
      { label: 'Sale Collection', path: '/sale' },
    ],
    support: [
      { label: 'Contact Us', path: '/contact' },
      { label: 'Custom Orders', path: '/custom-orders' },
      { label: 'FAQs', path: '/faq' },
      { label: 'Shipping Policy', path: '/shipping-policy' },
      { label: 'Returns & Cancellation', path: '/returns-policy' },
      { label: 'Privacy Policy', path: '/privacy-policy' },
      { label: 'Terms & Conditions', path: '/terms-conditions' },
    ],
    company: [
      { label: 'About Us', path: '/about' },
      { label: 'Our Story', path: '/about' },
      { label: 'Craftsmanship', path: '/about' },
    ],
  }

  const features = [
    { icon: Truck, label: 'Pan-India Shipping', desc: 'Delivered to your doorstep' },
    { icon: RotateCcw, label: 'Easy Returns', desc: 'Hassle-free return policy' },
    { icon: Shield, label: 'Secure Checkout', desc: 'WhatsApp verified orders' },
    { icon: Heart, label: 'Handmade with Love', desc: 'Traditional craftsmanship' },
  ]

  return (
    <footer className="bg-dark text-accent" role="contentinfo">
      {/* Main Footer Content */}
      <div className="container-custom py-16 lg:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-6" aria-label={`${brandName} - Home`}>
              <div className="w-12 h-12 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-accent font-serif font-bold text-xl">T</span>
              </div>
              <div>
                <h2 className="font-serif text-2xl font-medium">{brandName}</h2>
                <p className="text-sm text-neutral-light font-sans">{brandSlogan}</p>
              </div>
            </Link>

            <p className="text-neutral-light text-sm mb-6 max-w-xs leading-relaxed">
              {footerDescription}
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-4">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-neutral/50 flex items-center justify-center text-neutral-light hover:bg-secondary hover:text-dark transition-colors"
                aria-label="Follow us on Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-neutral/50 flex items-center justify-center text-neutral-light hover:bg-green-600 hover:text-white transition-colors"
                aria-label="Contact us on WhatsApp"
              >
                <MessageCircle className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Shop Columns */}
          <div>
            <h3 className="font-serif text-lg font-medium mb-4">Shop by Category</h3>
            <ul className="space-y-2" role="list">
              {footerLinks.shop.slice(0, 6).map((link) => (
                <li key={`${link.path}-${link.label}`}>
                  <Link
                    to={link.path}
                    className="text-neutral-light text-sm hover:text-secondary transition-colors link-underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-medium mb-4">More Collections</h3>
            <ul className="space-y-2" role="list">
              {footerLinks.shop.slice(6).map((link) => (
                <li key={`${link.path}-${link.label}`}>
                  <Link
                    to={link.path}
                    className="text-neutral-light text-sm hover:text-secondary transition-colors link-underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Column */}
          <div>
            <h3 className="font-serif text-lg font-medium mb-4">Support</h3>
            <ul className="space-y-2" role="list">
              {footerLinks.support.map((link) => (
                <li key={`${link.path}-${link.label}`}>
                  <Link
                    to={link.path}
                    className="text-neutral-light text-sm hover:text-secondary transition-colors link-underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Features Bar */}
        <div className="mt-12 pt-12 border-t border-neutral/20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-5 h-5 text-secondary" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-medium text-sm">{feature.label}</h4>
                  <p className="text-neutral-light text-xs">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-neutral/20 py-6">
        <div className="container-custom flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-neutral-light text-sm text-center md:text-left">
            © {currentYear} {brandName}. All rights reserved.
          </p>

          <div className="flex items-center gap-6 text-neutral-light text-sm">
            <Link
              to="/privacy-policy"
              className="hover:text-secondary transition-colors link-underline"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms-conditions"
              className="hover:text-secondary transition-colors link-underline"
            >
              Terms & Conditions
            </Link>
            <span className="hidden sm:inline">|</span>
            <span>Made with care in {businessLocation}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer