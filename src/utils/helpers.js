// ============================================
// UTILITY FUNCTIONS
// ============================================

// Format price in INR
export const formatPrice = (amountInPaise, options = {}) => {
  if (amountInPaise === null || amountInPaise === undefined) return null

  const {
    currency = 'INR',
    locale = 'en-IN',
    showSymbol = true,
    minimumFractionDigits = 0,
    maximumFractionDigits = 0,
  } = options

  const rupees = amountInPaise / 100

  return new Intl.NumberFormat(locale, {
    style: showSymbol ? 'currency' : 'decimal',
    currency: showSymbol ? currency : undefined,
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(rupees)
}

// Format price without currency symbol
export const formatPricePlain = (amountInPaise, options = {}) => {
  return formatPrice(amountInPaise, { ...options, showSymbol: false })
}

// Generate slug from string
export const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
}

// Generate SKU
export const generateSKU = (categoryPrefix = 'TH') => {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `${categoryPrefix}-${timestamp}-${random}`
}

// Debounce function
export const debounce = (func, wait) => {
  let timeout
  return (...args) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func.apply(this, args), wait)
  }
}

// Throttle function
export const throttle = (func, limit) => {
  let inThrottle
  return (...args) => {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

// Validate email
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Validate Indian phone number
export const isValidIndianPhone = (phone) => {
  // Accept formats: 91XXXXXXXXXX, +91XXXXXXXXXX, 0XXXXXXXXXX, XXXXXXXXXX
  const phoneRegex = /^(\+91|91|0)?[6-9]\d{9}$/
  return phoneRegex.test(phone.replace(/\s+/g, ''))
}

// Format Indian phone number for display
export const formatIndianPhone = (phone) => {
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`
  }
  if (cleaned.length === 12 && cleaned.startsWith('91')) {
    return `+91 ${cleaned.slice(2, 7)} ${cleaned.slice(7)}`
  }
  return phone
}

// Validate PIN code (Indian)
export const isValidPinCode = (pincode) => {
  const pinRegex = /^\d{6}$/
  return pinRegex.test(pincode)
}

// Get initials from name
export const getInitials = (name) => {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

// Truncate text
export const truncate = (text, length = 100, suffix = '...') => {
  if (!text || text.length <= length) return text
  return text.slice(0, length).trim() + suffix
}

// Class names helper (similar to clsx)
export const cn = (...classes) => {
  return classes
    .flat()
    .filter(Boolean)
    .join(' ')
}

// Format date
export const formatDate = (date, options = {}) => {
  const defaultOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options,
  }
  return new Date(date).toLocaleDateString('en-IN', defaultOptions)
}

// Format date time
export const formatDateTime = (date, options = {}) => {
  const defaultOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    ...options,
  }
  return new Date(date).toLocaleDateString('en-IN', defaultOptions)
}

// Relative time (e.g., "2 hours ago")
export const getRelativeTime = (date) => {
  const now = new Date()
  const then = new Date(date)
  const diffMs = now - then
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffSecs < 60) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return formatDate(date)
}

// Generate WhatsApp URL with message
export const generateWhatsAppUrl = (phoneNumber, message) => {
  // Handle undefined, null, or invalid phone numbers
  if (!phoneNumber) {
    return 'https://wa.me/'
  }
  const cleanedPhone = String(phoneNumber).replace(/\D/g, '')
  if (!cleanedPhone || cleanedPhone === 'XXXXXXXXXX') {
    return 'https://wa.me/'
  }
  const encodedMessage = encodeURIComponent(message || '')
  return `https://wa.me/${cleanedPhone}?text=${encodedMessage}`
}

// Generate WhatsApp checkout message
export const generateCheckoutMessage = (cartItems, customerInfo, settings, discountInfo, shippingInfo) => {
  const { brandName, whatsappNumber } = settings
  const { name, pincode, customisation, instructions } = customerInfo

  let message = `Hello ${brandName}!\nI would like to place an order.\n\n`

  cartItems.forEach((item, index) => {
    message += `Product ${index + 1}:\n`
    message += `Product Code: ${item.sku || 'N/A'}\n`
    message += `Product Name: ${item.name}\n`
    if (item.selectedSize) message += `Selected Size: ${item.selectedSize}\n`
    if (item.selectedColor) message += `Selected Colour: ${item.selectedColor}\n`
    message += `Quantity: ${item.quantity}\n`
    message += `Price: ${formatPrice(item.unitPrice)}\n\n`
  })

  const subtotal = cartItems.reduce((sum, item) => sum + item.totalPrice, 0)
  message += `Product Subtotal: ${formatPrice(subtotal)}\n`

  if (discountInfo && discountInfo.discount > 0) {
    message += `Applicable Discount: ${discountInfo.appliedOffer?.name || 'Special Offer'}\n`
    message += `Discount Amount: ${formatPrice(discountInfo.discount)}\n`
  }

  message += `Shipping Eligibility: ${shippingInfo.eligible ? 'Free Shipping' : 'Standard Shipping'}\n`

  const estimatedTotal = subtotal - (discountInfo?.discount || 0)
  message += `Estimated Product Total: ${formatPrice(estimatedTotal)}\n\n`

  message += `Customer Name: ${name}\n`
  message += `Delivery PIN Code: ${pincode}\n`

  if (customisation) {
    message += `Customisation Requirements: ${customisation}\n`
  }

  if (instructions) {
    message += `Additional Instructions: ${instructions}\n`
  }

  message += `\nPlease confirm availability, shipping charges and payment details.\n\n`
  message += `Your order will be confirmed after availability, delivery charges and payment details are verified by ${brandName}.`

  return message
}

// Generate custom order enquiry message
export const generateCustomOrderMessage = (enquiryData, settings) => {
  const { brandName, whatsappNumber } = settings

  let message = `Hello ${brandName}!\nI would like to enquire about a custom order.\n\n`

  message += `Customer Name: ${enquiryData.name}\n`
  if (enquiryData.phone) message += `Contact Number: ${formatIndianPhone(enquiryData.phone)}\n`
  if (enquiryData.email) message += `Email: ${enquiryData.email}\n`
  message += `Product Category: ${enquiryData.category || 'Not specified'}\n`
  if (enquiryData.color) message += `Preferred Colour: ${enquiryData.color}\n`
  if (enquiryData.bangleSize) message += `Bangle Size: ${enquiryData.bangleSize}\n`
  if (enquiryData.quantity) message += `Quantity: ${enquiryData.quantity}\n`
  if (enquiryData.occasion) message += `Occasion: ${enquiryData.occasion}\n`
  if (enquiryData.deliveryDate) message += `Required Delivery Date: ${formatDate(enquiryData.deliveryDate)}\n`
  if (enquiryData.budget) message += `Approximate Budget: ${formatPrice(enquiryData.budget)}\n`
  if (enquiryData.requirements) message += `Additional Requirements: ${enquiryData.requirements}\n`

  message += `\nPlease share details and quote. I can share outfit reference photos on WhatsApp.`

  return message
}

// Generate contact/enquiry message
export const generateContactMessage = (formData, settings) => {
  const { brandName } = settings

  let message = `Hello ${brandName}!\n`

  if (formData.type === 'custom') {
    message += `I have a custom order enquiry.\n\n`
  } else {
    message += `I have a general enquiry.\n\n`
  }

  message += `Name: ${formData.name}\n`
  if (formData.phone) message += `Phone: ${formatIndianPhone(formData.phone)}\n`
  if (formData.email) message += `Email: ${formData.email}\n`
  message += `Message: ${formData.message}\n`

  return message
}

// Validate file type
export const isValidImageFile = (file) => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  return validTypes.includes(file.type)
}

// Validate file size (in MB)
export const isValidFileSize = (file, maxSizeMB = 10) => {
  return file.size <= maxSizeMB * 1024 * 1024
}

// Format file size
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Get image dimensions from file
export const getImageDimensions = (file) => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      resolve({ width: img.width, height: img.height })
    }
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}

// Create image preview URL
export const createImagePreview = (file) => {
  return URL.createObjectURL(file)
}

// Revoke image preview URL
export const revokeImagePreview = (url) => {
  URL.revokeObjectURL(url)
}

// Calculate discount amount
export const calculateDiscount = (subtotal, discountConfig) => {
  if (!discountConfig || !discountConfig.tiers) return 0

  // Find highest applicable tier
  const applicableTiers = discountConfig.tiers
    .filter(tier => subtotal >= tier.min_amount)
    .sort((a, b) => b.min_amount - a.min_amount)

  if (applicableTiers.length === 0) return 0

  const bestTier = applicableTiers[0]
  let discount = Math.round(subtotal * bestTier.discount_percentage / 100)

  if (discountConfig.maximum_discount_amount) {
    discount = Math.min(discount, discountConfig.maximum_discount_amount)
  }

  return discount
}

// Check if sale is active
export const isSaleActive = (offer) => {
  if (!offer.is_active) return false
  const now = new Date()
  const start = new Date(offer.starts_at)
  const end = new Date(offer.ends_at)
  return now >= start && now <= end
}

// Get stock status label
export const getStockStatusLabel = (status) => {
  const labels = {
    in_stock: 'In Stock',
    out_of_stock: 'Out of Stock',
    made_to_order: 'Made to Order',
    low_stock: 'Low Stock',
  }
  return labels[status] || status
}

// Get stock status badge class
export const getStockStatusBadgeClass = (status) => {
  const classes = {
    in_stock: 'badge bg-green-100 text-green-800',
    out_of_stock: 'badge bg-red-100 text-red-800',
    made_to_order: 'badge bg-amber-100 text-amber-800',
    low_stock: 'badge bg-orange-100 text-orange-800',
  }
  return classes[status] || 'badge bg-gray-100 text-gray-800'
}

// Get order status label
export const getOrderStatusLabel = (status) => {
  const labels = {
    enquiry: 'Enquiry',
    pending_confirmation: 'Pending Confirmation',
    confirmed: 'Confirmed',
    in_progress: 'In Progress',
    ready_to_ship: 'Ready to Ship',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  }
  return labels[status] || status
}

// Get order status badge class
export const getOrderStatusBadgeClass = (status) => {
  const classes = {
    enquiry: 'badge bg-blue-100 text-blue-800',
    pending_confirmation: 'badge bg-amber-100 text-amber-800',
    confirmed: 'badge bg-green-100 text-green-800',
    in_progress: 'badge bg-purple-100 text-purple-800',
    ready_to_ship: 'badge bg-indigo-100 text-indigo-800',
    shipped: 'badge bg-cyan-100 text-cyan-800',
    delivered: 'badge bg-gray-100 text-gray-800',
    cancelled: 'badge bg-red-100 text-red-800',
  }
  return classes[status] || 'badge bg-gray-100 text-gray-800'
}

// Get payment status label
export const getPaymentStatusLabel = (status) => {
  const labels = {
    pending: 'Pending',
    partially_paid: 'Partially Paid',
    paid: 'Paid',
    refunded: 'Refunded',
  }
  return labels[status] || status
}

// Get payment status badge class
export const getPaymentStatusBadgeClass = (status) => {
  const classes = {
    pending: 'badge bg-amber-100 text-amber-800',
    partially_paid: 'badge bg-blue-100 text-blue-800',
    paid: 'badge bg-green-100 text-green-800',
    refunded: 'badge bg-red-100 text-red-800',
  }
  return classes[status] || 'badge bg-gray-100 text-gray-800'
}

// Generate order number
export const generateOrderNumber = () => {
  const date = new Date()
  const year = date.getFullYear().toString().slice(-2)
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const day = date.getDate().toString().padStart(2, '0')
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `TH${year}${month}${day}-${random}`
}

// Parse query string
export const parseQueryString = (queryString) => {
  const params = new URLSearchParams(queryString)
  const result = {}
  for (const [key, value] of params) {
    result[key] = value
  }
  return result
}

// Build query string
export const buildQueryString = (params) => {
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, value)
    }
  })
  return searchParams.toString()
}

// Sleep utility
export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

// Retry utility
export const retry = async (fn, retries = 3, delay = 1000) => {
  try {
    return await fn()
  } catch (error) {
    if (retries <= 0) throw error
    await sleep(delay)
    return retry(fn, retries - 1, delay * 2)
  }
}

// Deep clone
export const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj))
}

// Check if object is empty
export const isEmpty = (obj) => {
  if (obj === null || obj === undefined) return true
  if (Array.isArray(obj)) return obj.length === 0
  if (typeof obj === 'object') return Object.keys(obj).length === 0
  return false
}

// Capitalize first letter
export const capitalize = (str) => {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
}

// Convert to title case
export const toTitleCase = (str) => {
  if (!str) return ''
  return str
    .split(' ')
    .map(word => capitalize(word))
    .join(' ')
}

// Random ID generator
export const generateId = (prefix = '') => {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).substring(2)}`
}