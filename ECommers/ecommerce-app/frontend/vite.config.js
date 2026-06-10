import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
  host: '127.0.0.1',
  port: 5174,
  proxy: {
    '/api': {
      target: 'http://hp:8001',
      // target: 'https://localhost:7001/',
      changeOrigin: true,
      secure: false
    }
  }
}
})