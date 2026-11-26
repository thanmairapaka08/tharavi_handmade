import React, { useState, useEffect } from 'react'
import { Truck, Shield, Save, MapPin, Globe, AlertCircle } from 'lucide-react'
import { shippingApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminShipping = () => {
  const { isAdmin, loading: authLoading } = useAuth()
  const [settings, setSettings] = useState({
    is_free_shipping_enabled: false,
    free_shipping_threshold: 99900,
    calculate_after_discount: true,
    eligible_regions: ['India'],
    default_shipping_charge: 0,
    shipping_charge_note: 'Shipping charges will be confirmed based on your delivery location.',
    starts_at: '',
    ends_at: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isAdmin && !authLoading) return
    fetchSettings()
  }, [isAdmin, authLoading])

  const fetchSettings = async () => {
    setLoading(true)
    try {
      const result = await shippingApi.getSettings()
      if (result.success) {
        setSettings(prev => ({
          ...prev,
          ...result.data,
          free_shipping_threshold: result.data.free_shipping_threshold || 99900,
          starts_at: result.data.starts_at ? new Date(result.data.starts_at).toISOString().slice(0, 16) : '',
          ends_at: result.data.ends_at ? new Date(result.data.ends_at).toISOString().slice(0, 16) : '',
        }))
      }
    } catch (error) {
      console.error('Error fetching shipping settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    if (name === 'eligible_regions') return // Handle regions separately
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (type === 'number' ? parseInt(value) || 0 : value),
    }))
  }

  const handleRegionChange = (region, checked) => {
    setSettings(prev => ({
      ...prev,
      eligible_regions: checked
        ? [...prev.eligible_regions, region]
        : prev.eligible_regions.filter(r => r !== region),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const submitData = {
        ...settings,
        free_shipping_threshold: settings.free_shipping_threshold * 100, // Convert to paise
        default_shipping_charge: settings.default_shipping_charge * 100,
        eligible_regions: settings.eligible_regions.length > 0 ? settings.eligible_regions : ['India'],
        starts_at: settings.starts_at || null,
        ends_at: settings.ends_at || null,
      }
      const result = await shippingApi.updateSettings(submitData)
      if (result.success) {
        toast.success('Shipping settings saved')
      } else {
        toast.error(result.error || 'Failed to save settings')
      }
    } catch (error) {
      console.error('Error saving shipping settings:', error)
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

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
              Shipping Settings
            </h1>
            <p className="text-neutral-dark">Configure shipping rules and free shipping thresholds</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
          {/* Free Shipping */}
          <div className="bg-white rounded-xl border border-neutral-light p-6">
            <h2 className="font-serif text-lg font-medium text-dark mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5 text-primary" />
              Free Shipping
            </h2>
            <div className="space-y-4">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="is_free_shipping_enabled"
                  checked={settings.is_free_shipping_enabled}
                  onChange={handleInputChange}
                  className="rounded border-neutral-dark/30 text-primary focus:ring-primary w-5 h-5"
                />
                <span className="text-dark">Enable free shipping</span>
              </label>

              {settings.is_free_shipping_enabled && (
                <div className="pl-8 space-y-4 border-l-2 border-primary/20 ml-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-dark mb-2">
                        Free Shipping Threshold (₹)
                      </label>
                      <input
                        type="number"
                        name="free_shipping_threshold"
                        value={settings.free_shipping_threshold / 100}
                        onChange={handleInputChange}
                        className="input"
                        min="0"
                        step="1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-dark mb-2">
                        Calculate After Discount
                      </label>
                      <label className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          name="calculate_after_discount"
                          checked={settings.calculate_after_discount}
                          onChange={handleInputChange}
                          className="rounded border-neutral-dark/30 text-primary focus:ring-primary w-5 h-5"
                        />
                        <span className="text-dark">Calculate eligibility after applying discounts</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">
                      Free Shipping Start Date (Optional)
                    </label>
                    <input
                      type="datetime-local"
                      name="starts_at"
                      value={settings.starts_at}
                      onChange={handleInputChange}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">
                      Free Shipping End Date (Optional)
                    </label>
                    <input
                      type="datetime-local"
                      name="ends_at"
                      value={settings.ends_at}
                      onChange={handleInputChange}
                      className="input"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Standard Shipping */}
          <div className="bg-white rounded-xl border border-neutral-light p-6">
            <h2 className="font-serif text-lg font-medium text-dark mb-4 flex items-center gap-2">
              <Globe className="w-5 h-5 text-primary" />
              Standard Shipping
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">
                    Default Shipping Charge (₹)
                  </label>
                  <input
                    type="number"
                    name="default_shipping_charge"
                    value={settings.default_shipping_charge / 100}
                    onChange={handleInputChange}
                    className="input"
                    min="0"
                    step="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">
                    Eligible Regions
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['India', 'Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Gujarat', 'West Bengal', 'Telangana', 'Andhra Pradesh', 'Uttar Pradesh'].map(region => (
                      <label key={region} className="inline-flex items-center gap-2 px-3 py-1 bg-neutral-light/50 rounded-lg text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.eligible_regions.includes(region)}
                          onChange={(e) => handleRegionChange(region, e.target.checked)}
                          className="rounded border-neutral-dark/30 text-primary"
                        />
                        {region}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Shipping Charge Note
                </label>
                <textarea
                  name="shipping_charge_note"
                  value={settings.shipping_charge_note}
                  onChange={handleInputChange}
                  className="input"
                  rows="3"
                  placeholder="Message shown to customers when free shipping doesn't apply"
                />
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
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

export default AdminShipping