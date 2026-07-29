import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { SlideOver } from '@/components/SlideOver'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { InputField, SelectField } from '@/components/ui/Field'
import { Skeleton } from '@/components/ui/Skeleton'
import { useConsulta } from '@/hooks/useConsulta'
import { useAuth } from '@/auth/useAuth'
import {
  actualizarEvento,
  eliminarEvento,
  obtenerEventos,
  type EventoConPaquete,
} from '@/lib/queries'
import { ESTADOS_EVENTO, estadoEvento, fechaLarga, moneda } from '@/lib/constants'
import type { EstadoEvento } from '@/types/database'

export function Cotizaciones() {
  const { datos, cargando, error, reintentar } = useConsulta(obtenerEventos)
  const { esDemo } = useAuth()

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState<EstadoEvento | ''>('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [seleccionado, setSeleccionado] = useState<EventoConPaquete | null>(null)

  const eventos = useMemo(() => datos ?? [], [datos])

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    return eventos.filter((e) => {
      if (filtroEstado && e.estado !== filtroEstado) return false
      if (desde && e.fecha_evento < desde) return false
      if (hasta && e.fecha_evento > hasta) return false
      if (!texto) return true
      return [e.cliente_nombre, e.empresa, e.email, e.paquete?.nombre]
        .filter(Boolean)
        .some((campo) => String(campo).toLowerCase().includes(texto))
    })
  }, [eventos, busqueda, filtroEstado, desde, hasta])

  return (
    <>
      <PageHeader
        titulo="Cotizaciones / Eventos"
        descripcion="Solicitudes recibidas desde el sitio público."
      />

      {/* ── Filtros ──────────────────────────────────────────────────────── */}
      <div className="panel mb-4 grid gap-3 rounded-xl p-4 sm:grid-cols-2 xl:grid-cols-4">
        <InputField
          etiqueta="Buscar"
          placeholder="Cliente, empresa, correo o paquete"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <SelectField
          etiqueta="Estado"
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value as EstadoEvento | '')}
        >
          <option value="">Todos</option>
          {ESTADOS_EVENTO.map((estado) => (
            <option key={estado.valor} value={estado.valor}>
              {estado.etiqueta}
            </option>
          ))}
        </SelectField>
        <InputField
          etiqueta="Desde"
          type="date"
          value={desde}
          onChange={(e) => setDesde(e.target.value)}
        />
        <InputField
          etiqueta="Hasta"
          type="date"
          value={hasta}
          onChange={(e) => setHasta(e.target.value)}
        />
      </div>

      {/* ── Tabla ────────────────────────────────────────────────────────── */}
      <div className="panel overflow-hidden rounded-xl">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <p className="text-sm text-fg-muted" role="status">
            {cargando ? 'Cargando…' : `${filtrados.length} de ${eventos.length}`}
          </p>
        </div>

        {error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-fg-muted">{error}</p>
            <Button variante="contorno" tamano="sm" className="mt-3" onClick={reintentar}>
              Reintentar
            </Button>
          </div>
        ) : cargando ? (
          <div className="flex flex-col gap-2 p-5">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : filtrados.length === 0 ? (
          <p className="p-10 text-center text-sm text-fg-muted">
            Ninguna cotización coincide con los filtros.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs tracking-wide text-fg-subtle uppercase">
                  <th className="px-5 py-3 font-medium">Cliente</th>
                  <th className="px-5 py-3 font-medium">Paquete</th>
                  <th className="px-5 py-3 font-medium">Fecha</th>
                  <th className="px-5 py-3 text-right font-medium">Personas</th>
                  <th className="px-5 py-3 text-right font-medium">Total est.</th>
                  <th className="px-5 py-3 font-medium">Estado</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtrados.map((evento) => {
                  const estado = estadoEvento(evento.estado)
                  return (
                    <tr
                      key={evento.id}
                      className="transition-colors hover:bg-bg-subtle/60"
                    >
                      <td className="px-5 py-3">
                        <p className="font-medium">{evento.cliente_nombre}</p>
                        <p className="text-xs text-fg-subtle">
                          {evento.empresa ?? 'Sin empresa'}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-fg-muted">
                        {evento.paquete?.nombre ?? '—'}
                      </td>
                      <td className="tabular px-5 py-3 text-fg-muted">
                        {fechaLarga(evento.fecha_evento)}
                      </td>
                      <td className="tabular px-5 py-3 text-right">
                        {evento.num_personas}
                      </td>
                      <td className="tabular px-5 py-3 text-right font-mono">
                        {moneda(evento.total_estimado)}
                      </td>
                      <td className="px-5 py-3">
                        <Badge tono={estado.tono} conPunto>
                          {estado.etiqueta}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Button
                          tamano="sm"
                          variante="contorno"
                          onClick={() => setSeleccionado(evento)}
                        >
                          Ver
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <DetalleCotizacion
        evento={seleccionado}
        esDemo={esDemo}
        onCerrar={() => setSeleccionado(null)}
        onGuardado={() => {
          setSeleccionado(null)
          reintentar()
        }}
      />
    </>
  )
}

/* ── Panel de detalle ─────────────────────────────────────────────────────── */

function DetalleCotizacion({
  evento,
  esDemo,
  onCerrar,
  onGuardado,
}: {
  evento: EventoConPaquete | null
  esDemo: boolean
  onCerrar: () => void
  onGuardado: () => void
}) {
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // `key` en el <form> reinicia los defaultValue al cambiar de evento sin
  // necesidad de sincronizar estado con useEffect.
  const [estado, setEstado] = useState<EstadoEvento>('cotizado')
  const [cargos, setCargos] = useState('0')
  const [inicializado, setInicializado] = useState<string | null>(null)

  if (evento && inicializado !== evento.id) {
    setInicializado(evento.id)
    setEstado(evento.estado)
    setCargos(String(evento.cargos_adicionales))
    setError(null)
  }

  async function guardar() {
    if (!evento) return
    setGuardando(true)
    setError(null)
    try {
      await actualizarEvento(evento.id, {
        estado,
        cargos_adicionales: Number(cargos) || 0,
      })
      onGuardado()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar.')
    } finally {
      setGuardando(false)
    }
  }

  async function borrar() {
    if (!evento) return
    if (!window.confirm(`¿Eliminar la cotización de ${evento.cliente_nombre}?`)) return
    setGuardando(true)
    setError(null)
    try {
      await eliminarEvento(evento.id)
      onGuardado()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo eliminar.')
    } finally {
      setGuardando(false)
    }
  }

  const base = evento
    ? Number(evento.total_estimado) - Number(evento.cargos_adicionales)
    : 0

  return (
    <SlideOver
      abierto={evento !== null}
      titulo="Detalle de cotización"
      descripcion={evento?.cliente_nombre}
      onCerrar={onCerrar}
      pie={
        evento && (
          <>
            {!esDemo && (
              <Button
                variante="peligro"
                tamano="sm"
                onClick={borrar}
                disabled={guardando}
                className="mr-auto"
              >
                Eliminar
              </Button>
            )}
            <Button variante="fantasma" tamano="sm" onClick={onCerrar}>
              Cancelar
            </Button>
            <Button tamano="sm" cargando={guardando} onClick={guardar}>
              Guardar cambios
            </Button>
          </>
        )
      }
    >
      {evento && (
        <div className="flex flex-col gap-6">
          <section>
            <h3 className="text-xs font-semibold tracking-[0.14em] text-fg-subtle uppercase">
              Cliente
            </h3>
            <dl className="mt-3 flex flex-col gap-2 text-sm">
              {[
                ['Nombre', evento.cliente_nombre],
                ['Empresa', evento.empresa ?? '—'],
                ['Email', evento.email],
                ['Teléfono', evento.telefono ?? '—'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-fg-muted">{k}</dt>
                  <dd className="text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <h3 className="text-xs font-semibold tracking-[0.14em] text-fg-subtle uppercase">
              Evento
            </h3>
            <dl className="mt-3 flex flex-col gap-2 text-sm">
              {[
                ['Paquete', evento.paquete?.nombre ?? '—'],
                ['Fecha', fechaLarga(evento.fecha_evento)],
                ['Personas', String(evento.num_personas)],
                ['Tipo', evento.tipo_evento ?? '—'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-fg-muted">{k}</dt>
                  <dd className="tabular text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {evento.comentarios && (
            <section>
              <h3 className="text-xs font-semibold tracking-[0.14em] text-fg-subtle uppercase">
                Comentarios del cliente
              </h3>
              <p className="mt-2 rounded-lg bg-bg-subtle p-3 text-sm leading-relaxed text-fg-muted">
                {evento.comentarios}
              </p>
            </section>
          )}

          <section className="border-t border-line pt-5">
            <h3 className="text-xs font-semibold tracking-[0.14em] text-fg-subtle uppercase">
              Gestión
            </h3>

            <div className="mt-3 flex flex-col gap-4">
              <SelectField
                etiqueta="Estado del evento"
                value={estado}
                onChange={(e) => setEstado(e.target.value as EstadoEvento)}
              >
                {ESTADOS_EVENTO.map((op) => (
                  <option key={op.valor} value={op.valor}>
                    {op.etiqueta}
                  </option>
                ))}
              </SelectField>

              <InputField
                etiqueta="Cargos adicionales"
                type="number"
                min={0}
                step="0.01"
                value={cargos}
                onChange={(e) => setCargos(e.target.value)}
                ayuda="Traslado, montaje especial, personal extra."
              />

              <div className="rounded-lg bg-brand-soft p-4">
                <div className="flex justify-between text-sm text-brand-soft-fg">
                  <span>Base ({evento.num_personas} personas)</span>
                  <span className="tabular font-mono">{moneda(base)}</span>
                </div>
                <div className="mt-1 flex justify-between text-sm text-brand-soft-fg">
                  <span>Cargos adicionales</span>
                  <span className="tabular font-mono">{moneda(Number(cargos) || 0)}</span>
                </div>
                <div className="mt-2 flex justify-between border-t border-brand/20 pt-2 font-display font-semibold text-brand-soft-fg">
                  <span>Total estimado</span>
                  <span className="tabular">{moneda(base + (Number(cargos) || 0))}</span>
                </div>
                <p className="mt-2 text-xs text-brand-soft-fg/80">
                  El total definitivo lo recalcula la base de datos al guardar.
                </p>
              </div>

            </div>

            {esDemo && (
              <p className="mt-4 rounded-md bg-warning-soft px-3 py-2 text-xs text-warning-soft-fg">
                La cuenta de demostración puede editar pero no eliminar.
              </p>
            )}

            {error && (
              <p
                className="mt-4 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger-soft-fg"
                role="alert"
              >
                {error}
              </p>
            )}
          </section>
        </div>
      )}
    </SlideOver>
  )
}
