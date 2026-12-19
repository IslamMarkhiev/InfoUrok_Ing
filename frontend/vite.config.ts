import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Backend (FastAPI) работает на 127.0.0.1:8000.
    // Прокси убирает проблемы CORS и корректно передаёт httpOnly cookie авторизации.
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:' + (process.env.EDUSPACE_API_PORT || '8000'),
        changeOrigin: true,
      },
    },
  },
})

