import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' + HashRouter: su GitHub Pages il sito sta in una sotto-cartella e non si possono
// configurare le riscritture delle rotte; così ogni pagina funziona anche se ricaricata.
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
