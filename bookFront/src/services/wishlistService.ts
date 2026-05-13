import api from '../api/axios'

export interface WishlistCreate {
  title: string
  author?: string
  priority?: 'high' | 'medium' | 'low'
  reason?: string
  source?: string
}

export interface WishlistUpdate extends Partial<WishlistCreate> {}

// Colección en "/" con prefix "/api/wishlist" → "/api/wishlist/" (redirect_slashes=False en el API)
export const getWishlist = () => api.get('/wishlist/')
export const createWishItem = (data: WishlistCreate) => api.post('/wishlist/', data)
export const updateWishItem = (id: number, data: WishlistUpdate) => api.put(`/wishlist/${id}`, data)
export const deleteWishItem = (id: number) => api.delete(`/wishlist/${id}`)
export const moveToLibrary = (id: number) => api.post(`/wishlist/${id}/move-to-library`)