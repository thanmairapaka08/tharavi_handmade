import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../utils/helpers'
import LoadingSpinner from '../ui/LoadingSpinner'

const CategoryCard = ({ category, variant = 'default' }) => {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(false)

  const variantStyles = {
    default: 'aspect-category',
    compact: 'aspect-square',
    hero: 'aspect-[4/3]',
  }

  return (
    <Link
      to={`/category/${category.slug}`}
      className={cn(
        'relative block overflow-hidden rounded-xl group',
        variantStyles[variant]
      )}
      aria-label={`Shop ${category.name}`}
    >
      <div className="absolute inset-0 bg-neutral-light">
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 flex items-center justify-center">
            <LoadingSpinner size="md" color="secondary" />
          </div>
        )}

        {category.image_url && !imageError ? (
          <img
            src={category.image_url}
            alt={category.name}
            className={cn(
              'w-full h-full object-cover transition-transform duration-500 ease-out',
              imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105',
              'group-hover:scale-105'
            )}
            onLoad={() => setImageLoaded(true)}
            onError={() => { setImageError(true); setImageLoaded(true); }}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-neutral-light">
            <div className="text-center p-4">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-2xl">💍</span>
              </div>
              <p className="font-serif text-lg font-medium text-dark">{category.name}</p>
            </div>
          </div>
        )}

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-dark/80 via-dark/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Content */}
        <div className="absolute inset-0 p-6 flex flex-col justify-end">
          <div className="text-accent">
            <h3 className="font-serif text-xl md:text-2xl font-medium mb-1">
              {category.name}
            </h3>
            <p className="text-neutral-light text-sm md:text-base opacity-90">
              Explore Collection
            </p>
          </div>

          {/* Arrow Indicator */}
          <div className="mt-4 flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0">
            <span className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-dark transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4-4 4m-6-8l4 4-4 4" />
              </svg>
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default CategoryCard