import React, { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { Lock, Mail, KeyRound, AlertCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { cn } from '../../utils/helpers'

const AdminLogin = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const { login, isAdmin, loading, error } = useAuth()
  const location = useLocation()

  const [formError, setFormError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (!email || !password) {
      setFormError('Please enter both email and password')
      return
    }

    const result = await login(email, password)
    if (!result.success) {
      setFormError(result.error || 'Login failed')
    }
  }

  // Redirect if already admin
  if (isAdmin) {
    const from = location.state?.from?.pathname || '/admin'
    return <Navigate to={from} replace />
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary to-secondary p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-accent rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Lock className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-accent mb-2">
            Admin Login
          </h1>
          <p className="text-accent/90 text-sm">
            Sign in to access the Tharavi Handmade dashboard
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-xl shadow-lg border border-neutral-light p-8">
          {formError && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{formError}</p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm text-amber-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-dark mb-2" htmlFor="email">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 w-5 h-5 text-neutral-dark/50" />
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input pl-10"
                  placeholder="admin@tharavihandmade.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-dark mb-2" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-3.5 w-5 h-5 text-neutral-dark/50" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pl-10 pr-10"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 p-1 text-neutral-dark/50 hover:text-dark transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-primary border-neutral-dark/30 rounded focus:ring-primary focus:ring-2"
                />
                <span className="text-sm text-neutral-dark">Remember me</span>
              </label>

              <button
                type="button"
                className="text-sm text-primary hover:text-secondary underline"
              >
                Forgot password?
              </button>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className={cn(
                'w-full py-3 rounded-lg font-medium transition-all duration-200',
                loading
                  ? 'bg-neutral-light cursor-not-allowed'
                  : 'bg-primary text-accent hover:bg-secondary'
              )}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                  Signing In...
                </span>
              ) : (
                'Sign In to Dashboard'
              )}
            </button>
          </form>

          {/* Admin Access Note */}
          <div className="mt-6 pt-6 border-t border-neutral-light">
            <p className="text-xs text-neutral-dark text-center">
              Access restricted to authorized administrators only.
            </p>
          </div>
        </div>

        {/* Back to Store */}
        <div className="text-center mt-6">
          <Link
            to="/"
            className="text-sm text-accent hover:text-secondary underline"
          >
            ← Back to Store
          </Link>
        </div>
      </div>
    </div>
  )
}

export default AdminLogin