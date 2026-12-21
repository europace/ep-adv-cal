import { test } from 'node:test';
import assert from 'node:assert/strict';
import { characters, renderSantaFamily } from '../public/js/santa-family.js';
import { SPRITES } from '../public/js/santa-rpg-sprites.js';
import { days, germanDays } from '../public/js/days.js';

test('door 22 introduces the game characters in both languages using game sprites', () => {
  assert.equal(days[22].type, 'santa-family');
  assert.ok(germanDays[22].title);
  assert.deepEqual(characters.map(c => c.sprite), ['santaDown', 'mrsClaus', 'rudolf', 'rudolf', 'elf', 'jesper', 'husky']);
  for (const character of characters) {
    assert.equal(SPRITES[character.sprite].length, 16);
    assert.ok(SPRITES[character.sprite].every(row => row.length === 16));
    for (const language of ['en', 'de']) assert.ok(character[language].every(Boolean));
  }
  const jesper = characters.find(character => character.sprite === 'jesper');
  for (const language of ['en', 'de']) {
    assert.match(jesper[language][2], /Klaus/);
    assert.match(jesper[language][2], /Johanna/);
  }
});

test('carousel moves in both directions and wraps around', () => {
  const originalDocument = globalThis.document;
  class Element {
    constructor() { this.children = []; this.classList = { toggle() {} }; }
    append(...items) { this.children.push(...items); }
    replaceChildren(...items) { this.children = items; }
    setAttribute() {}
    addEventListener(type, callback) { this[type] = callback; }
    getContext() { return { fillRect() {} }; }
  }
  try {
    globalThis.document = { createElement: () => new Element() };
    for (const language of ['en', 'de']) {
      const content = new Element();
      renderSantaFamily(content, language);
      const [card, nav] = content.children[0].children;
      const [, name] = card.children[1].children;
      const [previous, count, next] = nav.children;
      assert.equal(name.textContent, characters[0][language][0]);
      previous.click();
      assert.equal(name.textContent, characters.at(-1)[language][0]);
      assert.equal(count.textContent, '7 / 7');
      next.click();
      assert.equal(name.textContent, characters[0][language][0]);
      next.click();
      assert.equal(name.textContent, characters[1][language][0]);
      next.click();
      next.click();
      assert.equal(card.children[0].children.length, 9);
      assert.match(card.children[1].children[2].textContent, /Dasher.*Blitzen.*Rudolf/);
      next.click();
      assert.equal(card.children[0].children.length, 3);
      next.click();
      assert.equal(card.children[0].children.length, 1);
      assert.equal(name.textContent, 'Jesper');
    }
  } finally { globalThis.document = originalDocument; }
});
