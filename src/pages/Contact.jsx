import React, { useState } from 'react'
import { Mail, MapPin, MessageCircle, Clock, Phone } from 'lucide-react'
import { useSettings } from '../context/SettingsContext'
import { generateContactMessage } from '../utils/helpers'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const Contact = () => {
  const { settings, whatsappNumber, brandName, instagramUrl, businessEmail, businessLocation } = useSettings()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    type: 'general',
    message: '',
  })

  const [submitting, setSubmitting] = useState(false)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name || !formData.message) {
      toast.error('Please fill in your name and message')
      return
    }

    setSubmitting(true)

    try {
      const message = generateContactMessage(formData, { brandName })
      const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
      window.open(whatsappUrl, '_blank')

      toast.success('WhatsApp opened with your enquiry!')
      setFormData({ name: '', email: '', phone: '', type: 'general', message: '' })
    } catch (error) {
      console.error('Error submitting enquiry:', error)
      toast.error('Failed to send enquiry. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="section">
      <div className="container-custom">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-serif text-3xl font-medium text-dark mb-4">
            Contact Us
          </h1>
          <p className="text-neutral-dark max-w-2xl mx-auto">
            We'd love to hear from you. Send us a message and we'll respond as soon as possible.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Contact Form */}
          <div className="bg-white rounded-xl border border-neutral-light p-6">
            <h2 className="font-serif text-xl font-medium text-dark mb-6">
              Send Us a Message
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Your Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="input"
                  placeholder="Your name"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="input"
                    placeholder="your@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="input"
                    placeholder="e.g., 9876543210"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Enquiry Type *
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  className="input"
                  required
                >
                  <option value="general">General Enquiry</option>
                  <option value="custom">Custom Order Enquiry</option>
                  <option value="wholesale">Bulk/Wholesale Order</option>
                  <option value="feedback">Feedback</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Message *
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  className="input"
                  rows="5"
                  placeholder="Tell us about your requirements..."
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-whatsapp w-full justify-center"
              >
                {submitting ? (
                  <>
                    <LoadingSpinner size="sm" className="text-white" />
                    Sending...
                  </>
                ) : (
                  <>
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Send via WhatsApp
                  </>
                )}
              </button>

              <p className="text-xs text-neutral-dark text-center">
                We'll respond on WhatsApp within 24 hours.
              </p>
            </form>
          </div>

          {/* Contact Info */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-neutral-light p-6">
              <h2 className="font-serif text-xl font-medium text-dark mb-4">
                Contact Information
              </h2>

              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <MessageCircle className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-dark">WhatsApp</h3>
                    <a
                      href={`https://wa.me/${whatsappNumber.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:text-secondary transition-colors text-sm"
                    >
                      {whatsappNumber}
                    </a>
                    <p className="text-xs text-neutral-dark mt-1">
                      Available: 10 AM - 7 PM (IST)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-dark">Email</h3>
                    <a
                      href={`mailto:${businessEmail}`}
                      className="text-primary hover:text-secondary transition-colors text-sm"
                    >
                      {businessEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-dark">Location</h3>
                    <p className="text-neutral-dark text-sm">{businessLocation}</p>
                    <p className="text-xs text-neutral-dark mt-1">
                      Pickup by appointment only
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-dark">Business Hours</h3>
                    <p className="text-neutral-dark text-sm">
                      Monday - Saturday: 10:00 AM - 7:00 PM (IST)
                    </p>
                    <p className="text-xs text-neutral-dark">
                      Sunday: Closed
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Instagram */}
            <div className="bg-white rounded-xl border border-neutral-light p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-primary" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44 1.44-.645 1.44-1.44-.645-1.44-1.44-1.44z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium text-dark">Follow Us</h3>
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:text-secondary transition-colors text-sm font-medium"
                  >
                    @tharavi_handmade
                  </a>
                </div>
              </div>
            </div>

            {/* Custom Order Link */}
            <div className="bg-primary/5 rounded-xl border border-primary/20 p-6">
              <h3 className="font-serif text-lg font-medium text-primary mb-2">
                Looking for Custom Jewellery?
              </h3>
              <p className="text-primary/90 text-sm mb-4">
                We specialise in customised bangles, bridal sets, matching jewellery and bulk orders.
              </p>
              <a
                href="/custom-orders"
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-accent rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
              >
                <MessageCircle className="w-4 h-4" />
                Start a Custom Order
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contact