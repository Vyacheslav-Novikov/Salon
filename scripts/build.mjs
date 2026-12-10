import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { exportPages } from './export-pages.mjs';
import { branches, directions, legacyPaths, legacyRedirects, networkBooking, origin } from '../src/data.mjs';
import { availableStaff, widgetPriceGroups } from '../src/yclients.mjs';
import { bookingPage, branchPage, homePage, missingPage, servicePage, contactsPage, cookiesPage, offersPage, promotionDetailPage, teamPage } from '../src/pages.mjs';

import { promotionDetails } from '../src/promotions.mjs';

const pages = {
  '/kontakty': contactsPage(),
  '/cookies': cookiesPage(),
  '/uslugi': servicePage(),
  '/zapis': bookingPage(),
  '/404': missingPage(),
};
const priceSnapshots = {};
const staffSnapshots = {};
for (const branch of branches) {
  const snapshotFile = new URL('../catalog/' + branch.slug + '.json', import.meta.url);
  const snapshot = JSON.parse(await readFile(snapshotFile, 'utf8'));
  const groups = widgetPriceGroups(snapshot, branch);
  priceSnapshots[branch.slug] = groups;
  const staff = availableStaff(snapshot.staff || [], { ...branch, booking: networkBooking });
  staffSnapshots[branch.slug] = staff;
  pages['/' + branch.slug] = branchPage(branch, groups, staff);
}
pages['/'] = homePage(staffSnapshots);
pages['/mastera'] = teamPage(staffSnapshots);
pages['/akcii'] = offersPage(priceSnapshots);
for (const [slug, detail] of Object.entries(promotionDetails)) pages['/' + slug] = promotionDetailPage(slug, detail);
for (const service of directions) pages['/' + service.slug] = servicePage(service);

const legacyHost = 'https://project4327755.tilda.ws/';
const legacyTargets = Object.fromEntries(legacyPaths.filter(path => !Object.hasOwn(pages, '/' + path)).map((path) => ['/' + path, new URL(path, legacyHost).href]));
const redirects = { ...legacyTargets, ...legacyRedirects };
const paths = Object.keys(pages).filter((path) => path !== '/404' && path !== '/zapis');
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  paths.map((path) => '  <url><loc>' + origin + path + '</loc></url>').join('\n') + '\n</urlset>\n';
const catalogBranches = branches.map(({ slug, company, booking }) => ({ slug, company, booking }));

const types = {
  '.txt': 'text/plain; charset=utf-8',
  '.pdf': 'application/pdf',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

const assets = {};
for (const file of await readdir(new URL('../public/', import.meta.url), { recursive: true, withFileTypes: true })) {
  if (!file.isFile() || !types[extname(file.name)]) continue;
  const filename = join(file.parentPath, file.name);
  const pathname = filename.slice(filename.lastIndexOf('/public/') + '/public'.length);
  assets[pathname] = [types[extname(file.name)], (await readFile(filename)).toString('base64')];
}
for (const pathname of ['/site.js', '/styles.css']) {
  const fingerprint = createHash('sha256').update(assets[pathname][1]).digest('hex').slice(0, 12);
  for (const key of Object.keys(pages)) {
    pages[key] = pages[key].replace('"' + pathname + '"', '"' + pathname + '?v=' + fingerprint + '"');
  }
}
if (process.argv.includes('--pages')) {
  await exportPages({
    directory: new URL('../dist-pages/', import.meta.url),
    basePath: process.env.PAGES_BASE_PATH ?? '/Salon',
    pages, assets, redirects, priceSnapshots, staffSnapshots,
  });
} else {
  const code = await Promise.all(['yclients', 'worker'].map((name) => readFile(new URL('../src/' + name + '.mjs', import.meta.url), 'utf8')));
  const constants = { pages, sitemap, assets, redirects, catalogBranches, origin, priceSnapshots, staffSnapshots };
  const declarations = Object.entries(constants).map(([key, value]) => 'const ' + key + ' = ' + JSON.stringify(value) + ';');
  const directory = new URL('../dist/server/', import.meta.url);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.js', directory), [...declarations, ...code].join('\n') + '\n');
}
console.log('Built ' + Object.keys(pages).length + ' pages and ' + Object.keys(assets).length + ' assets.');
