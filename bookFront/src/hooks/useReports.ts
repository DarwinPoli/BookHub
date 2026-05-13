import { useState, useEffect, useCallback } from 'react'
import { getStats, getXmlString, downloadXml } from '../services/reportsService'

export function useReports() {
  const [stats, setStats] = useState<any | null>(null)
  const [xmlString, setXmlString] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true)
      const res = await getStats()
      setStats(res.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error al cargar estadísticas')
    }
  }, [])

  const fetchXml = useCallback(async () => {
    try {
      const res = await getXmlString()
      setXmlString(res.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error al cargar XML')
    }
  }, [])

  const triggerDownload = useCallback(async () => {
    const res = await downloadXml()
    const url = URL.createObjectURL(new Blob([res.data], { type: 'application/xml' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `biblioteca_${new Date().toISOString().split('T')[0]}.xml`
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  useEffect(() => {
    Promise.all([fetchStats(), fetchXml()]).finally(() => setLoading(false))
  }, [fetchStats, fetchXml])

  return { stats, xmlString, loading, error, refetch: fetchStats, fetchXml, triggerDownload }
}