import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

/**
 * Marcador de carga. Reserva el espacio final del contenido para que la página
 * no salte cuando llegan los datos de Supabase.
 */
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden
      className={cn('animate-pulse rounded-md bg-bg-subtle', className)}
      {...props}
    />
  )
}
