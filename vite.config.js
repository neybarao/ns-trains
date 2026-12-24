import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const theme = { name: 'theme-in-head', transformIndexHtml: () => [{ tag: 'script', children: readFileSync(new URL('./src/theme.js', import.meta.url), 'utf8'), injectTo: 'head' }] };

export default defineConfig({ base: '/ns-trains/', plugins: [theme], build: { target: 'es2022', chunkSizeWarningLimit: 900, rollupOptions: { input: ['index.html', 'codes/index.html', 'placards/index.html'] } } });
