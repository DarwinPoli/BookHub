import api from '../api/axios'

export interface BookStatusUpdate {
  status: 'reading' | 'finished' | 'abandoned' | 'pending'
}

export interface BookCreate {
  title: string
  author: string
  genre?: string
  total_pages: number
  cover_url?: string
  status?: 'pending' | 'reading' | 'finished' | 'abandoned'
  start_date?: string
  finish_date?: string
}

export interface BookUpdate extends Partial<BookCreate> {}

// Barra final: el backend monta @router.post("/") en prefix "/api/books" → "/api/books/"
// Con redirect_slashes=False, "/api/books" sin barra no coincide y devuelve 404.
export const getBooks = (params?: Record<string, any>) => api.get('/books/', { params })
export const getBook = (id: number) => api.get(`/books/${id}`)
export const createBook = (data: BookCreate) => api.post('/books/', data)
export const updateBook = (id: number, data: BookUpdate) => api.put(`/books/${id}`, data)
export const deleteBook = (id: number) => api.delete(`/books/${id}`)
export const updateStatus = (id: number, status: string) => api.patch(`/books/${id}/status`, { status })