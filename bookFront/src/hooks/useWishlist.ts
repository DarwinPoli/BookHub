import { useState, useEffect, useCallback } from 'react'
import { getWishlist, createWishItem, updateWishItem, deleteWishItem, moveToLibrary } from '../services/wishlistService'

export function useWishlist() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchWishlist = useCallback(async () => {
    try {
      setLoading(true)
      const res = await getWishlist()
      setItems(res.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error al cargar lista de deseos')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchWishlist() }, [fetchWishlist])

  const addItem = async (data: any) => {
    const res = await createWishItem(data)
    setItems(prev => [...prev, res.data])
    return res.data
  }

  const editItem = async (id: number, data: any) => {
    const res = await updateWishItem(id, data)
    setItems(prev => prev.map(i => i.id === id ? res.data : i))
    return res.data
  }

  const removeItem = async (id: number) => {
    await deleteWishItem(id)
    setItems(prev => prev.filter(i => i.id !== id))
  }

  const moveItemToLibrary = async (id: number) => {
    const res = await moveToLibrary(id)
    setItems(prev => prev.filter(i => i.id !== id))
    return res.data
  }

  return { items, loading, error, refetch: fetchWishlist, addItem, editItem, removeItem, moveItemToLibrary }
}