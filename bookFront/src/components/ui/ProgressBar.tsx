import { clsx } from 'clsx'

interface ProgressBarProps {
  value: number
  total: number
  showLabel?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function ProgressBar({ value, total, showLabel = true, size = 'md', className }: ProgressBarProps) {
  const percentage = total > 0 ? Math.round((value / total) * 100) : 0
  const isComplete = percentage >= 100

  const heights = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-3',
  }

  return (
    <div className={clsx('flex items-center gap-3', className)}>
      <div className={clsx('flex-1 bg-bg-tertiary rounded-full overflow-hidden', heights[size])}>
        <div
          className={clsx(
            'h-full rounded-full transition-all duration-500',
            isComplete ? 'bg-success' : 'bg-accent'
          )}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-semibold text-ink-muted min-w-[2.5rem] text-right">
          {percentage}%
        </span>
      )}
    </div>
  )
}
