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
    manga: path.resolve(__dirname, 'manga/index.html'),
    play: path.resolve(__dirname, 'play/index.html'),
    classic: path.resolve(__dirname, 'classic/index.html'),
  } } },
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
}));
