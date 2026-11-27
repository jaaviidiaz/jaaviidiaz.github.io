import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Rutas relativas: funciona igual en usuario.github.io, en /un-repo/ o en cualquier hosting.
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    // Three.js va en su propio chunk (carga diferida) y supera el aviso por defecto de 500 kB.
    chunkSizeWarningLimit: 1100,
  },
});
