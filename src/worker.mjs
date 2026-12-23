async function publicCatalog(branch) {
  const bundled = priceSnapshots[branch.slug] || [];
  try {
    const response = await fetch('https://raw.githubusercontent.com/Vyacheslav-Novikov/Salon/main/catalog/' + branch.slug + '.json', {
      signal: AbortSignal.timeout(3500),
      redirect: 'error',
    });
    if (!response.ok) return bundled;
    const groups = widgetPriceGroups(await response.json(), branch);
    return groups.length ? groups : bundled;
  } catch {
    return bundled;
  }
}

async function serveCatalog(request, env, branch) {
  if (!branch) return new Response(null, { status: 404 });
  const cache = globalThis.caches?.default;
  const cacheKey = new Request(new URL('/api/catalog/' + branch.slug + '?v=services', request.url));
  const cached = await cache?.match(cacheKey).catch(() => undefined);
  if (cached) return cached;
  const catalog = await readCatalog(branch, env.YCLIENTS_PARTNER_TOKEN);
  const groups = catalog?.groups.length ? catalog.groups : await publicCatalog(branch);
  if (!groups.length) {
    return Response.json({ available: false }, { status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '180' } });
  }
  const response = Response.json({ available: true, groups }, {
    headers: { 'Cache-Control': 'public, max-age=' + (catalog?.groups.length ? 180 : 900) },
  });
  if (cache) await cache.put(cacheKey, response.clone()).catch(() => {});
  return response;
}

function serveAsset(asset, head) {
  const [contentType, base64] = asset;
  const bytes = head ? null : Uint8Array.from(atob(base64), (value) => value.charCodeAt(0));
  return new Response(bytes, {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export default {
  async fetch(request, env = {}) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    const head = request.method === 'HEAD';
    const url = new URL(request.url);
    const path = url.pathname;
    if (url.hostname === 'www.artstyle4you.ru' || (url.hostname === 'artstyle4you.ru' && url.protocol === 'http:')) {
      return Response.redirect(origin + path + url.search, 301);
    }
    const isProduction = url.origin === origin;
    const headers = { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff' };
    if (!isProduction) headers['X-Robots-Tag'] = 'noindex';
    if (path === '/robots.txt') {
      const body = isProduction ? 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n' : 'User-agent: *\nDisallow: /\n';
      return new Response(head ? null : body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
    if (path === '/sitemap.xml') {
      return new Response(head ? null : sitemap, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
    }
    if (path.startsWith('/api/catalog/')) {
      const branch = catalogBranches.find((item) => path === '/api/catalog/' + item.slug);
      const response = await serveCatalog(request, env, branch);
      return head ? new Response(null, { status: response.status, headers: response.headers }) : response;
    }
    if (Object.hasOwn(assets, path)) return serveAsset(assets[path], head);
    const trimmed = path === '/' ? path : path.replace(/\/+$/, '');
    if (Object.hasOwn(redirects, trimmed)) {
      const target = new URL(redirects[trimmed], url.origin);
      target.search = url.search;
      return Response.redirect(target, target.origin === url.origin ? 301 : 302);
    }

    if (trimmed !== path && Object.hasOwn(pages, trimmed)) {
      return Response.redirect(new URL(trimmed + url.search, url.origin), 301);
    }
    if (path !== '/404' && Object.hasOwn(pages, path)) return new Response(head ? null : pages[path], { headers });
    return new Response(head ? null : pages['/404'], { status: 404, headers });
  },
};
