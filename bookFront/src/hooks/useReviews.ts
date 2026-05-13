import { useState, useEffect, useCallback } from 'react'
import { getReview, createReview, updateReview, deleteReview } from '../services/reviewsService'

export function useReviews(bookId: number) {
  const [review, setReview] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchReview = useCallback(async () => {
    try {
      setLoading(true)
      const res = await getReview(bookId)
      setReview(res.data)
    } catch (err: any) {
      if (err.response?.status === 404) {
        setReview(null)
      } else {
        setError(err.response?.data?.detail || 'Error al cargar reseña')
      }
    } finally {
      setLoading(false)
    }
  }, [bookId])

  useEffect(() => { fetchReview() }, [fetchReview])

  const saveReview = async (data: { rating: number; review_text: string }) => {
    if (review) {
      const res = await updateReview(bookId, data)
      setReview(res.data)
      return res.data
    } else {
      const res = await createReview(bookId, data)
      setReview(res.data)
      return res.data
    }
  }

  const removeReview = async () => {
    await deleteReview(bookId)
    setReview(null)
  }

  return { review, loading, error, refetch: fetchReview, saveReview, removeReview }
}