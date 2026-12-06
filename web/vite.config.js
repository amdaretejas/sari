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

export default defineConfig(({ command }) => {
  // A production build with no API address silently ships a site that cannot
  // load a single saree. Fail here instead, where the message is readable.
  if (command === 'build' && !process.env.VITE_API_URL) {
    throw new Error(
      '\n\n  VITE_API_URL is not set, so the built site would have no API to talk to\n' +
      '  and every page would say "We could not reach the shop".\n\n' +
      '  Set it to your Render address, with no trailing slash:\n' +
      '    Cloudflare  ->  Settings  ->  Variables and Secrets\n' +
      '    VITE_API_URL = https://your-api.onrender.com\n\n' +
      '  Building locally? Run:  VITE_API_URL=http://localhost:4000 npm run build\n',
    );
  }

  return {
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
  };
});
