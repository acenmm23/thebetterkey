import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  define: { __BUILD_YEAR__: new Date().getFullYear() },
  build: {
    rollupOptions: {
      output: {
        entryFileNames: 'assets/app.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
})
