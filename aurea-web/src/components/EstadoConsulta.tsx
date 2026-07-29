import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'

/**
 * Mensaje de error de carga.
 *
 * Muestra el mensaje real de Supabase en vez de un "algo salió mal" genérico:
 * en este proyecto el fallo más probable es de configuración (.env sin
 * rellenar o SQL sin ejecutar), y ocultarlo solo alarga la depuración.
 */
export function ErrorCarga({
  mensaje,
  onReintentar,
}: {
  mensaje: string
  onReintentar?: () => void
}) {
  return (
    <div className="panel flex flex-col items-center gap-3 rounded-xl p-10 text-center">
      <span className="grid size-11 place-items-center rounded-full bg-danger-soft text-danger-soft-fg">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
          <path d="M12 8v5M12 16.5v.01" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      </span>
      <div>
        <p className="font-display font-semibold">No se pudieron cargar los datos</p>
        <p className="mt-1 max-w-md text-sm text-fg-muted">{mensaje}</p>
      </div>
      <p className="max-w-md text-xs text-fg-subtle">
        Revisa que <code className="font-mono">.env.local</code> tenga tus claves de
        Supabase y que los scripts de <code className="font-mono">supabase/</code> se
        hayan ejecutado.
      </p>
      {onReintentar && (
        <Button variante="contorno" tamano="sm" onClick={onReintentar}>
          Reintentar
        </Button>
      )}
    </div>
  )
}

export function SinResultados({
  titulo,
  descripcion,
  accion,
}: {
  titulo: string
  descripcion?: string
  accion?: ReactNode
}) {
  return (
    <div className="panel flex flex-col items-center gap-2 rounded-xl p-12 text-center">
      <span className="filete" />
      <p className="mt-2 font-display font-semibold">{titulo}</p>
      {descripcion && <p className="max-w-md text-sm text-fg-muted">{descripcion}</p>}
      {accion && <div className="mt-3">{accion}</div>}
    </div>
  )
}
