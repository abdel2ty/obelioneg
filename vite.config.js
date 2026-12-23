import { defineConfig } from 'vite';

// Vercel provides the production domain at build time; link previews need full URLs.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = host ? `https://${host}` : '';

export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'site-url',
      transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl),
    },
  ],
  build: {
    target: 'es2020',
    cssMinify: true,
  },
});
