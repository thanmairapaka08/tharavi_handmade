import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

const SettingsContext = createContext(null)

// Initialize with environment defaults synchronously to prevent undefined access
const initialSettings = {
  brand_name: import.meta.env.VITE_BUSINESS_NAME || 'Tharavi Handmade',
  brand_slogan: 'Handcrafted with Love, Worn with Pride',
  instagram_url: import.meta.env.VITE_INSTAGRAM_URL || 'https://www.instagram.com/tharavi_handmade/',
  whatsapp_number: import.meta.env.VITE_WHATSAPP_NUMBER || '91XXXXXXXXXX',
  business_email: import.meta.env.VITE_BUSINESS_EMAIL || 'hello@tharavihandmade.com',
  business_location: import.meta.env.VITE_BUSINESS_LOCATION || 'Warangal, Telangana, India',
  currency: import.meta.env.VITE_CURRENCY || 'INR',
  currency_symbol: '₹',
  footer_description: 'Handcrafted jewellery and accessories made with love in Warangal, Telangana.',
  hero_banner_image: '',
  hero_banner_title: 'Discover Timeless Elegance',
  hero_banner_subtitle: 'Handcrafted jewellery that tells your story',
}

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(initialSettings)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('website_settings')
        .select('setting_key, setting_value')
        .eq('is_public', true)

      if (error) throw error

      const settingsMap = { ...initialSettings }
      data.forEach(item => {
        // Handle JSONB values - extract primitive if it's a JSON string
        let value = item.setting_value
        if (typeof value === 'string' && (value.startsWith('"') || value.startsWith('{') || value.startsWith('['))) {
          try {
            value = JSON.parse(value)
          } catch {
            // Keep as string if parsing fails
          }
        }
        settingsMap[item.setting_key] = value
      })

      setSettings(settingsMap)
      setError(null)
    } catch (err) {
      console.error('Error fetching settings:', err)
      setError(err.message)
      // Keep initial settings as fallback
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSettings()
  }, [fetchSettings])

  const getSetting = useCallback((key, defaultValue = null) => {
    return settings[key] ?? defaultValue
  }, [settings])

  const getAllSettings = useCallback(() => {
    return settings
  }, [settings])

  // Format price in INR
  const formatPrice = useCallback((amountInPaise) => {
    if (amountInPaise === null || amountInPaise === undefined) return null
    const rupees = amountInPaise / 100
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(rupees)
  }, [])

  // Format price without currency symbol
  const formatPricePlain = useCallback((amountInPaise) => {
    if (amountInPaise === null || amountInPaise === undefined) return '0'
    const rupees = amountInPaise / 100
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(rupees)
  }, [])

  const value = {
    settings,
    loading,
    error,
    fetchSettings,
    getSetting,
    getAllSettings,
    formatPrice,
    formatPricePlain,
    // Convenience getters
    brandName: settings.brand_name || 'Tharavi Handmade',
    brandSlogan: settings.brand_slogan || 'Handcrafted with Love, Worn with Pride',
    instagramUrl: settings.instagram_url || 'https://www.instagram.com/tharavi_handmade/',
    whatsappNumber: settings.whatsapp_number || '91XXXXXXXXXX',
    businessEmail: settings.business_email || 'hello@tharavihandmade.com',
    businessLocation: settings.business_location || 'Warangal, Telangana, India',
    currency: settings.currency || 'INR',
    currencySymbol: settings.currency_symbol || '₹',
    footerDescription: settings.footer_description || '',
    heroBannerImage: settings.hero_banner_image || '',
    heroBannerTitle: settings.hero_banner_title || 'Discover Timeless Elegance',
    heroBannerSubtitle: settings.hero_banner_subtitle || 'Handcrafted jewellery that tells your story',
  }

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  )
}

export const useSettings = () => {
  const context = useContext(SettingsContext)
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider')
  }
  return context
}