import { useState } from 'react'
import { StarRating } from '../ui/StarRating'
import { Textarea } from '../ui/Textarea'
import { Button } from '../ui/Button'

interface ReviewFormData {
  rating: number
  review_text: string
}

interface ReviewFormProps {
  initialData?: Partial<ReviewFormData>
  onSubmit: (data: ReviewFormData) => Promise<void>
  onCancel?: () => void
}

export function ReviewForm({ initialData, onSubmit, onCancel }: ReviewFormProps) {
  const [rating, setRating] = useState(initialData?.rating || 0)
  const [reviewText, setReviewText] = useState(initialData?.review_text || '')
  const [errors, setErrors] = useState<{ rating?: string; review_text?: string }>({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const newErrors: { rating?: string; review_text?: string } = {}
    if (rating < 1) newErrors.rating = 'La calificación es requerida'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await onSubmit({ rating, review_text: reviewText })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm font-medium text-ink-secondary block mb-2">Calificación *</label>
        <StarRating value={rating} onChange={setRating} size="lg" />
        {errors.rating && <span className="text-xs text-danger font-medium">{errors.rating}</span>}
      </div>

      <Textarea
        label="Reseña"
        value={reviewText}
        onChange={e => setReviewText(e.target.value)}
        placeholder="Escribe tu reseña sobre el libro..."
        className="min-h-[120px]"
      />

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading}>
          Guardar Reseña
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  )
}
