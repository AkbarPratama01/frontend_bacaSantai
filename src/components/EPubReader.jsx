import { useState, useEffect, useRef } from 'react'
import ePub from 'epubjs'

export default function EPubReader({ fileUrl, initialLocation, onProgress }) {
  const viewerRef = useRef(null)
  const [book, setBook] = useState(null)
  const [rendition, setRendition] = useState(null)
  const [currentLocation, setCurrentLocation] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadEpub()
    return () => {
      if (rendition) {
        rendition.destroy()
      }
    }
  }, [fileUrl])

  const loadEpub = async () => {
    try {
      const newBook = ePub(fileUrl)
      setBook(newBook)

      const newRendition = newBook.renderTo(viewerRef.current, {
        width: '100%',
        height: '100%',
        spread: 'none',
      })

      setRendition(newRendition)

      // Display book
      if (initialLocation) {
        await newRendition.display(initialLocation)
      } else {
        await newRendition.display()
      }

      // Track location changes
      newRendition.on('relocated', (location) => {
        setCurrentLocation(location.start.cfi)
        
        // Calculate percentage
        const percentage = (location.start.percentage || 0) * 100
        const currentPage = location.start.displayed.page || 0
        
        if (onProgress) {
          onProgress(currentPage, percentage, location.start.cfi)
        }
      })

      setLoading(false)
    } catch (error) {
      console.error('Error loading EPUB:', error)
      setLoading(false)
    }
  }

  const nextPage = () => {
    if (rendition) {
      rendition.next()
    }
  }

  const prevPage = () => {
    if (rendition) {
      rendition.prev()
    }
  }

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>Loading EPUB...</div>
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ 
        padding: '1rem', 
        display: 'flex', 
        justifyContent: 'center', 
        gap: '1rem',
        backgroundColor: '#f5f5f5'
      }}>
        <button
          onClick={prevPage}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#646cff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Previous
        </button>
        <button
          onClick={nextPage}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#646cff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Next
        </button>
      </div>
      <div
        ref={viewerRef}
        style={{
          flex: 1,
          overflow: 'hidden',
          backgroundColor: 'white',
        }}
      />
    </div>
  )
}
