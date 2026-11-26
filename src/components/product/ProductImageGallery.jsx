import React, { useState, useRef, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Maximize, Minimize, X } from 'lucide-react'
import { cn } from '../../utils/helpers'
import LoadingSpinner from '../ui/LoadingSpinner'

const ProductImageGallery = ({ images, productName }) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 })
  const mainImageRef = useRef(null)

  const currentImage = images[currentIndex]

  const handleThumbnailClick = (index) => {
    setCurrentIndex(index)
    setZoomed(false)
  }

  const handleNext = () => {
    setCurrentIndex(prev => (prev + 1) % images.length)
    setZoomed(false)
  }

  const handlePrev = () => {
    setCurrentIndex(prev => (prev - 1 + images.length) % images.length)
    setZoomed(false)
  }

  const handleMouseMove = (e) => {
    if (!zoomed || !mainImageRef.current) return

    const rect = mainImageRef.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    setZoomPosition({ x: Math.min(100, Math.max(0, x)), y: Math.min(100, Math.max(0, y)) })
  }

  const handleKeyDown = (e) => {
    if (!isFullscreen) return

    switch (e.key) {
      case 'ArrowLeft':
        handlePrev()
        break
      case 'ArrowRight':
        handleNext()
        break
      case 'Escape':
        setIsFullscreen(false)
        break
    }
  }

  useEffect(() => {
    if (isFullscreen) {
      document.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isFullscreen])

  if (!images || images.length === 0) {
    return (
      <div className="aspect-product bg-neutral-light rounded-xl flex items-center justify-center">
        <span className="text-6xl">💍</span>
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Main Image */}
      <div className="relative aspect-product rounded-xl overflow-hidden bg-neutral-light">
        <button
          onClick={() => setIsFullscreen(true)}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-neutral-dark hover:text-primary transition-colors z-10"
          aria-label="View fullscreen"
        >
          <Maximize className="w-5 h-5" />
        </button>

        <div
          ref={mainImageRef}
          className={cn(
            'w-full h-full relative overflow-hidden cursor-zoom-in',
            zoomed && 'cursor-zoom-out'
          )}
          onClick={() => setZoomed(!zoomed)}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setZoomed(false)}
        >
          <img
            src={currentImage.image_url}
            alt={currentImage.alt_text || productName}
            className={cn(
              'w-full h-full object-cover transition-transform duration-300 ease-out',
              zoomed && 'scale-150'
            )}
            style={{
              transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
            }}
            loading={currentIndex === 0 ? 'eager' : 'lazy'}
          />

          {/* Navigation Arrows */}
          {images.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); handlePrev(); }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-neutral-dark hover:text-primary transition-colors opacity-0 group-hover:opacity-100 z-10"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleNext(); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-neutral-dark hover:text-primary transition-colors opacity-0 group-hover:opacity-100 z-10"
                aria-label="Next image"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          {/* Image Counter */}
          {images.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/60 text-white text-sm px-3 py-1 rounded-full z-10">
              {currentIndex + 1} / {images.length}
            </div>
          )}
        </div>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-3 mt-4 overflow-x-auto pb-2 scrollbar-hide">
          {images.map((image, index) => (
            <button
              key={image.id}
              onClick={() => handleThumbnailClick(index)}
              className={cn(
                'relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all duration-200',
                index === currentIndex
                  ? 'border-primary'
                  : 'border-transparent hover:border-secondary/50'
              )}
              aria-label={`View image ${index + 1}`}
              aria-current={index === currentIndex ? 'true' : 'false'}
            >
              <img
                src={image.image_url}
                alt={image.alt_text || `${productName} - Image ${index + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              {index === currentIndex && (
                <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                  <span className="w-6 h-6 rounded-full bg-primary text-accent flex items-center justify-center">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Modal */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-black flex items-center justify-center" role="dialog" aria-modal="true" aria-label="Image gallery">
          <button
            onClick={() => setIsFullscreen(false)}
            className="absolute top-4 right-4 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-colors z-10"
            aria-label="Close fullscreen"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); handlePrev(); }}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-colors z-10"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-7 h-7" />
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); handleNext(); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-colors z-10"
            aria-label="Next image"
          >
            <ChevronRight className="w-7 h-7" />
          </button>

          <div className="relative max-w-5xl max-h-[90vh] w-full">
            <img
              src={currentImage.image_url}
              alt={currentImage.alt_text || productName}
              className="max-w-full max-h-[90vh] object-contain"
            />
          </div>

          {/* Thumbnails in fullscreen */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {images.map((image, index) => (
              <button
                key={image.id}
                onClick={() => handleThumbnailClick(index)}
                className={cn(
                  'w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200',
                  index === currentIndex
                    ? 'border-white'
                    : 'border-transparent hover:border-white/50'
                )}
                aria-label={`View image ${index + 1}`}
              >
                <img
                  src={image.image_url}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default ProductImageGallery