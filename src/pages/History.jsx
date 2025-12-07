import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { historyService } from '../services/api'

export default function History() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    loadHistory()
  }, [])

  const loadHistory = async () => {
    try {
      const response = await historyService.getAll()
      setHistory(response.data)
    } catch (error) {
      console.error('Error loading history:', error)
    } finally {
      setLoading(false)
    }
  }

  const clearHistory = async () => {
    if (window.confirm('Are you sure you want to clear all reading history?')) {
      try {
        await historyService.clear()
        setHistory([])
      } catch (error) {
        console.error('Error clearing history:', error)
      }
    }
  }

  if (loading) {
    return <div className="loading">Loading history...</div>
  }

  if (history.length === 0) {
    return (
      <div className="empty-state">
        <h3>No reading history</h3>
        <p>Start reading to see your history here!</p>
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="page-title" style={{ margin: 0 }}>Reading History</h1>
        <button className="btn btn-secondary" onClick={clearHistory}>
          Clear History
        </button>
      </div>
      
      <div className="ebook-grid">
        {history.map((item) => (
          <div
            key={item.id}
            className="ebook-card"
            onClick={() => navigate(`/reader/${item.ebook.id}`)}
          >
            <div className="ebook-cover">
              {item.ebook.cover_image ? (
                <img
                  src={`http://localhost:8000/storage/${item.ebook.cover_image}`}
                  alt={item.ebook.title}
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
              <div className="ebook-title">{item.ebook.title}</div>
              <div className="ebook-author">{item.ebook.author || 'Unknown Author'}</div>
              <div className="ebook-progress">
                Read {new Date(item.read_at).toLocaleDateString()}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
