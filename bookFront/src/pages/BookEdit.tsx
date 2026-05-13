import { useNavigate, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { getBook } from '../services/booksService'
import { BookForm } from '../components/books/BookForm'
import { Button } from '../components/ui/Button'
import { Spinner } from '../components/ui/Spinner'

export default function BookEdit() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [book, setBook] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await getBook(Number(id))
        setBook(res.data)
      } catch (err) {
        navigate(`/books/${id}`)
      } finally {
        setLoading(false)
      }
    }
    fetchBook()
  }, [id, navigate])

  const handleSubmit = async (data: any) => {
    setSubmitting(true)
    try {
      const { updateBook } = await import('../services/booksService')
      await updateBook(Number(id), data)
      navigate(`/books/${id}`)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <Button variant="ghost" onClick={() => navigate(`/books/${id}`)} className="mb-6">
        <ArrowLeft className="w-4 h-4 mr-1" />
        Volver al libro
      </Button>

      <div className="bg-white border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
        <h1 className="font-display text-2xl font-bold text-ink-primary mb-6">Editar libro</h1>
        {book && (
          <BookForm
            initialData={{
              title: book.title,
              author: book.author,
              genre: book.genre || '',
              total_pages: book.total_pages,
              cover_url: book.cover_url || '',
              status: book.status,
              start_date: book.start_date || '',
              finish_date: book.finish_date || '',
            }}
            onSubmit={handleSubmit}
            onCancel={() => navigate(`/books/${id}`)}
            loading={submitting}
          />
        )}
      </div>
    </div>
  )
}
