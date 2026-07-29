/**
 * Tipos de la base de datos, escritos a mano para que coincidan con
 * supabase/01_schema.sql.
 *
 * Este archivo es idéntico en aurea-web y aurea-admin: es el contrato de datos
 * compartido. Cuando cambie el esquema, se regenera y se copia a ambos repos:
 *
 *   npx supabase gen types typescript --project-id <ID> --schema public
 */

/**
 * Embudo de una cotización.
 * `realizado` y `cancelado` son terminales: el evento se sirvió o se perdió.
 */
export type EstadoEvento =
  | 'cotizado'
  | 'en_negociacion'
  | 'confirmado'
  | 'realizado'
  | 'cancelado'

export type EnfoquePaquete =
  | 'coffee_break'
  | 'desayuno_corporativo'
  | 'almuerzo_ejecutivo'
  | 'coctel'
  | 'cena_gala'

export interface CategoriaPlato {
  id: string
  nombre: string
  orden: number
  created_at: string
}

export interface Plato {
  id: string
  nombre: string
  descripcion: string | null
  foto_url: string | null
  categoria_id: string | null
  created_at: string
  updated_at: string
}

export interface Paquete {
  id: string
  nombre: string
  descripcion: string | null
  foto_url: string | null
  precio_por_persona: number
  minimo_personas: number
  enfoque: EnfoquePaquete
  visible: boolean
  created_at: string
  updated_at: string
}

export interface PaquetePlato {
  paquete_id: string
  plato_id: string
}

export interface Evento {
  id: string
  cliente_nombre: string
  empresa: string | null
  email: string
  telefono: string | null
  paquete_id: string | null
  /** ISO 'YYYY-MM-DD'. */
  fecha_evento: string
  num_personas: number
  tipo_evento: string | null
  estado: EstadoEvento
  cargos_adicionales: number
  total_estimado: number
  comentarios: string | null
  created_at: string
  updated_at: string
}

export interface Mensaje {
  id: string
  nombre: string
  email: string
  mensaje: string
  leido: boolean
  created_at: string
}

/**
 * Lo que el formulario público puede enviar.
 *
 * Deliberadamente NO incluye estado, cargos_adicionales ni total_estimado: el
 * rol anon no decide esos campos, los fija el trigger eventos_calcular_total.
 * Ver supabase/01_schema.sql.
 */
export type NuevoEvento = Pick<
  Evento,
  | 'cliente_nombre'
  | 'empresa'
  | 'email'
  | 'telefono'
  | 'paquete_id'
  | 'fecha_evento'
  | 'num_personas'
  | 'tipo_evento'
  | 'comentarios'
>

export type NuevoMensaje = Pick<Mensaje, 'nombre' | 'email' | 'mensaje'>
