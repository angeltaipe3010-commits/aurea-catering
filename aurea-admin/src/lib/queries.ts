import { conRetardo, copia, leerBase, mutar, nuevoId } from '@/demo/almacen'
import type {
  CategoriaPlato,
  EstadoEvento,
  Evento,
  Paquete,
  Plato,
} from '@/types/database'

/**
 * Consultas del panel, resueltas contra el almacén local.
 *
 * A diferencia del sitio público, aquí no se filtra nada: el panel ve los
 * paquetes en borrador y todas las cotizaciones, igual que hacía con el rol
 * `authenticated` de Supabase.
 *
 * El cálculo de `total_estimado` lo hacía un trigger de PostgreSQL. Ahora vive
 * en `recalcularTotal`, en un solo sitio, para que no se desincronice entre
 * las tres operaciones que pueden alterarlo.
 */

const t = () => new Date().toISOString()

/* ── Eventos / cotizaciones ──────────────────────────────────────────────── */

export interface EventoConPaquete extends Evento {
  paquete: Pick<Paquete, 'nombre' | 'enfoque'> | null
}

export async function obtenerEventos(): Promise<EventoConPaquete[]> {
  const base = leerBase()

  const conPaquete: EventoConPaquete[] = base.eventos
    .map((e) => {
      const paquete = base.paquetes.find((p) => p.id === e.paquete_id)
      return {
        ...copia(e),
        paquete: paquete
          ? { nombre: paquete.nombre, enfoque: paquete.enfoque }
          : null,
      }
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at))

  return conRetardo(conPaquete)
}

/** Precio base por persona × comensales + cargos. Única fuente del total. */
function recalcularTotal(
  precioPorPersona: number,
  personas: number,
  cargos: number,
): number {
  return Math.round((precioPorPersona * personas + cargos) * 100) / 100
}

export async function actualizarEvento(
  id: string,
  cambios: {
    estado?: EstadoEvento
    cargos_adicionales?: number
    comentarios?: string | null
  },
): Promise<Evento> {
  const actualizado = mutar((base) => {
    const evento = base.eventos.find((e) => e.id === id)
    if (!evento) throw new Error('La cotización ya no existe')

    Object.assign(evento, cambios)

    const paquete = base.paquetes.find((p) => p.id === evento.paquete_id)
    evento.total_estimado = recalcularTotal(
      paquete?.precio_por_persona ?? 0,
      evento.num_personas,
      evento.cargos_adicionales,
    )
    evento.updated_at = t()

    return copia(evento)
  })

  return conRetardo(actualizado, 260)
}

export async function eliminarEvento(id: string): Promise<void> {
  mutar((base) => {
    base.eventos = base.eventos.filter((e) => e.id !== id)
  })
  await conRetardo(undefined, 260)
}

/* ── Paquetes ────────────────────────────────────────────────────────────── */

export async function obtenerPaquetesAdmin(): Promise<Paquete[]> {
  const base = leerBase()
  const ordenados = [...base.paquetes].sort((a, b) =>
    a.nombre.localeCompare(b.nombre, 'es'),
  )
  return conRetardo(copia(ordenados))
}

export type DatosPaquete = Omit<Paquete, 'id' | 'created_at' | 'updated_at'>

export async function guardarPaquete(
  datos: DatosPaquete,
  id?: string,
): Promise<Paquete> {
  const guardado = mutar((base) => {
    if (id) {
      const paquete = base.paquetes.find((p) => p.id === id)
      if (!paquete) throw new Error('El paquete ya no existe')
      Object.assign(paquete, datos, { updated_at: t() })

      // Cambiar el precio obliga a rehacer los totales de sus cotizaciones:
      // en la base de datos lo hacía el trigger, aquí hay que provocarlo.
      for (const evento of base.eventos) {
        if (evento.paquete_id !== id) continue
        evento.total_estimado = recalcularTotal(
          paquete.precio_por_persona,
          evento.num_personas,
          evento.cargos_adicionales,
        )
      }

      return copia(paquete)
    }

    const nuevo: Paquete = {
      ...datos,
      id: nuevoId('paq'),
      created_at: t(),
      updated_at: t(),
    }
    base.paquetes.push(nuevo)
    return copia(nuevo)
  })

  return conRetardo(guardado, 260)
}

export async function eliminarPaquete(id: string): Promise<void> {
  mutar((base) => {
    base.paquetes = base.paquetes.filter((p) => p.id !== id)
    // Equivalente al `on delete cascade` del esquema: sin esto quedarían
    // relaciones apuntando a un paquete que ya no existe.
    base.paquete_platos = base.paquete_platos.filter((r) => r.paquete_id !== id)
    // Y al `on delete set null` de eventos.paquete_id.
    for (const evento of base.eventos) {
      if (evento.paquete_id === id) evento.paquete_id = null
    }
  })
  await conRetardo(undefined, 260)
}

export async function alternarVisibilidad(
  id: string,
  visible: boolean,
): Promise<void> {
  mutar((base) => {
    const paquete = base.paquetes.find((p) => p.id === id)
    if (paquete) {
      paquete.visible = visible
      paquete.updated_at = t()
    }
  })
  await conRetardo(undefined, 160)
}

/* ── Relación paquete ↔ platos ───────────────────────────────────────────── */

export async function obtenerPlatosDePaquete(
  paqueteId: string,
): Promise<string[]> {
  const base = leerBase()
  const ids = base.paquete_platos
    .filter((r) => r.paquete_id === paqueteId)
    .map((r) => r.plato_id)
  return conRetardo(ids)
}

export async function guardarPlatosDePaquete(
  paqueteId: string,
  platoIds: string[],
): Promise<void> {
  mutar((base) => {
    base.paquete_platos = [
      ...base.paquete_platos.filter((r) => r.paquete_id !== paqueteId),
      ...platoIds.map((plato_id) => ({ paquete_id: paqueteId, plato_id })),
    ]
  })
  await conRetardo(undefined, 160)
}

/* ── Platos y categorías ─────────────────────────────────────────────────── */

export interface PlatoConCategoria extends Plato {
  categoria: Pick<CategoriaPlato, 'id' | 'nombre'> | null
}

export async function obtenerPlatos(): Promise<PlatoConCategoria[]> {
  const base = leerBase()

  const conCategoria: PlatoConCategoria[] = base.platos
    .map((p) => {
      const categoria = base.categorias.find((c) => c.id === p.categoria_id)
      return {
        ...copia(p),
        categoria: categoria
          ? { id: categoria.id, nombre: categoria.nombre }
          : null,
      }
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))

  return conRetardo(conCategoria)
}

export async function obtenerCategorias(): Promise<CategoriaPlato[]> {
  const base = leerBase()
  const ordenadas = [...base.categorias].sort((a, b) => a.orden - b.orden)
  return conRetardo(copia(ordenadas))
}

export type DatosPlato = Pick<
  Plato,
  'nombre' | 'descripcion' | 'foto_url' | 'categoria_id'
>

export async function guardarPlato(
  datos: DatosPlato,
  id?: string,
): Promise<Plato> {
  const guardado = mutar((base) => {
    if (id) {
      const plato = base.platos.find((p) => p.id === id)
      if (!plato) throw new Error('El plato ya no existe')
      Object.assign(plato, datos, { updated_at: t() })
      return copia(plato)
    }

    const nuevo: Plato = {
      ...datos,
      id: nuevoId('plt'),
      created_at: t(),
      updated_at: t(),
    }
    base.platos.push(nuevo)
    return copia(nuevo)
  })

  return conRetardo(guardado, 260)
}

export async function eliminarPlato(id: string): Promise<void> {
  mutar((base) => {
    base.platos = base.platos.filter((p) => p.id !== id)
    // El plato desaparece también de los paquetes que lo incluían.
    base.paquete_platos = base.paquete_platos.filter((r) => r.plato_id !== id)
  })
  await conRetardo(undefined, 260)
}
