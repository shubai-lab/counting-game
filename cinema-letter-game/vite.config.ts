import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // GitHub Pages 子目录部署：/counting-game/cinema-letter-game/
  base: '/counting-game/cinema-letter-game/',
  server: {
    port: 5175,
    open: false,
  },
})
