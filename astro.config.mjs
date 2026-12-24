import { writeSitemaps } from './scripts/write-sitemaps.mjs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

// Read LAUNCH_LANGS from environment or default to 'en,es,pt'
const launchLangs = (process.env.LAUNCH_LANGS || 'en,es,pt')
  .split(',')
  .map((l) => l.trim().toLowerCase());

const siteUrl = (process.env.SITE_URL || 'https://yearsdays.com').replace(/\/$/, '');

// Derive sitemap entries and localized slugs from the same canonical and
// hreflang tags the crawler actually receives in each generated HTML page.
function htmlSitemapPlugin() {
  return {
    name: 'html-sitemap',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const pages = writeSitemaps(fileURLToPath(dir), siteUrl);
        logger.info(`Generated sitemap.xml for ${pages} canonical HTML pages.`);
      },
    },
  };
}

export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'always',
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    preact(),
    mdx(),
    htmlSitemapPlugin(),
  ],
  i18n: {
    defaultLocale: 'en',
    locales: launchLangs,
    routing: {
      prefixDefaultLocale: false,
      redirectToDefaultLocale: false,
    },
  },
});
