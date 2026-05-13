import { useState } from 'react'
import { Input } from '../ui/Input'
import { Textarea } from '../ui/Textarea'
import { Select } from '../ui/Select'
import { Button } from '../ui/Button'

interface WishlistFormData {
  title: string
  author: string
  priority: string
  reason: string
  source: string
}

interface WishlistFormProps {
  initialData?: Partial<WishlistFormData>
  onSubmit: (data: WishlistFormData) => Promise<void>
  onClose: () => void
}

const PRIORITY_OPTIONS = [
  { value: 'high', label: 'Alta' },
  { value: 'medium', label: 'Media' },
  { value: 'low', label: 'Baja' },
]

export function WishlistForm({ initialData, onSubmit, onClose }: WishlistFormProps) {
  const [form, setForm] = useState<WishlistFormData>({
    title: '',
    author: '',
    priority: 'medium',
    reason: '',
    source: '',
    ...initialData,
  })
  const [errors, setErrors] = useState<Partial<Record<keyof WishlistFormData, string>>>({})
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const validate = () => {
    const newErrors: Partial<Record<keyof WishlistFormData, string>> = {}
    if (!form.title.trim()) newErrors.title = 'El título es requerido'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await onSubmit(form)
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Título *"
        name="title"
        value={form.title}
        onChange={handleChange}
        error={errors.title}
        placeholder="Cien años de soledad"
      />

      <Input
        label="Autor"
        name="author"
        value={form.author}
        onChange={handleChange}
        placeholder="Gabriel García Márquez"
      />

      <Select
        label="Prioridad"
        name="priority"
        value={form.priority}
        onChange={handleChange}
        options={PRIORITY_OPTIONS}
      />

      <Textarea
        label="¿Por qué quieres leerlo?"
        name="reason"
        value={form.reason}
        onChange={handleChange}
        placeholder="Clásico latinoamericano que siempre quise leer..."
      />

      <Input
        label="Fuente"
        name="source"
        value={form.source}
        onChange={handleChange}
        placeholder="Recomendado por un amigo, bestseller..."
      />

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading}>
          {initialData?.title ? 'Actualizar' : 'Agregar a la lista'}
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
