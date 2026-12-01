import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' để chạy được ở mọi nơi: GitHub Pages (kể cả /ten-repo/), Vercel, Netlify, hosting riêng
export default defineConfig({
  plugins: [react()],
  base: './',
})
