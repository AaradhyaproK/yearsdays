import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { writeSitemaps } from '../scripts/write-sitemaps.mjs';

const origin = 'https://yearsdays.com';
const groups = {
  en: '/',
  es: '/es/',
  'pt-BR': '/pt/',
  'x-default': '/',
};
function html(route, lang, alt = {}, noindex = false) {
  return '<html lang="' + lang + '"><head><link rel="canonical" href="' + origin + route +
    '"><meta name="robots" content="' + (noindex ? 'noindex, follow' : 'index, follow') + '">' +
    Object.entries(alt).map(([c, p]) => '<link rel="alternate" hreflang="' + c + '" href="' + origin + p + '">').join('') +
    '</head><body></body></html>';
}
function put(dir, route, body) {
  const file = path.join(dir, route, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, body);
}
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'yd-sitemap-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const lang of ['en', 'es', 'pt-BR']) put(dir, groups[lang], html(groups[lang], lang, groups));
  return dir;
}
test('sitemap mirrors HTML, preserves localized slugs and excludes utility/404/noindex pages', t => {
  const dir = fixture(t);
  const translated = { en: '/age-on-a-date/', es: '/es/edad-en-una-fecha/', 'pt-BR': '/pt/idade-em-uma-data/', 'x-default': '/age-on-a-date/' };
  for (const lang of ['en', 'es', 'pt-BR']) put(dir, translated[lang], html(translated[lang], lang, translated));
  put(dir, '/blog/', html('/blog/', 'en'));
  put(dir, '/contact/', html('/contact/', 'en'));
  put(dir, '/private/', html('/private/', 'en', {}, true));
  fs.writeFileSync(path.join(dir, '404.html'), '<html></html>');
  assert.equal(writeSitemaps(dir, origin), 7);
  const xml = fs.readFileSync(path.join(dir, 'sitemap.xml'), 'utf8');
  assert.equal(xml, fs.readFileSync(path.join(dir, 'sitemap-0.xml'), 'utf8'));
  assert.match(xml, /hreflang="pt-BR" href="https:\/\/yearsdays\.com\/pt\/idade-em-uma-data\//);
  assert.match(xml, /<loc>https:\/\/yearsdays\.com\/blog\/<\/loc>/);
  assert.doesNotMatch(xml, /<loc>[^<]+\/(contact|private|404)/);
  assert.match(fs.readFileSync(path.join(dir, 'sitemap-index.xml'), 'utf8'), /<loc>https:\/\/yearsdays\.com\/sitemap-0\.xml<\/loc>/);
});
test('stale alternate destination aborts before any sitemap is published', t => {
  const dir = fixture(t);
  put(dir, '/', html('/', 'en', { ...groups, es: '/es/missing/' }));
  assert.throws(() => writeSitemaps(dir, origin), /inconsistent reciprocal hreflang/);
  assert.equal(fs.existsSync(path.join(dir, 'sitemap.xml')), false);
});
test('noncanonical page cannot silently enter the sitemap', t => {
  const dir = fixture(t);
  put(dir, '/extra/', html('/', 'en'));
  assert.throws(() => writeSitemaps(dir, origin), /self-canonical/);
});

test('translated page cannot omit its hreflang group', t => {
  const dir = fixture(t);
  put(dir, '/es/', html('/es/', 'es', {}));
  assert.throws(() => writeSitemaps(dir, origin), /inconsistent reciprocal hreflang|unexpected language alternatives/);
});
