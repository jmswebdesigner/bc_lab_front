import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_PATH || "/",
  server: {
    proxy: {
      '/api/assets': {
        target: 'http://206.189.70.95:3001',
        changeOrigin: true,
      },
      '/api': {
        target: 'http://206.189.70.95:3001',
        rewrite: (path) => path.replace(/^\/api/, '/v1/api'),
      },
    },
  },
})
