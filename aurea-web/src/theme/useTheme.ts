import { useContext } from 'react'
import { TemaContext } from './theme-context'

export function useTheme() {
  const contexto = useContext(TemaContext)
  if (!contexto) {
    throw new Error('useTheme debe usarse dentro de <ThemeProvider>')
  }
  return contexto
}
