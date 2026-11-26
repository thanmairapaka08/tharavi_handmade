import React, { useState, useEffect } from 'react'
import { User, Mail, Lock, Shield, Save, Loader2, AlertCircle, CheckCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { adminUsersApi } from '../../services/api'
import { cn, isValidEmail } from '../../utils/helpers'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminAccount = () => {
  const { adminProfile, user, loading: authLoading, updatePassword } = useAuth()
  const { isAdmin, loading: adminLoading } = useAuth()

  const [profile, setProfile] = useState({
    full_name: '',
    email: '',
    role: 'admin',
  })
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')

  useEffect(() => {
    if (!isAdmin && !authLoading) return
    if (adminProfile) {
      setProfile({
        full_name: adminProfile.full_name || '',
        email: adminProfile.email || '',
        role: adminProfile.role || 'admin',
      })
    }
    setLoading(false)
  }, [isAdmin, authLoading, adminProfile])

  const handleProfileChange = (e) => {
    const { name, value } = e.target
    setProfile(prev => ({ ...prev, [name]: value }))
  }

  const handlePasswordChange = (e) => {
    const { name, value } = e.target
    setPasswordData(prev => ({ ...prev, [name]: value }))
  }

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    if (!profile.full_name || !profile.email) {
      toast.error('Please fill in all required fields')
      return
    }
    if (!isValidEmail(profile.email)) {
      toast.error('Please enter a valid email address')
      return
    }

    setSaving(true)
    try {
      const result = await adminUsersApi.update(adminProfile.id, {
        full_name: profile.full_name,
        email: profile.email,
      })
      if (result.success) {
        toast.success('Profile updated')
        setProfile(prev => ({ ...prev, email: profile.email, full_name: profile.full_name }))
      } else {
        toast.error(result.error || 'Failed to update profile')
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()

    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      toast.error('Please fill in all password fields')
      return
    }

    if (passwordData.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters')
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setChangingPassword(true)
    try {
      const result = await updatePassword(passwordData.newPassword)
      if (result.success) {
        toast.success('Password changed successfully')
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
      } else {
        toast.error(result.error || 'Failed to change password')
      }
    } catch (error) {
      console.error('Error changing password:', error)
      toast.error('Failed to change password')
    } finally {
      setChangingPassword(false)
    }
  }

  if (authLoading || loading) {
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
              Account Settings
            </h1>
            <p className="text-neutral-dark">Manage your admin profile and security settings</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-neutral-light">
          <nav className="flex gap-1" aria-label="Account tabs">
            <button
              onClick={() => setActiveTab('profile')}
              className={cn(
                'flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-t-lg transition-colors',
                activeTab === 'profile'
                  ? 'bg-white border-b-2 border-primary text-primary'
                  : 'text-neutral-dark hover:text-primary hover:bg-neutral-light/50'
              )}
            >
              <User className="w-4 h-4" />
              Profile
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={cn(
                'flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-t-lg transition-colors',
                activeTab === 'security'
                  ? 'bg-white border-b-2 border-primary text-primary'
                  : 'text-neutral-dark hover:text-primary hover:bg-neutral-light/50'
              )}
            >
              <Lock className="w-4 h-4" />
              Security
            </button>
          </nav>
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <form onSubmit={handleProfileSubmit} className="max-w-2xl space-y-6">
            <div className="bg-white rounded-xl border border-neutral-light p-6">
              <h2 className="font-serif text-lg font-medium text-dark mb-4">Profile Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">Full Name</label>
                  <input
                    type="text"
                    name="full_name"
                    value={profile.full_name}
                    onChange={handleProfileChange}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleProfileChange}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">Role</label>
                  <select
                    name="role"
                    value={profile.role}
                    onChange={handleProfileChange}
                    className="input"
                    disabled
                  >
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                  <p className="text-xs text-neutral-dark mt-1">Role changes require super admin privileges</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-neutral-light p-6">
              <h2 className="font-serif text-lg font-medium text-dark mb-4">Account Info</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="bg-neutral-light/50 p-4 rounded-lg">
                  <p className="text-neutral-dark">User ID</p>
                  <p className="font-mono text-dark break-all">{user?.id || 'N/A'}</p>
                </div>
                <div className="bg-neutral-light/50 p-4 rounded-lg">
                  <p className="text-neutral-dark">Last Login</p>
                  <p className="font-mono text-dark">
                    {adminProfile?.last_login ? new Date(adminProfile.last_login).toLocaleString('en-IN') : 'Never'}
                  </p>
                </div>
                <div className="bg-neutral-light/50 p-4 rounded-lg">
                  <p className="text-neutral-dark">Account Created</p>
                  <p className="font-mono text-dark">
                    {adminProfile?.created_at ? new Date(adminProfile.created_at).toLocaleDateString('en-IN') : 'N/A'}
                  </p>
                </div>
                <div className="bg-neutral-light/50 p-4 rounded-lg">
                  <p className="text-neutral-dark">Status</p>
                  <p className="font-medium text-green-600">Active</p>
                </div>
              </div>
            </div>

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
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="max-w-2xl space-y-6">
            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              <div className="bg-white rounded-xl border border-neutral-light p-6">
                <h2 className="font-serif text-lg font-medium text-dark mb-4 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-primary" />
                  Change Password
                </h2>
                <p className="text-sm text-neutral-dark mb-4">
                  Your password must be at least 8 characters long. Use a mix of uppercase, lowercase, numbers, and symbols.
                </p>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Current Password</label>
                    <input
                      type="password"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">New Password</label>
                    <input
                      type="password"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      className="input"
                      required
                      minLength={8}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark mb-2">Confirm New Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      className="input"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button type="submit" disabled={changingPassword} className="btn-primary">
                  {changingPassword ? (
                    <>
                      <LoadingSpinner size="sm" className="text-white" />
                      Changing...
                    </>
                  ) : (
                    <>
                      <Lock className="w-5 h-5 mr-2" />
                      Update Password
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Security Info */}
            <div className="bg-white rounded-xl border border-neutral-light p-6">
              <h2 className="font-serif text-lg font-medium text-dark mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Security Recommendations
              </h2>
              <ul className="space-y-3 text-sm text-neutral-dark">
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>Use a unique, strong password that you don't use elsewhere</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>Enable two-factor authentication on your Supabase account</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>Regularly review admin access in Supabase Auth settings</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>Never share your login credentials or password reset links</span>
                </li>
              </ul>
            </div>

            {/* Danger Zone */}
            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
              <h2 className="font-serif text-lg font-medium text-red-800 mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Danger Zone
              </h2>
              <p className="text-red-700 mb-4">
                These actions are irreversible. Please be careful.
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-red-800">Delete Account</p>
                  <p className="text-sm text-red-700">Permanently delete your admin account and all associated data</p>
                </div>
                <button
                  onClick={() => {
                    if (window.confirm('Are you absolutely sure you want to delete your account? This cannot be undone.')) {
                      toast.error('Account deletion requires super admin privileges')
                    }
                  }}
                  className="btn-outline border-red-300 text-red-600 hover:bg-red-50 hover:border-red-400"
                >
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminAccount