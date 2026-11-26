import React, { useEffect, useState } from 'react'
import { X, Truck, Sparkles, Tag, RotateCcw } from 'lucide-react'
import { announcementsApi } from '../../services/api'
import { useSettings } from '../../context/SettingsContext'

const AnnouncementBar = () => {
  const [announcements, setAnnouncements] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [dismissed, setDismissed] = useState(false)
  const { settings } = useSettings()

  useEffect(() => {
    const fetchAnnouncements = async () => {
      const { data, success } = await announcementsApi.getActive()
      if (success && data && data.length > 0) {
        setAnnouncements(data)
      }
    }
    fetchAnnouncements()
  }, [])

  useEffect(() => {
    if (announcements.length <= 1) return

    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % announcements.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [announcements.length])

  const getAnnouncementIcon = (type) => {
    switch (type) {
      case 'shipping': return <Truck className="w-4 h-4 flex-shrink-0" />
      case 'sale': return <Tag className="w-4 h-4 flex-shrink-0" />
      case 'custom': return <Sparkles className="w-4 h-4 flex-shrink-0" />
      default: return <RotateCcw className="w-4 h-4 flex-shrink-0" />
    }
  }

  if (dismissed || announcements.length === 0) return null

  const currentAnnouncement = announcements[currentIndex]

  return (
    <div
      className="bg-primary text-accent"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="container-custom flex items-center justify-between px-4 py-2">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {getAnnouncementIcon(currentAnnouncement.type)}
          <p className="text-sm font-medium truncate">
            {currentAnnouncement.message}
          </p>
          {currentAnnouncement.link_url && currentAnnouncement.link_text && (
            <a
              href={currentAnnouncement.link_url}
              className="text-xs font-medium underline hover:text-secondary transition-colors whitespace-nowrap"
            >
              {currentAnnouncement.link_text}
            </a>
          )}
        </div>

        {/* Navigation dots */}
        {announcements.length > 1 && (
          <div className="flex items-center gap-1 ml-4">
            {announcements.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-1.5 h-1.5 rounded-full transition-colors ${
                  index === currentIndex ? 'bg-accent' : 'bg-accent/50'
                }`}
                aria-label={`Go to announcement ${index + 1}`}
              />
            ))}
          </div>
        )}

        {/* Dismiss button */}
        <button
          onClick={() => setDismissed(true)}
          className="ml-4 p-1 text-accent/70 hover:text-accent transition-colors"
          aria-label="Dismiss announcement"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

export default AnnouncementBar