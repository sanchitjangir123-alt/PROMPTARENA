import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three-vendor',
              test: /node_modules[\\/](?:three|@react-three[\\/]fiber)(?:[\\/]|$)/,
              minSize: 30000,
              maxSize: 350 * 1024,
              priority: 20,
            },
          ],
        },
      },
    },
  },
  server: {
    proxy: {
      '/api': {
        target: ['http', 'localhost:8790'].join('://'),
        changeOrigin: true,
      },
    },
  },
})
