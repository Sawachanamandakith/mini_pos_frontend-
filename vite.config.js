import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Proxy API requests in dev to avoid CORS issues. Requests from the
// browser to paths starting with /Product or /Invoice will be forwarded
// to the backend at http://localhost:60748.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // forward /Product/* to backend
      '/Product': {
       // target: 'http://localhost:60748',
        target: 'http://localhost:8081',
        changeOrigin: true,
        secure: false,
      },
      // forward /Invoice/* to backend
      '/Invoice': {
        target: 'http://localhost:8081',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
