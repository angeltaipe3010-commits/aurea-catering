import { useMemo, useState, type FormEvent } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { SlideOver } from '@/components/SlideOver'
import { Button } from '@/components/ui/Button'
import { InputField, SelectField, TextareaField } from '@/components/ui/Field'
import { Imagen } from '@/components/ui/Imagen'
import { Skeleton } from '@/components/ui/Skeleton'
import { useConsulta } from '@/hooks/useConsulta'
import { useAuth } from '@/auth/useAuth'
import {
  eliminarPlato,
  guardarPlato,
  obtenerCategorias,
  obtenerPlatos,
  type PlatoConCategoria,
} from '@/lib/queries'

export function Platos() {
  const platos = useConsulta(obtenerPlatos)
  const categorias = useConsulta(obtenerCategorias)
  const { esDemo } = useAuth()

  const [busqueda, setBusqueda] = useState('')
  const [editando, setEditando] = useState<PlatoConCategoria | null>(null)
  const [creando, setCreando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    const lista = platos.datos ?? []
    if (!texto) return lista
    return lista.filter((p) =>
      [p.nombre, p.descripcion, p.categoria?.nombre]
        .filter(Boolean)
        .some((campo) => String(campo).toLowerCase().includes(texto)),
    )
  }, [platos.datos, busqueda])

  async function borrar(plato: PlatoConCategoria) {
    if (!window.confirm(`¿Eliminar el plato "${plato.nombre}"?`)) return
    setError(null)
    try {
      await eliminarPlato(plato.id)
      platos.reintentar()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo eliminar.')
    }
  }

  return (
    <>
      <PageHeader
        titulo="Platos"
        descripcion="Catálogo de platos usados en los paquetes."
        accion={<Button onClick={() => setCreando(true)}>Agregar plato</Button>}
      />

      <div className="panel mb-4 rounded-xl p-4">
        <InputField
          etiqueta="Buscar"
          placeholder="Nombre, descripción o categoría"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="max-w-md"
        />
      </div>

      {error && (
        <p
          className="mb-4 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger-soft-fg"
          role="alert"
        >
          {error}
        </p>
      )}

      <div className="panel overflow-hidden rounded-xl">
        {platos.error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-fg-muted">{platos.error}</p>
            <Button
              variante="contorno"
              tamano="sm"
              className="mt-3"
              onClick={platos.reintentar}
            >
              Reintentar
            </Button>
          </div>
        ) : platos.cargando ? (
          <div className="flex flex-col gap-2 p-5">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : filtrados.length === 0 ? (
          <p className="p-10 text-center text-sm text-fg-muted">
            {busqueda ? 'Ningún plato coincide.' : 'Todavía no hay platos.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs tracking-wide text-fg-subtle uppercase">
                  <th className="px-5 py-3 font-medium">Plato</th>
                  <th className="px-5 py-3 font-medium">Categoría</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtrados.map((plato) => (
                  <tr key={plato.id} className="transition-colors hover:bg-bg-subtle/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Imagen
                          src={plato.foto_url}
                          className="size-10 shrink-0 rounded-md object-cover"
                        />
                        <div className="min-w-0">
                          <p className="font-medium">{plato.nombre}</p>
                          {plato.descripcion && (
                            <p className="max-w-md truncate text-xs text-fg-subtle">
                              {plato.descripcion}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-fg-muted">
                      {plato.categoria?.nombre ?? '—'}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <Button
                          tamano="sm"
                          variante="contorno"
                          onClick={() => setEditando(plato)}
                        >
                          Editar
                        </Button>
                        {!esDemo && (
                          <Button
                            tamano="sm"
                            variante="fantasma"
                            className="text-danger"
                            onClick={() => borrar(plato)}
                          >
                            Eliminar
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <FormularioPlato
        abierto={creando || editando !== null}
        plato={editando}
        categorias={categorias.datos ?? []}
        onCerrar={() => {
          setCreando(false)
          setEditando(null)
        }}
        onGuardado={() => {
          setCreando(false)
          setEditando(null)
          platos.reintentar()
        }}
      />
    </>
  )
}

function FormularioPlato({
  abierto,
  plato,
  categorias,
  onCerrar,
  onGuardado,
}: {
  abierto: boolean
  plato: PlatoConCategoria | null
  categorias: { id: string; nombre: string }[]
  onCerrar: () => void
  onGuardado: () => void
}) {
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const idActual = plato?.id ?? 'nuevo'

  async function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setGuardando(true)
    setError(null)

    const datos = new FormData(evento.currentTarget)
    const leer = (campo: string) => String(datos.get(campo) ?? '').trim()

    try {
      await guardarPlato(
        {
          nombre: leer('nombre'),
          descripcion: leer('descripcion') || null,
          foto_url: leer('foto_url') || null,
          categoria_id: leer('categoria_id') || null,
        },
        plato?.id,
      )
      onGuardado()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar el plato.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <SlideOver
      abierto={abierto}
      titulo={plato ? 'Editar plato' : 'Nuevo plato'}
      descripcion={plato?.nombre}
      onCerrar={onCerrar}
      pie={
        <>
          <Button variante="fantasma" tamano="sm" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button tamano="sm" form="form-plato" type="submit" cargando={guardando}>
            Guardar plato
          </Button>
        </>
      }
    >
      <form id="form-plato" onSubmit={alEnviar} className="flex flex-col gap-4">
        <InputField
          etiqueta="Nombre"
          name="nombre"
          requerido
          defaultValue={plato?.nombre ?? ''}
          key={`nombre-${idActual}`}
        />
        <TextareaField
          etiqueta="Descripción"
          name="descripcion"
          rows={3}
          defaultValue={plato?.descripcion ?? ''}
          key={`desc-${idActual}`}
        />
        <SelectField
          etiqueta="Categoría"
          name="categoria_id"
          defaultValue={plato?.categoria_id ?? ''}
          key={`cat-${idActual}`}
        >
          <option value="">Sin categoría</option>
          {categorias.map((categoria) => (
            <option key={categoria.id} value={categoria.id}>
              {categoria.nombre}
            </option>
          ))}
        </SelectField>
        <InputField
          etiqueta="URL de la foto"
          name="foto_url"
          type="url"
          placeholder="https://…"
          defaultValue={plato?.foto_url ?? ''}
          key={`foto-${idActual}`}
        />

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
