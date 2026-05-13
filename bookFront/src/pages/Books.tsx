import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, SlidersHorizontal } from 'lucide-react'
import { useBooks } from '../hooks/useBooks'
import { BookCard } from '../components/books/BookCard'
import { Button } from '../components/ui/Button'
import { Select } from '../components/ui/Select'
import { Spinner } from '../components/ui/Spinner'
import { EmptyState } from '../components/ui/EmptyState'

const STATUS_OPTIONS = [
  { value: '', label: 'Todos los estados' },
  { value: 'reading', label: 'Leyendo' },
  { value: 'finished', label: 'Terminado' },
  { value: 'abandoned', label: 'Abandonado' },
  { value: 'pending', label: 'Pendiente' },
]

export default function Books() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [genreFilter, setGenreFilter] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [filters, setFilters] = useState({})
  const [showFilters, setShowFilters] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const { books, loading, error, refetch, removeBook } = useBooks(filters)

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(search)
    }, 300)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [search])

  useEffect(() => {
    const newFilters: any = {}
    if (debouncedSearch) newFilters.search = debouncedSearch
    if (statusFilter) newFilters.status = statusFilter
    if (genreFilter) newFilters.genre = genreFilter
    setFilters(newFilters)
  }, [debouncedSearch, statusFilter, genreFilter])

  const genres = [...new Set(books.map(b => b.genre).filter(Boolean))] as string[]

  const handleDelete = async (id: number) => {
    await removeBook(id)
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="text-danger mb-4 font-medium">{error}</p>
        <Button onClick={refetch}>Reintentar</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toolbar */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-muted pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar por título o autor..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-white border border-border text-ink-primary pl-10 pr-4 py-2.5 rounded-xl text-sm font-medium placeholder:text-ink-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-white text-ink-primary text-sm font-medium hover:border-accent transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filtros
            </button>
            <Link to="/books/new">
              <Button>
                <Plus className="w-4 h-4 mr-1" />
                Agregar
              </Button>
            </Link>
          </div>
        </div>

        {/* Filters row */}
        {showFilters && (
          <div className="flex flex-col sm:flex-row gap-3 animate-slide-up">
            <Select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              options={STATUS_OPTIONS}
              className="w-full sm:w-48"
            />
            {genres.length > 0 && (
              <Select
                value={genreFilter}
                onChange={e => setGenreFilter(e.target.value)}
                options={[
                  { value: '', label: 'Todos los géneros' },
                  ...genres.map(g => ({ value: g, label: g }))
                ]}
                className="w-full sm:w-48"
              />
            )}
          </div>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : books.length === 0 ? (
        <EmptyState
          icon={Search}
          title={search || statusFilter || genreFilter ? 'No se encontraron libros' : 'Tu biblioteca está vacía'}
          description={search || statusFilter || genreFilter
            ? 'Intenta con otros filtros de búsqueda'
            : 'Empieza agregando tu primer libro para registrar tu progreso de lectura.'
          }
          actionLabel={!search && !statusFilter && !genreFilter ? 'Agregar libro' : undefined}
          onAction={!search && !statusFilter && !genreFilter ? () => window.location.href = '/books/new' : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {books.map(book => (
            <BookCard key={book.id} book={book} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  )
}
