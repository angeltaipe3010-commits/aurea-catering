import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

/** Tonos semánticos, no colores. Coincide con `tono` en lib/constants.ts. */
export type TonoBadge = 'neutro' | 'marca' | 'acento' | 'exito' | 'aviso' | 'peligro'

/**
 * - `suave`      relleno tenue. El caballo de batalla: tablas, listas, formularios.
 * - `superficie` chip opaco con el color en el texto. Para ir encima de una
 *                fotografía, donde un relleno tenue se mezcla con la imagen y
 *                deja de leerse.
 */
export type VarianteBadge = 'suave' | 'superficie'

const SUAVE: Record<TonoBadge, string> = {
  neutro: 'bg-bg-subtle text-fg-muted',
  marca: 'bg-brand-soft text-brand-soft-fg',
  acento: 'bg-accent-soft text-accent-soft-fg',
  exito: 'bg-success-soft text-success-soft-fg',
  aviso: 'bg-warning-soft text-warning-soft-fg',
  peligro: 'bg-danger-soft text-danger-soft-fg',
}

const SUPERFICIE: Record<TonoBadge, string> = {
  neutro: 'text-fg-muted',
  marca: 'text-brand',
  acento: 'text-accent',
  exito: 'text-success',
  aviso: 'text-warning',
  peligro: 'text-danger',
}

/** Color del punto en la variante superficie, donde el texto ya lleva el tono. */
const PUNTO: Record<TonoBadge, string> = {
  neutro: 'bg-fg-subtle',
  marca: 'bg-brand',
  acento: 'bg-accent',
  exito: 'bg-success',
  aviso: 'bg-warning',
  peligro: 'bg-danger',
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tono?: TonoBadge
  variante?: VarianteBadge
  /** Añade un punto de color; útil para estados en tablas densas. */
  conPunto?: boolean
}

export function Badge({
  tono = 'neutro',
  variante = 'suave',
  conPunto = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        // Micro-etiqueta editorial: versalitas espaciadas en cuerpo pequeño.
        // El espaciado es lo que la separa de la píldora pastel genérica; sin
        // él, en mayúsculas y a 11px, el texto se apelmaza.
        // rounded-xs (6px) y no más: sobre un chip de ~23px de alto, un radio
        // mayor lo devuelve a la forma de píldora que se quería evitar.
        'inline-flex items-center gap-1.5 rounded-xs px-2.5 py-1.5',
        'text-[0.6875rem] leading-none font-semibold tracking-[0.07em] whitespace-nowrap uppercase',
        variante === 'suave'
          ? SUAVE[tono]
          : cn('bg-surface shadow-sm ring-1 ring-line', SUPERFICIE[tono]),
        className,
      )}
      {...props}
    >
      {conPunto && (
        <span
          aria-hidden
          className={cn(
            'size-1.5 shrink-0 rounded-full',
            variante === 'suave' ? 'bg-current opacity-60' : PUNTO[tono],
          )}
        />
      )}
      {children}
    </span>
  )
}
