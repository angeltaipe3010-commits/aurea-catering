import { supabase } from './supabase'
import type {
  CategoriaPlato,
  EstadoEvento,
  Evento,
  Paquete,
  Plato,
} from '@/types/database'

/* ── Eventos / cotizaciones ──────────────────────────────────────────────── */

export interface EventoConPaquete extends Evento {
  paquete: Pick<Paquete, 'nombre' | 'enfoque'> | null
}

export async function obtenerEventos(): Promise<EventoConPaquete[]> {
  const { data, error } = await supabase
    .from('eventos')
    .select('*, paquete:paquetes(nombre, enfoque)')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as EventoConPaquete[]
}

/**
 * Actualiza los campos internos de un evento.
 *
 * No envía `total_estimado`: lo recalcula el trigger eventos_calcular_total al
 * detectar el cambio en cargos_adicionales. Mandarlo desde el cliente sería
 * duplicar la regla de negocio en dos sitios.
 */
export async function actualizarEvento(
  id: string,
  cambios: { estado?: EstadoEvento; cargos_adicionales?: number; comentarios?: string | null },
): Promise<Evento> {
  const { data, error } = await supabase
    .from('eventos')
    .update(cambios)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Evento
}

export async function eliminarEvento(id: string): Promise<void> {
  const { error } = await supabase.from('eventos').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

/* ── Paquetes ────────────────────────────────────────────────────────────── */

export async function obtenerPaquetesAdmin(): Promise<Paquete[]> {
  const { data, error } = await supabase
    .from('paquetes')
    .select('*')
    .order('nombre')

  if (error) throw new Error(error.message)
  return data ?? []
}

export type DatosPaquete = Omit<Paquete, 'id' | 'created_at' | 'updated_at'>

export async function guardarPaquete(
  datos: DatosPaquete,
  id?: string,
): Promise<Paquete> {
  const consulta = id
    ? supabase.from('paquetes').update(datos).eq('id', id)
    : supabase.from('paquetes').insert(datos)

  const { data, error } = await consulta.select().single()
  if (error) throw new Error(error.message)
  return data as Paquete
}

export async function eliminarPaquete(id: string): Promise<void> {
  const { error } = await supabase.from('paquetes').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function alternarVisibilidad(id: string, visible: boolean): Promise<void> {
  const { error } = await supabase.from('paquetes').update({ visible }).eq('id', id)
  if (error) throw new Error(error.message)
}

/* ── Relación paquete ↔ platos ───────────────────────────────────────────── */

export async function obtenerPlatosDePaquete(paqueteId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('paquete_platos')
    .select('plato_id')
    .eq('paquete_id', paqueteId)

  if (error) throw new Error(error.message)
  return (data ?? []).map((f) => f.plato_id as string)
}

/**
 * Sincroniza los platos de un paquete.
 *
 * Borra e inserta en lugar de calcular el diff: son listas de una decena de
 * elementos y el borrado aquí no es destructivo (paquete_platos es la única
 * tabla donde la cuenta demo sí puede borrar, ver 02_rls.sql).
 */
export async function guardarPlatosDePaquete(
  paqueteId: string,
  platoIds: string[],
): Promise<void> {
  const { error: errorBorrado } = await supabase
    .from('paquete_platos')
    .delete()
    .eq('paquete_id', paqueteId)
  if (errorBorrado) throw new Error(errorBorrado.message)

  if (platoIds.length === 0) return

  const { error } = await supabase
    .from('paquete_platos')
    .insert(platoIds.map((plato_id) => ({ paquete_id: paqueteId, plato_id })))
  if (error) throw new Error(error.message)
}

/* ── Platos y categorías ─────────────────────────────────────────────────── */

export interface PlatoConCategoria extends Plato {
  categoria: Pick<CategoriaPlato, 'id' | 'nombre'> | null
}

export async function obtenerPlatos(): Promise<PlatoConCategoria[]> {
  const { data, error } = await supabase
    .from('platos')
    .select('*, categoria:categorias_platos(id, nombre)')
    .order('nombre')

  if (error) throw new Error(error.message)
  return (data ?? []) as PlatoConCategoria[]
}

export async function obtenerCategorias(): Promise<CategoriaPlato[]> {
  const { data, error } = await supabase
    .from('categorias_platos')
    .select('*')
    .order('orden')

  if (error) throw new Error(error.message)
  return data ?? []
}

export type DatosPlato = Pick<
  Plato,
  'nombre' | 'descripcion' | 'foto_url' | 'categoria_id'
>

export async function guardarPlato(datos: DatosPlato, id?: string): Promise<Plato> {
  const consulta = id
    ? supabase.from('platos').update(datos).eq('id', id)
    : supabase.from('platos').insert(datos)

  const { data, error } = await consulta.select().single()
  if (error) throw new Error(error.message)
  return data as Plato
}

export async function eliminarPlato(id: string): Promise<void> {
  const { error } = await supabase.from('platos').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
