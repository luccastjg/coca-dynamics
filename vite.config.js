import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Permite acesso via IP na rede local
    port: 5173
  },
  build: {
    rollupOptions: {
      output: {
        // Bibliotecas pesadas em chunks próprios: ficam em cache entre deploys
        // e só carregam quando a página que as usa é aberta.
        manualChunks: {
          motion: ['framer-motion'],
          charts: ['recharts']
        }
      }
    }
  }
})
