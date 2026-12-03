import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  publicDir: fileURLToPath(new URL('../../assets/', import.meta.url)),
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  build: { target: 'es2022', rollupOptions: { input: { alpha: fileURLToPath(new URL('./index.html', import.meta.url)), workbench: fileURLToPath(new URL('./workbench.html', import.meta.url)) } } },
});
