const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const origin = 'https://arxproman.com/';

test('robots permits the public showcase and points to its canonical sitemap', () => {
  const robots = read('public/robots.txt');
  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Allow: \/$/m);
  assert.doesNotMatch(robots, /^Disallow: \/$/m);
  assert.match(robots, /^Disallow: \/api\/$/m);
  assert.match(robots, /^Sitemap: https:\/\/arxproman\.com\/sitemap\.xml$/m);
});

test('sitemap contains only the canonical public landing page', () => {
  const xml = read('public/sitemap.xml');
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locations, [origin]);
});

test('showcase has matching canonical, social URL and JSON-LD identities', () => {
  const html = read('public/showcase/index.html');
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
  assert.match(html, /rel="canonical" href="https:\/\/arxproman\.com\/"/);
  assert.match(html, /property="og:url" content="https:\/\/arxproman\.com\/"/);
  assert.match(html, /property="og:image" content="https:\/\/arxproman\.com\/showcase\/poster\.jpg"/);
  assert.doesNotMatch(html, /name="robots" content="[^\"]*noindex/);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(graph['@context'], 'https://schema.org');
  const webSite = graph['@graph'].find((item) => item['@type'] === 'WebSite');
  const webPage = graph['@graph'].find((item) => item['@type'] === 'WebPage');
  assert.equal(webPage.url, origin);
  assert.equal(webSite.url, origin);
  assert.equal(webPage.isPartOf['@id'], webSite['@id']);
  assert.equal(webPage.description, webSite.description);
  assert.doesNotMatch(JSON.stringify(graph), /maddix|mailto:|@[a-z]+\.[a-z]+/i);
});

test('the static content remains readable without script or scroll-triggered animation', () => {
  const html = read('public/showcase/index.html');
  const css = read('public/showcase/site.css');
  assert.match(html, /ARX is an open engineering workspace\./);
  assert.match(css, /#boot\{[^}]*display:none/);
  assert.match(css, /\.reveal\{opacity:1;transform:none/);
});

test('indexing rules exclude the interactive application and API responses', async () => {
  assert.match(read('app/layout.tsx'), /robots:\s*\{\s*index:\s*false,\s*follow:\s*false\s*\}/);
  const config = require(path.join(root, 'next.config.js'));
  const headers = await config.headers();
  const api = headers.find((item) => item.source === '/api/:path*');
  assert.ok(api.headers.some((h) => h.key === 'X-Robots-Tag' && h.value === 'noindex, nofollow'));
  const app = headers.filter((item) => item.source === '/');
  assert.deepEqual(app.map((item) => item.has[0].key).sort(), ['app', 'module']);
  assert.ok(app.every((item) => item.has[0].type === 'query' && item.headers.some((h) => h.key === 'X-Robots-Tag' && h.value.includes('noindex'))));
  assert.ok(!headers.some((item) => item.source === '/' && !item.has));
});
