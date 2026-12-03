import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  build: { target: 'esnext', outDir: 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 4000 },
  esbuild: { target: 'esnext' },
});
