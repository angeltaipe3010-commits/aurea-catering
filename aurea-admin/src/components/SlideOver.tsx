import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Panel lateral para detalle y edición.
 *
 * Se prefiere a un modal centrado porque conserva a la vista la tabla de la
 * izquierda: al revisar cotizaciones una detrás de otra, el contexto importa.
 *
 * Usa <dialog> nativo, que aporta gratis el foco atrapado, el cierre con Esc y
 * la capa superior por encima de cualquier z-index.
 */
export function SlideOver({
  abierto,
  titulo,
  descripcion,
  onCerrar,
  children,
  pie,
}: {
  abierto: boolean
  titulo: string
  descripcion?: string
  onCerrar: () => void
  children: ReactNode
  pie?: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return

    if (abierto && !dialogo.open) dialogo.showModal()
    else if (!abierto && dialogo.open) dialogo.close()
  }, [abierto])

  // El cierre con Esc lo hace el navegador sin avisar a React: hay que
  // reflejarlo en el estado del padre o quedaría desincronizado.
  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return
    dialogo.addEventListener('close', onCerrar)
    return () => dialogo.removeEventListener('close', onCerrar)
  }, [onCerrar])

  return (
    <dialog
      ref={ref}
      aria-label={titulo}
      onClick={(e) => {
        // Clic en el backdrop: el target es el propio <dialog> solo cuando se
        // pulsa fuera del contenido.
        if (e.target === ref.current) onCerrar()
      }}
      className="ml-auto h-dvh max-h-dvh w-full max-w-xl bg-transparent p-0 backdrop:bg-overlay"
    >
      <div className="panel flex h-dvh flex-col rounded-none rounded-l-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <h2 className="font-display text-lg font-semibold">{titulo}</h2>
            {descripcion && (
              <p className="mt-0.5 text-sm text-fg-muted">{descripcion}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="toque-amplio grid size-9 shrink-0 place-items-center rounded-md text-fg-muted transition-colors hover:bg-bg-subtle hover:text-fg"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {pie && (
          <footer className="flex items-center justify-end gap-3 border-t border-line px-6 py-4">
            {pie}
          </footer>
        )}
      </div>
    </dialog>
  )
}
