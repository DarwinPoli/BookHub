import { ProgressBar } from '../ui/ProgressBar'

interface BookProgressProps {
  pagesRead: number
  totalPages: number
  size?: 'sm' | 'md' | 'lg'
}

export function BookProgress({ pagesRead, totalPages, size = 'md' }: BookProgressProps) {
  return (
    <div className="space-y-1">
      <ProgressBar value={pagesRead} total={totalPages} size={size} />
      <p className="text-xs text-ink-secondary">
        {pagesRead} de {totalPages} páginas
      </p>
    </div>
  )
}