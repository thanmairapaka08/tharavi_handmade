import React from 'react'
import { cn } from '../../utils/helpers'

const LoadingSpinner = ({ size = 'md', className, color = 'primary' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-4',
    lg: 'w-12 h-12 border-4',
    xl: 'w-16 h-16 border-4',
  }

  const colorClasses = {
    primary: 'border-primary-light border-t-primary',
    secondary: 'border-secondary-light border-t-secondary',
    white: 'border-white/30 border-t-white',
    dark: 'border-neutral-dark/30 border-t-dark',
  }

  return (
    <div
      className={cn(
        'inline-block rounded-full animate-spin',
        sizeClasses[size],
        colorClasses[color],
        className
      )}
      role="status"
      aria-label="Loading"
    >
      <span className="sr-only">Loading...</span>
    </div>
  )
}

export default LoadingSpinner