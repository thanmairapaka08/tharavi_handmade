import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, Package, Calendar, Ruler, Palette, Heart } from 'lucide-react'
import { useSettings } from '../context/SettingsContext'
import { generateCustomOrderMessage } from '../utils/helpers'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const CustomOrders = () => {
  const { formatPrice, whatsappNumber, brandName } = useSettings()

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    category: '',
    color: '',
    bangleSize: '',
    quantity: 1,
    occasion: '',
    deliveryDate: '',
    budget: '',
    requirements: '',
  })

  const [submitting, setSubmitting] = useState(false)

  const categories = [
    'Silk Thread Bangles',
    'Bridal Jewellery',
    'Jada Billa',
    'Traditional Hair Accessories',
    'Earrings',
    'Brooch Pins',
    'Jewellery Combos',
    'Return Gifts',
    'Customised Jewellery',
    'Bulk Orders'
  ]

  const occasions = [
    'Wedding',
    'Engagement',
    'Reception',
    'Festivals (Diwali, Holi)',
    'Birthday',
    'Anniversary',
    'Professional/Formal Event',
    'Daily Wear',
    'Gift for Someone',
    'Other'
  ]

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name || !formData.phone) {
      toast.error('Please fill in your name and phone number')
      return
    }

    setSubmitting(true)

    try {
      const message = generateCustomOrderMessage(formData, { brandName, whatsappNumber })
      const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
      window.open(whatsappUrl, '_blank')

      toast.success('WhatsApp opened with your custom order enquiry!')
      setFormData({
        name: '',
        phone: '',
        email: '',
        category: '',
        color: '',
        bangleSize: '',
        quantity: 1,
        occasion: '',
        deliveryDate: '',
        budget: '',
        requirements: '',
      })
    } catch (error) {
      console.error('Error submitting enquiry:', error)
      toast.error('Failed to submit enquiry. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="section bg-accent">
      <div className="container-custom">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-serif text-3xl font-medium text-dark mb-4">
            Custom Order Enquiry
          </h1>
          <p className="text-neutral-dark max-w-2xl mx-auto">
            Create your own piece of jewellery. Fill out the form below and we'll craft something beautiful just for you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form */}
          <div className="bg-white rounded-xl border border-neutral-light p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Customer Info */}
              <div>
                <h2 className="font-serif text-lg font-medium text-dark mb-3">
                  Your Details
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">
                      Full Name *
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
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="input"
                      placeholder="e.g., 9876543210"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Product Type */}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Product Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="input"
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Size & Color */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">
                    <div className="flex items-center gap-2">
                      <Ruler className="w-4 h-4" />
                      <span>Bangle Size</span>
                    </div>
                  </label>
                  <input
                    type="text"
                    name="bangleSize"
                    value={formData.bangleSize}
                    onChange={handleInputChange}
                    className="input"
                    placeholder="e.g., 16, 18, 20 inches"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">
                    <div className="flex items-center gap-2">
                      <Palette className="w-4 h-4" />
                      <span>Preferred Colour</span>
                    </div>
                  </label>
                  <input
                    type="text"
                    name="color"
                    value={formData.color}
                    onChange={handleInputChange}
                    className="input"
                    placeholder="e.g., Gold, Silver, Rose Gold"
                  />
                </div>
              </div>

              {/* Quantity & Occasion */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">
                    Quantity
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    className="input"
                    min="1"
                    max="100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">
                    Occasion
                  </label>
                  <select
                    name="occasion"
                    value={formData.occasion}
                    onChange={handleInputChange}
                    className="input"
                  >
                    <option value="">Select Occasion</option>
                    {occasions.map(occ => (
                      <option key={occ} value={occ}>{occ}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Budget & Delivery */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">
                    Approximate Budget (₹)
                  </label>
                  <input
                    type="number"
                    name="budget"
                    value={formData.budget}
                    onChange={handleInputChange}
                    className="input"
                    placeholder="Your budget range"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>Required Delivery Date</span>
                    </div>
                  </label>
                  <input
                    type="date"
                    name="deliveryDate"
                    value={formData.deliveryDate}
                    onChange={handleInputChange}
                    className="input"
                  />
                </div>
              </div>

              {/* Requirements */}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Additional Requirements
                </label>
                <textarea
                  name="requirements"
                  value={formData.requirements}
                  onChange={handleInputChange}
                  className="input"
                  rows="4"
                  placeholder="Any specific design preferences, motifs, or special requirements..."
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting}
                className="btn-whatsapp w-full justify-center"
              >
                {submitting ? (
                  <>
                    <LoadingSpinner size="sm" className="text-white" />
                    Sending Enquiry...
                  </>
                ) : (
                  <>
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Send Enquiry via WhatsApp
                  </>
                )}
              </button>

              <p className="text-xs text-neutral-dark text-center">
                We'll contact you on WhatsApp to discuss your design and provide a quotation.
              </p>
            </form>
          </div>

          {/* Info Section */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-neutral-light p-6">
              <h2 className="font-serif text-xl font-medium text-dark mb-4">
                About Custom Orders
              </h2>
              <ul className="space-y-3 text-sm text-neutral-dark">
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Heart className="w-4 h-4 text-primary" />
                  </div>
                  <span>Create jewellery tailored to your taste and requirements</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Package className="w-4 h-4 text-primary" />
                  </div>
                  <span>Support for bridal sets, matching jewellery, and bulk gifts</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Calendar className="w-4 h-4 text-primary" />
                  </div>
                  <span>Typical delivery: 15-30 days depending on complexity</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Ruler className="w-4 h-4 text-primary" />
                  </div>
                  <span>Provide your measurements for perfect fit</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl border border-neutral-light p-6">
              <h2 className="font-serif text-xl font-medium text-dark mb-4">
                Need Reference Images?
              </h2>
              <p className="text-neutral-dark mb-3">
                Please share any design reference photographs or inspiration directly via WhatsApp after sending the enquiry.
              </p>
              <Link
                href={`https://wa.me/${whatsappNumber.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp inline-flex items-center gap-2"
              >
                <MessageCircle className="w-5 h-5" />
                Open WhatsApp
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CustomOrders