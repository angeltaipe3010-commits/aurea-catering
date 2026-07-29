import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  CLAVE_TEMA,
  TemaContext,
  type ContextoTema,
  type Tema,
  type TemaResuelto,
} from './theme-context'

const consultaOscuro = '(prefers-color-scheme: dark)'

function leerTemaGuardado(): Tema {
  if (typeof window === 'undefined') return 'system'
  const guardado = window.localStorage.getItem(CLAVE_TEMA)
  return guardado === 'light' || guardado === 'dark' || guardado === 'system'
    ? guardado
    : 'system'
}

function resolver(tema: Tema): TemaResuelto {
  if (tema !== 'system') return tema
  return window.matchMedia(consultaOscuro).matches ? 'dark' : 'light'
}

/**
 * Escribe la clase .dark en <html>. El CSS no consulta prefers-color-scheme
 * directamente (ver tokens.css): toda la decisión pasa por aquí, para que una
 * elección explícita del usuario gane siempre a la preferencia del sistema.
 */
function aplicarAlDocumento(resuelto: TemaResuelto) {
  const raiz = document.documentElement
  raiz.classList.toggle('dark', resuelto === 'dark')
  // Alinea los controles nativos (scrollbars, inputs de fecha) con el tema.
  raiz.style.colorScheme = resuelto
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tema, setTemaEstado] = useState<Tema>(leerTemaGuardado)
  const [temaResuelto, setTemaResuelto] = useState<TemaResuelto>(() =>
    resolver(leerTemaGuardado()),
  )

  useEffect(() => {
    const resuelto = resolver(tema)
    setTemaResuelto(resuelto)
    aplicarAlDocumento(resuelto)
    window.localStorage.setItem(CLAVE_TEMA, tema)
  }, [tema])

  // Solo en modo 'system' seguimos al SO en vivo.
  useEffect(() => {
    if (tema !== 'system') return

    const media = window.matchMedia(consultaOscuro)
    const alCambiar = (evento: MediaQueryListEvent) => {
      const resuelto: TemaResuelto = evento.matches ? 'dark' : 'light'
      setTemaResuelto(resuelto)
      aplicarAlDocumento(resuelto)
    }

    media.addEventListener('change', alCambiar)
    return () => media.removeEventListener('change', alCambiar)
  }, [tema])

  const setTema = useCallback((siguiente: Tema) => setTemaEstado(siguiente), [])

  const alternarTema = useCallback(() => {
    setTemaEstado(temaResuelto === 'dark' ? 'light' : 'dark')
  }, [temaResuelto])

  const valor = useMemo<ContextoTema>(
    () => ({ tema, temaResuelto, setTema, alternarTema }),
    [tema, temaResuelto, setTema, alternarTema],
  )

  return <TemaContext value={valor}>{children}</TemaContext>
}
