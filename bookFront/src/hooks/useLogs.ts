import { useState, useEffect, useCallback } from 'react'
import { getLogs, createLog, updateLog, deleteLog } from '../services/logsService'

export function useLogs(bookId: number) {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true)
      const res = await getLogs(bookId)
      setLogs(res.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error al cargar sesiones')
    } finally {
      setLoading(false)
    }
  }, [bookId])

  useEffect(() => { fetchLogs() }, [fetchLogs])

  const addLog = async (data: any) => {
    const res = await createLog(bookId, data)
    setLogs(prev => [res.data, ...prev])
    return res.data
  }

  const editLog = async (logId: number, data: any) => {
    const res = await updateLog(logId, data)
    setLogs(prev => prev.map(l => l.id === logId ? res.data : l))
    return res.data
  }

  const removeLog = async (logId: number) => {
    await deleteLog(logId)
    setLogs(prev => prev.filter(l => l.id !== logId))
  }

  return { logs, loading, error, refetch: fetchLogs, addLog, editLog, removeLog }
}