import React, { useState, useEffect } from 'react'
import { FileText, Shield, CheckCircle, AlertCircle } from 'lucide-react'
import { policiesApi } from '../services/api'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const TermsConditions = () => {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPolicy()
  }, [])

  const fetchPolicy = async () => {
    setLoading(true)
    try {
      const result = await policiesApi.getBySlug('terms-conditions')
      if (result.success && result.data) {
        setContent(result.data.content)
      } else {
        setContent(getDefaultContent())
      }
    } catch (error) {
      console.error('Error fetching terms:', error)
      setContent(getDefaultContent())
    } finally {
      setLoading(false)
    }
  }

  const getDefaultContent = () => `
    <h2>Terms and Conditions</h2>
    <p>Last updated: ${new Date().toLocaleDateString('en-IN')}</p>

    <h3>Acceptance of Terms</h3>
    <p>By accessing and using the Tharavi Handmade website and services, you agree to be bound by these Terms and Conditions. If you do not agree, please do not use our services.</p>

    <h3>Products and Services</h3>
    <ul>
      <li>All products are handcrafted and may have slight variations from images shown.</li>
      <li>Colours may appear differently on different screens.</li>
      <li>We reserve the right to modify or discontinue products without notice.</li>
      <li>Product descriptions, prices, and availability are subject to change.</li>
    </ul>

    <h3>Orders and Payment</h3>
    <ul>
      <li>All orders are subject to confirmation via WhatsApp.</li>
      <li>An order is not confirmed until we verify availability, shipping charges, and payment details.</li>
      <li>Prices are in Indian Rupees (INR) and include applicable taxes unless stated otherwise.</li>
      <li>We accept payments via UPI, bank transfer, and other methods as communicated.</li>
      <li>We reserve the right to cancel orders if payment is not received within the specified timeframe.</li>
    </ul>

    <h3>Shipping and Delivery</h3>
    <ul>
      <li>We ship across India to serviceable locations.</li>
      <li>Delivery timelines are estimates and not guaranteed.</li>
      <li>Shipping charges are confirmed at order stage.</li>
      <li>Risk of loss passes to you upon delivery.</li>
    </ul>

    <h3>Custom Orders</h3>
    <ul>
      <li>Custom orders require a detailed consultation and quotation.</li>
      <li>Production begins only after design approval and payment of advance (if applicable).</li>
      <li>Custom orders cannot be cancelled once production has started.</li>
      <li>Timelines for custom orders are estimates and may vary.</li>
    </ul>

    <h3>Intellectual Property</h3>
    <ul>
      <li>All designs, images, and content on our website are the property of Tharavi Handmade.</li>
      <li>You may not reproduce, distribute, or use our content without written permission.</li>
      <li>Customer designs created through custom orders remain the intellectual property of the designer.</li>
    </ul>

    <h3>Limitation of Liability</h3>
    <p>To the maximum extent permitted by law, Tharavi Handmade shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of our services or products.</p>

    <h3>Dispute Resolution</h3>
    <p>Any disputes arising from these terms or your use of our services shall be resolved through mutual discussion. If unresolved, the dispute shall be subject to the jurisdiction of courts in Warangal, Telangana, India.</p>

    <h3>Modifications</h3>
    <p>We reserve the right to modify these terms at any time. Continued use of our services after changes constitutes acceptance of the new terms.</p>

    <h3>Contact Us</h3>
    <p>For questions about these Terms and Conditions, please contact us via WhatsApp or email.</p>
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
            Terms & Conditions
          </h1>
          <p className="text-neutral-dark max-w-2xl mx-auto">
            Please read these terms carefully before using our services.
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
              <CheckCircle className="w-7 h-7 text-green-600" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">Order Confirmation Required</h3>
            <p className="text-sm text-neutral-dark">Orders are confirmed only after WhatsApp verification</p>
          </div>

          <div className="bg-white rounded-xl border border-neutral-light p-6 text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Shield className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">Handmade Variations</h3>
            <p className="text-sm text-neutral-dark">Slight variations are natural and not defects</p>
          </div>

          <div className="bg-white rounded-xl border border-neutral-light p-6 text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <FileText className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-serif text-lg font-medium text-dark mb-2">Jurisdiction</h3>
            <p className="text-sm text-neutral-dark">Disputes subject to Warangal, Telangana courts</p>
          </div>
        </div>

        {/* Contact CTA */}
        <div className="text-center mt-12">
          <div className="bg-primary/5 rounded-2xl p-8 border border-primary/20">
            <h2 className="font-serif text-2xl font-medium text-primary mb-3">
              Questions About Our Terms?
            </h2>
            <p className="text-primary/90 mb-6 max-w-md mx-auto">
              We're happy to clarify any part of our terms and conditions.
            </p>
            <a
              href="/contact"
              className="btn-primary inline-flex items-center gap-2"
            >
              <FileText className="w-5 h-5" />
              Contact Us
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TermsConditions