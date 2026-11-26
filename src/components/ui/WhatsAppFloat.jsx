import React from 'react'
import { MessageCircle, X, Phone } from 'lucide-react'
import { useSettings } from '../../context/SettingsContext'

const WhatsAppFloat = () => {
  const { whatsappNumber, brandName } = useSettings()

  const [isExpanded, setIsExpanded] = React.useState(false)
  const [showTooltip, setShowTooltip] = React.useState(true)

  React.useEffect(() => {
    const timer = setTimeout(() => setShowTooltip(false), 5000)
    return () => clearTimeout(timer)
  }, [])

  const cleanNumber = (value) =>
    String(value || '').replace(/\D/g, '')

  const dbNumber = cleanNumber(whatsappNumber)

  const phoneNumber = /^91\d{10}$/.test(dbNumber)
    ? dbNumber
    : cleanNumber(
        import.meta.env.VITE_WHATSAPP_NUMBER || '916309763162'
      )

  const defaultMessage =
    `Hello ${brandName || 'Tharavi Handmade'}! I have an enquiry.`

  const whatsappUrl =
    `https://wa.me/${phoneNumber}?text=${encodeURIComponent(defaultMessage)}`

  return (
    <div className="whatsapp-float">

      {/* Tooltip */}
      {showTooltip && !isExpanded && (
        <div className="absolute bottom-16 right-0 bg-dark text-accent text-sm px-3 py-2 rounded-lg shadow-lg whitespace-nowrap animate-fade-in">
          Chat with us on WhatsApp
        </div>
      )}

      {/* Expanded Options */}
      {isExpanded && (
        <div className="absolute bottom-16 right-0 flex flex-col gap-2 z-20">

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-lg text-dark text-sm font-medium hover:bg-neutral-light transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-5 h-5 text-green-600" />
            Chat on WhatsApp
          </a>

          <a
            href={`tel:+${phoneNumber}`}
            className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-lg text-dark text-sm font-medium hover:bg-neutral-light transition-colors whitespace-nowrap"
          >
            <Phone className="w-5 h-5 text-green-600" />
            Call Us
          </a>

        </div>
      )}

      {/* Main Button */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="relative z-10 w-14 h-14 rounded-full bg-green-600 text-white shadow-lg flex items-center justify-center hover:bg-green-700 transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
        aria-label={isExpanded ? 'Close WhatsApp options' : 'Open WhatsApp options'}
        aria-expanded={isExpanded}
      >
        {isExpanded ? (
          <X className="w-6 h-6" />
        ) : (
          <MessageCircle className="w-7 h-7" />
        )}
      </button>

      {/* Pulse Animation */}
      {!isExpanded && (
        <div
          className="absolute inset-0 rounded-full bg-green-600 animate-ping opacity-30 pointer-events-none"
          aria-hidden="true"
        />
      )}

    </div>
  )
}

export default WhatsAppFloat