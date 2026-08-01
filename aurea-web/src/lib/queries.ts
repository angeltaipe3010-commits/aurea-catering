import { conRetardo, copia, leerBase, mutar, nuevoId } from '@/demo/almacen'
import type {
  CategoriaPlato,
  NuevoEvento,
  NuevoMensaje,
  Paquete,
  Plato,
} from '@/types/database'

/**
 * Consultas del sitio público, resueltas contra el almacén local.
 *
 * Antes esto hablaba con Supabase y era RLS quien decidía qué podía ver o
 * escribir un visitante. Sin servidor, esas reglas se reimplementan aquí:
 *
 *   · solo se devuelven los paquetes publicados (`visible`)
 *   · una cotización nueva nace siempre como 'cotizado', sin cargos, y con el
 *     total recalculado desde el precio real del paquete
 *
 * En el proyecto con base de datos esto era irrompible porque vivía en el
 * servidor. Aquí es una convención del cliente: cualquiera puede abrir la
 * consola y saltársela. Es el precio de una demo sin backend, y por eso los
 * datos son de mentira.
 */

export async function obtenerPaquetes(): Promise<Paquete[]> {
  const base = leerBase()
  const visibles = base.paquetes
    .filter((p) => p.visible)
    .sort((a, b) => a.precio_por_persona - b.precio_por_persona)

  return conRetardo(copia(visibles))
}

export async function obtenerPaquete(id: string): Promise<Paquete | null> {
  const base = leerBase()
  // Un paquete en borrador no debe ser accesible ni conociendo su enlace.
  const encontrado = base.paquetes.find((p) => p.id === id && p.visible)
  return conRetardo(encontrado ? copia(encontrado) : null)
}

export interface PlatoConCategoria extends Plato {
  categoria: Pick<CategoriaPlato, 'nombre' | 'orden'> | null
}

/** Platos de un paquete, ordenados por categoría para agruparlos en la vista. */
export async function obtenerPlatosDePaquete(
  paqueteId: string,
): Promise<PlatoConCategoria[]> {
  const base = leerBase()

  const ids = new Set(
    base.paquete_platos
      .filter((r) => r.paquete_id === paqueteId)
      .map((r) => r.plato_id),
  )

  const platos: PlatoConCategoria[] = base.platos
    .filter((p) => ids.has(p.id))
    .map((p) => {
      const categoria = base.categorias.find((c) => c.id === p.categoria_id)
      return {
        ...copia(p),
        categoria: categoria
          ? { nombre: categoria.nombre, orden: categoria.orden }
          : null,
      }
    })

  platos.sort((a, b) => {
    const ordenA = a.categoria?.orden ?? 99
    const ordenB = b.categoria?.orden ?? 99
    if (ordenA !== ordenB) return ordenA - ordenB
    return a.nombre.localeCompare(b.nombre, 'es')
  })

  return conRetardo(platos)
}

/** Agrupa platos por nombre de categoría, conservando el orden ya aplicado. */
export function agruparPorCategoria(
  platos: PlatoConCategoria[],
): { categoria: string; platos: PlatoConCategoria[] }[] {
  const grupos: { categoria: string; platos: PlatoConCategoria[] }[] = []

  for (const plato of platos) {
    const nombre = plato.categoria?.nombre ?? 'Otros'
    const ultimo = grupos.at(-1)
    if (ultimo && ultimo.categoria === nombre) ultimo.platos.push(plato)
    else grupos.push({ categoria: nombre, platos: [plato] })
  }

  return grupos
}

/** Fecha de hoy en 'YYYY-MM-DD' local. */
function hoyISO(): string {
  const d = new Date()
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mes}-${dia}`
}

export async function crearEvento(evento: NuevoEvento): Promise<void> {
  mutar((base) => {
    const paquete = base.paquetes.find((p) => p.id === evento.paquete_id)

    // Las tres validaciones que hacía el trigger eventos_calcular_total.
    if (evento.fecha_evento < hoyISO()) {
      throw new Error('La fecha del evento no puede estar en el pasado')
    }
    if (evento.paquete_id && !paquete?.visible) {
      throw new Error('El paquete indicado no está disponible')
    }
    if (paquete && evento.num_personas < paquete.minimo_personas) {
      throw new Error(
        `El mínimo para este paquete es ${paquete.minimo_personas} personas`,
      )
    }

    const total = (paquete?.precio_por_persona ?? 0) * evento.num_personas
    const t = new Date().toISOString()

    base.eventos.unshift({
      ...evento,
      id: nuevoId('evt'),
      // El público no decide estos tres campos, los fija el sistema.
      estado: 'cotizado',
      cargos_adicionales: 0,
      total_estimado: Math.round(total * 100) / 100,
      created_at: t,
      updated_at: t,
    })
  })

  await conRetardo(undefined, 320)
}

export async function crearMensaje(mensaje: NuevoMensaje): Promise<void> {
  mutar((base) => {
    base.mensajes.unshift({
      ...mensaje,
      id: nuevoId('msg'),
      leido: false,
      created_at: new Date().toISOString(),
    })
  })

  await conRetardo(undefined, 320)
}
