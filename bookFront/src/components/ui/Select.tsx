import type { SelectHTMLAttributes } from 'react'
import { clsx } from 'clsx'

interface SelectOption {
  value: string
  label: string
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: SelectOption[]
}

export function Select({ label, error, options, className, id, ...props }: SelectProps) {
  const inputId = id || props.name

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-ink-secondary">
          {label}
        </label>
      )}
      <select
        id={inputId}
        className={clsx(
          'bg-white border border-border text-ink-primary px-3 py-2 rounded-lg text-sm',
          'focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all duration-200',
          error && 'border-danger focus:border-danger focus:ring-danger/10',
          className
        )}
        {...props}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="text-xs text-danger font-medium">{error}</span>}
    </div>
  )
}
