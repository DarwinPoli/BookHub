import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { BookOpen, Plus, Star, Download, TrendingUp, BookText, BarChart3 } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { useBooks } from '../hooks/useBooks'
import { useReports } from '../hooks/useReports'
import { BookStatusBadge } from '../components/books/BookStatusBadge'
import { BookProgress } from '../components/books/BookProgress'
import { Button } from '../components/ui/Button'
import { Spinner } from '../components/ui/Spinner'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { LogForm } from '../components/logs/LogForm'

function StatCard({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[8.5rem] flex-col justify-between gap-4 rounded-2xl border border-border bg-white p-5 shadow-sm ring-1 ring-stone-900/[0.04] transition-shadow hover:shadow-md sm:min-h-[9rem] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="max-w-[65%] text-[11px] font-semibold uppercase leading-snug tracking-wider text-ink-muted sm:text-xs">
          {label}
        </p>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10">
          <Icon className="h-5 w-5 text-accent" aria-hidden />
        </div>
      </div>
      <div className="font-display text-3xl font-bold tabular-nums tracking-tight text-ink-primary sm:text-4xl">
        {children}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { books, loading: booksLoading, refetch: refetchBooks } = useBooks()
  const { stats, loading: statsLoading, triggerDownload, fetchXml } = useReports()
  const [showLogModal, setShowLogModal] = useState(false)

  const readingBooks = books.filter((b) => b.status === 'reading')
  const finishedBooks = books.filter((b) => b.status === 'finished').slice(0, 3)
  const currentBook = readingBooks[0]

  const handleQuickLog = async (data: any) => {
    if (!currentBook) return
    const { createLog } = await import('../services/logsService')
    await createLog(currentBook.id, data)
    await refetchBooks()
  }

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Buenos días'
    if (hour < 18) return 'Buenas tardes'
    return 'Buenas noches'
  }

  if (booksLoading || statsLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-6xl animate-fade-in space-y-10 pt-2 sm:space-y-12 sm:pt-4">
      {/* Greeting */}
      <div className="space-y-2.5">
        <h1 className="font-display text-balance text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl">
          {greeting()}, lector
        </h1>
        <p className="text-sm font-medium capitalize text-ink-secondary sm:text-base">
          {format(new Date(), "EEEE, d 'de' MMMM", { locale: es })}
        </p>
      </div>

      {/* Stats cards — rejilla uniforme, misma altura y cabecera tipo KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-5">
        <StatCard icon={BookText} label="Total libros">
          {stats?.total_books ?? 0}
        </StatCard>
        <StatCard icon={TrendingUp} label="Páginas leídas">
          {(stats?.total_pages_read ?? 0).toLocaleString()}
        </StatCard>
        <StatCard icon={BarChart3} label="Total citas">
          {stats?.total_quotes ?? 0}
        </StatCard>
        <StatCard icon={Star} label="Calif. promedio">
          ★ {stats?.average_rating != null ? stats.average_rating.toFixed(1) : '—'}
        </StatCard>
      </div>

      {/* Current book */}
      {currentBook && (
        <div className="bg-white border border-border rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl font-semibold text-ink-primary">Libro en progreso</h2>
            <Button size="sm" onClick={() => setShowLogModal(true)}>
              <BookOpen className="w-4 h-4 mr-1" />
              Registrar sesión
            </Button>
          </div>
          <div className="flex gap-5 flex-col sm:flex-row">
            <div
              className="mx-auto flex h-36 w-24 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-sm sm:mx-0"
              style={{ background: 'linear-gradient(135deg, #0d948820, #14b8a620)' }}
            >
              {currentBook.cover_url ? (
                <img
                  src={currentBook.cover_url}
                  alt={currentBook.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-display text-2xl font-bold text-accent-dark">
                  {currentBook.title
                    .split(' ')
                    .slice(0, 2)
                    .map((w: string) => w[0])
                    .join('')
                    .toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-display text-xl font-semibold text-ink-primary mb-1 truncate">{currentBook.title}</h3>
              <p className="text-ink-secondary mb-3">{currentBook.author}</p>
              <div className="mb-4">
                <BookStatusBadge status={currentBook.status} />
              </div>
              <BookProgress
                pagesRead={currentBook.pages_read_total || 0}
                totalPages={currentBook.total_pages}
                size="lg"
              />
            </div>
          </div>
        </div>
      )}

      {/* Finished books */}
      {finishedBooks.length > 0 && (
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-primary mb-4">Terminados recientemente</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {finishedBooks.map((book) => (
              <Link key={book.id} to={`/books/${book.id}`}>
                <div className="bg-white border border-border rounded-2xl p-5 hover:border-accent/30 hover:shadow-md transition-all duration-300">
                  <h3 className="font-display text-lg font-semibold text-ink-primary leading-tight mb-1 line-clamp-2">
                    {book.title}
                  </h3>
                  <p className="text-sm text-ink-secondary mb-3">{book.author}</p>
                  <p className="text-xs text-ink-muted font-medium">
                    {book.total_pages} páginas · ★ {book.rating || '-'}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {books.length === 0 && (
        <div className="mx-auto w-full max-w-lg rounded-2xl border border-border bg-white shadow-sm ring-1 ring-stone-900/[0.04]">
          <EmptyState
            icon={BookOpen}
            title="Tu biblioteca está vacía"
            description="Empieza agregando tu primer libro para registrar tu progreso de lectura."
            actionLabel="Agregar libro"
            onAction={() => window.location.href = '/books/new'}
          />
        </div>
      )}

      {/* Quick actions */}
      <div className="rounded-2xl border border-border bg-white p-6 shadow-sm ring-1 ring-stone-900/[0.04] sm:p-7">
        <h2 className="mb-5 font-display text-lg font-semibold text-ink-primary sm:text-xl">Accesos rápidos</h2>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
          <Link to="/books/new" className="w-full shrink-0 sm:w-auto">
            <Button className="w-full justify-center sm:w-auto sm:min-w-[10.5rem]">
              <Plus className="mr-1 h-4 w-4 shrink-0" />
              Agregar libro
            </Button>
          </Link>
          <Link to="/wishlist" className="w-full shrink-0 sm:w-auto">
            <Button variant="soft" className="w-full justify-center sm:w-auto sm:min-w-[10.5rem]">
              <Star className="mr-1 h-4 w-4 shrink-0" />
              Ver wishlist
            </Button>
          </Link>
          <Button
            variant="ghost"
            className="w-full justify-center sm:w-auto sm:min-w-[10.5rem]"
            onClick={() => {
              fetchXml()
              triggerDownload()
            }}
          >
            <Download className="mr-1 h-4 w-4 shrink-0" />
            Descargar XML
          </Button>
        </div>
      </div>

      {/* Modals */}
      <Modal isOpen={showLogModal} onClose={() => setShowLogModal(false)} title="Registrar sesión de lectura">
        {currentBook && (
          <LogForm
            bookId={currentBook.id}
            totalPages={currentBook.total_pages}
            pagesRead={currentBook.pages_read_total || 0}
            onSubmit={handleQuickLog}
            onClose={() => setShowLogModal(false)}
          />
        )}
      </Modal>
    </div>
  )
}
