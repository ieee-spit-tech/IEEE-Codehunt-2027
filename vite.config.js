import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Allow sharing the dev server through a Cloudflare quick tunnel.
    allowedHosts: ['.trycloudflare.com'],
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1600,
  },
})
