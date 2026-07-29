import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App.tsx'
import { ThemeProvider } from './theme/ThemeProvider.tsx'

const contenedor = document.getElementById('root')
if (!contenedor) throw new Error('No se encontró #root en index.html')

createRoot(contenedor).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
