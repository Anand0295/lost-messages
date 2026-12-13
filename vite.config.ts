import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/lost-messages/' : '/',
  server: {
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
