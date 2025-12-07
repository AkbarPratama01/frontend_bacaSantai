import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ebookService, progressService, favoriteService, historyService } from '../services/api'
import EPubReader from '../components/EPubReader'
import PDFReader from '../components/PDFReader'

export default function Reader() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [ebook, setEbook] = useState(null)
  const [progress, setProgress] = useState({ current_page: 0, percentage: 0 })
  const [isFavorite, setIsFavorite] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadEbook()
    loadProgress()
    checkFavorite()
    addToHistory()
  }, [id])

  const loadEbook = async () => {
    try {
      const response = await ebookService.getById(id)
      setEbook(response.data)
    } catch (error) {
      console.error('Error loading ebook:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadProgress = async () => {
    try {
      const response = await progressService.getByEbook(id)
      if (response.data) {
        setProgress(response.data)
      }
    } catch (error) {
      console.error('Error loading progress:', error)
    }
  }

  const checkFavorite = async () => {
    try {
      const response = await favoriteService.check(id)
      setIsFavorite(response.data.is_favorite)
    } catch (error) {
      console.error('Error checking favorite:', error)
    }
  }

  const addToHistory = async () => {
    try {
      await historyService.add(id)
    } catch (error) {
      console.error('Error adding to history:', error)
    }
  }

  const updateProgress = async (currentPage, percentage, location = null) => {
    try {
      await progressService.update(id, {
        current_page: currentPage,
        percentage: percentage,
        current_location: location,
      })
      setProgress({ current_page: currentPage, percentage: percentage })
    } catch (error) {
      console.error('Error updating progress:', error)
    }
  }

  const toggleFavorite = async () => {
    try {
      if (isFavorite) {
        await favoriteService.remove(id)
      } else {
        await favoriteService.add(id)
      }
      setIsFavorite(!isFavorite)
    } catch (error) {
      console.error('Error toggling favorite:', error)
    }
  }

  if (loading) {
    return <div className="loading">Loading ebook...</div>
  }

  if (!ebook) {
    return <div className="empty-state">Ebook not found</div>
  }

  return (
    <div className="reader-container">
      <div className="reader-controls">
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          ← Back to Library
        </button>
        <div style={{ flex: 1, margin: '0 2rem' }}>
          <h3 style={{ margin: '0 0 0.5rem 0' }}>{ebook.title}</h3>
          <p style={{ margin: 0, color: '#888' }}>{ebook.author}</p>
        </div>
        <button
          className="btn"
          onClick={toggleFavorite}
          style={{ backgroundColor: isFavorite ? '#ff6b6b' : '#646cff' }}
        >
          {isFavorite ? '❤️ Favorited' : '🤍 Add to Favorites'}
        </button>
      </div>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress.percentage}%` }} />
      </div>
      <div style={{ textAlign: 'center', margin: '0.5rem 0', color: '#888' }}>
        Progress: {progress.percentage.toFixed(1)}%
      </div>

      <div className="reader-view">
        {ebook.format === 'pdf' ? (
          <PDFReader
            fileUrl={`http://localhost:8000/storage/${ebook.file_path}`}
            initialPage={progress.current_page}
            onProgress={updateProgress}
          />
        ) : ebook.format === 'epub' ? (
          <EPubReader
            fileUrl={`http://localhost:8000/storage/${ebook.file_path}`}
            initialLocation={progress.current_location}
            onProgress={updateProgress}
          />
        ) : (
          <div className="empty-state">
            <p>Unsupported ebook format: {ebook.format}</p>
            <button className="btn" onClick={() => navigate('/')}>
              Back to Library
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
