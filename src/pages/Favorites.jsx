import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { favoriteService } from '../services/api'

export default function Favorites() {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    loadFavorites()
  }, [])

  const loadFavorites = async () => {
    try {
      const response = await favoriteService.getAll()
      setFavorites(response.data)
    } catch (error) {
      console.error('Error loading favorites:', error)
    } finally {
      setLoading(false)
    }
  }

  const removeFavorite = async (ebookId) => {
    try {
      await favoriteService.remove(ebookId)
      setFavorites(favorites.filter(fav => fav.ebook_id !== ebookId))
    } catch (error) {
      console.error('Error removing favorite:', error)
    }
  }

  if (loading) {
    return <div className="loading">Loading favorites...</div>
  }

  if (favorites.length === 0) {
    return (
      <div className="empty-state">
        <h3>No favorite ebooks yet</h3>
        <p>Add ebooks to your favorites for quick access!</p>
      </div>
    )
  }

  return (
    <div>
      <h1 className="page-title">Favorite Ebooks</h1>
      <div className="ebook-grid">
        {favorites.map((favorite) => (
          <div key={favorite.id} className="ebook-card">
            <div onClick={() => navigate(`/reader/${favorite.ebook.id}`)}>
              <div className="ebook-cover">
                {favorite.ebook.cover_image ? (
                  <img
                    src={`http://localhost:8000/storage/${favorite.ebook.cover_image}`}
                    alt={favorite.ebook.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <div style={{ 
                    width: '100%', 
                    height: '100%', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    fontSize: '4rem'
                  }}>
                    📖
                  </div>
                )}
              </div>
              <div className="ebook-info">
                <div className="ebook-title">{favorite.ebook.title}</div>
                <div className="ebook-author">{favorite.ebook.author || 'Unknown Author'}</div>
              </div>
            </div>
            <button
              className="btn btn-secondary"
              style={{ margin: '0.5rem', width: 'calc(100% - 1rem)' }}
              onClick={() => removeFavorite(favorite.ebook_id)}
            >
              Remove from Favorites
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
