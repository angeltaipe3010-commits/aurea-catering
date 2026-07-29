import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Variante = 'primario' | 'secundario' | 'fantasma' | 'contorno' | 'peligro'
type Tamano = 'sm' | 'md' | 'lg'

const VARIANTES: Record<Variante, string> = {
  primario:
    'bg-brand text-fg-on-brand shadow-xs hover:bg-brand-hover active:bg-brand-active',
  secundario:
    'bg-brand-soft text-brand-soft-fg hover:bg-brand-soft/70 active:bg-brand-soft',
  contorno:
    'border border-line-strong bg-surface text-fg shadow-xs hover:bg-surface-subtle hover:border-brand/40',
  fantasma: 'text-fg-muted hover:bg-bg-subtle hover:text-fg',
  peligro:
    'bg-danger text-fg-on-danger shadow-xs hover:opacity-90 active:opacity-80',
}

const TAMANOS: Record<Tamano, string> = {
  sm: 'h-8 gap-1.5 px-3 text-[0.8125rem] rounded-md',
  md: 'h-10 gap-2 px-4 text-sm rounded-md',
  lg: 'h-12 gap-2.5 px-6 text-[0.9375rem] rounded-lg',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante
  tamano?: Tamano
  /** Muestra un indicador y bloquea el botón sin cambiar su ancho. */
  cargando?: boolean
  iconoIzq?: ReactNode
  iconoDer?: ReactNode
}

export function Button({
  variante = 'primario',
  tamano = 'md',
  cargando = false,
  iconoIzq,
  iconoDer,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      // aria-busy comunica el estado de carga; disabled solo lo impide.
      aria-busy={cargando || undefined}
      disabled={disabled || cargando}
      className={cn(
        'relative inline-flex items-center justify-center font-medium whitespace-nowrap',
        'transition-colors duration-150 ease-[var(--ease-out-soft)]',
        'disabled:pointer-events-none disabled:opacity-50',
        VARIANTES[variante],
        TAMANOS[tamano],
        className,
      )}
      {...props}
    >
      {cargando && (
        <span
          aria-hidden
          className="absolute inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {/* El contenido se mantiene en el flujo para que el botón no salte de
          tamaño al entrar en carga; solo se vuelve invisible. */}
      <span
        className={cn(
          'inline-flex items-center gap-[inherit]',
          cargando && 'invisible',
        )}
      >
        {iconoIzq}
        {children}
        {iconoDer}
      </span>
    </button>
  )
}
