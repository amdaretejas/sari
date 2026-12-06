import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// In development the API is proxied, so nothing needs VITE_API_URL locally.
// In production Cloudflare Pages sets VITE_API_URL to the Render address.
const apiPort = process.env.API_PORT || 4000;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { target: 'es2020' },
  server: {
    port: 5173,
    proxy: {
      '/api': { target: `http://127.0.0.1:${apiPort}`, changeOrigin: true },
      '/health': { target: `http://127.0.0.1:${apiPort}`, changeOrigin: true },
    },
  },
});
