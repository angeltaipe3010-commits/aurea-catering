import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Imagen } from '@/components/ui/Imagen'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorCarga, SinResultados } from '@/components/EstadoConsulta'
import { FormularioCotizacion } from '@/components/FormularioCotizacion'
import { useConsulta } from '@/hooks/useConsulta'
import {
  agruparPorCategoria,
  obtenerPaquete,
  obtenerPlatosDePaquete,
} from '@/lib/queries'
import { etiquetaEnfoque, moneda } from '@/lib/constants'

export function PaqueteDetalle() {
  const { id = '' } = useParams()

  const consultaPaquete = useCallback(() => obtenerPaquete(id), [id])
  const consultaPlatos = useCallback(() => obtenerPlatosDePaquete(id), [id])

  const paquete = useConsulta(consultaPaquete, [id])
  const platos = useConsulta(consultaPlatos, [id])

  if (paquete.error) {
    return (
      <div className="contenedor py-16">
        <ErrorCarga mensaje={paquete.error} onReintentar={paquete.reintentar} />
      </div>
    )
  }

  if (paquete.cargando) {
    return (
      <div className="contenedor py-14">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="mt-6 h-80 w-full rounded-2xl" />
      </div>
    )
  }

  if (!paquete.datos) {
    return (
      <div className="contenedor py-16">
        <SinResultados
          titulo="Paquete no disponible"
          descripcion="Puede que se haya despublicado o que el enlace esté mal."
          accion={
            <Link to="/catalogo">
              <Button variante="contorno">Volver al catálogo</Button>
            </Link>
          }
        />
      </div>
    )
  }

  const p = paquete.datos
  const grupos = agruparPorCategoria(platos.datos ?? [])

  return (
    <div className="contenedor pt-8 pb-8">
      <nav aria-label="Migas de pan" className="mb-6 text-sm text-fg-subtle">
        <Link to="/catalogo" className="transition-colors hover:text-brand">
          Catálogo
        </Link>
        <span className="mx-2" aria-hidden>
          /
        </span>
        <span className="text-fg-muted">{p.nombre}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-start">
        {/* ── Columna izquierda: el paquete ────────────────────────────── */}
        <div>
          <div className="panel overflow-hidden rounded-2xl p-2">
            <Imagen
              src={p.foto_url}
              className="h-72 w-full rounded-xl object-cover sm:h-96"
            />
          </div>

          <div className="mt-8">
            <Badge tono="acento">{etiquetaEnfoque(p.enfoque)}</Badge>
            <h1 className="mt-4 font-display text-4xl font-semibold">{p.nombre}</h1>
            {p.descripcion && (
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-fg-muted">
                {p.descripcion}
              </p>
            )}
          </div>

          <div className="panel mt-8 grid gap-px overflow-hidden rounded-xl sm:grid-cols-3">
            {[
              [moneda(p.precio_por_persona), 'por persona'],
              [`${p.minimo_personas}`, 'mínimo de personas'],
              ['Incluido', 'montaje, personal y vajilla'],
            ].map(([valor, etiqueta]) => (
              <div key={etiqueta} className="px-5 py-4">
                <p className="font-display text-xl font-semibold text-brand">{valor}</p>
                <p className="mt-0.5 text-xs text-fg-subtle">{etiqueta}</p>
              </div>
            ))}
          </div>

          {/* ── Incluye ────────────────────────────────────────────────── */}
          <section className="mt-10">
            <span className="filete mb-4" />
            <h2 className="font-display text-2xl font-semibold">Incluye</h2>

            {platos.error ? (
              <p className="mt-4 text-sm text-danger">{platos.error}</p>
            ) : platos.cargando ? (
              <div className="mt-5 flex flex-col gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 rounded-lg" />
                ))}
              </div>
            ) : grupos.length === 0 ? (
              <p className="mt-4 text-sm text-fg-muted">
                La carta de este paquete se define contigo al cotizar.
              </p>
            ) : (
              <div className="mt-6 flex flex-col gap-7">
                {grupos.map((grupo) => (
                  <div key={grupo.categoria}>
                    <h3 className="text-xs font-semibold tracking-[0.14em] text-fg-subtle uppercase">
                      {grupo.categoria}
                    </h3>
                    <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                      {grupo.platos.map((plato) => (
                        <li key={plato.id} className="panel flex gap-3 rounded-lg p-3">
                          <Imagen
                            src={plato.foto_url}
                            className="size-14 shrink-0 rounded-md object-cover"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium">{plato.nombre}</p>
                            {plato.descripcion && (
                              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-fg-muted">
                                {plato.descripcion}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* ── Columna derecha: cotización ──────────────────────────────── */}
        <div className="lg:sticky lg:top-28">
          <FormularioCotizacion paquete={p} />
        </div>
      </div>
    </div>
  )
}
