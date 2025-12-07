import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ebookService } from '../services/api'

export default function Upload() {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    description: '',
    total_pages: '',
    language: 'id',
  })
  const [file, setFile] = useState(null)
  const [coverImage, setCoverImage] = useState(null)
  const [uploading, setUploading] = useState(false)
  const navigate = useNavigate()

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleFileChange = (e) => {
    setFile(e.target.files[0])
  }

  const handleCoverChange = (e) => {
    setCoverImage(e.target.files[0])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!file) {
      alert('Please select an ebook file')
      return
    }

    setUploading(true)

    const data = new FormData()
    data.append('title', formData.title)
    data.append('author', formData.author)
    data.append('description', formData.description)
    data.append('total_pages', formData.total_pages)
    data.append('language', formData.language)
    data.append('file', file)
    if (coverImage) {
      data.append('cover_image', coverImage)
    }

    try {
      await ebookService.create(data)
      alert('Ebook uploaded successfully!')
      navigate('/')
    } catch (error) {
      console.error('Error uploading ebook:', error)
      alert('Failed to upload ebook. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <h1 className="page-title">Upload Ebook</h1>
      <form className="upload-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Author</label>
          <input
            type="text"
            name="author"
            value={formData.author}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-group">
          <label>Total Pages</label>
          <input
            type="number"
            name="total_pages"
            value={formData.total_pages}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-group">
          <label>Language</label>
          <input
            type="text"
            name="language"
            value={formData.language}
            onChange={handleInputChange}
            placeholder="id, en, etc"
          />
        </div>

        <div className="form-group">
          <label>Ebook File (PDF, EPUB, MOBI) *</label>
          <input
            type="file"
            accept=".pdf,.epub,.mobi"
            onChange={handleFileChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Cover Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleCoverChange}
          />
        </div>

        <button type="submit" className="btn" disabled={uploading}>
          {uploading ? 'Uploading...' : 'Upload Ebook'}
        </button>
      </form>
    </div>
  )
}
