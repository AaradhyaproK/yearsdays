import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';
import { isGuide, isUtility, isErrorPage } from '../src/lib/routePolicy.mjs';

export function checkDiscovery(dir, files, xml) {
  const origin = new URL(process.env.SITE_URL || 'https://yearsdays.com').origin;
  const languages = (process.env.LAUNCH_LANGS || 'en,es,pt').split(',')
    .map(code => code.trim().toLowerCase()).map(code => code === 'pt' ? 'pt-BR' : code);
  const errors = [];
  const check = (condition, message) => { if (!condition) errors.push(message); };
  const pages = new Map();
  const sitemap = new Map();
  const titles = new Set();
  const alternates = (node, source) => {
    const links = new Map();
    for (const el of node.querySelectorAll('[hreflang]')) {
      const lang = el.getAttribute('hreflang');
      check(!links.has(lang), source + ' has duplicate alternate ' + lang);
      links.set(lang, el.getAttribute('href'));
    }
    return links;
  };
  for (const entry of parse(xml).querySelectorAll('url')) {
    const url = entry.querySelector('loc')?.text.trim();
    check(url && !sitemap.has(url), 'Missing or duplicate sitemap URL ' + url);
    sitemap.set(url, alternates(entry, url));
  }
  check(xml === fs.readFileSync(path.join(dir, 'sitemap-0.xml'), 'utf8'), 'Sitemap copies differ');
  for (const file of files) {
    const route = '/' + path.relative(dir, file).split(path.sep).join('/').replace(/index\.html$/, '');
    const url = origin + route;
    const root = parse(fs.readFileSync(file, 'utf8'));
    const head = root.querySelector('head');
    const lang = root.querySelector('html')?.getAttribute('lang');
    const canonicals = head.querySelectorAll('link[rel=canonical]');
    const robots = head.querySelectorAll('meta[name=robots]');
    const noindex = isUtility(route) || isErrorPage(route);
    check(robots.length === 1 && /\bnoindex\b/i.test(robots[0].getAttribute('content')) === noindex,
      'Unexpected robots directives on ' + route);
    if (!isErrorPage(route)) {
      check(canonicals.length === 1 && canonicals[0].getAttribute('href') === url,
        'Expected one self-canonical on ' + route);
    }
    check(noindex !== sitemap.has(url), 'Wrong sitemap inclusion for ' + route);
    const htmlLinks = alternates(head, url);
    const expected = noindex || isGuide(route) ? [] : [...languages, 'x-default'];
    check(htmlLinks.size === expected.length && (sitemap.get(url)?.size || 0) === expected.length,
      'Unexpected alternate count on ' + route);
    for (const code of expected) {
      const target = htmlLinks.get(code);
      check(target && target === sitemap.get(url)?.get(code), 'HTML and sitemap disagree for ' + code + ' on ' + route);
    }
    if (expected.length) {
      check(htmlLinks.get(lang) === url, 'Missing self alternate on ' + route);
      check(htmlLinks.get('x-default') === htmlLinks.get('en'), 'Wrong default language for ' + route);
    }
    if (!noindex) {
      const title = head.querySelector('title')?.text.trim();
      check(title && !titles.has(title), 'Empty or duplicate title on ' + route);
      titles.add(title);
    }
    for (const script of root.querySelectorAll('script[type="application/ld+json"]')) {
      try { JSON.parse(script.textContent); } catch { errors.push('Invalid JSON-LD on ' + route); }
    }
    const anchors = root.querySelectorAll('a[href]').map(el => el.getAttribute('href'));
    const options = root.querySelectorAll('#lang-select option').map(el => el.getAttribute('value'));
    for (const value of options) {
      check(value && fs.existsSync(path.join(dir, value, 'index.html')), 'Missing language option ' + value + ' on ' + route);
    }
    const links = anchors.map(href => new URL(href, url)).filter(link => link.origin === origin);
    pages.set(url, { lang, htmlLinks, links, noindex });
  }
  for (const [url, group] of sitemap) {
    check(pages.has(url), 'Missing sitemap page ' + url);
    for (const [code, target] of group) {
      const other = pages.get(target);
      check(other && !other.noindex && (code === 'x-default' || code === other.lang) &&
        other.htmlLinks.get(pages.get(url)?.lang) === url, 'Incorrect or nonreciprocal alternate ' + target + ' on ' + url);
    }
  }
  const seen = new Set([origin + '/']);
  for (const url of seen) {
    for (const link of pages.get(url)?.links || []) {
      const next = link.origin + link.pathname;
      if (sitemap.has(next)) seen.add(next);
    }
  }
  for (const url of sitemap.keys()) check(seen.has(url), 'No crawlable route from homepage to ' + url);
  console.log('Reachable by HTML links from home: ' + seen.size + '/' + sitemap.size);
  for (const message of errors) console.error(message);
  return errors.length;
}
