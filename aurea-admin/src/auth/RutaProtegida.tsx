import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth'

/**
 * Guarda de rutas.
 *
 * En modo demostración es solo una comodidad de interfaz: evita enseñar
 * pantallas sin sesión, pero no protege nada, porque los datos están en el
 * navegador de quien mira. Ver el comentario de AuthProvider.
 */
export function RutaProtegida() {
  const { usuario, cargando } = useAuth()
  const ubicacion = useLocation()

  // Sin esta espera, al recargar se ve un parpadeo al login antes de que
  // getSession() devuelva la sesión guardada.
  if (cargando) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <div
          role="status"
          aria-label="Cargando sesión"
          className="size-8 animate-spin rounded-full border-2 border-brand border-t-transparent"
        />
      </div>
    )
  }

  if (!usuario) {
    // `state` recuerda a dónde iba, para volver ahí tras el login.
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />
  }

  return <Outlet />
}
