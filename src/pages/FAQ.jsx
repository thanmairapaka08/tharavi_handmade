import React, { useState, useEffect } from 'react'
import { ChevronDown, ChevronUp, HelpCircle, MessageCircle } from 'lucide-react'
import { faqsApi } from '../services/api'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const FAQ = () => {
  const [faqs, setFaqs] = useState([])
  const [openIndex, setOpenIndex] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchFAQs()
  }, [])

  const fetchFAQs = async () => {
    setLoading(true)
    try {
      const result = await faqsApi.getActive()
      if (result.success) {
        setFaqs(result.data)
      }
    } catch (error) {
      console.error('Error fetching FAQs:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleFAQ = (index) => {
    setOpenIndex(prev => prev === index ? null : index)
  }

  const defaultFAQs = [
    {
      question: 'What types of jewellery do you offer?',
      answer: 'We offer Silk Thread Bangles, Bridal Jewellery, Jada Billa, Traditional Hair Accessories, Earrings, Brooch Pins, Jewellery Combos, Return Gifts, Customised Jewellery, and Bulk Orders. All pieces are handcrafted with traditional techniques.'
    },
    {
      question: 'Do you offer customisation?',
      answer: 'Yes, we specialise in customised jewellery. You can customise bangles, bridal sets, matching jewellery for outfits, and bulk orders for return gifts. Share your design preferences and we\'ll craft something unique for you.'
    },
    {
      question: 'What are your shipping options?',
      answer: 'We offer Pan-India shipping. Shipping charges are calculated based on your delivery location and will be confirmed during the order process. Free shipping may be available on orders above a certain value - check our current offers.'
    },
    {
      question: 'How long does delivery take?',
      answer: 'Standard products typically ship within 3-5 business days. Custom orders and made-to-order items take 15-30 days depending on complexity. We\'ll provide an estimated delivery timeline when you place your order.'
    },
    {
      question: 'What is your return policy?',
      answer: 'Due to the handmade nature of our products, we generally do not accept returns for change of mind. However, if you receive a damaged or incorrect item, please contact us within 48 hours with photos and we\'ll arrange a replacement or refund.'
    },
    {
      question: 'How do I place an order?',
      answer: 'Browse our collection, add items to your cart, and proceed to WhatsApp checkout. We\'ll confirm availability, shipping charges, and payment details via WhatsApp before finalising your order.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'Currently we accept payments via UPI, bank transfer, and cash on delivery (where available). Payment details will be shared when we confirm your order via WhatsApp.'
    },
    {
      question: 'How do I determine my bangle size?',
      answer: 'Measure the circumference of your hand at the widest point (knuckles) using a flexible measuring tape. This measurement in inches is your bangle size. We also provide a printable size guide on our product pages.'
    }
  ]

  if (loading) {
    return (
      <div className="section">
        <div className="container-custom text-center">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    )
  }

  const displayFAQs = faqs.length > 0 ? faqs : defaultFAQs

  return (
    <div className="section">
      <div className="container-custom">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-serif text-3xl font-medium text-dark mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-neutral-dark max-w-2xl mx-auto">
            Quick answers to common questions. Can't find what you're looking for? <a href="/contact" className="text-primary hover:underline">Contact us</a>
          </p>
        </div>

        {/* FAQ List */}
        <div className="max-w-3xl mx-auto">
          {displayFAQs.map((faq, index) => (
            <details
              key={faq.id || index}
              className="bg-white rounded-xl border border-neutral-light mb-3 overflow-hidden group"
            >
              <summary className="flex items-center justify-between p-5 cursor-pointer list-none">
                <HelpCircle className="w-5 h-5 text-primary flex-shrink-0 mr-3" />
                <span className="font-medium text-dark flex-1 text-left">
                  {faq.question}
                </span>
                {openIndex === index ? (
                  <ChevronUp className="w-5 h-5 text-primary transition-transform duration-200" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-neutral-dark transition-transform duration-200 group-open:rotate-180" />
                )}
              </summary>
              <div className="px-5 pb-5 text-neutral-dark line-clamp-none animate-slide-down">
                <p className="whitespace-pre-line">{faq.answer}</p>
              </div>
            </details>
          ))}
        </div>

        {/* Contact CTA */}
        <div className="text-center mt-12">
          <div className="bg-primary/5 rounded-2xl p-8 border border-primary/20">
            <h2 className="font-serif text-2xl font-medium text-primary mb-3">
              Still Have Questions?
            </h2>
            <p className="text-primary/90 mb-6 max-w-md mx-auto">
              Our team is here to help. Reach out via WhatsApp or email for personalised assistance.
            </p>
            <a
              href="/contact"
              className="btn-primary inline-flex items-center gap-2"
            >
              <MessageCircle className="w-5 h-5" />
              Contact Us
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FAQ