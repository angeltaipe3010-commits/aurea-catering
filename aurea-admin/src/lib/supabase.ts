import { createClient } from '@supabase/supabase-js'
import { env } from './env'

/**
 * Cliente del panel interno.
 *
 * Al contrario que en aurea-web, aquí SÍ se persiste la sesión: es lo que
 * mantiene al usuario dentro entre recargas. Las mismas políticas RLS que
 * limitan al rol anon abren el acceso completo al rol authenticated, así que
 * todo el control está en el token, no en el código de esta app.
 */
export const supabase = createClient(env.supabaseUrl, env.supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    storageKey: 'aurea-admin-auth',
  },
})
