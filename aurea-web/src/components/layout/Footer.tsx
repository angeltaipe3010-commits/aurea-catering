import { Link } from 'react-router-dom'
import { Logo } from '@/components/ui/Logo'

const COLUMNAS = [
  {
    titulo: 'Servicios',
    enlaces: [
      { texto: 'Coffee breaks', a: '/catalogo?enfoque=coffee_break' },
      { texto: 'Desayunos corporativos', a: '/catalogo?enfoque=desayuno_corporativo' },
      { texto: 'Almuerzos ejecutivos', a: '/catalogo?enfoque=almuerzo_ejecutivo' },
      { texto: 'Cócteles', a: '/catalogo?enfoque=coctel' },
    ],
  },
  {
    titulo: 'Empresa',
    enlaces: [
      { texto: 'Nosotros', a: '/nosotros' },
      { texto: 'Todos los paquetes', a: '/catalogo' },
      { texto: 'Contacto', a: '/nosotros#contacto' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="mt-24 px-4 pb-6 sm:px-6">
      <div className="panel mx-auto max-w-7xl rounded-2xl px-6 py-10 sm:px-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-fg-muted">
              Catering corporativo en Lima y alrededores. Montaje, personal y
              vajilla incluidos en el precio por persona.
            </p>
            <span className="filete mt-5" />
          </div>

          {COLUMNAS.map((columna) => (
            <nav key={columna.titulo} aria-label={columna.titulo}>
              <h2 className="font-display text-sm font-semibold">{columna.titulo}</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {columna.enlaces.map((enlace) => (
                  <li key={enlace.texto}>
                    <Link
                      to={enlace.a}
                      className="text-sm text-fg-muted transition-colors hover:text-brand"
                    >
                      {enlace.texto}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-xs text-fg-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Aurea Catering.</p>
          <p>Proyecto de portafolio. Aurea Catering es una empresa ficticia.</p>
        </div>
      </div>
    </footer>
  )
}
