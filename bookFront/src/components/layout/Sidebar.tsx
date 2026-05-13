import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Library, BookPlus, Star, FileText, Menu, X, BookMarked } from 'lucide-react'
import { useState } from 'react'
import { clsx } from 'clsx'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/books', icon: Library, label: 'Mi Biblioteca' },
  { to: '/books/new', icon: BookPlus, label: 'Agregar Libro' },
  { to: '/wishlist', icon: Star, label: 'Lista de Deseos' },
  { to: '/reports', icon: FileText, label: 'Informes XML' },
]

interface SidebarNavProps {
  onNavigate?: () => void
}

export function SidebarNav({ onNavigate }: SidebarNavProps) {
  return (
    <>
      {/* Brand */}
      <div className="shrink-0 flex items-center gap-3.5 px-5 py-6 border-b border-border">
        <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
          <BookMarked className="w-5 h-5 text-accent" />
        </div>
        <div className="min-w-0">
          <h1 className="font-display text-lg font-semibold text-ink-primary leading-snug tracking-tight">
            BookHub
          </h1>
          <p className="text-xs text-ink-muted font-medium leading-normal mt-0.5">Tu espacio de lectura</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-4 space-y-1.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-[15px] font-medium leading-snug transition-all duration-200 min-h-[2.75rem]',
                isActive
                  ? 'text-accent bg-accent/10 shadow-sm'
                  : 'text-ink-secondary hover:text-ink-primary hover:bg-surface-hover'
              )
            }
          >
            <Icon className="w-5 h-5 shrink-0 opacity-90" aria-hidden />
            <span className="break-words">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="shrink-0 px-4 py-4 border-t border-border bg-surface/50">
        <p className="text-xs text-ink-muted text-center font-medium tracking-wide">v1.0.0</p>
      </div>
    </>
  )
}

export function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="fixed top-4 left-4 z-50 lg:hidden bg-white shadow-sm border border-border p-2.5 rounded-xl"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Menú"
      >
        {mobileOpen ? <X className="w-5 h-5 text-ink-primary" /> : <Menu className="w-5 h-5 text-ink-primary" />}
      </button>

      {/* Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={clsx(
          'fixed left-0 top-0 h-full w-72 max-w-[min(100vw,18rem)] bg-white border-r border-border z-40 lg:hidden shadow-xl shadow-black/5',
          'transform transition-transform duration-300 ease-out',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full min-h-0 pt-[4.5rem]">
          <SidebarNav onNavigate={() => setMobileOpen(false)} />
        </div>
      </aside>
    </>
  )
}

export function DesktopSidebar() {
  return (
    <aside className="hidden min-h-0 w-full min-w-0 flex-col border-r border-border bg-white shadow-[4px_0_24px_-12px_rgba(28,25,23,0.12)] lg:flex lg:h-full">
      <div className="flex h-full min-h-0 flex-col">
        <SidebarNav />
      </div>
    </aside>
  )
}
