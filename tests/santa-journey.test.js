import { test } from 'node:test';
import assert from 'node:assert/strict';
import { days, germanDays } from '../public/js/days.js';
import { renderSantaJourney } from '../public/js/santa-journey.js';

test('door nine has six translated stops and browsable images', () => {
  assert.equal(days[9].entries.length, 6);
  assert.equal(germanDays[9].entries.length, 6);
  assert.match(days[9].entries[1].address, /H0H 0H0/);
  class Element {
    constructor() { this.children = []; this.listeners = {}; }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    setAttribute() {}
    addEventListener(type, callback) { this.listeners[type] = callback; }
  }
  const original = globalThis.document;
  globalThis.document = { createElement: () => new Element() };
  try {
    const content = new Element();
    const title = new Element(), intro = new Element();
    renderSantaJourney(content, days[9].entries, 'en', title, intro);
    const [card, nav] = content.children[0].children;
    const [previous, count, next] = nav.children;
    assert.equal(previous.disabled, true);
    assert.equal(count.textContent, '1 / 6');
    next.onclick();
    assert.equal(count.textContent, '2 / 6');
    assert.match(card.children[1].children[3].textContent, /H0H 0H0/);
    card.listeners.touchstart({changedTouches:[{clientX:100,clientY:0}]});
    card.listeners.touchend({changedTouches:[{clientX:20,clientY:0}]});
    assert.equal(count.textContent, '3 / 6');
    next.onclick();
    assert.equal(card.children[0].children.length, 2);
    next.onclick();
    next.onclick();
    assert.equal(card.children[1].children[1].textContent, 'Track Santa’s journey');
    assert.equal(next.disabled, false);
    next.onclick();
    assert.equal(count.textContent, '1 / 4');
    assert.equal(title.textContent, 'Children’s letters');
    assert.equal(intro.hidden, true);
    previous.onclick();
    assert.equal(count.textContent, '6 / 6');
    assert.equal(title.textContent, 'How to reach Santa');
    assert.equal(intro.hidden, false);
  } finally { globalThis.document = original; }
});

test('readers browse four translated letters after the six stops', async () => {
  const { santaLetters } = await import('../public/js/santa-letters.js');
  assert.equal(santaLetters.length, 4);
  for (const letter of santaLetters) {
    assert.ok(letter.en && letter.de);
    await import('node:fs/promises').then(fs => fs.access(new URL('../public/' + letter.image, import.meta.url)));
  }
  class Element {
    constructor() { this.children = []; this.listeners = {}; this.attributes = {}; }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    setAttribute(name, value) { this.attributes[name] = value; }
    addEventListener(type, callback) { this.listeners[type] = callback; }
  }
  const original = globalThis.document;
  globalThis.document = { createElement: () => new Element() };
  try {
    for (const language of ['en', 'de']) {
      const content = new Element();
      const title = new Element(), intro = new Element();
      renderSantaJourney(content, days[9].entries, language, title, intro);
      const [card, nav] = content.children[0].children;
      const [back, position, forward] = nav.children;
      for (let i = 0; i < 6; i++) forward.onclick();
      assert.equal(title.textContent, language === 'de' ? 'Kinderbriefe' : 'Children’s letters');
      for (let i = 0; i < santaLetters.length; i++) {
        assert.equal(card.children[1].children[2].textContent, santaLetters[i][language]);
        assert.equal(card.children[0].children[0].href, santaLetters[i].image);
        assert.equal(position.textContent, `${i + 1} / 4`);
        if (i < santaLetters.length - 1) forward.onclick();
      }
      assert.equal(forward.disabled, true);
      back.onclick();
      assert.equal(card.children[1].children[2].textContent, santaLetters[2][language]);
    }
  } finally { globalThis.document = original; }
});
