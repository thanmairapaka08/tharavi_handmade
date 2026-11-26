import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Home, Package, Search } from 'lucide-react'

const NotFound = () => {
  const location = useLocation()

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-accent">
      <div className="text-center px-4">
        {/* 404 Icon */}
        <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6">
          <Search className="w-12 h-12 text-primary" />
        </div>

        {/* Error Message */}
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-dark mb-4">
          Page Not Found
        </h1>
        <p className="text-neutral-dark mb-8">
          The page you're looking for doesn't exist or has moved.
        </p>

        {/* Quick Links */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <Link
            to="/"
            className="btn-primary inline-flex items-center gap-2"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Link>
          <Link
            to="/shop"
            className="btn-outline inline-flex items-center gap-2"
          >
            <Package className="w-4 h-4" />
            View Shop
          </Link>
        </div>

        {/* Search or Contact */}
        <div className="p-6 bg-white rounded-xl shadow-sm border border-neutral-light max-w-md">
          <p className="text-sm text-neutral-dark">
            Looking for something specific?
          </p>
          <Link
            to="/contact"
            className="mt-2 inline-block text-primary hover:text-secondary underline"
          >
            Contact us for assistance →
          </Link>
        </div>
      </div>
    </div>
  )
}

export default NotFound