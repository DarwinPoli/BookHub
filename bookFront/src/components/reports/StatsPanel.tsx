import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Download, ChevronDown, ChevronUp, BookOpen, BarChart3, Star, Hash } from 'lucide-react'

interface StatsPanelProps {
  stats: {
    total_books: number
    total_pages_read: number
    total_quotes: number
    total_sessions: number
    books_by_status: Record<string, { count: number; percentage: number }>
    books_by_genre: Array<{ genre: string; count: number; percentage: number; total_pages: number }>
    average_rating: number
    wishlist_count: number
  }
  onDownloadXml: () => void
}

const STATUS_COLORS: Record<string, string> = {
  finished: '#059669',
  reading: '#d97706',
  abandoned: '#e11d48',
  pending: '#a8a29e',
}

const STATUS_LABELS: Record<string, string> = {
  finished: 'Terminados',
  reading: 'Leyendo',
  abandoned: 'Abandonados',
  pending: 'Pendientes',
}

const GENRE_COLORS = [
  '#0d9488', '#14b8a6', '#5eead4', '#a8a29e', '#78716c',
  '#059669', '#d97706', '#e11d48', '#2563eb', '#9333ea'
]

export function StatsPanel({ stats, onDownloadXml }: StatsPanelProps) {
  const [showGenres, setShowGenres] = useState(true)

  const statusData = Object.entries(stats.books_by_status || {})
    .filter(([, data]) => data.count > 0)
    .map(([name, data]) => ({
      name: STATUS_LABELS[name] || name,
      value: data.count,
      percentage: data.percentage,
      color: STATUS_COLORS[name] || '#a8a29e',
    }))

  const genreData = (stats.books_by_genre || []).map((g, i) => ({
    name: g.genre,
    value: g.count,
    percentage: g.percentage,
    total_pages: g.total_pages,
    color: GENRE_COLORS[i % GENRE_COLORS.length],
  }))

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-border rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
              <BookOpen className="w-4.5 h-4.5 text-accent" />
            </div>
            <p className="text-xs font-semibold text-ink-muted uppercase tracking-wider">Total Libros</p>
          </div>
          <p className="font-display text-3xl font-bold text-ink-primary">{stats.total_books}</p>
        </div>
        <div className="bg-white border border-border rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
              <Hash className="w-4.5 h-4.5 text-accent" />
            </div>
            <p className="text-xs font-semibold text-ink-muted uppercase tracking-wider">Páginas Leídas</p>
          </div>
          <p className="font-display text-3xl font-bold text-ink-primary">{stats.total_pages_read.toLocaleString()}</p>
        </div>
        <div className="bg-white border border-border rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
              <BarChart3 className="w-4.5 h-4.5 text-accent" />
            </div>
            <p className="text-xs font-semibold text-ink-muted uppercase tracking-wider">Total Citas</p>
          </div>
          <p className="font-display text-3xl font-bold text-ink-primary">{stats.total_quotes}</p>
        </div>
        <div className="bg-white border border-border rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
              <Star className="w-4.5 h-4.5 text-accent" />
            </div>
            <p className="text-xs font-semibold text-ink-muted uppercase tracking-wider">Calif. Promedio</p>
          </div>
          <p className="font-display text-3xl font-bold text-ink-primary">★ {stats.average_rating?.toFixed(1) || '-'}</p>
        </div>
      </div>

      <div className="bg-white border border-border rounded-2xl p-5 shadow-sm">
        <h4 className="font-display text-lg font-semibold text-ink-primary mb-4">Por Estado</h4>
        <div className="space-y-3">
          {statusData.length > 0 ? statusData.map(({ name, percentage, color }) => (
            <div key={name} className="flex items-center gap-3">
              <div className="w-24 text-sm text-ink-secondary font-medium">{name}</div>
              <div className="flex-1 h-2.5 bg-bg-tertiary rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${percentage}%`, backgroundColor: color }}
                />
              </div>
              <div className="w-14 text-sm text-ink-muted font-semibold text-right">{percentage}%</div>
            </div>
          )) : (
            <p className="text-sm text-ink-muted font-medium">No hay datos aún</p>
          )}
        </div>
      </div>

      <div className="bg-white border border-border rounded-2xl p-5 shadow-sm">
        <button
          onClick={() => setShowGenres(!showGenres)}
          className="flex items-center justify-between w-full mb-4">
          <h4 className="font-display text-lg font-semibold text-ink-primary">Por Género</h4>
          {showGenres ? <ChevronUp className="w-5 h-5 text-ink-muted" /> : <ChevronDown className="w-5 h-5 text-ink-muted" />}
        </button>

        {showGenres && (
          <div className="space-y-3">
            {genreData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={genreData} layout="vertical">
                    <XAxis type="number" tick={{ fill: '#a8a29e', fontSize: 12 }} />
                    <YAxis dataKey="name" type="category" tick={{ fill: '#a8a29e', fontSize: 12 }} width={80} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e7e5e4', borderRadius: '12px' }}
                      labelStyle={{ color: '#1c1917', fontWeight: 600 }}
                    />
                    <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                      {genreData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-4">
                  {genreData.map(({ name, percentage }) => (
                    <div key={name} className="flex items-center gap-3">
                      <div className="w-24 text-sm text-ink-secondary font-medium">{name}</div>
                      <div className="flex-1 h-2 bg-bg-tertiary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="w-14 text-sm text-ink-muted font-semibold text-right">{percentage}%</div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-ink-muted font-medium">No hay datos aún</p>
            )}
          </div>
        )}
      </div>

      <button
        onClick={onDownloadXml}
        className="w-full flex items-center justify-center gap-2 bg-accent hover:bg-accent-dark text-white py-3 rounded-xl font-semibold transition-colors shadow-sm shadow-accent/20"
      >
        <Download className="w-5 h-5" />
        Descargar XML
      </button>
    </div>
  )
}
