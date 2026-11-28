import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  base: './',
  server: { host: '0.0.0.0' },
  build: {
    target: 'es2022',
    sourcemap: true,
    rollupOptions: {
      external: [/^https:\/\/www\.gstatic\.com\//],
      input: {
        smartLearn: resolve(root, 'index.html'),
        heroRun: resolve(root, 'apps/hero-run/index.html'),
        kakarotChat: resolve(root, 'apps/kakarot-chat/index.html')
      }
    }
  }
});