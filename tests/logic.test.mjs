import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  mulberry32, dealPairs, gridFor, findDrop, timerLeft, formatLeft,
  jigsawEdges, pieceSides, piecePath, ropePhase, ropeAtFeet,
} from '../src/logic.ts';

test('dealPairs gives every picked key exactly twice', () => {
  const deck = dealPairs(['a', 'b', 'c', 'd', 'e'], 3, mulberry32(1));
  assert.equal(deck.length, 6);
  const counts = {};
  for (const k of deck) counts[k] = (counts[k] ?? 0) + 1;
  assert.deepEqual(Object.values(counts), [2, 2, 2]);
});

test('dealPairs never asks for more pairs than keys', () => {
  assert.equal(dealPairs(['a', 'b'], 5, mulberry32(2)).length, 4);
});

test('gridFor fits cards landscape', () => {
  assert.deepEqual(gridFor(6), { cols: 3, rows: 2 });
  assert.deepEqual(gridFor(8), { cols: 4, rows: 2 });
  assert.deepEqual(gridFor(12), { cols: 4, rows: 3 });
  assert.deepEqual(gridFor(4), { cols: 2, rows: 2 });
});

test('findDrop: nearest target in radius, with accept check', () => {
  const targets = [
    { id: 'red', x: 0, y: 0, accepts: ['tomato'] },
    { id: 'green', x: 100, y: 0, accepts: ['peas'] },
    { id: 'box', x: 300, y: 0, accepts: '*' },
  ];
  assert.deepEqual(findDrop({ x: 10, y: 5 }, targets, 'tomato', 60), { target: targets[0], ok: true });
  assert.deepEqual(findDrop({ x: 90, y: 0 }, targets, 'tomato', 60), { target: targets[1], ok: false });
  assert.equal(findDrop({ x: 200, y: 0 }, targets, 'tomato', 60), null);
  assert.equal(findDrop({ x: 290, y: 0 }, targets, 'anything', 60).ok, true);
});

test('timer', () => {
  assert.equal(timerLeft(null, 5), null);
  assert.equal(timerLeft(1000, 400), 600);
  assert.equal(timerLeft(1000, 4000), 0);
  assert.equal(formatLeft(61_000), '1:01');
  assert.equal(formatLeft(500), '0:01');
});

test('jigsaw neighbours have opposite knobs and borders are flat', () => {
  const cols = 3, rows = 3;
  const e = jigsawEdges(cols, rows, mulberry32(7));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const [t, rt, b, l] = pieceSides(r, c, cols, rows, e);
    if (r === 0) assert.equal(t, 0);
    if (c === 0) assert.equal(l, 0);
    if (r === rows - 1) assert.equal(b, 0);
    if (c === cols - 1) assert.equal(rt, 0);
    if (c < cols - 1) assert.equal(rt, -pieceSides(r, c + 1, cols, rows, e)[3]);
    if (r < rows - 1) assert.equal(b, -pieceSides(r + 1, c, cols, rows, e)[0]);
  }
});

test('jigsaw: shared edge has the same knob tip in both pieces', () => {
  const e = { h: [[1]], v: [[], []] }; // 1 col, 2 rows, knob of top piece points down
  const top = piecePath(0, 0, 100, 80, pieceSides(0, 0, 1, 2, e));
  const bottom = piecePath(1, 0, 100, 80, pieceSides(1, 0, 1, 2, e));
  // tip of the knob: t=.5, u=.28 of L=100 below y=80
  assert.match(top, /50 108/);
  assert.match(bottom, /50 108/);
  assert.ok(top.startsWith('M0 0') && top.endsWith('Z'));
});

test('rope passes the feet once per cycle', () => {
  assert.equal(ropePhase(0, 1000), 1);
  assert.equal(Math.round(ropePhase(500, 1000) * 1000), 0);
  assert.equal(ropeAtFeet(400, 520, 1000), true);
  assert.equal(ropeAtFeet(520, 900, 1000), false);
  let n = 0;
  for (let t = 16; t <= 3000; t += 16) if (ropeAtFeet(t - 16, t, 1000)) n++;
  assert.equal(n, 3);
});
