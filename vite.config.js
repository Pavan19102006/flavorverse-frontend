import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          animations: ['framer-motion'],
          supabase: ['@supabase/supabase-js']
        }
      }
    }
  },
  server: {
    hmr: {
      overlay: false
    },
    port: 5173,
    host: true
  },
  preview: {
    port: 5173,
    host: true
  }
})
