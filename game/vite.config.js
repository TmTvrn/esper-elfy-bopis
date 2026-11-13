import { defineConfig } from 'vite';

// Relative base so the built game works from any folder or URL.
export default defineConfig({
  base: './',
  server: { port: 5173 },
  build: { outDir: 'dist', chunkSizeWarningLimit: 1000 },
});
