import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// En GitHub Pages el sitio vive en https://<usuario>.github.io/Porfolio/,
// así que la build de ese entorno usa esa subcarpeta como base.
// Localmente (y en Vercel/Netlify) sigue siendo la raíz.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss()],
})
