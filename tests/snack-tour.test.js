import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { snacks, shuffledDoorIndexes } from '../public/js/snack-tour.js';
import { days, germanDays } from '../public/js/days.js';

test('door 21 offers one translated sweet for each of 24 countries', async () => {
  assert.equal(days[21].type, 'snack-tour');
  assert.ok(germanDays[21].title);
  assert.equal(snacks.length, 24);
  assert.equal(new Set(snacks.map(snack => snack[2])).size, 24);
  for (const snack of snacks) {
    assert.ok((snack.length >= 7 && snack.length <= 9) && snack.every(Boolean));
    if (snack[7]) await access(new URL(`../public/${snack[7]}`, import.meta.url));
  }
  assert.equal(snacks.filter(snack => snack[7]).length, 24);
  assert.equal(snacks[1][2], 'Sweden');
  assert.equal(snacks[3][2], 'Tunisia');
  assert.equal(snacks[8][2], 'Turkey');
  assert.equal(snacks[12][2], 'Canada');
  assert.equal(snacks[6][2], 'Brazil');
  assert.equal(snacks.find(snack => snack[2] === 'Switzerland')[8], 'Swiss chocolate');
  for (const [country, sweet] of [['Tunisia', 'Kaak warka'], ['Philippines', 'Halo-halo'], ['Turkey', 'Baklava'], ['Brazil', 'Bolo de fubá com goiabada']]) {
    assert.equal(snacks.find(snack => snack[2] === country)?.[3], sweet);
  }
  await access(new URL('../public/assets/images/snack-tour-cookies.jpg', import.meta.url));
});

test('door replacement order is shuffled without losing or repeating slots', () => {
  const order = shuffledDoorIndexes(24, () => 0);
  assert.deepEqual([...order].sort((a, b) => a - b), Array.from({length: 24}, (_, i) => i));
  assert.notDeepEqual(order, Array.from({length: 24}, (_, i) => i));
});
