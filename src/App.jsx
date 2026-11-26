import React, { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { useSettings } from './context/SettingsContext'
import Layout from './layouts/Layout'
import AdminLayout from './layouts/AdminLayout'
import LoadingSpinner from './components/ui/LoadingSpinner'
import NotFound from './pages/NotFound'
import ErrorBoundary from './components/ui/ErrorBoundary'

// Lazy load pages for code splitting
const Home = lazy(() => import('./pages/Home'))
const Shop = lazy(() => import('./pages/Shop'))
const CategoryCollection = lazy(() => import('./pages/CategoryCollection'))
const ProductDetails = lazy(() => import('./pages/ProductDetails'))
const Cart = lazy(() => import('./pages/Cart'))
const Wishlist = lazy(() => import('./pages/Wishlist'))
const CustomOrders = lazy(() => import('./pages/CustomOrders'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const FAQ = lazy(() => import('./pages/FAQ'))
const ShippingPolicy = lazy(() => import('./pages/ShippingPolicy'))
const ReturnsPolicy = lazy(() => import('./pages/ReturnsPolicy'))
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'))
const TermsConditions = lazy(() => import('./pages/TermsConditions'))
const SaleCollection = lazy(() => import('./pages/SaleCollection'))

const AdminLogin = lazy(() => import('./admin/pages/AdminLogin'))
const AdminDashboard = lazy(() => import('./admin/pages/AdminDashboard'))
const AdminProducts = lazy(() => import('./admin/pages/AdminProducts'))
const AdminAddProduct = lazy(() => import('./admin/pages/AdminAddProduct'))
const AdminCategories = lazy(() => import('./admin/pages/AdminCategories'))
const AdminInventory = lazy(() => import('./admin/pages/AdminInventory'))
const AdminOrders = lazy(() => import('./admin/pages/AdminOrders'))
const AdminOffers = lazy(() => import('./admin/pages/AdminOffers'))
const AdminShipping = lazy(() => import('./admin/pages/AdminShipping'))
const AdminBanners = lazy(() => import('./admin/pages/AdminBanners'))
const AdminReviews = lazy(() => import('./admin/pages/AdminReviews'))
const AdminSettings = lazy(() => import('./admin/pages/AdminSettings'))
const AdminPolicies = lazy(() => import('./admin/pages/AdminPolicies'))
const AdminAccount = lazy(() => import('./admin/pages/AdminAccount'))

const AdminRoute = ({ children }) => {
  const { isAdmin, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-accent">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />
  }

  return children
}

const PublicRoute = ({ children }) => {
  const { settings } = useSettings()

  // Provide settings to all public pages
  return children
}

function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center bg-accent">
          <LoadingSpinner size="lg" />
        </div>
      }>
        <Routes>
        {/* Public Routes */}
        <Route element={<Layout />}>
          <Route index element={<PublicRoute><Home /></PublicRoute>} />
          <Route path="shop" element={<PublicRoute><Shop /></PublicRoute>} />
          <Route path="category/:slug" element={<PublicRoute><CategoryCollection /></PublicRoute>} />
          <Route path="product/:slug" element={<PublicRoute><ProductDetails /></PublicRoute>} />
          <Route path="cart" element={<PublicRoute><Cart /></PublicRoute>} />
          <Route path="wishlist" element={<PublicRoute><Wishlist /></PublicRoute>} />
          <Route path="custom-orders" element={<PublicRoute><CustomOrders /></PublicRoute>} />
          <Route path="about" element={<PublicRoute><About /></PublicRoute>} />
          <Route path="contact" element={<PublicRoute><Contact /></PublicRoute>} />
          <Route path="faq" element={<PublicRoute><FAQ /></PublicRoute>} />
          <Route path="shipping-policy" element={<PublicRoute><ShippingPolicy /></PublicRoute>} />
          <Route path="returns-policy" element={<PublicRoute><ReturnsPolicy /></PublicRoute>} />
          <Route path="privacy-policy" element={<PublicRoute><PrivacyPolicy /></PublicRoute>} />
          <Route path="terms-conditions" element={<PublicRoute><TermsConditions /></PublicRoute>} />
          <Route path="sale" element={<PublicRoute><SaleCollection /></PublicRoute>} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/products" element={<AdminRoute><AdminProducts /></AdminRoute>} />
          <Route path="/admin/products/add" element={<AdminRoute><AdminAddProduct /></AdminRoute>} />
          <Route path="/admin/products/edit/:id" element={<AdminRoute><AdminAddProduct /></AdminRoute>} />
          <Route path="/admin/categories" element={<AdminRoute><AdminCategories /></AdminRoute>} />
          <Route path="/admin/inventory" element={<AdminRoute><AdminInventory /></AdminRoute>} />
          <Route path="/admin/orders" element={<AdminRoute><AdminOrders /></AdminRoute>} />
          <Route path="/admin/offers" element={<AdminRoute><AdminOffers /></AdminRoute>} />
          <Route path="/admin/shipping" element={<AdminRoute><AdminShipping /></AdminRoute>} />
          <Route path="/admin/banners" element={<AdminRoute><AdminBanners /></AdminRoute>} />
          <Route path="/admin/reviews" element={<AdminRoute><AdminReviews /></AdminRoute>} />
          <Route path="/admin/settings" element={<AdminRoute><AdminSettings /></AdminRoute>} />
          <Route path="/admin/policies" element={<AdminRoute><AdminPolicies /></AdminRoute>} />
          <Route path="/admin/account" element={<AdminRoute><AdminAccount /></AdminRoute>} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  </ErrorBoundary>
  )
}

export default App