import { readFile, access } from 'node:fs/promises';
import { resolve } from 'node:path';
const pages = JSON.parse(await readFile('src/seo-pages.json', 'utf8'));
const issues = [];
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
for (const page of pages) {
 const html = await readFile(resolve('dist', '.' + page.path, 'index.html'), 'utf8');
 for (const [name, pattern] of [['title', /<title[ >]/g], ['canonical', /rel="canonical"/g], ['description', /name="description"/g], ['main heading', /<h1[ >]/g]]) {
  if ([...html.matchAll(pattern)].length !== 1) issues.push(page.path + ': expected one ' + name);
 }
 if (!html.includes('https://nifglobalkolkatalindsay.com' + page.path)) issues.push(page.path + ': canonical missing');
 if (sitemap.includes('<loc>https://nifglobalkolkatalindsay.com' + page.path + '</loc>') === !!page.noindex) issues.push(page.path + ': sitemap indexing mismatch');
 for (const match of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) JSON.parse(match[1]);
 for (const match of html.matchAll(/(?:src|href)="(\/(?:assets|src\/assets)\/[^"?]+)"/g)) {
  try { await access(resolve('dist', '.' + decodeURIComponent(match[1].replaceAll('&amp;', '&')))); }
  catch { issues.push(page.path + ': missing asset ' + match[1]); }
 }
}
if (issues.length) { console.error(issues.join('\n')); process.exitCode = 1; }
else console.log(`SEO checks passed for ${pages.length} pages: metadata, headings, sitemap, JSON-LD and local assets.`);
