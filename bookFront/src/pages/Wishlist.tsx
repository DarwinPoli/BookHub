import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Star } from 'lucide-react'
import { useWishlist } from '../hooks/useWishlist'
import { WishlistCard } from '../components/wishlist/WishlistCard'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { EmptyState } from '../components/ui/EmptyState'
import { Spinner } from '../components/ui/Spinner'
import { WishlistForm } from '../components/wishlist/WishlistForm'

type Priority = 'all' | 'high' | 'medium' | 'low'

export default function Wishlist() {
  const navigate = useNavigate()
  const { items, loading, addItem, editItem, removeItem, moveItemToLibrary } = useWishlist()
  const [priorityFilter, setPriorityFilter] = useState<Priority>('all')
  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState<any>(null)

  const filteredItems = priorityFilter === 'all'
    ? items
    : items.filter(item => item.priority === priorityFilter)

  const handleSubmit = async (data: any) => {
    if (editingItem) {
      await editItem(editingItem.id, data)
    } else {
      await addItem(data)
    }
    setShowForm(false)
    setEditingItem(null)
  }

  const handleEdit = (item: any) => {
    setEditingItem(item)
    setShowForm(true)
  }

  const handleMove = async (id: number) => {
    const book = await moveItemToLibrary(id)
    navigate(`/books/${book.id}`)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink-primary">Lista de Deseos</h1>
          <p className="text-ink-secondary text-sm font-medium">{items.length} libros en tu lista</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4 mr-1" />
          Agregar libro deseado
        </Button>
      </div>

      <div className="flex gap-2 border-b border-border pb-4 overflow-x-auto">
        {(['all', 'high', 'medium', 'low'] as Priority[]).map(p => (
          <button
            key={p}
            onClick={() => setPriorityFilter(p)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
              priorityFilter === p
                ? 'bg-accent text-white shadow-sm'
                : 'text-ink-secondary hover:text-ink-primary hover:bg-surface-hover'
            }`}
          >
            {p === 'all' ? 'Todos' : p === 'high' ? 'Alta' : p === 'medium' ? 'Media' : 'Baja'}
          </button>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <EmptyState
          icon={Star}
          title={priorityFilter === 'all' ? 'Tu lista de deseos está vacía' : 'No hay libros con esta prioridad'}
          description={priorityFilter === 'all'
            ? 'Agrega libros que te gustaría leer en el futuro.'
            : 'Intenta filtrar por otra prioridad.'}
          actionLabel={priorityFilter === 'all' ? 'Agregar libro' : undefined}
          onAction={priorityFilter === 'all' ? () => setShowForm(true) : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map(item => (
            <WishlistCard
              key={item.id}
              item={item}
              onEdit={handleEdit}
              onDelete={removeItem}
              onMoveToLibrary={handleMove}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingItem(null); }}
        title={editingItem ? 'Editar libro deseado' : 'Agregar a la lista de deseos'}
      >
        <WishlistForm
          initialData={editingItem || undefined}
          onSubmit={handleSubmit}
          onClose={() => { setShowForm(false); setEditingItem(null); }}
        />
      </Modal>
    </div>
  )
}
