import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { useState } from 'react'

interface QuoteCardProps {
  quote: {
    id: number
    text: string
    page_number?: number
    context?: string
  }
  onEdit: (quote: any) => void
  onDelete: (id: number) => void
}

export function QuoteCard({ quote, onEdit, onDelete }: QuoteCardProps) {
  const [showConfirm, setShowConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    await onDelete(quote.id)
    setShowConfirm(false)
    setDeleting(false)
  }

  return (
    <>
      <div className="bg-surface rounded-2xl p-5 border border-border relative group hover:border-accent/30 transition-all duration-300 animate-slide-up">
        <div className="absolute top-4 left-4 text-4xl text-accent/20 font-display leading-none select-none">
          ❝
        </div>

        <div className="relative pl-8">
          <p className="text-base text-ink-primary italic leading-relaxed mb-3">
            {quote.text}
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="text-sm text-ink-muted font-medium">
              {quote.page_number && <span className="mr-3">pág. {quote.page_number}</span>}
              {quote.context && <span className="italic">{quote.context}</span>}
            </div>

            <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button variant="ghost" size="sm" onClick={() => onEdit(quote)}>
                <Pencil className="w-4 h-4" />
              </Button>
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
        itemName="esta cita"
        loading={deleting}
      />
    </>
  )
}
