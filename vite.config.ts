import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
// Set base to '/match-helper/' for GitHub Pages deployment
// Change this to your actual repo name if different
export default defineConfig({
  plugins: [react()],
  base: '/match-helper/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
