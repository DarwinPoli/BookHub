import { Badge } from '../ui/Badge'
import { BookOpen, Pencil, Trash2 } from 'lucide-react'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { useState } from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

type Priority = 'high' | 'medium' | 'low'

const priorityConfig: Record<Priority, { variant: 'high' | 'medium' | 'low'; label: string }> = {
  high: { variant: 'high', label: 'Alta Prioridad' },
  medium: { variant: 'medium', label: 'Media Prioridad' },
  low: { variant: 'low', label: 'Baja Prioridad' },
}

interface WishlistCardProps {
  item: {
    id: number
    title: string
    author?: string
    priority: string
    reason?: string
    source?: string
    added_at: string
  }
  onEdit: (item: any) => void
  onDelete: (id: number) => void
  onMoveToLibrary: (id: number) => void
}

export function WishlistCard({ item, onEdit, onDelete, onMoveToLibrary }: WishlistCardProps) {
  const [showConfirm, setShowConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [moving, setMoving] = useState(false)

  const priority = priorityConfig[item.priority as Priority] || priorityConfig.medium

  const handleMove = async () => {
    setMoving(true)
    await onMoveToLibrary(item.id)
    setMoving(false)
  }

  const handleDelete = async () => {
    setDeleting(true)
    await onDelete(item.id)
    setShowConfirm(false)
    setDeleting(false)
  }

  return (
    <>
      <div className="bg-white border border-border rounded-2xl p-5 hover:shadow-lg hover:border-accent/20 transition-all duration-300 animate-slide-up shadow-sm">
        <div className="flex items-start justify-between mb-3">
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-ink-primary leading-tight">{item.title}</h3>
            {item.author && <p className="text-sm text-ink-secondary">{item.author}</p>}
          </div>
          <Badge variant={priority.variant} label={priority.label} />
        </div>

        {item.reason && (
          <p className="text-sm text-ink-muted italic mb-3">"{item.reason}"</p>
        )}

        <div className="flex items-center justify-between text-xs text-ink-muted font-medium mb-4">
          {item.source && <span>Fuente: {item.source}</span>}
          <span>{format(new Date(item.added_at), "d 'de' MMM yyyy", { locale: es })}</span>
        </div>

        <div className="flex gap-2">
          <Button
            variant="soft"
            size="sm"
            onClick={handleMove}
            loading={moving}
            className="flex-1"
          >
            <BookOpen className="w-4 h-4 mr-1" />
            Empezar a leer
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onEdit(item)}>
            <Pencil className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setShowConfirm(true)} className="text-danger hover:text-danger hover:border-danger">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete}
        itemName={item.title}
        loading={deleting}
      />
    </>
  )
}
