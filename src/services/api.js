import axios from 'axios'

const API_URL = '/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

// Add auth token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

export const ebookService = {
  getAll: () => api.get('/ebooks'),
  getById: (id) => api.get(`/ebooks/${id}`),
  create: (formData) => api.post('/ebooks', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, formData) => api.post(`/ebooks/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/ebooks/${id}`),
  download: (id) => api.get(`/ebooks/${id}/download`, { responseType: 'blob' }),
}

export const progressService = {
  getAll: () => api.get('/reading-progress'),
  getByEbook: (ebookId) => api.get(`/ebooks/${ebookId}/progress`),
  update: (ebookId, data) => api.post(`/ebooks/${ebookId}/progress`, data),
}

export const favoriteService = {
  getAll: () => api.get('/favorites'),
  add: (ebookId) => api.post('/favorites', { ebook_id: ebookId }),
  remove: (ebookId) => api.delete(`/favorites/${ebookId}`),
  check: (ebookId) => api.get(`/favorites/${ebookId}/check`),
}

export const historyService = {
  getAll: () => api.get('/reading-history'),
  add: (ebookId) => api.post('/reading-history', { ebook_id: ebookId }),
  clear: () => api.delete('/reading-history'),
}

export default api
