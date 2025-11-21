import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: '0.0.0.0', // Permitir acesso de qualquer interface
    cors: true, // Habilitar CORS no dev server
  },
})
