import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Une clases condicionales y resuelve conflictos de Tailwind, de modo que la
 * prop `className` de un componente siempre gane a su estilo por defecto.
 */
export function cn(...clases: ClassValue[]) {
  return twMerge(clsx(clases))
}
