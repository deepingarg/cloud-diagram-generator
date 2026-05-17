import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // Let Vite pre-bundle elkjs so CJS->ESM wrapping creates the default export
    include: ['elkjs/lib/elk.bundled.js'],
  },
  build: {
    sourcemap: false,
  },
})
