import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { branches } from '../src/data.mjs';
import { availableStaff } from '../src/yclients.mjs';
import { staffCards } from '../src/visitors.mjs';

test('each cached portrait belongs to the listed specialist and can be served locally', async () => {
  for (const branch of branches) {
    const snapshot = JSON.parse(await readFile(new URL('../catalog/' + branch.slug + '.json', import.meta.url)));
    for (const entry of snapshot.staff.filter(p => p.portrait)) {
      const [person] = availableStaff([entry], branch);
      assert.match(person.avatar, /^https:\/\/assets\.yclients\.com\/masters\/origin\//);
      const image = await readFile(new URL('../public' + person.portrait.url, import.meta.url));
      assert.equal(image.toString('ascii', 8, 12), 'WEBP');
      const card = staffCards([person], branch);
      assert.ok(card.includes('srcset="' + person.portrait.url + ' 1x"'));
      assert.ok(card.includes('max-width:' + Math.floor(person.portrait.width / 2) + 'px'));
    }
  }
});
