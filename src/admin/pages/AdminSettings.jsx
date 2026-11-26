import React, { useState, useEffect } from 'react'
import { Settings, Mail, MapPin, Phone, Instagram, Globe, Save, Shield, Loader2, Plus } from 'lucide-react'
import { settingsApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'
import { cn } from '../../utils/helpers'

const AdminSettings = () => {
  const { isAdmin, loading: authLoading } = useAuth()
  const [settings, setSettings] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('general')

  useEffect(() => {
    if (!isAdmin && !authLoading) return
    fetchSettings()
  }, [isAdmin, authLoading])

  const fetchSettings = async () => {
    setLoading(true)
    try {
      const result = await settingsApi.getAll(false) // Get all settings including private
      if (result.success) {
        const settingsMap = {}
        result.data.forEach(item => {
          settingsMap[item.setting_key] = item.setting_value
        })
        setSettings(settingsMap)
      }
    } catch (error) {
      console.error('Error fetching settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const settingsArray = Object.entries(settings).map(([key, value]) => ({
        setting_key: key,
        setting_value: value
      }))
      const result = await settingsApi.bulkUpdate(settingsArray)
      if (result.success) {
        toast.success('Settings saved')
      } else {
        toast.error(result.error || 'Failed to save settings')
      }
    } catch (error) {
      console.error('Error saving settings:', error)
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const getSetting = (key, defaultValue = '') => {
    return settings[key] ?? defaultValue
  }

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'contact', label: 'Contact', icon: Mail },
    { id: 'social', label: 'Social', icon: Instagram },
    { id: 'business', label: 'Business', icon: Globe },
  ]

  if (authLoading) {
    return (
      <div className="section bg-accent">
        <div className="container-custom text-center">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    )
  }

  if (!isAdmin) return null

  return (
    <div className="section">
      <div className="container-custom">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif text-2xl font-medium text-dark mb-2">
              Website Settings
            </h1>
            <p className="text-neutral-dark">Manage your website content and configuration</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-neutral-light">
          <nav className="flex gap-1" aria-label="Settings tabs">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-t-lg transition-colors',
                  activeTab === tab.id
                    ? 'bg-white border-b-2 border-primary text-primary'
                    : 'text-neutral-dark hover:text-primary hover:bg-neutral-light/50'
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <form onSubmit={handleSubmit} className="max-w-3xl">
          {/* General Tab */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-neutral-light p-6">
                <h2 className="font-serif text-lg font-medium text-dark mb-4">Brand Identity</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Brand Name</label>
                    <input
                      type="text"
                      value={getSetting('brand_name', 'Tharavi Handmade')}
                      onChange={(e) => handleInputChange('brand_name', e.target.value)}
                      className="input"
                      disabled
                    />
                    <p className="text-xs text-neutral-dark mt-1">Brand name cannot be changed</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Brand Slogan</label>
                    <input
                      type="text"
                      value={getSetting('brand_slogan', 'Handcrafted with Love, Worn with Pride')}
                      onChange={(e) => handleInputChange('brand_slogan', e.target.value)}
                      className="input"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-neutral-light p-6">
                <h2 className="font-serif text-lg font-medium text-dark mb-4">Homepage Content</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Hero Banner Title</label>
                    <input
                      type="text"
                      value={getSetting('hero_banner_title', 'Discover Timeless Elegance')}
                      onChange={(e) => handleInputChange('hero_banner_title', e.target.value)}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Hero Banner Subtitle</label>
                    <input
                      type="text"
                      value={getSetting('hero_banner_subtitle', 'Handcrafted jewellery that tells your story')}
                      onChange={(e) => handleInputChange('hero_banner_subtitle', e.target.value)}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Hero Banner Image URL</label>
                    <input
                      type="url"
                      value={getSetting('hero_banner_image', '')}
                      onChange={(e) => handleInputChange('hero_banner_image', e.target.value)}
                      className="input"
                      placeholder="https://example.com/hero-banner.jpg"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-neutral-light p-6">
                <h2 className="font-serif text-lg font-medium text-dark mb-4">Footer Content</h2>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">Footer Description</label>
                  <textarea
                    value={getSetting('footer_description', 'Handcrafted jewellery and accessories made with love in Warangal, Telangana.')}
                    onChange={(e) => handleInputChange('footer_description', e.target.value)}
                    className="input"
                    rows="3"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Contact Tab */}
          {activeTab === 'contact' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-neutral-light p-6">
                <h2 className="font-serif text-lg font-medium text-dark mb-4">Contact Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">WhatsApp Number (International format)</label>
                    <input
                      type="tel"
                      value={getSetting('whatsapp_number', '91XXXXXXXXXX')}
                      onChange={(e) => handleInputChange('whatsapp_number', e.target.value)}
                      className="input"
                      placeholder="919876543210"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Business Email</label>
                    <input
                      type="email"
                      value={getSetting('business_email', 'hello@tharavihandmade.com')}
                      onChange={(e) => handleInputChange('business_email', e.target.value)}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Business Location</label>
                    <input
                      type="text"
                      value={getSetting('business_location', 'Warangal, Telangana, India')}
                      onChange={(e) => handleInputChange('business_location', e.target.value)}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Currency</label>
                    <select
                      value={getSetting('currency', 'INR')}
                      onChange={(e) => handleInputChange('currency', e.target.value)}
                      className="input"
                    >
                      <option value="INR">INR (Indian Rupee)</option>
                      <option value="USD">USD (US Dollar)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Social Tab */}
          {activeTab === 'social' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-neutral-light p-6">
                <h2 className="font-serif text-lg font-medium text-dark mb-4">Social Media Links</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Instagram URL</label>
                    <input
                      type="url"
                      value={getSetting('instagram_url', 'https://www.instagram.com/tharavi_handmade/')}
                      onChange={(e) => handleInputChange('instagram_url', e.target.value)}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Facebook URL (Optional)</label>
                    <input
                      type="url"
                      value={getSetting('facebook_url', '')}
                      onChange={(e) => handleInputChange('facebook_url', e.target.value)}
                      className="input"
                      placeholder="https://facebook.com/yourpage"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">YouTube URL (Optional)</label>
                    <input
                      type="url"
                      value={getSetting('youtube_url', '')}
                      onChange={(e) => handleInputChange('youtube_url', e.target.value)}
                      className="input"
                      placeholder="https://youtube.com/yourchannel"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Pinterest URL (Optional)</label>
                    <input
                      type="url"
                      value={getSetting('pinterest_url', '')}
                      onChange={(e) => handleInputChange('pinterest_url', e.target.value)}
                      className="input"
                      placeholder="https://pinterest.com/yourprofile"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Business Tab */}
          {activeTab === 'business' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-neutral-light p-6">
                <h2 className="font-serif text-lg font-medium text-dark mb-4">Business Settings</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Currency Symbol</label>
                    <input
                      type="text"
                      value={getSetting('currency_symbol', '₹')}
                      onChange={(e) => handleInputChange('currency_symbol', e.target.value)}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">GST Number (Optional)</label>
                    <input
                      type="text"
                      value={getSetting('gst_number', '')}
                      onChange={(e) => handleInputChange('gst_number', e.target.value)}
                      className="input"
                      placeholder="29AAAAA0000A1Z5"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">PAN Number (Optional)</label>
                    <input
                      type="text"
                      value={getSetting('pan_number', '')}
                      onChange={(e) => handleInputChange('pan_number', e.target.value)}
                      className="input"
                      placeholder="AAAAA0000A"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Bank Account (Optional)</label>
                    <textarea
                      value={getSetting('bank_details', '')}
                      onChange={(e) => handleInputChange('bank_details', e.target.value)}
                      className="input"
                      rows="3"
                      placeholder="Account Name\nAccount Number\nIFSC Code\nBank Name"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-neutral-light p-6">
                <h2 className="font-serif text-lg font-medium text-dark mb-4">Announcement Bar</h2>
                <p className="text-sm text-neutral-dark mb-4">
                  Manage announcement bar messages from the Announcements section in the admin sidebar.
                </p>
                <button type="button" className="btn-outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Manage Announcements
                </button>
              </div>
            </div>
          )}

          {/* Save Button */}
          <div className="flex justify-end pt-4 border-t border-neutral-light">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? (
                <>
                  <LoadingSpinner size="sm" className="text-white" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5 mr-2" />
                  Save Settings
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AdminSettings
