import type { TextareaHTMLAttributes } from 'react'
import { clsx } from 'clsx'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export function Textarea({ label, error, className, id, ...props }: TextareaProps) {
  const inputId = id || props.name

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-ink-secondary">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        className={clsx(
          'bg-white border border-border text-ink-primary px-3 py-2 rounded-lg text-sm',
          'focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all duration-200',
          'placeholder:text-ink-muted resize-y min-h-[80px]',
          error && 'border-danger focus:border-danger focus:ring-danger/10',
          className
        )}
        {...props}
      />
      {error && <span className="text-xs text-danger font-medium">{error}</span>}
    </div>
  )
}
