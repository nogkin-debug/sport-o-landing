import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/sport-o-landing/', // ВАЖНО: Это название вашего репозитория на GitHub
})