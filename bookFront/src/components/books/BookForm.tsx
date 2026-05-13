import { useState, useEffect } from 'react'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Button } from '../ui/Button'
import type { BookCreate } from '../../services/booksService'

interface BookFormData {
  title: string
  author: string
  genre: string
  total_pages: number
  cover_url: string
  status: string
  start_date: string
  finish_date: string
}

interface BookFormProps {
  initialData?: Partial<BookFormData>
  onSubmit: (data: BookCreate) => Promise<void>
  onCancel: () => void
  loading?: boolean
}

/** El API (Pydantic) no acepta "" en fechas opcionales; hay que omitirlas. */
function formToBookPayload(form: BookFormData): BookCreate {
  const status = form.status as BookCreate['status']
  return {
    title: form.title.trim(),
    author: form.author.trim(),
    total_pages: Number(form.total_pages),
    status,
    ...(form.genre.trim() ? { genre: form.genre.trim() } : {}),
    ...(form.cover_url.trim() ? { cover_url: form.cover_url.trim() } : {}),
    ...(form.start_date ? { start_date: form.start_date } : {}),
    ...(form.finish_date ? { finish_date: form.finish_date } : {}),
  }
}

const GENRE_SUGGESTIONS = [
  'Ficción', 'No ficción', 'Técnico', 'Historia', 'Biografía', 'Poesía', 'Otro'
]

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pendiente' },
  { value: 'reading', label: 'Leyendo' },
  { value: 'finished', label: 'Terminado' },
  { value: 'abandoned', label: 'Abandonado' },
]

export function BookForm({ initialData, onSubmit, onCancel, loading }: BookFormProps) {
  const [form, setForm] = useState<BookFormData>({
    title: '',
    author: '',
    genre: '',
    total_pages: 0,
    cover_url: '',
    status: 'pending',
    start_date: '',
    finish_date: '',
    ...initialData,
  })
  const [errors, setErrors] = useState<Partial<Record<keyof BookFormData, string>>>({})
  const [showImagePreview, setShowImagePreview] = useState(false)

  useEffect(() => {
    if (initialData) {
      setForm({ ...form, ...initialData })
    }
  }, [initialData])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setForm(prev => ({
      ...prev,
      [name]:
        name === 'total_pages'
          ? value === ''
            ? 0
            : parseInt(value, 10) || 0
          : value,
    }))
    if (name === 'cover_url') {
      setShowImagePreview(!!value)
    }
  }

  const validate = () => {
    const newErrors: Partial<Record<keyof BookFormData, string>> = {}
    if (!form.title.trim()) newErrors.title = 'El título es requerido'
    if (!form.author.trim()) newErrors.author = 'El autor es requerido'
    if (!form.total_pages || form.total_pages < 1) newErrors.total_pages = 'Debe tener al menos 1 página'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    await onSubmit(formToBookPayload(form))
  }

  const showStartDate = form.status !== 'pending'
  const showFinishDate = form.status === 'finished'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Título *"
        name="title"
        value={form.title}
        onChange={handleChange}
        error={errors.title}
        placeholder="El Quijote de la Mancha"
      />

      <Input
        label="Autor *"
        name="author"
        value={form.author}
        onChange={handleChange}
        error={errors.author}
        placeholder="Miguel de Cervantes"
      />

      <Input
        label="Género"
        name="genre"
        value={form.genre}
        onChange={handleChange}
        list="genre-suggestions"
        placeholder="Ficción, Historia, Biografía..."
      />
      <datalist id="genre-suggestions">
        {GENRE_SUGGESTIONS.map(g => (
          <option key={g} value={g} />
        ))}
      </datalist>

      <Input
        label="Total de páginas *"
        name="total_pages"
        type="number"
        min={1}
        value={form.total_pages || ''}
        onChange={handleChange}
        error={errors.total_pages}
      />

      <Input
        label="URL de portada"
        name="cover_url"
        type="url"
        value={form.cover_url}
        onChange={handleChange}
        placeholder="https://example.com/cover.jpg"
      />

      {showImagePreview && form.cover_url && (
        <div className="mt-2">
          <img
            src={form.cover_url}
            alt="Preview"
            className="w-24 h-32 object-cover rounded border border-border"
            onError={() => setShowImagePreview(false)}
          />
        </div>
      )}

      <Select
        label="Estado"
        name="status"
        value={form.status}
        onChange={handleChange}
        options={STATUS_OPTIONS}
      />

      {showStartDate && (
        <Input
          label="Fecha de inicio"
          name="start_date"
          type="date"
          value={form.start_date}
          onChange={handleChange}
        />
      )}

      {showFinishDate && (
        <Input
          label="Fecha de fin"
          name="finish_date"
          type="date"
          value={form.finish_date}
          onChange={handleChange}
        />
      )}

      <div className="flex gap-3 pt-4">
        <Button type="submit" loading={loading}>
          Guardar
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}