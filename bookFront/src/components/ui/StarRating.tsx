import { useState } from 'react'
import { Star } from 'lucide-react'
import { clsx } from 'clsx'

interface StarRatingProps {
  value: number
  onChange?: (value: number) => void
  readOnly?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function StarRating({ value, onChange, readOnly = false, size = 'md' }: StarRatingProps) {
  const [hoverValue, setHoverValue] = useState(0)

  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  }

  const handleClick = (rating: number) => {
    if (!readOnly && onChange) {
      onChange(rating)
    }
  }

  const handleMouseEnter = (rating: number) => {
    if (!readOnly) {
      setHoverValue(rating)
    }
  }

  const handleMouseLeave = () => {
    if (!readOnly) {
      setHoverValue(0)
    }
  }

  const displayValue = hoverValue || value

  return (
    <div className="inline-flex gap-0.5" onMouseLeave={handleMouseLeave}>
      {[1, 2, 3, 4, 5].map(rating => (
        <button
          key={rating}
          type="button"
          disabled={readOnly}
          onClick={() => handleClick(rating)}
          onMouseEnter={() => handleMouseEnter(rating)}
          className={clsx(
            'transition-colors duration-150',
            readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110'
          )}
          aria-label={`${rating} estrellas`}
        >
          <Star
            className={clsx(
              sizes[size],
              displayValue >= rating
                ? 'fill-warning text-warning'
                : 'fill-transparent text-ink-muted'
            )}
          />
        </button>
      ))}
    </div>
  )
}
