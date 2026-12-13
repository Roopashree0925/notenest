import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const server = 'http://127.0.0.1:5050';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Forward API and Socket.IO traffic to the backend during development.
    proxy: {
      '/api': server,
      '/socket.io': { target: server, ws: true },
    },
  },
});
