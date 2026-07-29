import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { AuthContext, EMAIL_DEMO, type ContextoAuth } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Session | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let vigente = true

    // getSession() lee la sesión ya guardada; onAuthStateChange cubre el resto
    // del ciclo de vida (login, logout, refresco del token en otra pestaña).
    supabase.auth.getSession().then(({ data }) => {
      if (!vigente) return
      setSesion(data.session)
      setCargando(false)
    })

    const { data: suscripcion } = supabase.auth.onAuthStateChange((_evento, nueva) => {
      setSesion(nueva)
      setCargando(false)
    })

    return () => {
      vigente = false
      suscripcion.subscription.unsubscribe()
    }
  }, [])

  const entrar = useCallback(async (email: string, contrasena: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: contrasena,
    })
    // Supabase devuelve el mismo mensaje para usuario inexistente y contraseña
    // incorrecta, a propósito: distinguirlos permitiría enumerar cuentas.
    if (error) throw new Error(error.message)
  }, [])

  const salir = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const valor = useMemo<ContextoAuth>(
    () => ({
      sesion,
      usuario: sesion?.user ?? null,
      cargando,
      esDemo: sesion?.user?.email === EMAIL_DEMO,
      entrar,
      salir,
    }),
    [sesion, cargando, entrar, salir],
  )

  return <AuthContext value={valor}>{children}</AuthContext>
}
