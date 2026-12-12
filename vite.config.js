import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: {
    main: resolve(import.meta.dirname, 'index.html'),
    level1: resolve(import.meta.dirname, 'level1.html'),
    investment1: resolve(import.meta.dirname, 'investment1.html'),
    investment2: resolve(import.meta.dirname, 'investment2.html'),
    investment3: resolve(import.meta.dirname, 'investment3.html'),
  } } },
})
