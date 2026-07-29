import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Skeleton } from '@/components/ui/Skeleton'
import { Button } from '@/components/ui/Button'
import { PaqueteCard } from '@/components/PaqueteCard'
import { ErrorCarga, SinResultados } from '@/components/EstadoConsulta'
import { useConsulta } from '@/hooks/useConsulta'
import { obtenerPaquetes } from '@/lib/queries'
import { ENFOQUES } from '@/lib/constants'
import { cn } from '@/lib/cn'
import type { EnfoquePaquete } from '@/types/database'

const VALORES: string[] = ENFOQUES.map((e) => e.valor)

export function Catalogo() {
  const { datos: paquetes, cargando, error, reintentar } = useConsulta(obtenerPaquetes)

  /* El filtro vive en la URL y no en useState: así /catalogo?enfoque=coctel es
     enlazable desde el pie de página y sobrevive a recargar o compartir. */
  const [params, setParams] = useSearchParams()
  const crudo = params.get('enfoque')
  const activo = crudo && VALORES.includes(crudo) ? (crudo as EnfoquePaquete) : null

  const filtrar = (enfoque: EnfoquePaquete | null) => {
    const siguiente = new URLSearchParams(params)
    if (enfoque) siguiente.set('enfoque', enfoque)
    else siguiente.delete('enfoque')
    setParams(siguiente, { replace: true })
  }

  const visibles = (paquetes ?? []).filter((p) => !activo || p.enfoque === activo)

  return (
    <div className="contenedor pt-14 pb-8">
      <header className="max-w-2xl">
        <span className="filete mb-4" />
        <h1 className="font-display text-4xl font-semibold">Catálogo de paquetes</h1>
        <p className="mt-3 text-lg text-fg-muted">
          Todos los precios son por persona e incluyen montaje, personal y
          vajilla. El mínimo de comensales varía según el formato.
        </p>
      </header>

      {/* Filtro por enfoque.
          En pantallas estrechas los chips no se envuelven: se desplazan en
          horizontal. Envolverlos dentro de una píldora la convertía en un
          óvalo de cuatro filas que se comía media pantalla. A partir de `lg`
          caben todos en una línea y el desbordamiento deja de aplicarse. */}
      <div className="filtros-scroll mt-8 -mx-1 overflow-x-auto px-1 pb-2 lg:mx-0 lg:overflow-visible lg:px-0 lg:pb-0">
        <div
          className="panel inline-flex gap-1.5 rounded-full p-1.5"
          role="group"
          aria-label="Filtrar por tipo de servicio"
        >
          <BotonFiltro activo={activo === null} onClick={() => filtrar(null)}>
            Todos
          </BotonFiltro>
          {ENFOQUES.map((enfoque) => (
            <BotonFiltro
              key={enfoque.valor}
              activo={activo === enfoque.valor}
              onClick={() => filtrar(enfoque.valor)}
            >
              {enfoque.etiqueta}
            </BotonFiltro>
          ))}
        </div>
      </div>

      <div className="mt-10">
        {error ? (
          <ErrorCarga mensaje={error} onReintentar={reintentar} />
        ) : cargando ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-[22rem] rounded-xl" />
            ))}
          </div>
        ) : visibles.length === 0 ? (
          <SinResultados
            titulo="No hay paquetes en este formato"
            descripcion="Prueba con otro tipo de servicio o escríbenos para armar algo a medida."
            accion={
              <Button variante="contorno" onClick={() => filtrar(null)}>
                Ver todos los paquetes
              </Button>
            }
          />
        ) : (
          <>
            <p className="mb-5 text-sm text-fg-subtle" role="status">
              {visibles.length} {visibles.length === 1 ? 'paquete' : 'paquetes'}
            </p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibles.map((paquete) => (
                <PaqueteCard key={paquete.id} paquete={paquete} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function BotonFiltro({
  activo,
  onClick,
  children,
}: {
  activo: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={cn(
        // shrink-0 y nowrap: dentro de la fila desplazable los chips deben
        // conservar su ancho natural, no comprimirse ni partir la etiqueta.
        'shrink-0 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap',
        'transition-colors duration-150',
        activo
          ? 'bg-brand text-fg-on-brand shadow-xs'
          : 'text-fg-muted hover:bg-bg-subtle hover:text-fg',
      )}
    >
      {children}
    </button>
  )
}
