import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, BookOpen, Quote, Star, Trash2 } from 'lucide-react'
import { getBook } from '../services/booksService'
import { BookStatusBadge } from '../components/books/BookStatusBadge'
import { BookProgress } from '../components/books/BookProgress'
import { Button } from '../components/ui/Button'
import { Select } from '../components/ui/Select'
import { Spinner } from '../components/ui/Spinner'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { LogForm } from '../components/logs/LogForm'
import { LogItem } from '../components/logs/LogItem'
import { QuoteCard } from '../components/quotes/QuoteCard'
import { QuoteForm } from '../components/quotes/QuoteForm'
import { ReviewForm } from '../components/reviews/ReviewForm'
import { StarRating } from '../components/ui/StarRating'
import { useLogs } from '../hooks/useLogs'
import { useQuotes } from '../hooks/useQuotes'
import { useReviews } from '../hooks/useReviews'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

type Tab = 'sessions' | 'quotes' | 'review'

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pendiente' },
  { value: 'reading', label: 'Leyendo' },
  { value: 'finished', label: 'Terminado' },
  { value: 'abandoned', label: 'Abandonado' },
]

export default function BookDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [book, setBook] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<Tab>('sessions')
  const [showLogModal, setShowLogModal] = useState(false)
  const [showQuoteModal, setShowQuoteModal] = useState(false)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [editingQuote, setEditingQuote] = useState<any>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const bookId = Number(id)
  const { logs, addLog, removeLog } = useLogs(bookId)
  const { quotes, addQuote, editQuote, removeQuote } = useQuotes(bookId)
  const { review, saveReview, removeReview } = useReviews(bookId)

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await getBook(bookId)
        setBook(res.data)
      } catch (err) {
        navigate('/books')
      } finally {
        setLoading(false)
      }
    }
    fetchBook()
  }, [bookId, navigate])

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { updateStatus } = await import('../services/booksService')
    const res = await updateStatus(bookId, e.target.value)
    setBook((prev: any) => ({ ...prev, status: res.data.status }))
  }

  const handleDelete = async () => {
    setDeleting(true)
    const { deleteBook } = await import('../services/booksService')
    await deleteBook(bookId)
    navigate('/books')
  }

  const handleLogSubmit = async (data: any) => {
    await addLog(data)
    const res = await getBook(bookId)
    setBook(res.data)
  }

  const handleQuoteSubmit = async (data: any) => {
    if (editingQuote) {
      await editQuote(editingQuote.id, data)
    } else {
      await addQuote(data)
    }
    setEditingQuote(null)
    setShowQuoteModal(false)
  }

  const handleReviewSubmit = async (data: any) => {
    await saveReview(data)
    setShowReviewForm(false)
    const res = await getBook(bookId)
    setBook(res.data)
  }

  const handleDeleteReview = async () => {
    await removeReview()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!book) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Libro no encontrado"
        description="Este libro no existe o fue eliminado."
        actionLabel="Volver a la biblioteca"
        onAction={() => navigate('/books')}
      />
    )
  }

  const pagesRead = book.pages_read_total || 0
  const totalPages = book.total_pages || 0

  return (
    <div className="space-y-6 animate-fade-in">
      <Button variant="ghost" onClick={() => navigate('/books')} className="mb-2">
        <ArrowLeft className="w-4 h-4 mr-1" />
        Volver a la biblioteca
      </Button>

      <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="flex flex-col md:flex-row gap-6 p-5 sm:p-6">
          {/* Cover */}
          <div className="w-32 h-44 rounded-xl flex items-center justify-center flex-shrink-0 mx-auto md:mx-0 shadow-sm overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #0d948820, #14b8a620)' }}
          >
            {book.cover_url ? (
              <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
            ) : (
              <span className="font-display text-3xl font-bold text-accent-dark">
                {book.title.split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()}
              </span>
            )}
          </div>

          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink-primary leading-tight">{book.title}</h1>
              <div className="flex gap-2 ml-4">
                <Button variant="ghost" size="sm" onClick={() => navigate(`/books/${id}/edit`)} className="shrink-0">
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setShowDeleteConfirm(true)} className="shrink-0 text-danger hover:text-danger hover:border-danger">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <p className="text-lg text-ink-secondary mb-3">{book.author}</p>

            <div className="flex flex-wrap gap-2 mb-4">
              <BookStatusBadge status={book.status} />
              {book.genre && (
                <span className="text-sm text-ink-secondary border border-border px-2.5 py-0.5 rounded-md font-medium">
                  {book.genre}
                </span>
              )}
            </div>

            <div className="mb-4">
              <BookProgress pagesRead={pagesRead} totalPages={totalPages} size="lg" />
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <Select
                value={book.status}
                onChange={handleStatusChange}
                options={STATUS_OPTIONS}
                className="w-44"
              />
              <span className="text-sm text-ink-muted font-medium">
                {book.total_sessions || 0} sesiones · {book.total_quotes || 0} citas
              </span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-t border-border">
          <div className="flex border-b border-border overflow-x-auto">
            {[
              { key: 'sessions', label: 'Sesiones', icon: BookOpen, count: logs.length },
              { key: 'quotes', label: 'Citas', icon: Quote, count: quotes.length },
              { key: 'review', label: 'Reseña', icon: Star, count: undefined },
            ].map(({ key, label, icon: Icon, count }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as Tab)}
                className={`flex-1 min-w-[7rem] py-3 text-sm font-semibold transition-colors whitespace-nowrap ${
                  activeTab === key
                    ? 'text-accent border-b-2 border-accent bg-accent/5'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                <Icon className="w-4 h-4 inline mr-2" />
                {label}
                {count !== undefined && <span className="ml-1 text-xs opacity-70">({count})</span>}
              </button>
            ))}
          </div>

          <div className="p-5 sm:p-6">
            {activeTab === 'sessions' && (
              <div className="space-y-4">
                <Button onClick={() => setShowLogModal(true)}>
                  <BookOpen className="w-4 h-4 mr-1" />
                  Registrar sesión
                </Button>

                {logs.length === 0 ? (
                  <EmptyState
                    icon={BookOpen}
                    title="Sin sesiones registradas"
                    description="Registra tu primera sesión de lectura para ver tu progreso."
                  />
                ) : (
                  <div className="space-y-3">
                    {logs.map(log => (
                      <LogItem key={log.id} log={log} onDelete={removeLog} />
                    ))}
                    <div className="pt-4 border-t border-border">
                      <p className="text-sm text-ink-muted font-medium">
                        Total: <span className="text-accent font-semibold ml-1">{pagesRead.toLocaleString()} páginas</span> leídas
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'quotes' && (
              <div className="space-y-4">
                <Button onClick={() => { setEditingQuote(null); setShowQuoteModal(true); }}>
                  <Quote className="w-4 h-4 mr-1" />
                  Agregar cita
                </Button>

                {quotes.length === 0 ? (
                  <EmptyState
                    icon={Quote}
                    title="Sin citas guardadas"
                    description="Guarda tus frases favoritas y citas de este libro."
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {quotes.map(quote => (
                      <QuoteCard
                        key={quote.id}
                        quote={quote}
                        onEdit={q => { setEditingQuote(q); setShowQuoteModal(true); }}
                        onDelete={removeQuote}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'review' && (
              <div className="space-y-4">
                {review && !showReviewForm ? (
                  <div className="bg-surface rounded-2xl p-5 border border-border">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <StarRating value={review.rating} readOnly size="lg" />
                        <p className="text-sm text-ink-muted mt-2 font-medium">
                          {format(new Date(review.updated_at || review.created_at), "d 'de' MMMM yyyy", { locale: es })}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setShowReviewForm(true)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={handleDeleteReview} className="text-danger hover:text-danger hover:border-danger">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    {review.review_text && (
                      <p className="text-ink-primary italic leading-relaxed text-sm">{review.review_text}</p>
                    )}
                  </div>
                ) : showReviewForm ? (
                  <div className="bg-surface rounded-2xl p-5 border border-border">
                    <ReviewForm
                      initialData={review || undefined}
                      onSubmit={handleReviewSubmit}
                      onCancel={() => setShowReviewForm(false)}
                    />
                  </div>
                ) : (
                  <div className="bg-surface rounded-2xl p-5 border border-border">
                    <p className="text-ink-muted mb-4 font-medium">Aún no has escrito una reseña para este libro.</p>
                    <Button onClick={() => setShowReviewForm(true)}>
                      <Star className="w-4 h-4 mr-1" />
                      Escribir reseña
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal isOpen={showLogModal} onClose={() => setShowLogModal(false)} title="Registrar sesión de lectura">
        <LogForm
          bookId={bookId}
          totalPages={totalPages}
          pagesRead={pagesRead}
          onSubmit={handleLogSubmit}
          onClose={() => setShowLogModal(false)}
        />
      </Modal>

      <Modal
        isOpen={showQuoteModal}
        onClose={() => { setShowQuoteModal(false); setEditingQuote(null); }}
        title={editingQuote ? 'Editar cita' : 'Agregar cita'}
      >
        <QuoteForm
          initialData={editingQuote || undefined}
          onSubmit={handleQuoteSubmit}
          onClose={() => { setShowQuoteModal(false); setEditingQuote(null); }}
        />
      </Modal>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        itemName={book.title}
        loading={deleting}
      />
    </div>
  )
}
