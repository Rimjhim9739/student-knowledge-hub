import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'DEV_API_');
  const apiPort = env.DEV_API_PORT || '3001';

  return {
    plugins: [
      react(),
      {
        name: 'react-route-rewrite',
        configureServer(server) {
          const reactRoutes = new Set(['/notes', '/questions', '/login', '/account', '/test', '/upload', '/admin']);
          server.middlewares.use((request, response, next) => {
            const requestUrl = new URL(request.url || '/', 'http://localhost');
            if (request.method === 'GET' && reactRoutes.has(requestUrl.pathname) && request.headers.accept?.includes('text/html')) {
              request.url = `/index.html${requestUrl.search}`;
            }
            next();
          });
        }
      }
    ],
    server: {
      host: '0.0.0.0',
      port: 5173,
      proxy: {
        '/api': `http://localhost:${apiPort}`
      }
    }
  };
});
