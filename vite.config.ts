import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/majority-votes-micro-project-/',
  plugins: [react()],
  server: { host: '0.0.0.0' },
})
