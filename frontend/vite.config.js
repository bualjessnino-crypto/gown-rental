import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Requests starting with /api are forwarded to the backend,
// so the frontend can just call fetch('/api/gowns').
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:4000' },
  },
})
