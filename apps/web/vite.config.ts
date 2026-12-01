import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  publicDir: new URL('../../assets/', import.meta.url).pathname,
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  build: { target: 'es2022', rollupOptions: { input: { alpha: new URL('./index.html', import.meta.url).pathname, workbench: new URL('./workbench.html', import.meta.url).pathname } } },
});
