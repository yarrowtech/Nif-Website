import { createServer } from 'vite';
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
const pages = JSON.parse(await readFile('src/seo-pages.json', 'utf8'));
const template = await readFile('dist/index.html', 'utf8');
const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'));
const assets = Object.entries(manifest).filter(([key]) => key.startsWith('src/')).map(([key, value]) => ['/' + key, '/' + value.file]);
const origin = 'https://nifglobalkolkatalindsay.com';
const escape = value => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', ssr: { noExternal: ['react-helmet-async'] } });
try {
 const { render } = await server.ssrLoadModule('/src/entry-prerender.jsx');
 for (const page of pages) {
  let { html } = render(page.path);
  for (const [source, target] of assets) html = html.split(source).join(target);
  const title = escape(page.title), description = escape(page.description), canonical = origin + page.path;
  const head = `<meta name="robots" content="${page.noindex ? 'noindex,follow' : 'index,follow'}"><title>${title}</title><meta name="description" content="${description}">${page.keywords ? `<meta name="keywords" content="${escape(page.keywords)}">` : ''}<link rel="canonical" href="${canonical}"><meta property="og:type" content="website"><meta property="og:site_name" content="NIF Global Kolkata Lindsay Street"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:url" content="${canonical}"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}">`;
  for (const match of html.matchAll(/(?:src|href)="(\/src\/assets\/[^"?]+)"/g)) {
   const source = decodeURIComponent(match[1].replace(/&amp;/g, '&'));
   const target = resolve('dist', '.' + source);
   await mkdir(dirname(target), { recursive: true });
   await copyFile(resolve('.' + source), target);
  }
  const output = template.replace(/<title>.*?<\/title>/s, () => head.replace(/<(title|meta|link)(?=[ >])/g, '<$1 data-rh="true"')).replace('<div id="root"></div>', () => `<div id="root">${html}</div>`);
  const target = resolve('dist', '.' + page.path, 'index.html');
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, output);
 }
 const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter(p => !p.noindex).map(p => `  <url><loc>${origin}${p.path}</loc></url>`).join('\n')}\n</urlset>\n`;
 await writeFile('dist/sitemap.xml', sitemap);
 await writeFile('public/sitemap.xml', sitemap);
 console.log(`Prerendered ${pages.length} public pages and generated sitemap.`);
} finally { await server.close(); }
