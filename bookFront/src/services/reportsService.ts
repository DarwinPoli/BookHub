import api from '../api/axios'

export const getStats = () => api.get('/reports/stats')
export const getXmlString = () => api.get('/reports/xml')
export const downloadXml = () => api.get('/reports/xml/download', { responseType: 'blob' })