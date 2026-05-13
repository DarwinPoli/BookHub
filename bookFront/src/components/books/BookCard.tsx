import { Link } from 'react-router-dom'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import { BookStatusBadge } from './BookStatusBadge'
import { BookProgress } from './BookProgress'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { useState } from 'react'

interface BookCardProps {
  book: {
    id: number
    title: string
    author: string
    genre?: string
    cover_url?: string
    status: string
    total_pages: number
    pages_read_total?: number
    percentage_completed?: number
  }
  onDelete: (id: number) => void
}

function BookCoverPlaceholder({ title }: { title: string }) {
  const initials = title
    .split(' ')
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase()

  return (
    <div className="w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #0d948820, #14b8a620)' }}>
      <span className="font-display text-xl font-bold text-accent-dark">{initials}</span>
    </div>
  )
}

export function BookCard({ book, onDelete }: BookCardProps) {
  const [showConfirm, setShowConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    await onDelete(book.id)
    setShowConfirm(false)
    setDeleting(false)
  }

  const pagesRead = book.pages_read_total || 0

  return (
    <>
      <div className="bg-white border border-border rounded-2xl overflow-hidden hover:shadow-lg hover:border-accent/20 transition-all duration-300 animate-slide-up">
        <div className="flex gap-4 p-4">
          <div className="w-22 h-32 flex-shrink-0 rounded-xl overflow-hidden bg-bg-tertiary shadow-sm">
            {book.cover_url ? (
              <img
                src={book.cover_url}
                alt={book.title}
                className="w-full h-full object-cover"
                onError={e => {
                  e.currentTarget.style.display = 'none'
                  e.currentTarget.nextElementSibling?.classList.remove('hidden')
                }}
              />
            ) : null}
            <div className={book.cover_url ? 'hidden' : ''}>
              <BookCoverPlaceholder title={book.title} />
            </div>
          </div>

          <div className="flex-1 min-w-0 flex flex-col">
            <h3 className="font-display text-base font-semibold text-ink-primary leading-tight mb-1 line-clamp-2">
              {book.title}
            </h3>
            <p className="text-sm text-ink-secondary mb-2">{book.author}</p>
            <div className="mb-2">
              <BookStatusBadge status={book.status as any} />
            </div>

            <div className="mb-3">
              <BookProgress pagesRead={pagesRead} totalPages={book.total_pages} size="sm" />
            </div>

            <div className="flex gap-1.5 mt-auto">
              <Link to={`/books/${book.id}`}>
                <Button variant="ghost" size="sm">
                  <Eye className="w-4 h-4" />
                </Button>
              </Link>
              <Link to={`/books/${book.id}/edit`}>
                <Button variant="ghost" size="sm">
                  <Pencil className="w-4 h-4" />
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={() => setShowConfirm(true)} className="text-danger hover:text-danger hover:border-danger">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete}
        itemName={book.title}
        loading={deleting}
      />
    </>
  )
}
