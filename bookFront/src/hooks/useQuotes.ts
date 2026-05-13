import { useState, useEffect, useCallback } from 'react'
import { getQuotes, createQuote, updateQuote, deleteQuote } from '../services/quotesService'

export function useQuotes(bookId: number) {
  const [quotes, setQuotes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchQuotes = useCallback(async () => {
    try {
      setLoading(true)
      const res = await getQuotes(bookId)
      setQuotes(res.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error al cargar citas')
    } finally {
      setLoading(false)
    }
  }, [bookId])

  useEffect(() => { fetchQuotes() }, [fetchQuotes])

  const addQuote = async (data: any) => {
    const res = await createQuote(bookId, data)
    setQuotes(prev => [...prev, res.data])
    return res.data
  }

  const editQuote = async (quoteId: number, data: any) => {
    const res = await updateQuote(quoteId, data)
    setQuotes(prev => prev.map(q => q.id === quoteId ? res.data : q))
    return res.data
  }

  const removeQuote = async (quoteId: number) => {
    await deleteQuote(quoteId)
    setQuotes(prev => prev.filter(q => q.id !== quoteId))
  }

  return { quotes, loading, error, refetch: fetchQuotes, addQuote, editQuote, removeQuote }
}