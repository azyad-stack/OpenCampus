import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'OPENCAMPUS_');
  const proxy = {
    '/api': {
      target: env.OPENCAMPUS_BACKEND_URL || 'http://127.0.0.1:8080',
      changeOrigin: true,
    },
  };

  return {
    plugins: [react()],
    define: { global: 'globalThis' },
    server: { host: '127.0.0.1', port: 3000, proxy },
    preview: { host: '127.0.0.1', proxy },
  };
});
