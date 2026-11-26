import React, { useState, useEffect } from 'react'
import { RotateCcw, Shield, Clock, AlertCircle, CheckCircle } from 'lucide-react'
import { policiesApi } from '../services/api'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const ReturnsPolicy = () => {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPolicy()
  }, [])

  const fetchPolicy = async () => {
    setLoading(true)
    try {
      const result = await policiesApi.getBySlug('returns-cancellation')
      if (result.success && result.data) {
        setContent(result.data.content)
      } else {
        setContent(getDefaultContent())
      }
    } catch (error) {
      console.error('Error fetching returns policy:', error)
      setContent(getDefaultContent())
    } finally {
      setLoading(false)
    }
  }

  const getDefaultContent = () => `
    <h2>Returns and Cancellation Policy</h2>
    <p>Last updated: ${new Date().toLocaleDateString('en-IN')}</p>

    <h3>Handmade Nature of Products</h3>
    <p>All our jewellery is handcrafted with care and attention to detail. Due to the handmade nature, each piece may have slight variations which add to its uniqueness and are not considered defects.</p>

    <h3>Cancellation Policy</h3>
    <ul>
      <li>Orders can be cancelled within <strong>24 hours</strong> of placing the order via WhatsApp.</li>
      <li>Custom orders and made-to-order items <strong>cannot be cancelled</strong> once production has begun.</li>
      <li>To cancel, contact us via WhatsApp with your order number.</li>
    </ul>

    <h3>Return Policy</h3>
    <p>Due to the personalised and handmade nature of our products:</p>
    <ul>
      <li>We do not accept returns for change of mind, size issues, or colour preferences.</li>
      <li>Returns are only accepted for <strong>damaged items</strong> or <strong>incorrect items received</strong>.</li>
    </ul>

    <h3>Damaged or Incorrect Items</h3>
    <ul>
      <li>Contact us via WhatsApp within <strong>48 hours</strong> of delivery.</li>
      <li>Provide clear photos of the damage or incorrect item along with the packaging.</li>
      <li>We will arrange a replacement or full refund upon verification.</li>
      <li>Return shipping for verified damaged/incorrect items will be borne by us.</li>
    </ul>

    <h3>Non-Returnable Items</h3>
    <ul>
      <li>Customised/personalised jewellery</li>
      <li>Made-to-order items</li>
      <li>Items worn or used</li>
      <li>Items with missing original packaging</li>
      <li>Sale items (unless damaged/incorrect)</li>
    </ul>

    <h3>Refund Process</h3>
    <ul>
      <li>Approved refunds are processed within 7-10 business days.</li>
      <li>Refunds are issued to the original payment method.</li>
      <li>Shipping charges are non-refundable unless the return is due to our error.</li>
    </ul>

    <h3>Exchange Policy</h3>
    <p>Exchanges are only offered for damaged or incorrect items. Contact us within 48 hours of delivery to initiate an exchange.</p>

    <h3>Contact Us</h3>
    <p>For any returns or cancellation queries, please reach out via WhatsApp with your order number and details.</p>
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
            Returns & Cancellation Policy
          </h1>
          <p className="text-neutral-dark max-w-2xl mx-auto">
            Our policies are designed to be fair while respecting the handmade nature of our products.
          </p>
        </div>

        {/* Policy Content */}
        <div className="max-w-3xl mx-auto">
          <div
            className="bg-white rounded-xl border border-neutral-light p-8 prose prose-lg"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        </div>

        {/* Key Points */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl border border-neutral-light p-6 text-center">
            <div className="w-14 h-14 bg-amber-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Clock className="w-7 h-7 text-amber-600" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">24-Hour Cancellation</h3>
            <p className="text-sm text-neutral-dark">Free cancellation within 24 hours for standard orders</p>
          </div>

          <div className="bg-white rounded-xl border border-neutral-light p-6 text-center">
            <div className="w-14 h-14 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-7 h-7 text-red-600" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">48-Hour Claims</h3>
            <p className="text-sm text-neutral-dark">Report damaged or incorrect items within 48 hours</p>
          </div>

          <div className="bg-white rounded-xl border border-neutral-light p-6 text-center">
            <div className="w-14 h-14 bg-amber-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <RotateCcw className="w-7 h-7 text-amber-600" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">Exchanges Available</h3>
            <p className="text-sm text-neutral-dark">For verified damaged or incorrect items only</p>
          </div>

          <div className="bg-white rounded-xl border border-neutral-light p-6 text-center">
            <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-7 h-7 text-green-600" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">Refunds Processed</h3>
            <p className="text-sm text-neutral-dark">7-10 business days to original payment method</p>
          </div>
        </div>

        {/* Important Note */}
        <div className="mt-12 bg-amber-50 border border-amber-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-serif text-lg font-medium text-amber-800 mb-2">
                Important Note
              </h3>
              <p className="text-amber-700">
                Due to the handmade nature of our jewellery, slight variations in colour, size, and design
                are natural and not considered defects. These variations make each piece unique.
                Customised and made-to-order items cannot be cancelled or returned once production begins.
              </p>
            </div>
          </div>
        </div>

        {/* Contact CTA */}
        <div className="text-center mt-12">
          <div className="bg-primary/5 rounded-2xl p-8 border border-primary/20">
            <h2 className="font-serif text-2xl font-medium text-primary mb-3">
              Need to Initiate a Return?
            </h2>
            <p className="text-primary/90 mb-6 max-w-md mx-auto">
              Contact us via WhatsApp with your order number and photos within 48 hours of delivery.
            </p>
            <a
              href="/contact"
              className="btn-primary inline-flex items-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              Contact Us
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReturnsPolicy