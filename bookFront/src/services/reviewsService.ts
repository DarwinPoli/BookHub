import api from '../api/axios'

export interface ReviewCreate {
  rating: number
  review_text: string
}

export interface ReviewUpdate extends Partial<ReviewCreate> {}

export const getReview = (bookId: number) => api.get(`/books/${bookId}/review`)
export const createReview = (bookId: number, data: ReviewCreate) => api.post(`/books/${bookId}/review`, data)
export const updateReview = (bookId: number, data: ReviewUpdate) => api.put(`/books/${bookId}/review`, data)
export const deleteReview = (bookId: number) => api.delete(`/books/${bookId}/review`)