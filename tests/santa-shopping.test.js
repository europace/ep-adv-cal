import { test } from 'node:test';
import assert from 'node:assert/strict';
import { budget, calculateShopping, categories, optimalShopping, renderSantaShopping, shoppingFeedback } from '../public/js/santa-shopping.js';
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
  assert.equal(plan.cost, 50000000);
  assert.equal(plan.satisfaction, 81.0625);
  assert.deepEqual(calculateShopping(plan.quantities), { cost: plan.cost, covered: plan.covered, counts: plan.counts, satisfaction: plan.satisfaction, valid: true });
  // An independent upper bound uses a value of one satisfaction point per four euros.
  const bound = budget + categories.reduce((total, category) => total + category.children * Math.max(0, ...category.gifts.map(gift => 4 * gift[3] - gift[2])), 0);
  const points = categories.flatMap(category => category.gifts).reduce((total, gift, i) => total + gift[3] * plan.quantities[i], 0);
  assert.equal(4 * points, bound);
  // Every gift's points are divisible by five; the next possible score exceeds the bound.
  assert.ok(categories.every(category => category.gifts.every(gift => gift[3] % 5 === 0)));
  assert.ok(4 * (points + 5) > bound);
});


test('checkout reports an overspent budget and accepts a zero balance', () => {
  class Element {
    constructor() { this.children = []; this.queries = {}; this.classList = { toggle() {} }; this.value = ''; }
    append(...children) { this.children.push(...children); }
    setAttribute() {}
    querySelector(selector) { return this.queries[selector] ||= new Element(); }
    addEventListener(type, callback) { this[type] = callback; }
    scrollIntoView() {}
  }
  const originalDocument = globalThis.document;
  globalThis.document = { createElement: () => new Element() };
  try {
    const content = new Element();
    renderSantaShopping(content, 'en');
    const [summary, , list, buy, error, result] = content.children[0].children;
    const digitalCards = list.children[1].children[1].children;
    const consoleInput = digitalCards[10].querySelector('input');
    const laptopInput = digitalCards[11].querySelector('input');
    laptopInput.value = '50000';
    laptopInput.valueAsNumber = 50000;
    laptopInput.input();
    consoleInput.value = '25000';
    consoleInput.valueAsNumber = 25000;
    consoleInput.input();
    assert.match(summary.innerHTML, /€-5,000,000/);
    buy.onclick();
    assert.match(error.textContent, /budget is negative/i);
    assert.equal(result.hidden, true);
    consoleInput.value = '12500';
    consoleInput.valueAsNumber = 12500;
    consoleInput.input();
    assert.match(summary.innerHTML, /€0/);
    assert.equal(error.textContent, '');
    buy.onclick();
    assert.equal(result.hidden, false);
    assert.match(result.children[0].textContent, /81.0625%/);
  } finally { globalThis.document = originalDocument; }
});


test('shopping feedback uses the correct score boundaries in both languages', () => {
  const maximum = optimalShopping().satisfaction;
  const samples = [[0, '🧝'], [39.99999, '🧝'], [40, '🛷'], [59.99999, '🛷'], [60, '🎁'], [69.99999, '🎁'], [70, '🎄'], [79.99999, '🎄'], [80, '🌟'], [81.06249, '🌟'], [maximum, '🏆']];
  for (const language of ['en', 'de']) for (const [score, emoji] of samples) {
    assert.ok(shoppingFeedback(score, maximum, language).startsWith(emoji));
  }
});
