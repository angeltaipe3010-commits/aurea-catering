import { useCallback, useMemo, useState, type FormEvent } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { SlideOver } from '@/components/SlideOver'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { InputField, SelectField, TextareaField } from '@/components/ui/Field'
import { Skeleton } from '@/components/ui/Skeleton'
import { useConsulta } from '@/hooks/useConsulta'
import { useAuth } from '@/auth/useAuth'
import {
  alternarVisibilidad,
  eliminarPaquete,
  guardarPaquete,
  guardarPlatosDePaquete,
  obtenerPaquetesAdmin,
  obtenerPlatos,
  obtenerPlatosDePaquete,
} from '@/lib/queries'
import { ENFOQUES, etiquetaEnfoque, moneda } from '@/lib/constants'
import type { EnfoquePaquete, Paquete } from '@/types/database'

export function Paquetes() {
  const paquetes = useConsulta(obtenerPaquetesAdmin)
  const platos = useConsulta(obtenerPlatos)
  const { esDemo } = useAuth()

  const [editando, setEditando] = useState<Paquete | null>(null)
  const [creando, setCreando] = useState(false)
  const [errorFila, setErrorFila] = useState<string | null>(null)

  const lista = useMemo(() => paquetes.datos ?? [], [paquetes.datos])

  async function cambiarVisibilidad(paquete: Paquete) {
    setErrorFila(null)
    try {
      await alternarVisibilidad(paquete.id, !paquete.visible)
      paquetes.reintentar()
    } catch (e) {
      setErrorFila(e instanceof Error ? e.message : 'No se pudo cambiar la visibilidad.')
    }
  }

  async function borrar(paquete: Paquete) {
    if (!window.confirm(`¿Eliminar el paquete "${paquete.nombre}"?`)) return
    setErrorFila(null)
    try {
      await eliminarPaquete(paquete.id)
      paquetes.reintentar()
    } catch (e) {
      setErrorFila(e instanceof Error ? e.message : 'No se pudo eliminar.')
    }
  }

  return (
    <>
      <PageHeader
        titulo="Paquetes"
        descripcion="Paquetes visibles en el sitio público."
        accion={<Button onClick={() => setCreando(true)}>Agregar paquete</Button>}
      />

      {errorFila && (
        <p
          className="mb-4 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger-soft-fg"
          role="alert"
        >
          {errorFila}
        </p>
      )}

      {paquetes.error ? (
        <div className="panel rounded-xl p-8 text-center">
          <p className="text-sm text-fg-muted">{paquetes.error}</p>
          <Button
            variante="contorno"
            tamano="sm"
            className="mt-3"
            onClick={paquetes.reintentar}
          >
            Reintentar
          </Button>
        </div>
      ) : paquetes.cargando ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-56 rounded-xl" />
          ))}
        </div>
      ) : lista.length === 0 ? (
        <div className="panel rounded-xl p-10 text-center">
          <p className="font-display font-semibold">Todavía no hay paquetes</p>
          <Button className="mt-4" onClick={() => setCreando(true)}>
            Crear el primero
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {lista.map((paquete) => (
            <article key={paquete.id} className="panel flex flex-col rounded-xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display font-semibold">{paquete.nombre}</h2>
                  <p className="mt-0.5 text-xs text-fg-subtle">
                    {etiquetaEnfoque(paquete.enfoque)}
                  </p>
                </div>
                <Badge tono={paquete.visible ? 'exito' : 'neutro'} conPunto>
                  {paquete.visible ? 'Visible' : 'Oculto'}
                </Badge>
              </div>

              {paquete.descripcion && (
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-fg-muted">
                  {paquete.descripcion}
                </p>
              )}

              <dl className="mt-4 flex gap-6 text-sm">
                <div>
                  <dt className="text-xs text-fg-subtle">Precio / persona</dt>
                  <dd className="tabular font-display font-semibold text-brand">
                    {moneda(paquete.precio_por_persona)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-fg-subtle">Mínimo</dt>
                  <dd className="tabular font-display font-semibold">
                    {paquete.minimo_personas}
                  </dd>
                </div>
              </dl>

              <div className="mt-auto flex flex-wrap gap-2 pt-5">
                <Button tamano="sm" variante="contorno" onClick={() => setEditando(paquete)}>
                  Editar
                </Button>
                <Button
                  tamano="sm"
                  variante="fantasma"
                  onClick={() => cambiarVisibilidad(paquete)}
                >
                  {paquete.visible ? 'Ocultar' : 'Publicar'}
                </Button>
                {!esDemo && (
                  <Button
                    tamano="sm"
                    variante="fantasma"
                    className="ml-auto text-danger"
                    onClick={() => borrar(paquete)}
                  >
                    Eliminar
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <FormularioPaquete
        abierto={creando || editando !== null}
        paquete={editando}
        platosDisponibles={platos.datos ?? []}
        onCerrar={() => {
          setCreando(false)
          setEditando(null)
        }}
        onGuardado={() => {
          setCreando(false)
          setEditando(null)
          paquetes.reintentar()
        }}
      />
    </>
  )
}

/* ── Formulario ───────────────────────────────────────────────────────────── */

function FormularioPaquete({
  abierto,
  paquete,
  platosDisponibles,
  onCerrar,
  onGuardado,
}: {
  abierto: boolean
  paquete: Paquete | null
  platosDisponibles: { id: string; nombre: string; categoria: { nombre: string } | null }[]
  onCerrar: () => void
  onGuardado: () => void
}) {
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [seleccion, setSeleccion] = useState<Set<string>>(new Set())

  const idActual = paquete?.id ?? 'nuevo'

  // Carga los platos ya asociados al abrir en modo edición.
  const consultaPlatos = useCallback(
    () => (paquete ? obtenerPlatosDePaquete(paquete.id) : Promise.resolve([])),
    [paquete],
  )
  const asociados = useConsulta(consultaPlatos, [idActual])

  /* Volcado inicial de la selección, una sola vez por apertura.
     El centinela es imprescindible: sin él, desmarcar el último plato dejaría
     la selección vacía y el volcado la rellenaría otra vez, haciendo imposible
     dejar un paquete sin platos. */
  const [sincronizadoPara, setSincronizadoPara] = useState<string | null>(null)

  if (!abierto && sincronizadoPara !== null) {
    setSincronizadoPara(null)
  } else if (abierto && !asociados.cargando && sincronizadoPara !== idActual) {
    setSincronizadoPara(idActual)
    setSeleccion(new Set(asociados.datos ?? []))
    setError(null)
  }

  function alternarPlato(id: string) {
    setSeleccion((previa) => {
      const siguiente = new Set(previa)
      if (siguiente.has(id)) siguiente.delete(id)
      else siguiente.add(id)
      return siguiente
    })
  }

  async function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setGuardando(true)
    setError(null)

    const datos = new FormData(evento.currentTarget)
    const leer = (campo: string) => String(datos.get(campo) ?? '').trim()

    try {
      const guardado = await guardarPaquete(
        {
          nombre: leer('nombre'),
          descripcion: leer('descripcion') || null,
          foto_url: leer('foto_url') || null,
          precio_por_persona: Number(datos.get('precio_por_persona')),
          minimo_personas: Number(datos.get('minimo_personas')),
          enfoque: leer('enfoque') as EnfoquePaquete,
          visible: datos.get('visible') === 'on',
        },
        paquete?.id,
      )

      await guardarPlatosDePaquete(guardado.id, [...seleccion])
      onGuardado()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar el paquete.')
    } finally {
      setGuardando(false)
    }
  }

  // Agrupa el selector por categoría: con 18 platos una lista plana es difícil
  // de recorrer.
  const porCategoria = useMemo(() => {
    const mapa = new Map<string, typeof platosDisponibles>()
    for (const plato of platosDisponibles) {
      const clave = plato.categoria?.nombre ?? 'Sin categoría'
      const grupo = mapa.get(clave) ?? []
      grupo.push(plato)
      mapa.set(clave, grupo)
    }
    return [...mapa.entries()]
  }, [platosDisponibles])

  return (
    <SlideOver
      abierto={abierto}
      titulo={paquete ? 'Editar paquete' : 'Nuevo paquete'}
      descripcion={paquete?.nombre}
      onCerrar={onCerrar}
      pie={
        <>
          <Button variante="fantasma" tamano="sm" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button tamano="sm" form="form-paquete" type="submit" cargando={guardando}>
            Guardar paquete
          </Button>
        </>
      }
    >
      <form id="form-paquete" onSubmit={alEnviar} className="flex flex-col gap-4">
        <InputField
          etiqueta="Nombre"
          name="nombre"
          requerido
          defaultValue={paquete?.nombre ?? ''}
          key={`nombre-${idActual}`}
        />
        <TextareaField
          etiqueta="Descripción corta"
          name="descripcion"
          rows={3}
          defaultValue={paquete?.descripcion ?? ''}
          key={`desc-${idActual}`}
        />
        <InputField
          etiqueta="URL de la foto"
          name="foto_url"
          type="url"
          placeholder="https://…"
          defaultValue={paquete?.foto_url ?? ''}
          key={`foto-${idActual}`}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            etiqueta="Precio / persona"
            name="precio_por_persona"
            type="number"
            min={0}
            step="0.01"
            requerido
            defaultValue={paquete?.precio_por_persona ?? ''}
            key={`precio-${idActual}`}
          />
          <InputField
            etiqueta="Mínimo de personas"
            name="minimo_personas"
            type="number"
            min={1}
            requerido
            defaultValue={paquete?.minimo_personas ?? 10}
            key={`min-${idActual}`}
          />
        </div>

        <SelectField
          etiqueta="Enfoque"
          name="enfoque"
          requerido
          defaultValue={paquete?.enfoque ?? ''}
          key={`enfoque-${idActual}`}
        >
          <option value="" disabled>
            Selecciona un tipo de servicio
          </option>
          {ENFOQUES.map((enfoque) => (
            <option key={enfoque.valor} value={enfoque.valor}>
              {enfoque.etiqueta}
            </option>
          ))}
        </SelectField>

        <label className="flex items-center gap-3 rounded-lg border border-line bg-bg-subtle px-4 py-3">
          <input
            type="checkbox"
            name="visible"
            defaultChecked={paquete?.visible ?? false}
            key={`visible-${idActual}`}
            className="size-4 accent-[var(--brand)]"
          />
          <span className="text-sm">
            <span className="font-medium">Visible en el sitio público</span>
            <span className="block text-xs text-fg-subtle">
              Si está desmarcado, el paquete queda como borrador.
            </span>
          </span>
        </label>

        <fieldset className="mt-2">
          <legend className="text-sm font-medium">Platos incluidos</legend>
          <p className="mt-0.5 mb-3 text-xs text-fg-subtle">
            {seleccion.size} seleccionados
          </p>

          {asociados.cargando ? (
            <Skeleton className="h-40 rounded-lg" />
          ) : porCategoria.length === 0 ? (
            <p className="text-sm text-fg-muted">
              No hay platos todavía. Créalos en la sección Platos.
            </p>
          ) : (
            <div className="flex max-h-80 flex-col gap-4 overflow-y-auto rounded-lg border border-line p-3">
              {porCategoria.map(([categoria, platos]) => (
                <div key={categoria}>
                  <p className="text-xs font-semibold tracking-[0.12em] text-fg-subtle uppercase">
                    {categoria}
                  </p>
                  <div className="mt-2 flex flex-col gap-1">
                    {platos.map((plato) => (
                      <label
                        key={plato.id}
                        className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-bg-subtle"
                      >
                        <input
                          type="checkbox"
                          checked={seleccion.has(plato.id)}
                          onChange={() => alternarPlato(plato.id)}
                          className="size-4 accent-[var(--brand)]"
                        />
                        {plato.nombre}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </fieldset>

        {error && (
          <p
            className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger-soft-fg"
            role="alert"
          >
            {error}
          </p>
        )}
      </form>
    </SlideOver>
  )
}
