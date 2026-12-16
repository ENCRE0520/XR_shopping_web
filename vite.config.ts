import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('vite/preload-helper')) {
            return 'react-vendor';
          }
          if (!id.includes('node_modules')) return undefined;
          if (
            id.includes('/node_modules/react/') ||
            id.includes('/node_modules/react-dom/') ||
            id.includes('/node_modules/scheduler/')
          ) {
            return 'react-vendor';
          }
          if (id.includes('/node_modules/three/')) {
            return 'three-core';
          }
          if (
            id.includes('/node_modules/@react-three/') ||
            id.includes('/node_modules/three-stdlib/') ||
            id.includes('/node_modules/troika-') ||
            id.includes('/node_modules/maath/') ||
            id.includes('/node_modules/zustand/') ||
            id.includes('/node_modules/suspend-react/')
          ) {
            return 'r3f-drei';
          }
          return undefined;
        },
      },
    },
  },
});
