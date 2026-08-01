import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AuthContext, USUARIO_DEMO, type ContextoAuth } from './auth-context'

const CLAVE_SESION = 'aurea-demo-sesion'

/**
 * Sesión de la demostración.
 *
 * Antes esto era Supabase Auth con un JWT firmado. Sin servidor no hay nada
 * que firmar, así que el login es una comprobación contra una constante y un
 * indicador en localStorage.
 *
 * Conviene ser claro sobre lo que esto es y lo que no: **no es seguridad**.
 * Cualquiera puede escribir la clave en localStorage y entrar, o leer las
 * credenciales en el código. Es una puerta de atrezo que existe para que la
 * demo enseñe la pantalla de login y el flujo de sesión.
 *
 * Es aceptable porque detrás no hay nada que proteger: los datos son ficticios
 * y viven en el navegador de quien mira. En el proyecto con Supabase la
 * protección real nunca estuvo aquí, estaba en las políticas RLS del servidor.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<string | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    try {
      setUsuario(localStorage.getItem(CLAVE_SESION))
    } catch {
      // localStorage bloqueado: se arranca sin sesión.
    }
    setCargando(false)
  }, [])

  const entrar = useCallback(async (email: string, contrasena: string) => {
    // Retardo deliberado: sin él el botón de carga parpadea y la transición
    // se siente rota, no instantánea.
    await new Promise((r) => setTimeout(r, 400))

    const correo = email.trim().toLowerCase()
    if (correo !== USUARIO_DEMO.email || contrasena !== USUARIO_DEMO.contrasena) {
      throw new Error('Correo o contraseña incorrectos')
    }

    try {
      localStorage.setItem(CLAVE_SESION, correo)
    } catch {
      // Sin persistencia: la sesión dura hasta recargar.
    }
    setUsuario(correo)
  }, [])

  const salir = useCallback(async () => {
    try {
      localStorage.removeItem(CLAVE_SESION)
    } catch {
      /* sin persistencia */
    }
    setUsuario(null)
  }, [])

  const valor = useMemo<ContextoAuth>(
    () => ({ usuario, cargando, entrar, salir }),
    [usuario, cargando, entrar, salir],
  )

  return <AuthContext value={valor}>{children}</AuthContext>
}
