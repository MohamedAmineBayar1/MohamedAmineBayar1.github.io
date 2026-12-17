import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => ({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, '.') } },
  build: { rollupOptions: { input: {
    main: path.resolve(__dirname, 'index.html'),
    bw: path.resolve(__dirname, 'bw/index.html'),
    color: path.resolve(__dirname, 'color/index.html'),
    simple: path.resolve(__dirname, 'simple/index.html'),
  } } },
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
}));
