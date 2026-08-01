/**
 * Configuración de la aplicación.
 *
 * Ya no hace falta ninguna variable obligatoria: la demo funciona sin backend,
 * con los datos incrustados en `src/demo/semilla.ts` y guardados en el
 * navegador de quien la visita. No hay claves que configurar ni que filtrar.
 *
 * Si algún día se vuelve a conectar Supabase, este es el sitio donde volverían
 * a exigirse VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.
 */
export const env = {
  /** Número de WhatsApp en formato internacional sin signos, p. ej. 51987654321. */
  whatsapp: import.meta.env.VITE_WHATSAPP_NUMERO ?? '',
  /** Se muestra en el aviso de modo demostración. */
  esDemo: true,
} as const
