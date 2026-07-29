import { cn } from '@/lib/cn'

/**
 * Marca gráfica: una "A" construida sobre una cúpula (la campana de servicio).
 * El trazo hereda currentColor y el filete es de latón, así que funciona en
 * ambos temas sin variantes.
 */
export function Logo({
  className,
  conTexto = true,
}: {
  className?: string
  conTexto?: boolean
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg
        viewBox="0 0 32 32"
        className="size-8 shrink-0 text-brand"
        aria-hidden
        fill="none"
      >
        <path
          d="M4 24h24"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M6 21a10 10 0 0 1 20 0"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M12 21 16 9l4 12M13.4 17.4h5.2"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {conTexto && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg font-semibold tracking-tight text-fg">
            Aurea
          </span>
          <span className="text-[0.625rem] font-medium tracking-[0.18em] text-fg-subtle uppercase">
            Catering
          </span>
        </span>
      )}
      <span className="sr-only">Aurea Catering</span>
    </span>
  )
}
