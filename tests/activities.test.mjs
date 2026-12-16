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

test('every item and bin used by an activity has an Indonesian name', async () => {
  const { ITEM_NAME, BIN_NAME } = await import('../src/names.ts');
  for (const a of ACTIVITIES) {
    const c = a.content;
    const items = c.kind === 'pairs' ? c.set : c.kind === 'sort' ? c.items : [];
    for (const it of items) assert.ok(ITEM_NAME[it], `${a.id}: no name for item ${it}`);
    if (c.kind === 'sort') for (const b of c.bins) assert.ok(BIN_NAME[b.id], `${a.id}: no name for bin ${b.id}`);
  }
});
