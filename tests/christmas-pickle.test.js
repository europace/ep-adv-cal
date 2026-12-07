import { test } from 'node:test';
import assert from 'node:assert/strict';
import { days, germanDays } from '../public/js/days.js';
import { layoutOrnaments, pickle } from '../public/js/christmas-pickle.js';

// Seeded random (mulberry32) so each layout is repeatable.
function seeded(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('door 20 is the Christmas pickle game, explained in both languages', () => {
  assert.equal(days[20].type, 'christmas-pickle');
  assert.match(days[20].text, /good luck/);
  assert.match(germanDays[20].text, /Glück/);
});

test('360 emojis on the tree, exactly one pickle, all inside the tree', () => {
  for (const seed of [1, 2, 3]) {
    const items = layoutOrnaments(seeded(seed));
    assert.equal(items.length, 360);
    assert.equal(items.filter(item => item.pickle).length, 1);
    assert.equal(items.filter(item => item.emoji === pickle).length, 1);
    for (const { x, y } of items) assert.ok(y > 12 && y < 80 &&Math.abs(x - 50) < (y - 9) * 35 / 75, `${x},${y} is outside the tree`);
  }
});
