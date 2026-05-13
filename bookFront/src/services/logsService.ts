import api from '../api/axios'

export interface LogCreate {
  log_date: string
  pages_read: number
  session_note?: string
}

export interface LogUpdate extends Partial<LogCreate> {}

export const getLogs = (bookId: number) => api.get(`/books/${bookId}/logs`)
export const createLog = (bookId: number, data: LogCreate) => api.post(`/books/${bookId}/logs`, data)
export const updateLog = (logId: number, data: LogUpdate) => api.put(`/logs/${logId}`, data)
export const deleteLog = (logId: number) => api.delete(`/logs/${logId}`)