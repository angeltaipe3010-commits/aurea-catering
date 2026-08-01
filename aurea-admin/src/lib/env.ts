/**
 * Configuración de la aplicación.
 *
 * Ya no hace falta ninguna variable obligatoria: la demo funciona sin backend,
 * con los datos incrustados en `src/demo/semilla.ts` y guardados en el
 * navegador de quien la visita. No hay claves que configurar ni que filtrar.
 *
 * Las credenciales de acceso viven en `src/auth/auth-context.ts`, a la vista,
 * porque son de atrezo: sin servidor no hay nada que autenticar de verdad.
 *
 * Si algún día se vuelve a conectar Supabase, este es el sitio donde volverían
 * a exigirse VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.
 */
export const env = {
  esDemo: true,
} as const
