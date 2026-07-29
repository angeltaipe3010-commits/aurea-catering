import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { InputField, TextareaField } from '@/components/ui/Field'
import { crearMensaje } from '@/lib/queries'
import { env } from '@/lib/env'

const HITOS = [
  ['2016', 'Arrancamos con un solo coffee break semanal para una consultora de San Isidro.'],
  ['2019', 'Incorporamos cocina propia y dejamos de depender de terceros para el montaje.'],
  ['2022', 'Primer cóctel de lanzamiento para 300 personas. Aprendimos a escalar sin bajar el estándar.'],
  ['2026', 'Más de 400 eventos al año y un equipo fijo de 24 personas.'],
]

const ZONAS = [
  { nombre: 'Lima Centro y San Isidro', detalle: 'Sin recargo' },
  { nombre: 'Miraflores, Barranco, Surco', detalle: 'Sin recargo' },
  { nombre: 'La Molina, San Borja, Callao', detalle: 'Sin recargo' },
  { nombre: 'Lurín, Pachacámac, Ancón', detalle: 'Recargo por traslado' },
  { nombre: 'Cañete, Huaral, Chosica', detalle: 'Bajo cotización' },
]

export function Nosotros() {
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errores, setErrores] = useState<Partial<Record<string, string>>>({})

  const urlWhatsapp = env.whatsapp
    ? `https://wa.me/${env.whatsapp}?text=${encodeURIComponent(
        'Hola, quisiera cotizar un servicio de catering para mi empresa.',
      )}`
    : null

  async function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setError(null)

    const datos = new FormData(evento.currentTarget)
    const leer = (campo: string) => String(datos.get(campo) ?? '').trim()
    const nuevos: Partial<Record<string, string>> = {}

    if (!leer('nombre')) nuevos.nombre = 'Indica tu nombre.'
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(leer('email')))
      nuevos.email = 'Introduce un correo válido.'
    // El mínimo de 10 caracteres lo exige también un CHECK en la base de datos.
    if (leer('mensaje').length < 10)
      nuevos.mensaje = 'Cuéntanos un poco más (mínimo 10 caracteres).'

    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return

    setEnviando(true)
    try {
      await crearMensaje({
        nombre: leer('nombre'),
        email: leer('email'),
        mensaje: leer('mensaje'),
      })
      setEnviado(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo enviar el mensaje.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="contenedor pt-14 pb-8">
      {/* ── Historia ────────────────────────────────────────────────────── */}
      <header className="max-w-3xl">
        <span className="filete mb-4" />
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">
          Diez años sirviendo eventos que sí funcionan
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-fg-muted">
          Empezamos como dos cocineros con una furgoneta prestada y la sospecha de
          que el catering corporativo en Lima podía ser bastante mejor de lo que
          era. Hoy somos veinticuatro personas y seguimos con la misma sospecha.
        </p>
      </header>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div className="panel overflow-hidden rounded-2xl p-2">
          <img
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80"
            alt="Equipo de cocina de Aurea Catering durante un montaje"
            className="h-80 w-full rounded-xl object-cover"
          />
        </div>

        <ol className="flex flex-col gap-4">
          {HITOS.map(([anio, texto]) => (
            <li key={anio} className="panel flex gap-5 rounded-xl p-5">
              <span className="font-mono text-sm font-medium text-accent">{anio}</span>
              <p className="text-sm leading-relaxed text-fg-muted">{texto}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* ── Zona de cobertura ───────────────────────────────────────────── */}
      <section className="mt-20">
        <div className="max-w-2xl">
          <span className="filete mb-4" />
          <h2 className="font-display text-3xl font-semibold">Zona de cobertura</h2>
          <p className="mt-2 text-fg-muted">
            Atendemos Lima Metropolitana sin recargo. Fuera de esa zona lo
            valoramos según distancia y horario.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <ul className="panel flex flex-col divide-y divide-line overflow-hidden rounded-xl">
            {ZONAS.map((zona) => (
              <li
                key={zona.nombre}
                className="flex items-center justify-between gap-4 px-5 py-3.5"
              >
                <span className="text-sm font-medium">{zona.nombre}</span>
                <span className="shrink-0 text-xs text-fg-subtle">{zona.detalle}</span>
              </li>
            ))}
          </ul>

          {/* Mapa embebido de OpenStreetMap: sin clave de API ni cookies de
              terceros, a diferencia de Google Maps. */}
          <div className="panel overflow-hidden rounded-xl p-2">
            <iframe
              title="Mapa de la zona de cobertura en Lima"
              className="h-80 w-full rounded-lg border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src="https://www.openstreetmap.org/export/embed.html?bbox=-77.25%2C-12.25%2C-76.85%2C-11.90&layer=mapnik"
            />
          </div>
        </div>
      </section>

      {/* ── Contacto ────────────────────────────────────────────────────── */}
      <section id="contacto" className="mt-20 scroll-mt-28">
        <div className="max-w-2xl">
          <span className="filete mb-4" />
          <h2 className="font-display text-3xl font-semibold">Contacto</h2>
          <p className="mt-2 text-fg-muted">
            Para cotizar un paquete concreto es más rápido el formulario del
            catálogo. Esto es para todo lo demás.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="flex flex-col gap-4">
            <div className="panel rounded-xl p-5">
              <h3 className="font-display font-semibold">Escríbenos</h3>
              <dl className="mt-3 flex flex-col gap-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-fg-muted">Correo</dt>
                  <dd>hola@aureacatering.pe</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-fg-muted">Teléfono</dt>
                  <dd className="tabular font-mono">+51 1 555 0142</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-fg-muted">Horario</dt>
                  <dd>Lun a vie, 8:00 – 18:00</dd>
                </div>
              </dl>
            </div>

            {urlWhatsapp ? (
              <a
                href={urlWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="panel flex items-center gap-3 rounded-xl p-5 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-success-soft text-success-soft-fg">
                  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
                    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.86 9.86 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.8 14.14c-.25.7-1.44 1.33-2 1.42-.51.08-1.16.11-1.87-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.29-5.07-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.6.85 2.06.92 2.21.08.15.13.32.02.52-.1.2-.16.32-.31.5l-.46.53c-.15.15-.31.32-.13.62.17.3.77 1.27 1.65 2.06 1.13 1.01 2.09 1.32 2.39 1.47.3.15.47.13.65-.08.17-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.35.07.12.07.72-.18 1.41Z" />
                  </svg>
                </span>
                <div>
                  <h3 className="font-display font-semibold">WhatsApp</h3>
                  <p className="text-sm text-fg-muted">Respuesta en horario laboral</p>
                </div>
              </a>
            ) : (
              <div className="panel rounded-xl p-5">
                <h3 className="font-display font-semibold">WhatsApp</h3>
                <p className="mt-1 text-sm text-fg-muted">
                  Define <code className="font-mono text-xs">VITE_WHATSAPP_NUMERO</code>{' '}
                  en <code className="font-mono text-xs">.env.local</code> para activar
                  este enlace.
                </p>
              </div>
            )}
          </div>

          {enviado ? (
            <div className="panel flex flex-col items-center justify-center gap-3 rounded-2xl p-10 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-success-soft text-success-soft-fg">
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m5 13 4 4L19 7" />
                </svg>
              </span>
              <h3 className="font-display text-xl font-semibold">Mensaje enviado</h3>
              <p className="text-sm text-fg-muted">
                Gracias por escribirnos. Te respondemos en breve.
              </p>
            </div>
          ) : (
            <form onSubmit={alEnviar} noValidate className="panel rounded-2xl p-6">
              <div className="flex flex-col gap-4">
                <InputField
                  etiqueta="Nombre"
                  name="nombre"
                  autoComplete="name"
                  requerido
                  error={errores.nombre}
                />
                <InputField
                  etiqueta="Correo"
                  name="email"
                  type="email"
                  autoComplete="email"
                  requerido
                  error={errores.email}
                />
                <TextareaField
                  etiqueta="Mensaje"
                  name="mensaje"
                  rows={5}
                  requerido
                  error={errores.mensaje}
                  placeholder="¿En qué podemos ayudarte?"
                />
              </div>

              {error && (
                <p
                  className="mt-4 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger-soft-fg"
                  role="alert"
                >
                  {error}
                </p>
              )}

              <Button type="submit" cargando={enviando} className="mt-5 w-full rounded-full">
                Enviar mensaje
              </Button>
            </form>
          )}
        </div>
      </section>
    </div>
  )
}
