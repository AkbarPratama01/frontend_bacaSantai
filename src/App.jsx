import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import { useState } from 'react'
import Library from './pages/Library'
import Reader from './pages/Reader'
import Favorites from './pages/Favorites'
import History from './pages/History'
import Upload from './pages/Upload'
import './App.css'

function App() {
  const [user, setUser] = useState(null)

  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <div className="nav-brand">
            <h2>📚 BukuSantai</h2>
          </div>
          <div className="nav-links">
            <Link to="/">Library</Link>
            <Link to="/favorites">Favorites</Link>
            <Link to="/history">History</Link>
            <Link to="/upload">Upload</Link>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Library />} />
            <Route path="/reader/:id" element={<Reader />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/history" element={<History />} />
            <Route path="/upload" element={<Upload />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
