import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { PageHeader } from '@/components/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { useConsulta } from '@/hooks/useConsulta'
import { obtenerEventos, type EventoConPaquete } from '@/lib/queries'
import { ESTADOS_EVENTO, estadoEvento, fechaLarga, moneda } from '@/lib/constants'

/* Recharts no lee variables CSS, así que los colores del gráfico se leen del
   documento en tiempo de render. Así siguen al tema como el resto del sistema. */
function leerToken(nombre: string, respaldo: string) {
  if (typeof window === 'undefined') return respaldo
  const valor = getComputedStyle(document.documentElement)
    .getPropertyValue(nombre)
    .trim()
  return valor || respaldo
}

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

export function Dashboard() {
  const { datos, cargando, error } = useConsulta(obtenerEventos)
  const eventos = useMemo(() => datos ?? [], [datos])

  const kpis = useMemo(() => calcularKpis(eventos), [eventos])
  const porMes = useMemo(() => agruparPorMes(eventos), [eventos])
  const porEstado = useMemo(() => agruparPorEstado(eventos), [eventos])

  const recientes = eventos.slice(0, 6)

  const colorMarca = leerToken('--brand', '#1a5c88')
  const colorLinea = leerToken('--line', '#e1e8ef')
  const colorTexto = leerToken('--fg-muted', '#52616f')

  if (error) {
    return (
      <>
        <PageHeader titulo="Dashboard" descripcion="Resumen general del negocio." />
        <div className="panel rounded-xl p-8 text-center">
          <p className="font-display font-semibold">No se pudieron cargar los datos</p>
          <p className="mt-1 text-sm text-fg-muted">{error}</p>
          <p className="mt-3 text-xs text-fg-subtle">
            Revisa <code className="font-mono">.env.local</code> y que los scripts de{' '}
            <code className="font-mono">supabase/</code> se hayan ejecutado.
          </p>
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader titulo="Dashboard" descripcion="Resumen general del negocio." />

      {/* ── KPIs ─────────────────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { etiqueta: 'Eventos del mes', valor: kpis.eventosDelMes, sufijo: 'confirmados o realizados' },
          { etiqueta: 'Cotizaciones pendientes', valor: kpis.pendientes, sufijo: 'cotizadas o en negociación' },
          { etiqueta: 'Paquete más cotizado', valor: kpis.paqueteTop ?? '—', sufijo: `${kpis.paqueteTopVeces} solicitudes`, texto: true },
          { etiqueta: 'Ingresos confirmados', valor: moneda(kpis.ingresos), sufijo: 'confirmados y realizados', texto: true },
        ].map((kpi) => (
          <div key={kpi.etiqueta} className="panel rounded-xl p-5">
            <p className="text-xs font-medium tracking-wide text-fg-subtle uppercase">
              {kpi.etiqueta}
            </p>
            {cargando ? (
              <Skeleton className="mt-3 h-8 w-24" />
            ) : (
              <p
                className={
                  kpi.texto
                    ? 'mt-2 font-display text-xl leading-tight font-semibold text-brand'
                    : 'tabular mt-1 font-display text-3xl font-semibold text-brand'
                }
              >
                {kpi.valor}
              </p>
            )}
            <p className="mt-1 text-xs text-fg-subtle">{kpi.sufijo}</p>
          </div>
        ))}
      </div>

      {/* ── Gráficos ─────────────────────────────────────────────────────── */}
      <div className="mt-5 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <section className="panel rounded-xl p-5">
          <h2 className="font-display font-semibold">Eventos por mes</h2>
          <p className="mt-0.5 text-xs text-fg-subtle">Últimos 12 meses</p>

          <div className="mt-5 h-64">
            {cargando ? (
              <Skeleton className="size-full rounded-lg" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={porMes} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke={colorLinea} vertical={false} />
                  <XAxis
                    dataKey="mes"
                    tick={{ fill: colorTexto, fontSize: 12 }}
                    axisLine={{ stroke: colorLinea }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: colorTexto, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: colorLinea, opacity: 0.4 }}
                    contentStyle={{
                      background: 'var(--surface)',
                      border: `1px solid ${colorLinea}`,
                      borderRadius: 10,
                      color: 'var(--fg)',
                      fontSize: 13,
                    }}
                    labelStyle={{ color: 'var(--fg)' }}
                    formatter={(v) => [String(v ?? 0), 'Eventos']}
                  />
                  <Bar dataKey="total" fill={colorMarca} radius={[6, 6, 0, 0]} maxBarSize={38} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="panel rounded-xl p-5">
          <h2 className="font-display font-semibold">Estado de cotizaciones</h2>
          <p className="mt-0.5 text-xs text-fg-subtle">Distribución actual</p>

          <div className="mt-5 h-44">
            {cargando ? (
              <Skeleton className="size-full rounded-lg" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={porEstado}
                    dataKey="total"
                    nameKey="etiqueta"
                    innerRadius="58%"
                    outerRadius="88%"
                    paddingAngle={2}
                    stroke="none"
                  >
                    {porEstado.map((entrada) => (
                      <Cell key={entrada.etiqueta} fill={entrada.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'var(--surface)',
                      border: `1px solid ${colorLinea}`,
                      borderRadius: 10,
                      color: 'var(--fg)',
                      fontSize: 13,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <ul className="mt-4 flex flex-col gap-2">
            {porEstado.map((entrada) => (
              <li key={entrada.etiqueta} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="size-2.5 rounded-full"
                    style={{ background: entrada.color }}
                  />
                  <span className="text-fg-muted">{entrada.etiqueta}</span>
                </span>
                <span className="tabular font-medium">{entrada.total}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* ── Últimas cotizaciones ─────────────────────────────────────────── */}
      <section className="panel mt-5 overflow-hidden rounded-xl">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 className="font-display font-semibold">Últimas cotizaciones recibidas</h2>
          <Link to="/cotizaciones" className="text-sm font-medium text-brand hover:underline">
            Ver todas
          </Link>
        </div>

        {cargando ? (
          <div className="flex flex-col gap-2 p-5">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : recientes.length === 0 ? (
          <p className="p-8 text-center text-sm text-fg-muted">
            Todavía no hay cotizaciones.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {recientes.map((evento) => {
              const estado = estadoEvento(evento.estado)
              return (
                <li key={evento.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{evento.cliente_nombre}</p>
                    <p className="truncate text-xs text-fg-subtle">
                      {evento.empresa ?? 'Sin empresa'} · {evento.paquete?.nombre ?? 'Sin paquete'}
                    </p>
                  </div>
                  <p className="tabular hidden text-xs text-fg-muted sm:block">
                    {fechaLarga(evento.fecha_evento)}
                  </p>
                  <p className="tabular w-24 text-right font-mono text-sm">
                    {moneda(evento.total_estimado)}
                  </p>
                  <Badge tono={estado.tono} conPunto>
                    {estado.etiqueta}
                  </Badge>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </>
  )
}

/* ── Cálculos ─────────────────────────────────────────────────────────────── */

function calcularKpis(eventos: EventoConPaquete[]) {
  const ahora = new Date()
  const mes = ahora.getMonth()
  const anio = ahora.getFullYear()

  const eventosDelMes = eventos.filter((e) => {
    const [a, m] = e.fecha_evento.split('-').map(Number)
    return (
      a === anio &&
      m === mes + 1 &&
      (e.estado === 'confirmado' || e.estado === 'realizado')
    )
  }).length

  /* Pendiente = todo lo que aún puede moverse. Se deriva del flag `cerrado`
     de ESTADOS_EVENTO en lugar de enumerar estados aquí: así, al añadir uno
     nuevo, este KPI no se queda desactualizado en silencio. */
  const pendientes = eventos.filter((e) => !estadoEvento(e.estado)?.cerrado).length

  // Ingresos: solo lo que ya está comprometido. Incluir lo cotizado inflaría
  // la cifra con solicitudes que aún pueden no cerrarse.
  const ingresos = eventos
    .filter((e) => e.estado === 'confirmado' || e.estado === 'realizado')
    .reduce((suma, e) => suma + Number(e.total_estimado), 0)

  const conteo = new Map<string, number>()
  for (const e of eventos) {
    const nombre = e.paquete?.nombre
    if (nombre) conteo.set(nombre, (conteo.get(nombre) ?? 0) + 1)
  }
  const top = [...conteo.entries()].sort((a, b) => b[1] - a[1])[0]

  return {
    eventosDelMes,
    pendientes,
    ingresos,
    paqueteTop: top?.[0] ?? null,
    paqueteTopVeces: top?.[1] ?? 0,
  }
}

/** Serie de 12 meses hacia atrás, incluyendo los meses sin eventos. */
function agruparPorMes(eventos: EventoConPaquete[]) {
  const hoy = new Date()
  const cubos: { clave: string; mes: string; total: number }[] = []

  for (let i = 11; i >= 0; i--) {
    const d = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1)
    cubos.push({
      clave: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      mes: MESES[d.getMonth()] ?? '',
      total: 0,
    })
  }

  const indice = new Map(cubos.map((c, i) => [c.clave, i]))
  for (const evento of eventos) {
    const clave = evento.fecha_evento.slice(0, 7)
    const i = indice.get(clave)
    if (i !== undefined) cubos[i]!.total += 1
  }

  return cubos
}

function agruparPorEstado(eventos: EventoConPaquete[]) {
  // Un color por tono semántico, leído del tema para no fijar hexadecimales.
  const colorPorTono: Record<string, string> = {
    neutro: leerToken('--fg-subtle', '#616b78'),
    aviso: leerToken('--warning', '#9a6614'),
    marca: leerToken('--brand', '#2c5fb4'),
    exito: leerToken('--success', '#1c7f55'),
    peligro: leerToken('--danger', '#b3261e'),
  }

  return ESTADOS_EVENTO.map((estado) => ({
    etiqueta: estado.etiqueta,
    color: colorPorTono[estado.tono] ?? '#888',
    total: eventos.filter((e) => e.estado === estado.valor).length,
  })).filter((e) => e.total > 0)
}
