import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { InputField } from '@/components/ui/Field'
import { Logo } from '@/components/ui/Logo'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useAuth } from '@/auth/useAuth'
import { USUARIO_DEMO } from '@/auth/auth-context'

export function Login() {
  const { usuario, cargando, entrar } = useAuth()
  const ubicacion = useLocation()
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!cargando && usuario) {
    const destino = (ubicacion.state as { desde?: string } | null)?.desde ?? '/'
    return <Navigate to={destino} replace />
  }

  async function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setError(null)
    setEnviando(true)

    const datos = new FormData(evento.currentTarget)
    try {
      await entrar(
        String(datos.get('email') ?? '').trim(),
        String(datos.get('contrasena') ?? ''),
      )
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'No se pudo iniciar sesión.',
      )
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      {/* El velo de marca da algo de calidez a una pantalla que, si no, sería
          una caja blanca centrada sobre gris. */}
      <div className="velo-marca grid min-h-dvh place-items-center p-4">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex items-center justify-between">
            <Logo />
            <ThemeToggle />
          </div>

          <form onSubmit={alEnviar} className="panel rounded-2xl p-7">
            <h1 className="font-display text-2xl font-semibold">Iniciar sesión</h1>
            <p className="mt-1 text-sm text-fg-muted">
              Panel de administración de Aurea Catering.
            </p>

            {/* Credenciales ya escritas: quien abre una demo no debería tener
                que teclear nada para pasar de la primera pantalla. */}
            <div className="mt-6 flex flex-col gap-4">
              <InputField
                etiqueta="Correo electrónico"
                name="email"
                type="email"
                autoComplete="email"
                defaultValue={USUARIO_DEMO.email}
                requerido
                autoFocus
              />
              <InputField
                etiqueta="Contraseña"
                name="contrasena"
                type="password"
                autoComplete="current-password"
                defaultValue={USUARIO_DEMO.contrasena}
                requerido
              />
            </div>

            {error && (
              <p
                className="mt-4 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger-soft-fg"
                role="alert"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              tamano="lg"
              cargando={enviando}
              className="mt-6 w-full"
            >
              Entrar
            </Button>

            <div className="mt-5 rounded-md bg-brand-soft px-3 py-2.5 text-xs text-brand-soft-fg">
              <p className="font-semibold">Modo demostración</p>
              <p className="mt-1">
                Entra con <span className="font-mono">{USUARIO_DEMO.email}</span>{' '}
                / <span className="font-mono">{USUARIO_DEMO.contrasena}</span>,
                ya rellenados. Los datos viven en tu navegador: puedes crear,
                editar y borrar sin afectar a nadie.
              </p>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
