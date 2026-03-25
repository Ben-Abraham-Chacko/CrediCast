import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Polyfill buffer/process for ethers.js in browser
      buffer: 'buffer',
    },
  },
  define: {
    // Required for some ethers.js internals
    'process.env': {},
    global: 'globalThis',
  },
  optimizeDeps: {
    include: ['ethers'],
  },
});
