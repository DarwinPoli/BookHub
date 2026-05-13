import api from '../api/axios'

export interface QuoteCreate {
  text: string
  page_number?: number
  context?: string
}

export interface QuoteUpdate extends Partial<QuoteCreate> {}

export const getQuotes = (bookId: number) => api.get(`/books/${bookId}/quotes`)
export const createQuote = (bookId: number, data: QuoteCreate) => api.post(`/books/${bookId}/quotes`, data)
export const updateQuote = (quoteId: number, data: QuoteUpdate) => api.put(`/quotes/${quoteId}`, data)
export const deleteQuote = (quoteId: number) => api.delete(`/quotes/${quoteId}`)