import { useCallback, useEffect, useState } from 'react'

interface Estado<T> {
  datos: T | null
  cargando: boolean
  error: string | null
}

/**
 * Ejecuta una consulta asíncrona y expone su estado.
 *
 * Suficiente para este proyecto: hay pocas pantallas y ninguna necesita caché
 * compartida entre rutas. Si eso cambiara, el reemplazo natural es TanStack
 * Query, no engordar este hook.
 */
export function useConsulta<T>(
  consulta: () => Promise<T>,
  dependencias: unknown[] = [],
) {
  const [estado, setEstado] = useState<Estado<T>>({
    datos: null,
    cargando: true,
    error: null,
  })

  const ejecutar = useCallback(() => {
    // El flag evita escribir estado si el componente se desmontó o si las
    // dependencias cambiaron antes de que llegara la respuesta anterior.
    let vigente = true
    setEstado((previo) => ({ ...previo, cargando: true, error: null }))

    consulta()
      .then((datos) => {
        if (vigente) setEstado({ datos, cargando: false, error: null })
      })
      .catch((e: unknown) => {
        if (!vigente) return
        const mensaje = e instanceof Error ? e.message : 'Error desconocido'
        setEstado({ datos: null, cargando: false, error: mensaje })
      })

    return () => {
      vigente = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencias)

  useEffect(ejecutar, [ejecutar])

  return { ...estado, reintentar: ejecutar }
}
