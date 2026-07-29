import type { ReactNode } from 'react'
import { useTheme } from '@/theme/useTheme'
import { cn } from '@/lib/cn'
import type { TemaResuelto } from '@/theme/theme-context'

const OPCIONES: { valor: TemaResuelto; etiqueta: string; icono: ReactNode }[] = [
  {
    valor: 'light',
    etiqueta: 'Tema claro',
    icono: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </>
    ),
  },
  {
    valor: 'dark',
    etiqueta: 'Tema oscuro',
    icono: <path d="M20 13a8 8 0 1 1-8.8-8 6.5 6.5 0 0 0 8.8 8Z" />,
  },
]

/**
 * Selector de tema, claro u oscuro.
 *
 * En la primera visita, sin elección guardada, ThemeProvider sigue la
 * preferencia del sistema operativo. Este control no expone esa tercera
 * opción: se marca el tema que está aplicado ahora mismo (`temaResuelto`), de
 * modo que en modo automático aparece activo el que realmente se está viendo.
 *
 * Contrapartida asumida: una vez elegido un tema explícito, no hay forma desde
 * la interfaz de volver a "seguir al sistema".
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { temaResuelto, setTema } = useTheme()

  return (
    <div
      role="radiogroup"
      aria-label="Tema de la interfaz"
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full border border-line bg-surface-subtle p-0.5',
        className,
      )}
    >
      {OPCIONES.map(({ valor, etiqueta, icono }) => {
        const activo = temaResuelto === valor
        return (
          <button
            key={valor}
            type="button"
            role="radio"
            aria-checked={activo}
            aria-label={etiqueta}
            title={etiqueta}
            onClick={() => setTema(valor)}
            className={cn(
              'toque-amplio grid size-8 place-items-center rounded-full transition-colors duration-150',
              activo
                ? 'bg-surface text-brand shadow-xs'
                : 'text-fg-subtle hover:text-fg',
            )}
          >
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {icono}
            </svg>
          </button>
        )
      })}
    </div>
  )
}
