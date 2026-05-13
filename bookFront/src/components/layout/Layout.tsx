import { Outlet } from 'react-router-dom'
import { Sidebar, DesktopSidebar } from './Sidebar'
import { Header } from './Header'

export function Layout() {
  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Sidebar móvil (overlay) */}
      <Sidebar />

      {/* Escritorio: grid alinea sidebar + columna (evita solapar fixed + padding) */}
      <div className="flex min-h-screen flex-col lg:grid lg:min-h-screen lg:grid-cols-[18rem_1fr]">
        <DesktopSidebar />
        <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:min-h-0 lg:h-full">
          <Header />
          <main className="min-h-0 flex-1 min-w-0 p-4 sm:p-6 lg:p-8 lg:pb-10">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}