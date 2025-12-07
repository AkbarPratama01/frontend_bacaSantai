import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ebookService } from '../services/api'

export default function Library() {
  const [ebooks, setEbooks] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    loadEbooks()
  }, [])

  const loadEbooks = async () => {
    try {
      const response = await ebookService.getAll()
      setEbooks(response.data)
    } catch (error) {
      console.error('Error loading ebooks:', error)
    } finally {
      setLoading(false)
    }
  }

  const openReader = (id) => {
    navigate(`/reader/${id}`)
  }

  if (loading) {
    return <div className="loading">Loading ebooks...</div>
  }

  if (ebooks.length === 0) {
    return (
      <div className="empty-state">
        <h3>No ebooks in your library</h3>
        <p>Upload your first ebook to get started!</p>
        <button className="btn" onClick={() => navigate('/upload')}>
          Upload Ebook
        </button>
      </div>
    )
  }

  return (
    <div>
      <h1 className="page-title">My Library</h1>
      <div className="ebook-grid">
        {ebooks.map((ebook) => (
          <div
            key={ebook.id}
            className="ebook-card"
            onClick={() => openReader(ebook.id)}
          >
            <div className="ebook-cover">
              {ebook.cover_image ? (
                <img
                  src={`http://localhost:8000/storage/${ebook.cover_image}`}
                  alt={ebook.title}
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
              <div className="ebook-title">{ebook.title}</div>
              <div className="ebook-author">{ebook.author || 'Unknown Author'}</div>
              <div className="ebook-progress">{ebook.format?.toUpperCase()}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
