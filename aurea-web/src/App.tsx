import { useEffect } from 'react'
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import { AvisoDemo } from '@/components/AvisoDemo'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import { Inicio } from '@/pages/Inicio'
import { Catalogo } from '@/pages/Catalogo'
import { PaqueteDetalle } from '@/pages/PaqueteDetalle'
import { Nosotros } from '@/pages/Nosotros'

/**
 * Al navegar, el navegador conserva la posición de scroll. En una SPA eso hace
 * que una página nueva abra a media altura. Se respeta el ancla (#contacto),
 * que sí debe desplazarse a su destino.
 */
function ScrollAlNavegar() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    window.scrollTo({ top: 0 })
  }, [pathname, hash])

  return null
}

function NoEncontrado() {
  return (
    <div className="contenedor py-24 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-3 font-display text-3xl font-semibold">Página no encontrada</h1>
      <p className="mx-auto mt-3 max-w-md text-fg-muted">
        El enlace no existe o el contenido se movió.
      </p>
      <Link to="/" className="mt-6 inline-block">
        <Button className="rounded-full">Volver al inicio</Button>
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollAlNavegar />

      <div className="flex min-h-dvh flex-col bg-bg">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-fg-on-brand"
        >
          Saltar al contenido
        </a>

        <AvisoDemo />
        <Header />

        <main id="contenido" className="flex-1">
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/catalogo" element={<Catalogo />} />
            <Route path="/paquete/:id" element={<PaqueteDetalle />} />
            <Route path="/nosotros" element={<Nosotros />} />
            <Route path="*" element={<NoEncontrado />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  )
}
