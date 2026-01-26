// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://nicoscatolon.github.io',
  base: '/portafolio/',
  vite: {
    plugins: [tailwindcss()],
  },
});
