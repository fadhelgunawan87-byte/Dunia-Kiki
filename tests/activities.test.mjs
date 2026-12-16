import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACTIVITIES, MECHANICS } from '../src/activities.ts';

test('activity ids are unique and hub pages are full', () => {
  const ids = ACTIVITIES.map(a => a.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ACTIVITIES.length % 6, 0, 'hub shows 6 per page');
});

test('every sort item fits exactly one bin', () => {
  for (const a of ACTIVITIES) {
    if (a.content.kind !== 'sort') continue;
    for (const it of a.content.items) {
      const fits = a.content.bins.filter(b => b.accepts === '*' || b.accepts.includes(it));
      assert.equal(fits.length, 1, `${a.id}: ${it} fits ${fits.length} bins`);
    }
  }
});

test('pairs sets have enough items and every mechanic is used', () => {
  for (const a of ACTIVITIES) if (a.content.kind === 'pairs') assert.ok(a.content.set.length >= a.content.pairs, a.id);
  const used = new Set(ACTIVITIES.map(a => a.mechanic));
  assert.deepEqual([...used].sort(), Object.keys(MECHANICS).sort());
});
