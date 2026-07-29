import { supabase } from './supabase'
import type {
  CategoriaPlato,
  NuevoEvento,
  NuevoMensaje,
  Paquete,
  Plato,
} from '@/types/database'

/**
 * Consultas del sitio público.
 *
 * Ninguna filtra por `visible`: de eso ya se encarga RLS (política
 * "paquetes: lectura pública de visibles"). Repetir el filtro aquí daría una
 * falsa sensación de que la seguridad vive en el cliente.
 */

export async function obtenerPaquetes(): Promise<Paquete[]> {
  const { data, error } = await supabase
    .from('paquetes')
    .select('*')
    .order('precio_por_persona', { ascending: true })

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function obtenerPaquete(id: string): Promise<Paquete | null> {
  const { data, error } = await supabase
    .from('paquetes')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data
}

export interface PlatoConCategoria extends Plato {
  categoria: Pick<CategoriaPlato, 'nombre' | 'orden'> | null
}

/** Platos de un paquete, ya ordenados por categoría para agruparlos en la vista. */
export async function obtenerPlatosDePaquete(
  paqueteId: string,
): Promise<PlatoConCategoria[]> {
  const { data, error } = await supabase
    .from('paquete_platos')
    .select('platos(*, categoria:categorias_platos(nombre, orden))')
    .eq('paquete_id', paqueteId)

  if (error) throw new Error(error.message)

  // El embed devuelve { platos: {...} }; se aplana y se ordena en cliente
  // porque PostgREST no ordena por una columna de una tabla anidada.
  const platos = (data ?? [])
    .map((fila) => (fila as unknown as { platos: PlatoConCategoria }).platos)
    .filter(Boolean)

  return platos.sort((a, b) => {
    const ordenA = a.categoria?.orden ?? 99
    const ordenB = b.categoria?.orden ?? 99
    if (ordenA !== ordenB) return ordenA - ordenB
    return a.nombre.localeCompare(b.nombre, 'es')
  })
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

/**
 * Envía una cotización.
 *
 * No pide `select()` de vuelta: el rol anon tiene INSERT pero no SELECT sobre
 * eventos, así que pedir la fila devuelta haría fallar la petición entera.
 */
export async function crearEvento(evento: NuevoEvento): Promise<void> {
  const { error } = await supabase.from('eventos').insert(evento)
  if (error) throw new Error(error.message)
}

export async function crearMensaje(mensaje: NuevoMensaje): Promise<void> {
  const { error } = await supabase.from('mensajes').insert(mensaje)
  if (error) throw new Error(error.message)
}
