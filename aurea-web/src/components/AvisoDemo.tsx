import { useState } from 'react'
import { hayCambios, reiniciar } from '@/demo/almacen'

/**
 * Barra de modo demostración.
 *
 * No es decoración ni un descargo de responsabilidad: es información que quien
 * prueba la demo necesita. Sin ella, alguien que borre un paquete pensaría que
 * lo ha borrado para todo el mundo, o no encontraría cómo recuperarlo.
 */
export function AvisoDemo() {
  const [confirmando, setConfirmando] = useState(false)

  function alPulsar() {
    // Si no se ha tocado nada, reiniciar no destruye trabajo: no hace falta
    // preguntar. La confirmación solo aparece cuando hay algo que perder.
    if (!hayCambios()) {
      reiniciar()
      window.location.reload()
      return
    }
    if (confirmando) {
      reiniciar()
      window.location.reload()
    } else {
      setConfirmando(true)
      window.setTimeout(() => setConfirmando(false), 4000)
    }
  }

  return (
    <div className="border-b border-line bg-bg-subtle">
      <div className="contenedor flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center">
        <p className="text-xs text-fg-muted">
          <span className="font-semibold text-fg">Demostración.</span> Puedes
          crear y borrar libremente: los cambios se guardan solo en tu navegador
          y no afectan a nadie más.
        </p>
        <button
          type="button"
          onClick={alPulsar}
          className="rounded-xs px-2 py-1 text-xs font-semibold tracking-[0.06em] text-brand uppercase transition-colors hover:bg-brand-soft"
        >
          {confirmando ? '¿Seguro? Pulsa otra vez' : 'Restaurar datos'}
        </button>
      </div>
    </div>
  )
}
