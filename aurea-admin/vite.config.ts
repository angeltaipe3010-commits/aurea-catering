import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // Distinto del 5173 de aurea-web para tener las dos apps levantadas a la
    // vez. Al ser otro origen, además, la sesión del panel no se mezcla con el
    // localStorage del sitio público.
    port: 5174,
  },
})
