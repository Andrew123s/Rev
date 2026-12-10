import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    chunkSizeWarningLimit: 900, // three.js alone is ~600 kB minified
  },
});
