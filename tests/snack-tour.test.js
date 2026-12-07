import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { snacks, moreSnacks } from '../public/js/snack-tour.js';
import { days, germanDays } from '../public/js/days.js';

test('door 21 offers 24 translated country treats and a local backdrop', async () => {
  assert.equal(days[21].type, 'snack-tour');
  assert.ok(germanDays[21].title);
  assert.equal(snacks.length, 24);
  assert.equal(new Set(snacks.map(snack => snack[2])).size, 24);
  for (const snack of snacks) {
    assert.ok(snack.length === 7 && snack.every(Boolean));
    assert.ok(moreSnacks[snack[2]].length <= 2);
    assert.ok(moreSnacks[snack[2]].every(treat => treat.length === 3 && treat.every(Boolean)));
  }
  await access(new URL('../public/assets/images/snack-tour-cookies.jpg', import.meta.url));
});

test('door replacement order is shuffled without losing or repeating slots', async () => {
  const { shuffledDoorIndexes } = await import('../public/js/snack-tour.js');
  const order = shuffledDoorIndexes(24, () => 0);
  assert.deepEqual([...order].sort((a, b) => a - b), Array.from({length: 24}, (_, i) => i));
  assert.notDeepEqual(order, Array.from({length: 24}, (_, i) => i));
});

test('generic year-round treats are not presented as Christmas traditions', () => {
  const removed = ['Suklaakonvehdit', 'Pain d’épices', 'Kerstkoekjes', 'Biscoitos de Natal', 'Christmas cookies', 'Leche flan'];
  const names = [...snacks.map(snack => snack[3]), ...Object.values(moreSnacks).flat().map(snack => snack[0])];
  for (const name of removed) assert.ok(!names.includes(name), name);
  assert.equal(snacks.some(snack => snack[2] === 'Japan'), false);
  assert.ok(snacks.some(snack => snack[2] === 'Colombia' && snack[3] === 'Natilla colombiana'));
  assert.equal(moreSnacks.Colombia[0][0], 'Buñuelos colombianos');
});

test('examples of imported Christmas treats are not assigned to another country of origin', () => {
  const names = country => [snacks.find(snack => snack[2] === country)[3], ...moreSnacks[country].map(snack => snack[0])];
  assert.ok(!names('United Kingdom').includes('Yule log'));
  assert.ok(!names('Belgium').includes('Kerststronk'));
  assert.ok(!names('Ireland').includes('Mince pies'));
  assert.ok(!names('Brazil').includes('Panetone'));
  assert.deepEqual(names('Brazil'), ['Pavê']);
});
