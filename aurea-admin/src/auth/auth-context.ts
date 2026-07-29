import { createContext } from 'react'
import type { Session, User } from '@supabase/supabase-js'

export interface ContextoAuth {
  sesion: Session | null
  usuario: User | null
  /** true mientras se resuelve la sesión guardada, al arrancar la app. */
  cargando: boolean
  /** La cuenta de demostración no puede borrar (ver es_usuario_demo en 02_rls.sql). */
  esDemo: boolean
  entrar: (email: string, contrasena: string) => Promise<void>
  salir: () => Promise<void>
}

export const AuthContext = createContext<ContextoAuth | null>(null)

export const EMAIL_DEMO = 'demo@demo.com'
