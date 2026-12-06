import { test } from 'node:test';
import assert from 'node:assert/strict';
import { budget, calculateShopping, categories, optimalShopping } from '../public/js/santa-shopping.js';
import { days, germanDays } from '../public/js/days.js';

test('door 23 has a translated catalog for one million children', () => {
  assert.equal(days[23].type, 'santa-shopping');
  assert.ok(germanDays[23].title);
  assert.equal(categories.reduce((sum, category) => sum + category.children, 0), 1000000);
  assert.equal(categories.flatMap(category => category.gifts).length, 100);
});

test('shopping scores every child and enforces the budget and category limits', () => {
  const quantities = Array(100).fill(0);
  assert.deepEqual(calculateShopping(quantities), { cost: 0, covered: 0, counts: Array(8).fill(0), satisfaction: 0, valid: true });
  quantities[0] = 150000;
  let result = calculateShopping(quantities);
  assert.equal(result.cost, 750000);
  assert.equal(result.covered, 150000);
  assert.equal(result.satisfaction, 6.75);
  assert.equal(result.valid, true);
  quantities[1] = 1;
  assert.equal(calculateShopping(quantities).valid, false);
  quantities.fill(0);
  quantities[23] = 150000;
  assert.ok(calculateShopping(quantities).cost > budget);
  assert.equal(calculateShopping(quantities).valid, false);
  quantities[23] = -1;
  assert.equal(calculateShopping(quantities).valid, false);
  quantities[23] = 1.5;
  assert.equal(calculateShopping(quantities).valid, false);
});

// A separate dual bound proves no allocation can score above the returned plan.
test('optimal plan reaches the exact integer maximum', () => {
  const plan = optimalShopping();
  assert.ok(plan);
  assert.equal(plan.valid, true);
  assert.equal(plan.covered, 1000000);
  assert.equal(plan.cost, 25999995);
  assert.equal(plan.satisfaction, 71.33333);
  assert.deepEqual(calculateShopping(plan.quantities), { cost: plan.cost, covered: plan.covered, counts: plan.counts, satisfaction: plan.satisfaction, valid: true });
  // For every gift, 3 * points - 2 * price is bounded by its category maximum.
  const bound = 2 * budget + categories.reduce((total, category) => total + category.children * Math.max(0, ...category.gifts.map(gift => 3 * gift[3] - 2 * gift[2])), 0);
  const points = categories.flatMap(category => category.gifts).reduce((total, gift, i) => total + gift[3] * plan.quantities[i], 0);
  assert.ok(3 * points <= bound);
  // Every gift's points are divisible by five; the next possible score exceeds the bound.
  assert.ok(categories.every(category => category.gifts.every(gift => gift[3] % 5 === 0)));
  assert.ok(3 * (points + 5) > bound);
});
