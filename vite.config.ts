import { readFileSync } from 'node:fs'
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
    {
      name: 'python-runtime',
      apply: 'build',
      buildStart() {
        for (const file of [
          'pyodide.js',
          'pyodide.asm.js',
          'pyodide.asm.wasm',
          'python_stdlib.zip',
          'pyodide-lock.json',
        ])
          this.emitFile({
            type: 'asset',
            fileName: 'python-0277/' + file,
            source: readFileSync('node_modules/pyodide/' + file),
          })
      },
    },
    {
      name: 'python-local',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const file = req.url?.split('/')[2]
          if (
            req.url?.startsWith('/python-0277/') &&
            file &&
            [
              'pyodide.js',
              'pyodide.asm.js',
              'pyodide.asm.wasm',
              'python_stdlib.zip',
              'pyodide-lock.json',
            ].includes(file)
          ) {
            res.end(readFileSync('node_modules/pyodide/' + file))
            return
          }
          next()
        })
      },
    },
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
      workbox: {
        globIgnores: ['**/python-0277/**'],
        runtimeCaching: [
          {
            urlPattern: /\/python-0277\/[^/]+$/,
            handler: 'CacheFirst',
            options: { cacheName: 'bq-python-0277', cacheableResponse: { statuses: [200] } },
          },
        ],
        globPatterns: ['**/*.{js,css,html,webp,woff2,svg,png,glb}'],
      },
    }),
  ],
  test: { include: ['src/**/*.test.ts'] },
})
