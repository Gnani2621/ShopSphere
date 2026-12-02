
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: [
      'a4734299b2e4c4ebb8fd9328d5a66f47-1867211690.ap-south-1.elb.amazonaws.com'
    ],
    proxy: {
      '/api': {
        target: 'http://backend-service:5000',
        changeOrigin: true
      }
    }
  }
})
