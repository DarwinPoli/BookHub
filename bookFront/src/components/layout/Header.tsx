import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { useLocation } from 'react-router-dom'

const pageTitles: Record<string, { title: string; breadcrumb?: string }> = {
  '/': { title: 'Dashboard', breadcrumb: undefined },
  '/books': { title: 'Mi Biblioteca', breadcrumb: 'Libros' },
  '/books/new': { title: 'Nuevo Libro', breadcrumb: 'Libros' },
  '/wishlist': { title: 'Lista de Deseos', breadcrumb: undefined },
  '/reports': { title: 'Informes XML', breadcrumb: undefined },
}

export function Header() {
  const location = useLocation()
  const path = location.pathname

  let pageInfo = pageTitles[path]
  if (!pageInfo && path.startsWith('/books/') && path.endsWith('/edit')) {
    pageInfo = { title: 'Editar Libro', breadcrumb: 'Libros' }
  } else if (!pageInfo && path.startsWith('/books/') && /^\/books\/\d+$/.test(path)) {
    pageInfo = { title: 'Detalle del Libro', breadcrumb: 'Libros' }
  }

  const today = format(new Date(), "EEEE, d 'de' MMMM", { locale: es })

  return (
    <header className="shrink-0 border-b border-border bg-white/95 py-4 ps-14 pe-4 backdrop-blur-md sm:ps-6 sm:pe-6 lg:ps-8 lg:pe-8 sticky top-0 z-30">
      <div className="flex items-center justify-between">
        <div>
          {pageInfo?.breadcrumb && (
            <p className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider mb-0.5">
              {pageInfo.breadcrumb}
            </p>
          )}
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-ink-primary capitalize leading-tight">
            {pageInfo?.title || 'Página'}
          </h2>
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-sm text-ink-secondary capitalize font-medium">{today}</p>
        </div>
      </div>
    </header>
  )
}
