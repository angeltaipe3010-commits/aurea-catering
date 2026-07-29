import { createClient } from '@supabase/supabase-js'
import { env } from './env'

/**
 * Cliente público de Supabase.
 *
 * Usa la clave anon, que es pública por diseño: lo que protege los datos son
 * las políticas RLS de supabase/02_rls.sql, no el secreto de esta clave.
 *
 * Sin sesión: el sitio público nunca autentica a nadie. Desactivar la
 * persistencia evita además que un token del panel de administración, abierto
 * en el mismo navegador, se cuele en las consultas del sitio y devuelva
 * paquetes ocultos.
 */
export const supabase = createClient(env.supabaseUrl, env.supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
})
