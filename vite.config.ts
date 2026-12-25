import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createReadStream, existsSync } from 'node:fs';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  server: { host: '127.0.0.1', port: 5266 },
  plugins: [
    react(),
    {
      name: 'local-park-export',
      configureServer(server) {
        server.middlewares.use('/__park_bundle', (_req, res) => {
          const file = resolve(server.config.root, 'dist/Token-of-Love.html');
          if (!existsSync(file)) {
            res.statusCode = 404;
            res.end();
            return;
          }
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          createReadStream(file).pipe(res);
        });
      },
    },
  ],
  build: { rollupOptions: { output: { inlineDynamicImports: true } } },
});
