/**
 * Lectura y validación del entorno.
 *
 * Falla en el arranque y no en la primera consulta: un error de configuración
 * en Vercel debe ser evidente al abrir la página, no un fetch silencioso que
 * devuelve una lista vacía.
 */

function requerida(nombre: string, valor: string | undefined): string {
  if (!valor || valor.trim() === '') {
    throw new Error(
      `Falta la variable de entorno ${nombre}. ` +
        'Copia .env.example a .env.local y rellénala con los datos de tu proyecto Supabase.',
    )
  }
  return valor.trim()
}

/**
 * Valida la URL del proyecto.
 *
 * Solo el origen: nada de rutas. supabase-js añade él mismo `/rest/v1` y
 * `/auth/v1`, así que pegar la URL con la ruta incluida —un error fácil,
 * porque es la que aparece en los ejemplos de la documentación— produce
 * `/rest/v1/rest/v1/...` y un 404 con el mensaje "Invalid path specified in
 * request URL", que no dice nada de dónde está el problema.
 */
function urlProyecto(valor: string): string {
  const limpia = valor.replace(/\/+$/, '')

  let url: URL
  try {
    url = new URL(limpia)
  } catch {
    throw new Error(
      `VITE_SUPABASE_URL no es una URL válida: "${valor}". ` +
        'Debe ser el Project URL completo, por ejemplo https://abcdefgh.supabase.co',
    )
  }

  if (url.pathname !== '/' && url.pathname !== '') {
    throw new Error(
      `VITE_SUPABASE_URL debe ser solo el origen, sin ruta. ` +
        `Recibido "${valor}"; usa "${url.origin}". ` +
        'La librería añade /rest/v1 y /auth/v1 por su cuenta.',
    )
  }

  return url.origin
}

export const env = {
  supabaseUrl: urlProyecto(
    requerida('VITE_SUPABASE_URL', import.meta.env.VITE_SUPABASE_URL),
  ),
  supabaseAnonKey: requerida(
    'VITE_SUPABASE_ANON_KEY',
    import.meta.env.VITE_SUPABASE_ANON_KEY,
  ),
  /** Número de WhatsApp en formato internacional sin signos, p. ej. 51987654321. */
  whatsapp: import.meta.env.VITE_WHATSAPP_NUMERO ?? '',
} as const
