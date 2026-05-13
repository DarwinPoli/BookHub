import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useBooks } from '../hooks/useBooks'
import { BookForm } from '../components/books/BookForm'
import { Button } from '../components/ui/Button'

export default function BookNew() {
  const navigate = useNavigate()
  const { addBook, loading } = useBooks()

  const handleSubmit = async (data: any) => {
    const book = await addBook(data)
    navigate(`/books/${book.id}`)
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <Button variant="ghost" onClick={() => navigate('/books')} className="mb-6">
        <ArrowLeft className="w-4 h-4 mr-1" />
        Volver a la biblioteca
      </Button>

      <div className="bg-white border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
        <h1 className="font-display text-2xl font-bold text-ink-primary mb-6">Agregar nuevo libro</h1>
        <BookForm
          onSubmit={handleSubmit}
          onCancel={() => navigate('/books')}
          loading={loading}
        />
      </div>
    </div>
  )
}
