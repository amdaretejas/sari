import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { existsSync, readFileSync } from 'node:fs';

// `npm run demo` writes the port it picked to .demo-port, so this just works
// even when something else is already sitting on 4000.
const portFile = new URL('../.demo-port', import.meta.url);
const apiPort =
  process.env.API_PORT ||
  (existsSync(portFile) ? readFileSync(portFile, 'utf8').trim() : '') ||
  4000;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { target: 'es2020' },
  server: {
    port: 5173,
    strictPort: false,
    proxy: {
      '/api': { target: `http://127.0.0.1:${apiPort}`, changeOrigin: true },
      '/health': { target: `http://127.0.0.1:${apiPort}`, changeOrigin: true },
    },
  },
});
