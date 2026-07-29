import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Logo } from '@/components/ui/Logo'

export function AdminLayout() {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const { pathname } = useLocation()

  // Cierra el cajón al cambiar de sección en móvil.
  useEffect(() => setMenuAbierto(false), [pathname])

  return (
    <>
      <div className="flex min-h-dvh bg-bg">
        {/* Barra lateral fija en escritorio */}
        <aside className="hidden w-64 shrink-0 p-4 lg:block">
          <div className="sticky top-4 h-[calc(100dvh-2rem)]">
            <Sidebar />
          </div>
        </aside>

        {/* Cajón en móvil */}
        {menuAbierto && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Cerrar menú"
              className="absolute inset-0 bg-overlay"
              onClick={() => setMenuAbierto(false)}
            />
            <div className="absolute inset-y-0 left-0 w-72 p-3">
              <Sidebar onNavegar={() => setMenuAbierto(false)} />
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="panel sticky top-0 z-30 m-4 mb-0 flex items-center gap-3 rounded-xl px-4 py-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMenuAbierto(true)}
              aria-label="Abrir menú"
              className="toque-amplio grid size-10 place-items-center rounded-md text-fg-muted"
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <Logo conTexto={false} />
            <span className="font-display text-sm font-semibold">Panel</span>
          </header>

          <main className="min-w-0 flex-1 p-4 lg:py-6 lg:pr-6 lg:pl-2">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  )
}
