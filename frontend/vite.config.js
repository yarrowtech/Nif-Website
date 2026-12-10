import { defineConfig } from 'vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  build: { manifest: true },
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      'react-helmet-async': path.resolve(__dirname, 'src/lib/helmetShim.js'),
    },
  },
  server:{
    host: true,
    proxy: {
      "/api": "http://localhost:5000",
    },
  }
})
