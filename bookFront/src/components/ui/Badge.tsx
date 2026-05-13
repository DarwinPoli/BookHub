import { clsx } from 'clsx'

type BadgeVariant = 'success' | 'warning' | 'danger' | 'neutral' | 'high' | 'medium' | 'low'

interface BadgeProps {
  variant?: BadgeVariant
  label: string
  className?: string
}

const variantStyles: Record<BadgeVariant, string> = {
  success: 'bg-success-soft text-success border border-success/20',
  warning: 'bg-warning-soft text-warning border border-warning/20',
  danger: 'bg-danger-soft text-danger border border-danger/20',
  neutral: 'bg-surface text-ink-secondary border border-border',
  high: 'bg-danger-soft text-danger border border-danger/20',
  medium: 'bg-warning-soft text-warning border border-warning/20',
  low: 'bg-accent/10 text-accent border border-accent/20',
}

export function Badge({ variant = 'neutral', label, className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold',
        variantStyles[variant],
        className
      )}
    >
      {label}
    </span>
  )
}
