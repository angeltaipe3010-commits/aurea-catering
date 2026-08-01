import { NavLink } from 'react-router-dom'
import { useState, type ReactNode } from 'react'
import { reiniciar } from '@/demo/almacen'
import { Logo } from '@/components/ui/Logo'
import { Badge } from '@/components/ui/Badge'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useAuth } from '@/auth/useAuth'
import { cn } from '@/lib/cn'

const iconos: Record<string, ReactNode> = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </>
  ),
  cotizaciones: (
    <>
      <path d="M8 3h8a2 2 0 0 1 2 2v14l-3-2-3 2-3-2-3 2V5a2 2 0 0 1 2-2Z" />
      <path d="M9 8h6M9 12h4" />
    </>
  ),
  paquetes: (
    <>
      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
      <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
    </>
  ),
  platos: (
    <>
      <circle cx="12" cy="13" r="7" />
      <path d="M5 6h14" />
    </>
  ),
}

const ENLACES = [
  { a: '/', texto: 'Dashboard', icono: 'dashboard', exacto: true },
  { a: '/cotizaciones', texto: 'Cotizaciones', icono: 'cotizaciones', exacto: false },
  { a: '/paquetes', texto: 'Paquetes', icono: 'paquetes', exacto: false },
  { a: '/platos', texto: 'Platos', icono: 'platos', exacto: false },
]

export function Sidebar({ onNavegar }: { onNavegar?: () => void }) {
  const { usuario, salir } = useAuth()
  const [confirmando, setConfirmando] = useState(false)

  function alRestaurar() {
    // Aquí siempre se confirma: en el panel es fácil llevar rato editando y un
    // clic accidental borraría ese trabajo.
    if (confirmando) {
      reiniciar()
      window.location.reload()
      return
    }
    setConfirmando(true)
    window.setTimeout(() => setConfirmando(false), 4000)
  }

  return (
    <div className="panel flex h-full flex-col rounded-2xl p-4">
      <div className="px-2 py-2">
        <Logo />
      </div>

      <nav className="mt-6 flex flex-col gap-1" aria-label="Secciones del panel">
        {ENLACES.map((enlace) => (
          <NavLink
            key={enlace.a}
            to={enlace.a}
            end={enlace.exacto}
            onClick={onNavegar}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand text-fg-on-brand shadow-xs'
                  : 'text-fg-muted hover:bg-bg-subtle hover:text-fg',
              )
            }
          >
            <svg
              viewBox="0 0 24 24"
              className="size-[18px] shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {iconos[enlace.icono]}
            </svg>
            {enlace.texto}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4">
        {/* La etiqueta lleva solo "Demostración": en versalitas espaciadas, una
            frase larga desbordaba la barra. El matiz va debajo, en texto
            normal, que además se lee mejor. */}
        <div className="flex flex-col gap-1.5">
          <Badge tono="aviso" conPunto className="self-start">
            Demostración
          </Badge>
          <p className="px-1 text-xs leading-snug text-fg-subtle">
            Los datos se guardan en tu navegador. Puedes crear, editar y borrar
            libremente.
          </p>
          <button
            type="button"
            onClick={alRestaurar}
            className="self-start rounded-xs px-1 text-xs font-semibold tracking-[0.06em] text-brand uppercase transition-colors hover:bg-brand-soft"
          >
            {confirmando ? '¿Seguro? Pulsa otra vez' : 'Restaurar datos'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{usuario}</p>
            <p className="text-xs text-fg-subtle">Dueño del negocio</p>
          </div>
          <ThemeToggle />
        </div>

        <button
          type="button"
          onClick={salir}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-fg-muted transition-colors hover:bg-danger-soft hover:text-danger-soft-fg"
        >
          <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
          Cerrar sesión
        </button>
      </div>
    </div>
  )
}
