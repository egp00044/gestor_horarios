// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    strictPort: true,
    hmr: {
      clientPort: 443
    },
    proxy: {
      '/api': 'http://localhost:3000'
    },
    allowedHosts: ['3ed9-150-214-100-106.ngrok-free.app']
  }
})
