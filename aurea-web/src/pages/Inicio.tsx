import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { PaqueteCard } from '@/components/PaqueteCard'
import { ErrorCarga } from '@/components/EstadoConsulta'
import { useConsulta } from '@/hooks/useConsulta'
import { obtenerPaquetes } from '@/lib/queries'

const PASOS = [
  {
    numero: '01',
    titulo: 'Eliges el paquete',
    texto:
      'Cinco formatos según el momento del día y el tipo de reunión. El precio por persona ya incluye montaje, personal y vajilla.',
  },
  {
    numero: '02',
    titulo: 'Solicitas la cotización',
    texto:
      'Nos dices fecha, número de personas y cualquier restricción alimentaria. Respondemos con una propuesta cerrada en menos de 24 horas.',
  },
  {
    numero: '03',
    titulo: 'Nosotros montamos',
    texto:
      'Llegamos dos horas antes, montamos, servimos y desmontamos. Tú solo te ocupas de tu evento.',
  },
]

const CONFIANZA = [
  'Grupo Andino',
  'Fintech Nova',
  'Textiles del Sur',
  'Clínica San Bernardo',
  'Minera Altamar',
  'Naviera Pacífico',
]

export function Inicio() {
  const { datos: paquetes, cargando, error, reintentar } = useConsulta(obtenerPaquetes)
  const destacados = (paquetes ?? []).slice(0, 3)

  return (
    <>
      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section className="contenedor pt-16 pb-20 sm:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Badge tono="acento">Catering para empresas</Badge>

            <h1 className="mt-5 font-display text-4xl leading-[1.08] font-semibold sm:text-5xl lg:text-[3.4rem]">
              Catering corporativo que hace{' '}
              <span className="texto-marca">lucir bien</span> tu evento.
            </h1>

            <p className="mt-5 max-w-xl text-lg leading-relaxed text-fg-muted">
              Coffee breaks, almuerzos ejecutivos y cócteles de lanzamiento para
              equipos que no pueden permitirse una pausa mediocre. Precio cerrado
              por persona, sin sorpresas.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/catalogo">
                <Button tamano="lg" className="rounded-full">
                  Ver paquetes
                </Button>
              </Link>
              <Link to="/nosotros#contacto">
                <Button tamano="lg" variante="contorno" className="rounded-full">
                  Hablar con el equipo
                </Button>
              </Link>
            </div>

            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              {[
                ['10 años', 'sirviendo eventos'],
                ['+400', 'eventos al año'],
                ['24 h', 'para cotizar'],
              ].map(([cifra, texto]) => (
                <div key={texto}>
                  <dt className="font-display text-2xl font-semibold text-brand">
                    {cifra}
                  </dt>
                  <dd className="text-sm text-fg-muted">{texto}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Panel de vidrio sobre la fotografía: es donde el material se lee
              mejor, porque tiene una imagen real detrás que refractar. */}
          <div className="relative">
            <div className="panel overflow-hidden rounded-2xl p-2">
              <img
                src="https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1200&q=80"
                alt="Montaje de un cóctel corporativo"
                className="h-[26rem] w-full rounded-xl object-cover"
              />
            </div>

            <div className="panel absolute -bottom-6 -left-4 hidden rounded-xl px-5 py-4 sm:block">
              <p className="text-xs text-fg-subtle">Próximo evento</p>
              <p className="font-display font-semibold">Cóctel de lanzamiento</p>
              <p className="tabular mt-0.5 font-mono text-xs text-fg-muted">
                85 personas · confirmado
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Cómo funciona ───────────────────────────────────────────────── */}
      <section className="contenedor py-16">
        <div className="max-w-2xl">
          <span className="filete mb-4" />
          <h2 className="font-display text-3xl font-semibold">Cómo funciona</h2>
          <p className="mt-2 text-fg-muted">
            Tres pasos entre tu solicitud y el evento montado.
          </p>
        </div>

        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {PASOS.map((paso) => (
            <li key={paso.numero} className="panel rounded-xl p-6">
              <span className="font-mono text-sm font-medium text-accent">
                {paso.numero}
              </span>
              <h3 className="mt-3 font-display text-lg font-semibold">{paso.titulo}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{paso.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Paquetes destacados ─────────────────────────────────────────── */}
      <section className="contenedor py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="filete mb-4" />
            <h2 className="font-display text-3xl font-semibold">Paquetes destacados</h2>
            <p className="mt-2 text-fg-muted">
              Los tres formatos que más nos piden. Hay más en el catálogo.
            </p>
          </div>
          <Link to="/catalogo">
            <Button variante="contorno" className="rounded-full">
              Ver todos
            </Button>
          </Link>
        </div>

        <div className="mt-10">
          {error ? (
            <ErrorCarga mensaje={error} onReintentar={reintentar} />
          ) : cargando ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-[22rem] rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {destacados.map((paquete) => (
                <PaqueteCard key={paquete.id} paquete={paquete} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Confianza ───────────────────────────────────────────────────── */}
      <section className="contenedor py-16">
        <div className="panel rounded-2xl px-6 py-10 text-center sm:px-10">
          <h2 className="font-display text-xl font-semibold">
            Empresas que ya confían en nosotros
          </h2>
          <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
            {CONFIANZA.map((empresa) => (
              <li
                key={empresa}
                className="font-display text-base font-semibold text-fg-subtle"
              >
                {empresa}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-xs text-fg-subtle">
            Nombres ficticios: esto es un proyecto de portafolio.
          </p>
        </div>
      </section>

      {/* ── CTA final ───────────────────────────────────────────────────── */}
      <section className="contenedor pt-8 pb-4">
        <div className="panel flex flex-col items-center gap-5 rounded-2xl px-6 py-14 text-center">
          <span className="filete" />
          <h2 className="max-w-2xl font-display text-3xl font-semibold">
            ¿Tienes un evento en mente?
          </h2>
          <p className="max-w-xl text-fg-muted">
            Cuéntanos la fecha y el número de personas. Te devolvemos una
            propuesta cerrada en menos de 24 horas.
          </p>
          <Link to="/catalogo">
            <Button tamano="lg" className="rounded-full">
              Cotiza tu evento
            </Button>
          </Link>
        </div>
      </section>
    </>
  )
}
