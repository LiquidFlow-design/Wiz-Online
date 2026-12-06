import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:25590',
      '/socket.io': { target: 'ws://localhost:25590', ws: true },
    },
  },
  test: {
    include: ['test/**/*.test.ts'],
  },
});
