import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  // strictPort: the API only accepts requests from this exact origin (CLIENT_ORIGIN).
  server: { port: 5173, strictPort: true },
  test: {
    environment: 'jsdom',
    setupFiles: './src/__tests__/setup.js',
    restoreMocks: true,
  },
});
