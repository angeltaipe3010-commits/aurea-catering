import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/auth/AuthProvider'
import { RutaProtegida } from '@/auth/RutaProtegida'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Login } from '@/pages/Login'
import { Dashboard } from '@/pages/Dashboard'
import { Cotizaciones } from '@/pages/Cotizaciones'
import { Paquetes } from '@/pages/Paquetes'
import { Platos } from '@/pages/Platos'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Todo lo demás cuelga de la guarda de sesión. */}
          <Route element={<RutaProtegida />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="cotizaciones" element={<Cotizaciones />} />
              <Route path="paquetes" element={<Paquetes />} />
              <Route path="platos" element={<Platos />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
