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
/**
 * Número de WhatsApp de la empresa ficticia.
 *
 * Tiene valor por defecto a propósito. Sin él, un despliegue sin la variable
 * definida enseñaba al visitante un mensaje de desarrollo pidiendo rellenar
 * `.env.local`, que no pinta nada en una demo pública. Como la empresa entera
 * es ficticia, un número de ejemplo es más honesto que una instrucción para
 * el programador.
 */
const WHATSAPP_POR_DEFECTO = '51987654321'

export const env = {
  /** Formato internacional sin signos ni espacios. */
  whatsapp: import.meta.env.VITE_WHATSAPP_NUMERO || WHATSAPP_POR_DEFECTO,
  /** Se muestra en el aviso de modo demostración. */
  esDemo: true,
} as const
