import { createContext } from 'react'

/** Lo que el usuario elige. 'system' delega en la preferencia del SO. */
export type Tema = 'light' | 'dark' | 'system'

/** Lo que acaba aplicándose al documento, ya resuelto. */
export type TemaResuelto = 'light' | 'dark'

export const CLAVE_TEMA = 'aurea-tema'

export interface ContextoTema {
  tema: Tema
  temaResuelto: TemaResuelto
  setTema: (tema: Tema) => void
  /** Alterna entre claro y oscuro partiendo del tema ya resuelto. */
  alternarTema: () => void
}

export const TemaContext = createContext<ContextoTema | null>(null)
