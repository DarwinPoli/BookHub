import { Badge } from '../ui/Badge'

type BookStatus = 'reading' | 'finished' | 'abandoned' | 'pending'

const statusConfig: Record<BookStatus, { variant: 'warning' | 'success' | 'danger' | 'neutral'; label: string }> = {
  reading: { variant: 'warning', label: 'Leyendo' },
  finished: { variant: 'success', label: 'Terminado' },
  abandoned: { variant: 'danger', label: 'Abandonado' },
  pending: { variant: 'neutral', label: 'Pendiente' },
}

interface BookStatusBadgeProps {
  status: BookStatus
}

export function BookStatusBadge({ status }: BookStatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.pending
  return <Badge variant={config.variant} label={config.label} />
}