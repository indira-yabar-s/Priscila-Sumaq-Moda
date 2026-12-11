import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // "npm start" (vite preview) sirve la web ya compilada; en Railway acepta su dominio
  preview: { allowedHosts: true },
})
