import { useState } from 'react'
import { Textarea } from '../ui/Textarea'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'

interface QuoteFormData {
  text: string
  page_number?: number
  context: string
}

interface QuoteFormProps {
  initialData?: Partial<QuoteFormData>
  onSubmit: (data: QuoteFormData) => Promise<void>
  onClose: () => void
}

export function QuoteForm({ initialData, onSubmit, onClose }: QuoteFormProps) {
  const [form, setForm] = useState<QuoteFormData>({
    text: '',
    page_number: undefined,
    context: '',
    ...initialData,
  })
  const [errors, setErrors] = useState<Partial<Record<keyof QuoteFormData, string>>>({})
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setForm(prev => ({
      ...prev,
      [name]: name === 'page_number' ? parseInt(value) || undefined : value,
    }))
  }

  const validate = () => {
    const newErrors: Partial<Record<keyof QuoteFormData, string>> = {}
    if (!form.text.trim()) newErrors.text = 'El texto de la cita es requerido'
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
      <Textarea
        label="Texto de la cita *"
        name="text"
        value={form.text}
        onChange={handleChange}
        error={errors.text}
        placeholder="En algún lugar de La Mancha..."
        className="min-h-[100px]"
      />

      <Input
        label="Número de página"
        name="page_number"
        type="number"
        min={1}
        value={form.page_number || ''}
        onChange={handleChange}
        error={errors.page_number}
      />

      <Textarea
        label="Contexto o reflexión"
        name="context"
        value={form.context}
        onChange={handleChange}
        placeholder="Contexto sobre esta cita o reflexión personal..."
      />

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading}>
          {initialData?.text ? 'Actualizar' : 'Agregar'}
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
