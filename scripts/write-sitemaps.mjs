// Generate the discoverable page list from the actual built HTML, rather
// than maintaining an independent route/translation map in Astro config.
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';
import { isGuide, isUtility, isErrorPage } from '../src/lib/routePolicy.mjs';

const NS = 'http://www.sitemaps.org/schemas/sitemap/0.9';
const escapeXml = (s) => s.replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>\n';

function htmlFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const p = path.join(dir, entry.name);
    return entry.isDirectory() ? htmlFiles(p) : entry.isFile() && entry.name.endsWith('.html') ? [p] : [];
  });
}

export function writeSitemaps(dir, siteUrl) {
  const origin = new URL(siteUrl).origin;
  const pages = new Map();
  for (const file of htmlFiles(dir)) {
    const relative = path.relative(dir, file).split(path.sep).join('/');
    const route = '/' + relative.replace(/(?:^|\/)index\.html$/, (m) => m.startsWith('/') ? '/' : '');
    if (isErrorPage(route) || isUtility(route)) continue;
    const root = parse(fs.readFileSync(file, 'utf8'));
    const head = root.querySelector('head');
    if (!head) throw new Error('Missing HTML head on ' + route);
    const robot = head.querySelector('meta[name=robots]')?.getAttribute('content') || '';
    if (/\bnoindex\b/i.test(robot)) continue;
    const canonical = head.querySelectorAll('link[rel=canonical]');
    const url = origin + route;
    if (canonical.length !== 1 || canonical[0].getAttribute('href') !== url || !route.endsWith('/')) {
      throw new Error('Expected one self-canonical trailing-slash URL on ' + route);
    }
    const lang = root.querySelector('html')?.getAttribute('lang');
    if (!lang || pages.has(url)) throw new Error('Missing language or duplicate page ' + url);
    const links = new Map();
    for (const link of head.querySelectorAll('link[rel=alternate][hreflang]')) {
      const code = link.getAttribute('hreflang');
      const href = link.getAttribute('href');
      if (!code || !href || links.has(code)) throw new Error('Invalid or duplicate alternate on ' + url);
      links.set(code, href);
    }
    if (links.size && links.get(lang) !== url) throw new Error('Missing self alternate on ' + url);
    if (links.has('x-default') && links.get('x-default') !== links.get('en')) {
      throw new Error('Incorrect default alternate on ' + url);
    }
    pages.set(url, { lang, links });
  }
  if (!pages.has(origin + '/')) throw new Error('Missing indexable homepage');
  if (pages.size > 50000) throw new Error('Sitemap exceeds the URL limit; split it before release');
  const languages = new Set([...pages.values()].map((page) => page.lang));
  const translatedCodes = [...languages, 'x-default'];
  for (const [url, page] of pages) {
    const route = new URL(url).pathname;
    const expectedCodes = isGuide(route) ? [] : translatedCodes;
    if (page.links.size !== expectedCodes.length || expectedCodes.some((code) => !page.links.has(code))) {
      throw new Error('Missing or unexpected language alternatives on ' + url);
    }
    for (const [code, target] of page.links) {
      const other = pages.get(target);
      if (!other || (code !== 'x-default' && code !== other.lang) ||
          other.links.get(page.lang) !== url ||
          other.links.size !== page.links.size ||
          [...page.links].some(([c, href]) => other.links.get(c) !== href)) {
        throw new Error('Missing or inconsistent reciprocal hreflang ' + target + ' on ' + url);
      }
    }
  }

  const entries = [...pages].sort(([a], [b]) => a.localeCompare(b)).map(([url, page]) =>
    '  <url>\n    <loc>' + escapeXml(url) + '</loc>\n' +
    [...page.links].map(([code, href]) => '    <xhtml:link rel="alternate" hreflang="' +
      escapeXml(code) + '" href="' + escapeXml(href) + '"/>\n').join('') + '  </url>');
  const urlset = xmlHeader + '<urlset xmlns="' + NS + '" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
     entries.join('\n') + '\n</urlset>\n';
  const index = xmlHeader + '<sitemapindex xmlns="' + NS + '">\n  <sitemap><loc>' +
    escapeXml(origin + '/sitemap-0.xml') + '</loc></sitemap>\n</sitemapindex>\n';
  // Retain the formerly submitted child and index URLs as well as the
  // direct sitemap.xml. Both URL-set endpoints are byte-identical.
  fs.writeFileSync(path.join(dir, 'sitemap.xml'), urlset);
  fs.writeFileSync(path.join(dir, 'sitemap-0.xml'), urlset);
  fs.writeFileSync(path.join(dir, 'sitemap-index.xml'), index);
  return pages.size;
}
