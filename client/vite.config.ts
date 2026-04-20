// NOTE: The active config is vite.config.js. Vite resolves .js before .ts,
// so this file is intentionally a mirror to prevent a broken fallback if the
// .js is ever removed. Do NOT import packages here that aren't in package.json.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
})
