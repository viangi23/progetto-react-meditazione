import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' + HashRouter: il sito funziona su qualsiasi hosting statico
// (GitHub Pages, Netlify, Firebase) senza configurare le riscritture delle rotte.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './tests/setup.js',
    include: ['tests/**/*.test.{js,jsx}'],
  },
});
