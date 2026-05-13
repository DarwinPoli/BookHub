import { useState, useEffect, useCallback } from 'react'
import { getBooks, createBook, updateBook, deleteBook, updateStatus } from '../services/booksService'
import type { BookCreate, BookUpdate } from '../services/booksService'

export interface Book {
  id: number
  title: string
  author: string
  genre?: string
  total_pages: number
  cover_url?: string
  status: 'reading' | 'finished' | 'abandoned' | 'pending'
  start_date?: string
  finish_date?: string
  pages_read_total?: number
  percentage_completed?: number
  total_sessions?: number
  total_quotes?: number
  rating?: number
  created_at: string
  updated_at: string
}

export function useBooks(filters: Record<string, any> = {}) {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchBooks = useCallback(async () => {
    try {
      setLoading(true)
      const res = await getBooks(filters)
      setBooks(res.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error al cargar libros')
    } finally {
      setLoading(false)
    }
  }, [JSON.stringify(filters)])

  useEffect(() => { fetchBooks() }, [fetchBooks])

  const addBook = async (data: BookCreate) => {
    const res = await createBook(data)
    setBooks(prev => [...prev, res.data])
    return res.data
  }

  const editBook = async (id: number, data: BookUpdate) => {
    const res = await updateBook(id, data)
    setBooks(prev => prev.map(b => b.id === id ? res.data : b))
    return res.data
  }

  const removeBook = async (id: number) => {
    await deleteBook(id)
    setBooks(prev => prev.filter(b => b.id !== id))
  }

  const changeStatus = async (id: number, status: string) => {
    const res = await updateStatus(id, status)
    setBooks(prev => prev.map(b => b.id === id ? res.data : b))
    return res.data
  }

  return { books, loading, error, refetch: fetchBooks, addBook, editBook, removeBook, changeStatus }
}