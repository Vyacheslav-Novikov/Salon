import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import { branches, gallery } from '../src/data.mjs';

test('publish only services in snapshots, keep salon and work images without team portraits', async () => {
  for (const branch of branches) {
    const snapshot = JSON.parse(await readFile(new URL('../catalog/' + branch.slug + '.json', import.meta.url)));
    assert.deepEqual(Object.keys(snapshot), ['groups']);
    for (const { services } of snapshot.groups) {
      for (const service of services) assert.deepEqual(Object.keys(service).sort(), ['id', 'price', 'title']);
    }
  }
  const media = await readdir(new URL('../public/media/', import.meta.url));
  assert.ok(!media.includes('team'));
  for (const photo of [...branches.map(b => b.slug), ...gallery.map(item => item.image)]) {
    const image = await readFile(new URL('../public/media/' + photo + '.webp', import.meta.url));
    assert.equal(image.toString('ascii', 8, 12), 'WEBP');
  }
});
