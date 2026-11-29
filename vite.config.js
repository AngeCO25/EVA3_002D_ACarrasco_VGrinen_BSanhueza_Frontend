/* global process */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Desarrollo (npm run dev): /api se reenvia al gateway. Por defecto apunta al gateway local;
// para probar contra otro: API_PROXY=http://IP:8080 npm run dev
const destinoApi = process.env.API_PROXY ?? 'http://localhost:8080'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { '/api': destinoApi },
  },
  // Servidor de la EC2 (npm run build && npm run preview): el navegador solo habla con el puerto 80
  // y este servidor reenvia /api al gateway (puerto 8080, interno). Compilar SIN VITE_API_URL.
  preview: {
    host: true,
    port: 80,
    strictPort: true,
    allowedHosts: true,
    proxy: { '/api': 'http://127.0.0.1:8080' },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
    coverage: {
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
    },
  },
})
