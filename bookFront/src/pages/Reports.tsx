import { useState } from 'react'
import { Code, EyeOff } from 'lucide-react'
import { useReports } from '../hooks/useReports'
import { StatsPanel } from '../components/reports/StatsPanel'
import { XmlTreeViewer } from '../components/reports/XmlTreeViewer'
import { Spinner } from '../components/ui/Spinner'

export default function Reports() {
  const { stats, xmlString, loading, triggerDownload } = useReports()
  const [showRawXml, setShowRawXml] = useState(false)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink-primary mb-1">Informes y Estadísticas</h1>
        <p className="text-ink-secondary font-medium">
          Visualiza el resumen de tu biblioteca y descarga tu XML completo.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="space-y-6">
          {stats && (
            <StatsPanel stats={stats} onDownloadXml={triggerDownload} />
          )}
        </div>

        <div className="space-y-6">
          <XmlTreeViewer xmlString={xmlString} loading={loading} />

          <button
            onClick={() => setShowRawXml(!showRawXml)}
            className="w-full flex items-center justify-center gap-2 bg-white hover:bg-surface-hover border border-border py-3 rounded-xl transition-all text-ink-secondary hover:text-ink-primary font-medium shadow-sm"
          >
            {showRawXml ? <EyeOff className="w-5 h-5" /> : <Code className="w-5 h-5" />}
            {showRawXml ? 'Ocultar' : 'Ver'} XML raw
          </button>

          {showRawXml && xmlString && (
            <div className="bg-white border border-border rounded-2xl p-4 shadow-sm">
              <pre className="text-xs text-ink-secondary font-mono overflow-x-auto whitespace-pre-wrap max-h-96 overflow-y-auto">
                {xmlString}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
