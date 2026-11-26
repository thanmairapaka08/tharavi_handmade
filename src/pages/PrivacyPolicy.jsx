import React, { useState, useEffect } from 'react'
import { Shield, Lock, Mail, UserCheck } from 'lucide-react'
import { policiesApi } from '../services/api'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const PrivacyPolicy = () => {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPolicy()
  }, [])

  const fetchPolicy = async () => {
    setLoading(true)
    try {
      const result = await policiesApi.getBySlug('privacy')
      if (result.success && result.data) {
        setContent(result.data.content)
      } else {
        setContent(getDefaultContent())
      }
    } catch (error) {
      console.error('Error fetching privacy policy:', error)
      setContent(getDefaultContent())
    } finally {
      setLoading(false)
    }
  }

  const getDefaultContent = () => `
    <h2>Privacy Policy</h2>
    <p>Last updated: ${new Date().toLocaleDateString('en-IN')}</p>

    <h3>Information We Collect</h3>
    <p>We collect information that you provide directly to us when you place an order, submit an enquiry, or contact us. This may include:</p>
    <ul>
      <li>Name and contact information (phone, email)</li>
      <li>Delivery address and PIN code</li>
      <li>Order details and preferences</li>
      <li>Custom order requirements and specifications</li>
    </ul>

    <h3>How We Use Your Information</h3>
    <p>We use the information we collect to:</p>
    <ul>
      <li>Process and fulfil your orders</li>
      <li>Communicate with you about your orders and enquiries</li>
      <li>Provide customer support</li>
      <li>Send you updates about your orders (via WhatsApp)</li>
      <li>Improve our products and services</li>
    </ul>

    <h3>Information Sharing</h3>
    <p>We do not sell, trade, or rent your personal information to third parties. We may share your information with:</p>
    <ul>
      <li>Shipping partners (for delivery purposes only)</li>
      <li>Payment processors (for payment processing only)</li>
      <li>Legal authorities (when required by law)</li>
    </ul>

    <h3>Data Security</h3>
    <p>We implement appropriate security measures to protect your personal information against unauthorised access, alteration, disclosure, or destruction. However, no method of transmission over the Internet or electronic storage is 100% secure.</p>

    <h3>WhatsApp Communication</h3>
    <p>We use WhatsApp as our primary communication channel for order confirmations, updates, and customer support. By providing your WhatsApp number, you consent to receiving communications from us via WhatsApp.</p>

    <h3>Data Retention</h3>
    <p>We retain your personal information only for as long as necessary to fulfil the purposes outlined in this policy, unless a longer retention period is required or permitted by law.</p>

    <h3>Your Rights</h3>
    <p>You have the right to:</p>
    <ul>
      <li>Access your personal information</li>
      <li>Request correction of inaccurate information</li>
      <li>Request deletion of your information (subject to legal obligations)</li>
      <li>Object to processing of your information</li>
    </ul>

    <h3>Contact Us</h3>
    <p>If you have any questions about this Privacy Policy or our data practices, please contact us via WhatsApp or email.</p>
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
            Privacy Policy
          </h1>
          <p className="text-neutral-dark max-w-2xl mx-auto">
            How we protect and handle your personal information.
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
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-neutral-light p-6 text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Lock className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">Data Protection</h3>
            <p className="text-sm text-neutral-dark">We implement security measures to protect your information</p>
          </div>

          <div className="bg-white rounded-xl border border-neutral-light p-6 text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Shield className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">No Data Selling</h3>
            <p className="text-sm text-neutral-dark">We never sell or trade your personal information</p>
          </div>

          <div className="bg-white rounded-xl border border-neutral-light p-6 text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <UserCheck className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">Your Rights</h3>
            <p className="text-sm text-neutral-dark">Access, correct, or request deletion of your data</p>
          </div>
        </div>

        {/* Contact CTA */}
        <div className="text-center mt-12">
          <div className="bg-primary/5 rounded-2xl p-8 border border-primary/20">
            <h2 className="font-serif text-2xl font-medium text-primary mb-3">
              Privacy Questions?
            </h2>
            <p className="text-primary/90 mb-6 max-w-md mx-auto">
              Contact us if you have questions about your data or want to exercise your rights.
            </p>
            <a
              href="/contact"
              className="btn-primary inline-flex items-center gap-2"
            >
              <Mail className="w-5 h-5" />
              Contact Us
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PrivacyPolicy