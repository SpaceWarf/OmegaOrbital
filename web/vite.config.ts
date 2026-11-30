import { defineConfig } from 'vite';
import { resolve } from 'path';
import { existsSync } from 'fs';

const parentAssets = resolve(__dirname, '..', 'assets');

export default defineConfig({
  root: '.',
  publicDir: 'public',
  server: {
    port: 3000,
    open: false,
    fs: {
      allow: ['..'],
    },
    // Serve parent assets directory at /assets/
    middlewareMode: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
});
