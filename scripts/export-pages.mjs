import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';

export async function exportPages({ directory, basePath, pages, assets, redirects, priceSnapshots, staffSnapshots = {} }) {
  if (!/^(?:\/[A-Za-z0-9._-]+)*\/?$/.test(basePath) || basePath.split('/').some((part) => part === '.' || part === '..')) {
    throw new Error('Invalid GitHub Pages base path');
  }
  const prefix = basePath.replace(/\/$/, '');
  const initialOrigin = 'https://preview.invalid';

  function localLink(link) {
    const url = new URL(link, initialOrigin);
    const target = redirects[url.pathname];
    if (target?.startsWith('https://')) return target + url.search + url.hash;
    const pathname = target || url.pathname;
    const slash = pathname !== '/' && Object.hasOwn(pages, pathname) ? '/' : '';
    return prefix + pathname + slash + url.search + url.hash;
  }

  async function put(filename, content) {
    const destination = new URL(filename, directory);
    await mkdir(new URL('./', destination), { recursive: true });
    await writeFile(destination, content);
  }

  const outputs = [];
  const catalogUrls = {};
  for (const [slug, groups] of Object.entries(priceSnapshots)) {
    const content = JSON.stringify({ available: true, groups, staff: staffSnapshots[slug] || [] }) + '\n';
    const version = createHash('sha256').update(content).digest('hex').slice(0, 12);
    const filename = 'catalog/' + slug + '.json';
    catalogUrls[slug] = prefix + '/' + filename + '?v=' + version;
    outputs.push(put(filename, content));
  }
  for (const [pathname, page] of Object.entries(pages)) {
    const filename = pathname === '/' ? 'index.html' : pathname === '/404' ? '404.html' : pathname.slice(1) + '/index.html';
    const html = page
      .replace(/(\b(?:href|src)=")(\/(?!\/)[^"]*)"/g, (_, start, link) => start + localLink(link) + '"')
      .replace(/\bsrcset="([^"]+)"/g, (_, images) => 'srcset="' + images.replace(/(^|, )(\/(?!\/)[^ ]+)/g, (_, space, link) => space + localLink(link)) + '"')
      .replace(/<div data-catalog="([a-z]+)"/g, (tag, slug) => tag + ' data-catalog-url="' + catalogUrls[slug] + '"');
    const noindex = html.includes('name="robots"') ? html : html.replace('</head>', '  <meta name="robots" content="noindex,follow">\n</head>');
    outputs.push(put(filename, noindex));
  }

  for (const [pathname, [, encoded]] of Object.entries(assets)) {
    outputs.push(put(pathname.slice(1), Buffer.from(encoded, 'base64')));
  }
  outputs.push(put('.nojekyll', ''));
  await Promise.all(outputs);
}
