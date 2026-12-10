import assert from 'node:assert/strict';
import test from 'node:test';
import { promotionDetails } from '../src/promotions.mjs';

test('publishes the calendar as readable text with working period navigation', () => {
  const { body } = promotionDetails.calendar;
  const anchors = [...body.matchAll(/<a href="#([\w-]+)"/g)].map(match => match[1]);
  assert.ok(anchors.length > 1);
  for (const anchor of anchors) assert.ok(body.includes(`id="${anchor}"`));
  assert.doesNotMatch(body, /calendar-sheets|media\/promotions\/|[–—]/);
  assert.match(body, /<table\b[\s\S]*?<th scope="row">/);
  assert.match(body, /href="\/salesmonths"/);
});
