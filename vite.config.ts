import { defineConfig, type Plugin } from 'vite';

function neutralinoGlobalsFallback(): Plugin {
  return {
    name: 'neutralino-globals-fallback',
    configureServer(server) {
      server.middlewares.use('/__neutralino_globals.js', (_req, res) => {
        res.setHeader('Content-Type', 'application/javascript');
        res.end('// Browser mode stub (Neutralino desktop injects real globals)\n');
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use('/__neutralino_globals.js', (_req, res) => {
        res.setHeader('Content-Type', 'application/javascript');
        res.end('// Browser mode stub (Neutralino desktop injects real globals)\n');
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [neutralinoGlobalsFallback()],
  build: {
    target: 'chrome89',
    outDir: 'web-dist',
    emptyOutDir: true,
  },
});
