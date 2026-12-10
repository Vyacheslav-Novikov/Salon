import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import { exportPages } from '../scripts/export-pages.mjs';
import { branches } from '../src/data.mjs';
import { branchPage, homePage } from '../src/pages.mjs';

test('exports links, assets, and prices under the repository path', async () => {
  const temporary = await mkdtemp(join(tmpdir(), 'salon-pages-'));
  const directory = pathToFileURL(temporary + '/');
  const [branch] = branches;
  try {
    await exportPages({
      directory, basePath: '/Salon',
      pages: { '/': homePage(), '/peredovikov': branchPage(branch) },
      assets: { '/styles.css': ['text/css', Buffer.from('body {}').toString('base64')] },
      redirects: { '/pravila': 'https://project4327755.tilda.ws/pravila' },
      priceSnapshots: { peredovikov: [{ title: 'Маникюр', services: [] }] },
    });
    const home = await readFile(new URL('index.html', directory), 'utf8');
    const branchHtml = await readFile(new URL('peredovikov/index.html', directory), 'utf8');
    assert.match(home, /href="\/Salon\/peredovikov\/"/);
    assert.match(home, /src="\/Salon\/media\/cover-curls.webp"/);
    assert.match(home, /srcset="\/Salon\/media\/cover-curls-small.webp 520w, \/Salon\/media\/cover-curls.webp 800w"/);
    assert.match(home, /href="https:\/\/project4327755\.tilda\.ws\/pravila"/);
    assert.match(home, /name="robots" content="noindex,follow"/);
    assert.match(branchHtml, /data-catalog-url="\/Salon\/catalog\/peredovikov\.json"/);
    assert.ok(branchHtml.includes(branch.booking));
    const catalog = JSON.parse(await readFile(new URL('catalog/peredovikov.json', directory), 'utf8'));
    assert.equal(catalog.groups[0].title, 'Маникюр');
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
});
