import { defineConfig } from 'vite';

export default defineConfig({ base: '/ns-trains/', build: { target: 'es2022', chunkSizeWarningLimit: 900 } });
