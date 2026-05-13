import { clsx } from 'clsx'
import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger' | 'soft'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  children: ReactNode
}

const sizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-2.5 text-base',
}

export function Button({ variant = 'primary', size = 'md', loading, disabled, children, className, ...props }: ButtonProps) {
  const variants = {
    primary: 'bg-accent text-white hover:bg-accent-dark font-semibold shadow-sm shadow-accent/20',
    ghost: 'border border-border text-ink-primary hover:border-accent hover:text-accent bg-white',
    soft: 'bg-accent/10 text-accent hover:bg-accent/15 font-medium',
    danger: 'bg-white border border-danger text-danger hover:bg-danger-soft hover:border-danger',
  }

  return (
    <button
      disabled={disabled || loading}
      className={clsx(
        'rounded-lg transition-all duration-200 inline-flex items-center justify-center gap-2 cursor-pointer',
        variants[variant],
        sizes[size],
        (disabled || loading) && 'opacity-50 cursor-not-allowed',
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  )
}
