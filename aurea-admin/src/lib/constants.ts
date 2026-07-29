import type { EnfoquePaquete, EstadoEvento } from '@/types/database'

/**
 * Etiquetas de dominio.
 *
 * Las claves DEBEN coincidir con los CHECK y ENUM de supabase/01_schema.sql.
 * Archivo compartido con aurea-admin: si se añade un enfoque, hay que tocar el
 * SQL, este archivo en ambos repos y nada más.
 */

interface OpcionEnfoque {
  valor: EnfoquePaquete
  etiqueta: string
  descripcion: string
}

export const ENFOQUES: readonly OpcionEnfoque[] = [
  {
    valor: 'coffee_break',
    etiqueta: 'Coffee break',
    descripcion: 'Pausas de media mañana y media tarde',
  },
  {
    valor: 'desayuno_corporativo',
    etiqueta: 'Desayuno corporativo',
    descripcion: 'Aperturas de jornada y reuniones tempranas',
  },
  {
    valor: 'almuerzo_ejecutivo',
    etiqueta: 'Almuerzo ejecutivo',
    descripcion: 'Servicio en mesa para directorios y clientes',
  },
  {
    valor: 'coctel',
    etiqueta: 'Cóctel',
    descripcion: 'Formato de pie para lanzamientos y networking',
  },
  {
    valor: 'cena_gala',
    etiqueta: 'Cena de gala',
    descripcion: 'Menús de varios tiempos con montaje completo',
  },
] as const

const ETIQUETAS_ENFOQUE = Object.fromEntries(
  ENFOQUES.map((e) => [e.valor, e.etiqueta]),
) as Record<EnfoquePaquete, string>

export function etiquetaEnfoque(enfoque: EnfoquePaquete): string {
  return ETIQUETAS_ENFOQUE[enfoque] ?? enfoque
}

/**
 * Estados de un evento, en orden de avance del embudo.
 * `tono` mapea al sistema de color de Badge, no a un color literal.
 */
interface OpcionEstado {
  valor: EstadoEvento
  etiqueta: string
  tono: 'neutro' | 'aviso' | 'marca' | 'exito' | 'peligro'
  /** Terminal: el evento ya no avanza. Deja de contar como pendiente. */
  cerrado: boolean
}

export const ESTADOS_EVENTO: readonly OpcionEstado[] = [
  { valor: 'cotizado', etiqueta: 'Cotizado', tono: 'neutro', cerrado: false },
  { valor: 'en_negociacion', etiqueta: 'En negociación', tono: 'aviso', cerrado: false },
  { valor: 'confirmado', etiqueta: 'Confirmado', tono: 'marca', cerrado: false },
  { valor: 'realizado', etiqueta: 'Realizado', tono: 'exito', cerrado: true },
  { valor: 'cancelado', etiqueta: 'Cancelado', tono: 'peligro', cerrado: true },
] as const

const POR_ESTADO = Object.fromEntries(
  ESTADOS_EVENTO.map((e) => [e.valor, e]),
) as Record<EstadoEvento, OpcionEstado>

export function estadoEvento(estado: EstadoEvento): OpcionEstado {
  return POR_ESTADO[estado]
}

/** Formato de moneda del negocio (soles peruanos). */
const formateadorMoneda = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
  maximumFractionDigits: 0,
})

export function moneda(valor: number): string {
  return formateadorMoneda.format(valor)
}

const formateadorFecha = new Intl.DateTimeFormat('es-PE', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

/** Acepta 'YYYY-MM-DD' de Postgres sin desfase de zona horaria. */
export function fechaLarga(iso: string): string {
  const [anio, mes, dia] = iso.slice(0, 10).split('-').map(Number)
  if (!anio || !mes || !dia) return iso
  return formateadorFecha.format(new Date(anio, mes - 1, dia))
}
