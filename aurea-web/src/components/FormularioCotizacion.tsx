import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { InputField, SelectField, TextareaField } from '@/components/ui/Field'
import { crearEvento } from '@/lib/queries'
import { moneda } from '@/lib/constants'
import type { Paquete } from '@/types/database'

const TIPOS_EVENTO = [
  'Reunión de directorio',
  'Capacitación interna',
  'Lanzamiento de producto',
  'Aniversario institucional',
  'Junta de accionistas',
  'Visita de inversionistas',
  'Cena de fin de año',
  'Otro',
]

type Errores = Partial<Record<string, string>>

/** Fecha de hoy en 'YYYY-MM-DD' local, para el atributo `min` del input date. */
function hoyISO() {
  const d = new Date()
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mes}-${dia}`
}

export function FormularioCotizacion({ paquete }: { paquete: Paquete }) {
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [errores, setErrores] = useState<Errores>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [personas, setPersonas] = useState(String(paquete.minimo_personas))

  const minimo = hoyISO()

  /* Estimación en vivo. Es orientativa: el total real lo calcula el trigger
     en la base de datos, que es la única fuente de verdad del precio. */
  const estimado = useMemo(() => {
    const n = Number(personas)
    if (!Number.isFinite(n) || n <= 0) return null
    return n * paquete.precio_por_persona
  }, [personas, paquete.precio_por_persona])

  async function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErrorGeneral(null)

    const datos = new FormData(evento.currentTarget)
    const leer = (campo: string) => String(datos.get(campo) ?? '').trim()

    const numPersonas = Number(datos.get('num_personas'))
    const nuevos: Errores = {}

    if (!leer('cliente_nombre')) nuevos.cliente_nombre = 'Indica tu nombre.'
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(leer('email')))
      nuevos.email = 'Introduce un correo válido.'
    if (!leer('fecha_evento')) nuevos.fecha_evento = 'Indica la fecha del evento.'
    else if (leer('fecha_evento') < minimo)
      nuevos.fecha_evento = 'La fecha no puede estar en el pasado.'

    if (!Number.isFinite(numPersonas) || numPersonas < paquete.minimo_personas)
      nuevos.num_personas = `El mínimo para este paquete es ${paquete.minimo_personas} personas.`

    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return

    setEnviando(true)
    try {
      await crearEvento({
        cliente_nombre: leer('cliente_nombre'),
        empresa: leer('empresa') || null,
        email: leer('email'),
        telefono: leer('telefono') || null,
        paquete_id: paquete.id,
        fecha_evento: leer('fecha_evento'),
        num_personas: numPersonas,
        tipo_evento: leer('tipo_evento') || null,
        comentarios: leer('comentarios') || null,
      })
      setEnviado(true)
    } catch (e) {
      setErrorGeneral(
        e instanceof Error ? e.message : 'No se pudo enviar la solicitud.',
      )
    } finally {
      setEnviando(false)
    }
  }

  if (enviado) {
    return (
      <div className="panel flex flex-col items-center gap-3 rounded-2xl p-8 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-success-soft text-success-soft-fg">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 13 4 4L19 7" />
          </svg>
        </span>
        <h2 className="font-display text-xl font-semibold">¡Solicitud enviada!</h2>
        <p className="text-sm text-fg-muted">
          Hemos recibido tu cotización para <strong>{paquete.nombre}</strong>. Te
          respondemos por correo en menos de 24 horas.
        </p>
        <div className="mt-2 flex gap-3">
          <Link to="/catalogo">
            <Button variante="contorno" tamano="sm">
              Ver otros paquetes
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={alEnviar} noValidate className="panel rounded-2xl p-6">
      <h2 className="font-display text-xl font-semibold">Cotiza este paquete</h2>
      <p className="mt-1 text-sm text-fg-muted">
        Respuesta en menos de 24 horas, sin compromiso.
      </p>

      <div className="mt-6 flex flex-col gap-4">
        <InputField
          etiqueta="Nombre de contacto"
          name="cliente_nombre"
          autoComplete="name"
          requerido
          error={errores.cliente_nombre}
        />
        <InputField etiqueta="Empresa" name="empresa" autoComplete="organization" />
        <InputField
          etiqueta="Correo corporativo"
          name="email"
          type="email"
          autoComplete="email"
          requerido
          error={errores.email}
        />
        <InputField etiqueta="Teléfono" name="telefono" type="tel" autoComplete="tel" />

        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            etiqueta="N° de personas"
            name="num_personas"
            type="number"
            min={paquete.minimo_personas}
            value={personas}
            onChange={(e) => setPersonas(e.target.value)}
            requerido
            error={errores.num_personas}
            ayuda={`Mínimo ${paquete.minimo_personas}.`}
          />
          <InputField
            etiqueta="Fecha del evento"
            name="fecha_evento"
            type="date"
            min={minimo}
            requerido
            error={errores.fecha_evento}
          />
        </div>

        <SelectField etiqueta="Tipo de evento" name="tipo_evento" defaultValue="">
          <option value="">Sin especificar</option>
          {TIPOS_EVENTO.map((tipo) => (
            <option key={tipo} value={tipo}>
              {tipo}
            </option>
          ))}
        </SelectField>

        <TextareaField
          etiqueta="Comentarios"
          name="comentarios"
          rows={3}
          placeholder="Restricciones alimentarias, horarios, lugar del montaje…"
        />
      </div>

      {estimado !== null && (
        <div className="mt-5 flex items-baseline justify-between rounded-lg bg-brand-soft px-4 py-3">
          <span className="text-sm text-brand-soft-fg">Estimado</span>
          <span className="tabular font-display text-lg font-semibold text-brand-soft-fg">
            {moneda(estimado)}
          </span>
        </div>
      )}
      <p className="mt-2 text-xs text-fg-subtle">
        Referencial. No incluye cargos adicionales por traslado o montaje especial.
      </p>

      {errorGeneral && (
        <p className="mt-4 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger-soft-fg" role="alert">
          {errorGeneral}
        </p>
      )}

      <Button type="submit" tamano="lg" cargando={enviando} className="mt-5 w-full rounded-full">
        Solicitar cotización
      </Button>
    </form>
  )
}
