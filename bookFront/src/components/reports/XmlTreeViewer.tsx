import { useState, useEffect, useRef } from 'react'
import Tree from 'react-d3-tree'
import { Maximize2, Minimize2, Focus, FileCode } from 'lucide-react'

interface XmlTreeViewerProps {
  xmlString: string | null
  loading?: boolean
}

function domToTreeNode(element: Element): any {
  const name = element.tagName
  const attributes = Array.from(element.attributes)
    .map(a => `${a.name}="${a.value}"`)
    .join(' ')
  const label = attributes ? `${name} [${attributes}]` : name

  const textContent = element.children.length === 0 && element.textContent?.trim()
    ? element.textContent.trim()
    : null

  const children = Array.from(element.children).map(domToTreeNode)

  return {
    name: textContent ? `${label}: ${textContent}` : label,
    children: children.length > 0 ? children : undefined,
  }
}

export function XmlTreeViewer({ xmlString, loading }: XmlTreeViewerProps) {
  const [treeData, setTreeData] = useState<any>(null)
  const [expanded, setExpanded] = useState(true)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!xmlString) {
      setTreeData(null)
      return
    }

    try {
      const parser = new DOMParser()
      const doc = parser.parseFromString(xmlString, 'application/xml')
      const parseError = doc.querySelector('parsererror')

      if (parseError) {
        console.error('XML parse error:', parseError.textContent)
        setTreeData(null)
        return
      }

      const root = doc.documentElement
      const tree = domToTreeNode(root)
      setTreeData([tree])
    } catch (err) {
      console.error('Error parsing XML:', err)
      setTreeData(null)
    }
  }, [xmlString])

  const toggleExpand = () => setExpanded(!expanded)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96 bg-white border border-border rounded-2xl">
        <div className="text-ink-muted font-medium">Cargando árbol XML...</div>
      </div>
    )
  }

  if (!xmlString) {
    return (
      <div className="flex items-center justify-center h-96 bg-white border border-border rounded-2xl">
        <div className="flex flex-col items-center">
          <FileCode className="w-8 h-8 text-ink-muted mb-2" />
          <div className="text-ink-muted font-medium">No hay datos XML disponibles</div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h4 className="font-display text-lg font-semibold text-ink-primary">Árbol XML de tu Biblioteca</h4>
        <div className="flex gap-1">
          <button
            onClick={toggleExpand}
            className="p-2 hover:bg-surface-hover rounded-lg transition-colors"
            title={expanded ? 'Colapsar todo' : 'Expandir todo'}
          >
            {expanded ? (
              <Minimize2 className="w-4 h-4 text-ink-muted" />
            ) : (
              <Maximize2 className="w-4 h-4 text-ink-muted" />
            )}
          </button>
          <button
            onClick={() => {
              if (containerRef.current) {
                const svg = containerRef.current.querySelector('svg')
                if (svg) {
                  svg.style.transform = 'scale(1) translate(0, 0)'
                }
              }
            }}
            className="p-2 hover:bg-surface-hover rounded-lg transition-colors"
            title="Centrar"
          >
            <Focus className="w-4 h-4 text-ink-muted" />
          </button>
        </div>
      </div>

      <div ref={containerRef} className="h-[500px]">
        {treeData && (
          <Tree
            data={treeData}
            orientation="vertical"
            collapsible={true}
            depthFactor={80}
            nodeSize={{ x: 160, y: 60 }}
            transitionDuration={300}
            enableLegacyTransitions={true}
            zoomable={true}
            draggable={false}
          />
        )}
      </div>
    </div>
  )
}
