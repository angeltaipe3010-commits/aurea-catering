import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Logo } from '@/components/ui/Logo'
import { Button } from '@/components/ui/Button'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { cn } from '@/lib/cn'

const ENLACES = [
  { a: '/', texto: 'Inicio' },
  { a: '/catalogo', texto: 'Paquetes' },
  { a: '/nosotros', texto: 'Nosotros' },
]

export function Header() {
  const [abierto, setAbierto] = useState(false)
  const { pathname } = useLocation()

  const claseEnlace = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-md px-3 py-2 text-sm font-medium transition-colors',
      isActive ? 'text-brand' : 'text-fg-muted hover:text-fg',
    )

  return (
    <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
      {/* Cabecera flotante, separada de los bordes: pegada al borde superior
          parece parte del navegador, y así se lee como parte de la página. */}
      <div className="panel mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-2xl px-4 py-2.5 sm:px-5">
        <Link to="/" className="rounded-md" aria-label="Aurea Catering, ir al inicio">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
          {ENLACES.map((enlace) => (
            <NavLink key={enlace.a} to={enlace.a} className={claseEnlace} end={enlace.a === '/'}>
              {enlace.texto}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden sm:inline-flex" />
          <Link to="/catalogo" className="hidden sm:inline-flex">
            <Button tamano="sm" className="rounded-full">
              Cotiza tu evento
            </Button>
          </Link>

          <button
            type="button"
            className="toque-amplio grid size-10 place-items-center rounded-md text-fg-muted md:hidden"
            aria-expanded={abierto}
            aria-controls="menu-movil"
            aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setAbierto((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              {abierto ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {abierto && (
        <div
          id="menu-movil"
          className="panel mx-auto mt-2 flex max-w-7xl flex-col gap-1 rounded-2xl p-3 md:hidden"
        >
          {ENLACES.map((enlace) => (
            <NavLink
              key={enlace.a}
              to={enlace.a}
              end={enlace.a === '/'}
              onClick={() => setAbierto(false)}
              className={({ isActive }) =>
                cn(
                  'rounded-md px-3 py-2.5 text-sm font-medium',
                  isActive ? 'bg-brand-soft text-brand-soft-fg' : 'text-fg-muted',
                )
              }
            >
              {enlace.texto}
            </NavLink>
          ))}
          <div className="mt-2 flex items-center justify-between border-t border-line pt-3">
            <ThemeToggle />
            <Link to="/catalogo" onClick={() => setAbierto(false)}>
              <Button tamano="sm" className="rounded-full">
                Cotiza tu evento
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Ancla de accesibilidad: al cambiar de ruta el foco vuelve arriba. */}
      <span key={pathname} className="sr-only" tabIndex={-1} />
    </header>
  )
}
