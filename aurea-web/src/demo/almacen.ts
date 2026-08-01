import type {
  CategoriaPlato,
  Evento,
  Mensaje,
  Paquete,
  PaquetePlato,
  Plato,
} from '@/types/database'
import {
  CATEGORIAS,
  EVENTOS,
  MENSAJES,
  PAQUETES,
  PAQUETE_PLATOS,
  PLATOS,
} from './semilla'

/**
 * Almacén de la demostración.
 *
 * Sustituye a Supabase. Los datos parten de una semilla fija incrustada en el
 * código y se guardan en localStorage, así que:
 *
 *   · quien abra la demo siempre encuentra el catálogo poblado
 *   · puede crear, editar y borrar de verdad, y sus cambios sobreviven a
 *     recargar la página
 *   · lo que toque no afecta a nadie más: cada navegador tiene su copia
 *   · puede volver al estado original cuando quiera, con reiniciar()
 *
 * Lo que en el proyecto con base de datos hacían los triggers de PostgreSQL
 * (calcular el total, blindar lo que envía el público) se reimplementa aquí.
 * Es la contrapartida de quitar el servidor: las reglas de negocio bajan al
 * cliente, donde son visibles y manipulables. Aceptable para una demo, nunca
 * para producción.
 */

const CLAVE = 'aurea-demo'

/** Subir esta versión invalida la copia guardada y vuelve a sembrar. */
const VERSION = 1

export interface BaseDemo {
  version: number
  categorias: CategoriaPlato[]
  platos: Plato[]
  paquetes: Paquete[]
  paquete_platos: PaquetePlato[]
  eventos: Evento[]
  mensajes: Mensaje[]
}

/* ── Utilidades ──────────────────────────────────────────────────────────── */

const ahora = () => new Date().toISOString()

/** Fecha desplazada respecto a hoy, en formato 'YYYY-MM-DD'. */
function fechaDesplazada(dias: number): string {
  const d = new Date()
  d.setDate(d.getDate() + dias)
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mes}-${dia}`
}

function marcaDesplazada(dias: number): string {
  const d = new Date()
  d.setDate(d.getDate() + dias)
  return d.toISOString()
}

export function nuevoId(prefijo: string): string {
  // randomUUID no existe en contextos no seguros (http en una IP de la red
  // local, por ejemplo), así que hay respaldo.
  const aleatorio =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10)
  return `${prefijo}-${aleatorio}`
}

/* ── Construcción de la base ─────────────────────────────────────────────── */

function sembrar(): BaseDemo {
  const t = ahora()

  const paquetes: Paquete[] = PAQUETES.map((p) => ({
    ...p,
    created_at: t,
    updated_at: t,
  }))

  const precioDe = (id: string | null) =>
    paquetes.find((p) => p.id === id)?.precio_por_persona ?? 0

  return {
    version: VERSION,
    categorias: CATEGORIAS.map((c) => ({ ...c, created_at: t })),
    platos: PLATOS.map((p) => ({ ...p, created_at: t, updated_at: t })),
    paquetes,
    paquete_platos: [...PAQUETE_PLATOS],
    eventos: EVENTOS.map((e) => {
      const total =
        precioDe(e.paquete_id) * e.num_personas + e.cargos_adicionales
      return {
        id: e.id,
        cliente_nombre: e.cliente_nombre,
        empresa: e.empresa,
        email: e.email,
        telefono: e.telefono,
        paquete_id: e.paquete_id,
        fecha_evento: fechaDesplazada(e.diasEvento),
        num_personas: e.num_personas,
        tipo_evento: e.tipo_evento,
        estado: e.estado,
        cargos_adicionales: e.cargos_adicionales,
        total_estimado: Math.round(total * 100) / 100,
        comentarios: e.comentarios,
        created_at: marcaDesplazada(e.diasCreado),
        updated_at: marcaDesplazada(e.diasCreado),
      }
    }),
    mensajes: MENSAJES.map((m) => ({
      id: m.id,
      nombre: m.nombre,
      email: m.email,
      mensaje: m.mensaje,
      leido: m.leido,
      created_at: marcaDesplazada(-m.diasAtras),
    })),
  }
}

/* ── Persistencia ────────────────────────────────────────────────────────── */

let cache: BaseDemo | null = null

export function leerBase(): BaseDemo {
  if (cache) return cache

  try {
    const crudo = localStorage.getItem(CLAVE)
    if (crudo) {
      const guardada = JSON.parse(crudo) as BaseDemo
      // Una semilla nueva invalida la copia vieja; si no, alguien que ya
      // visitó la demo se quedaría con un catálogo desactualizado para siempre.
      if (guardada.version === VERSION) {
        cache = guardada
        return cache
      }
    }
  } catch {
    // localStorage bloqueado (navegación privada en algunos navegadores) o
    // contenido corrupto: se siembra en memoria y la demo funciona igual,
    // solo que sin persistir entre recargas.
  }

  cache = sembrar()
  escribir(cache)
  return cache
}

function escribir(base: BaseDemo) {
  cache = base
  try {
    localStorage.setItem(CLAVE, JSON.stringify(base))
  } catch {
    // Sin persistencia; los cambios viven en memoria hasta recargar.
  }
}

/** Aplica una modificación sobre la base y la guarda. */
export function mutar<T>(fn: (base: BaseDemo) => T): T {
  const base = leerBase()
  const resultado = fn(base)
  escribir(base)
  return resultado
}

/** Devuelve la demo a su estado original. */
export function reiniciar(): void {
  cache = null
  try {
    localStorage.removeItem(CLAVE)
  } catch {
    /* sin persistencia */
  }
  escribir(sembrar())
}

/** ¿Se ha tocado algo respecto a la semilla? Para avisar antes de reiniciar. */
export function hayCambios(): boolean {
  const base = leerBase()
  return (
    base.paquetes.length !== PAQUETES.length ||
    base.platos.length !== PLATOS.length ||
    base.eventos.length !== EVENTOS.length
  )
}

/* ── Simulación de red ───────────────────────────────────────────────────── */

/**
 * Retardo artificial.
 *
 * Sin él, los datos llegarían en el mismo fotograma y no se vería ni un
 * esqueleto de carga. La demo debe enseñar la interfaz real, incluidos sus
 * estados intermedios.
 */
export function conRetardo<T>(valor: T, ms = 180): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(valor), ms))
}

/** Copia defensiva: impide que un componente mute el almacén sin querer. */
export function copia<T>(valor: T): T {
  return JSON.parse(JSON.stringify(valor)) as T
}
