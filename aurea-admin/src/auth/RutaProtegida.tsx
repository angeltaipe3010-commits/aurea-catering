import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth'

/**
 * Guarda de rutas.
 *
 * Es una comodidad de interfaz, no la barrera de seguridad: quien pase por aquí
 * sin token igualmente recibe cero filas, porque RLS filtra en el servidor.
 */
export function RutaProtegida() {
  const { sesion, cargando } = useAuth()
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

  if (!sesion) {
    // `state` recuerda a dónde iba, para volver ahí tras el login.
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />
  }

  return <Outlet />
}
