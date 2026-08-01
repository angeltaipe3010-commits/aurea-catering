import { createContext } from 'react'

/** Credenciales de la demostración. Se muestran en la propia pantalla de login. */
export const USUARIO_DEMO = {
  email: 'demo@aurea.pe',
  contrasena: 'demo1234',
} as const

export interface ContextoAuth {
  /** Correo de la sesión, o null si no hay ninguna. */
  usuario: string | null
  /** true mientras se resuelve la sesión guardada, al arrancar la app. */
  cargando: boolean
  entrar: (email: string, contrasena: string) => Promise<void>
  salir: () => Promise<void>
}

export const AuthContext = createContext<ContextoAuth | null>(null)
