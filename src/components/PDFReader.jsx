import { useState, useEffect, useRef } from 'react'
import * as pdfjsLib from 'pdfjs-dist'

// Setup worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`

export default function PDFReader({ fileUrl, initialPage = 1, onProgress }) {
  const canvasRef = useRef(null)
  const [pdf, setPdf] = useState(null)
  const [currentPage, setCurrentPage] = useState(initialPage || 1)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPDF()
  }, [fileUrl])

  useEffect(() => {
    if (pdf && currentPage) {
      renderPage(currentPage)
    }
  }, [pdf, currentPage])

  const loadPDF = async () => {
    try {
      const loadingTask = pdfjsLib.getDocument(fileUrl)
      const pdfDoc = await loadingTask.promise
      setPdf(pdfDoc)
      setTotalPages(pdfDoc.numPages)
      setLoading(false)
    } catch (error) {
      console.error('Error loading PDF:', error)
      setLoading(false)
    }
  }

  const renderPage = async (pageNum) => {
    if (!pdf) return

    try {
      const page = await pdf.getPage(pageNum)
      const canvas = canvasRef.current
      const context = canvas.getContext('2d')

      const viewport = page.getViewport({ scale: 1.5 })
      canvas.width = viewport.width
      canvas.height = viewport.height

      await page.render({
        canvasContext: context,
        viewport: viewport,
      }).promise

      // Update progress
      const percentage = (pageNum / totalPages) * 100
      if (onProgress) {
        onProgress(pageNum, percentage)
      }
    } catch (error) {
      console.error('Error rendering page:', error)
    }
  }

  const goToPage = (pageNum) => {
    if (pageNum >= 1 && pageNum <= totalPages) {
      setCurrentPage(pageNum)
    }
  }

  const nextPage = () => goToPage(currentPage + 1)
  const prevPage = () => goToPage(currentPage - 1)

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>Loading PDF...</div>
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ 
        padding: '1rem', 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center',
        gap: '1rem',
        backgroundColor: '#f5f5f5'
      }}>
        <button
          onClick={prevPage}
          disabled={currentPage <= 1}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: currentPage <= 1 ? '#ccc' : '#646cff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: currentPage <= 1 ? 'not-allowed' : 'pointer',
          }}
        >
          Previous
        </button>
        <span style={{ color: '#333' }}>
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={nextPage}
          disabled={currentPage >= totalPages}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: currentPage >= totalPages ? '#ccc' : '#646cff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer',
          }}
        >
          Next
        </button>
      </div>
      <div style={{ 
        flex: 1, 
        overflow: 'auto', 
        display: 'flex', 
        justifyContent: 'center',
        padding: '2rem',
        backgroundColor: '#525659'
      }}>
        <canvas ref={canvasRef} style={{ maxWidth: '100%', height: 'fit-content' }} />
      </div>
    </div>
  )
}
