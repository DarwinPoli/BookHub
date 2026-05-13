import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

api.interceptors.response.use(
  res => res,
  err => {
    const msg = err.response?.data?.detail || 'Error de conexión con el servidor'
    console.error('[API Error]', msg)
    return Promise.reject(err)
  }
)

export default api