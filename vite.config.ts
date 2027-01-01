import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
export default defineConfig({
  build: {
    rollupOptions: {
      output: { manualChunks: { react: ['react', 'react-dom'], motion: ['framer-motion'] } },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        lang: 'es',
        name: 'BitQuest — Learn Computer Science',
        short_name: 'BitQuest',
        description: 'Domina el lenguaje de las máquinas.',
        theme_color: '#0a0e1b',
        background_color: '#0a0e1b',
        display: 'standalone',
        icons: [192, 512].map((size) => ({
          src: './icon-' + size + '.png',
          sizes: size + 'x' + size,
          type: 'image/png',
        })),
      },
      workbox: { globPatterns: ['**/*.{js,css,html,webp,woff2,svg,png,glb}'] },
    }),
  ],
  test: { include: ['src/**/*.test.ts'] },
})
