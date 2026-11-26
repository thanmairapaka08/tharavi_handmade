import React, { useState, useEffect } from 'react'
import { Truck, Clock, MapPin, Shield, CheckCircle } from 'lucide-react'
import { useSettings } from '../context/SettingsContext'
import { policiesApi, shippingApi } from '../services/api'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const ShippingPolicy = () => {
  const { settings } = useSettings()
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPolicy()
  }, [])

  const fetchPolicy = async () => {
    setLoading(true)
    try {
      const result = await policiesApi.getBySlug('shipping-delivery')
      if (result.success && result.data) {
        setContent(result.data.content)
      } else {
        setContent(getDefaultContent())
      }
    } catch (error) {
      console.error('Error fetching shipping policy:', error)
      setContent(getDefaultContent())
    } finally {
      setLoading(false)
    }
  }

  const getDefaultContent = () => `
    <h2>Shipping and Delivery Policy</h2>
    <p>Last updated: ${new Date().toLocaleDateString('en-IN')}</p>

    <h3>Shipping Coverage</h3>
    <p>We offer Pan-India shipping to all serviceable pin codes. We ship to all states and union territories within India.</p>

    <h3>Shipping Charges</h3>
    <p>Shipping charges are calculated based on your delivery location and order value. The exact shipping cost will be confirmed with you via WhatsApp before your order is finalised.</p>

    <h3>Free Shipping</h3>
    <p>Free shipping may be available on orders above a certain value. Please check our current offers or contact us for the latest free shipping threshold.</p>

    <h3>Delivery Timeline</h3>
    <ul>
      <li><strong>In-stock items:</strong> 3-5 business days after order confirmation</li>
      <li><strong>Made-to-order items:</strong> 15-30 business days depending on complexity</li>
      <li><strong>Custom orders:</strong> Timeline provided at quotation stage</li>
    </ul>

    <h3>Order Processing</h3>
    <p>Orders are processed only after confirmation via WhatsApp. This includes verifying product availability, finalising shipping charges, and confirming payment details.</p>

    <h3>Tracking</h3>
    <p>Once your order is shipped, we will share the tracking number and courier details via WhatsApp.</p>

    <h3>Delivery Issues</h3>
    <p>If your delivery is delayed or you face any issues, please contact us immediately via WhatsApp. We'll work with our shipping partners to resolve the issue.</p>

    <h3>Address Accuracy</h3>
    <p>Please ensure your delivery address and PIN code are accurate. We are not responsible for delays or failed deliveries due to incorrect address information provided by the customer.</p>

    <h3>Contact Us</h3>
    <p>For any shipping-related queries, please reach out via WhatsApp or email.</p>
  `

  if (loading) {
    return (
      <div className="section">
        <div className="container-custom text-center">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    )
  }

  return (
    <div className="section">
      <div className="container-custom">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-serif text-3xl font-medium text-dark mb-4">
            Shipping & Delivery Policy
          </h1>
          <p className="text-neutral-dark max-w-2xl mx-auto">
            Everything you need to know about how we deliver your handcrafted jewellery to your doorstep.
          </p>
        </div>

        {/* Policy Content */}
        <div className="max-w-3xl mx-auto">
          <div
            className="bg-white rounded-xl border border-neutral-light p-8 prose prose-lg"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        </div>

        {/* Highlights */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-neutral-light p-6 text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Truck className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">Pan-India Delivery</h3>
            <p className="text-sm text-neutral-dark">We ship to all states and union territories across India</p>
          </div>

          <div className="bg-white rounded-xl border border-neutral-light p-6 text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Clock className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">3-5 Day Delivery</h3>
            <p className="text-sm text-neutral-dark">In-stock items typically ship within 3-5 business days</p>
          </div>

          <div className="bg-white rounded-xl border border-neutral-light p-6 text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Shield className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">Secure Packaging</h3>
            <p className="text-sm text-neutral-dark">All items are carefully wrapped and protected for transit</p>
          </div>
        </div>

        {/* Contact CTA */}
        <div className="text-center mt-12">
          <div className="bg-primary/5 rounded-2xl p-8 border border-primary/20">
            <h2 className="font-serif text-2xl font-medium text-primary mb-3">
              Questions About Shipping?
            </h2>
            <p className="text-primary/90 mb-6 max-w-md mx-auto">
              Contact us via WhatsApp for specific delivery estimates to your location.
            </p>
            <a
              href="/contact"
              className="btn-primary inline-flex items-center gap-2"
            >
              <Truck className="w-5 h-5" />
              Contact Us
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ShippingPolicy