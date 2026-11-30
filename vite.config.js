import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Mobile-first: modern browsers only, smaller output
    target: 'es2020',
    cssCodeSplit: true,
    // Used by scripts/prerender-seo.mjs to add per-route <link rel="modulepreload">
    manifest: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Stable, long-cached React runtime. Other packages (icons, confetti)
          // follow the code-split chunks that actually use them.
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
        }
      }
    }
  },
  server: {
    host: true,
    port: 5173,
    open: false
  }
})
