import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { days, germanDays } from '../public/js/days.js';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const files = ['index.html', 'css/styles.css', 'js/app.js', 'js/days.js', 'js/strings.js', 'js/tictactoe.js', 'js/santa-rpg.js', 'js/santa-rpg-logic.js', 'js/santa-rpg-sprites.js'];

test('every day has a German translation and no extra ones', () => {
  assert.deepEqual(Object.keys(germanDays).sort(), Object.keys(days).sort());
});

test('gingerbread, travel game and tic-tac-toe are behind their doors', () => {
  assert.equal(days[8].type, 'gingerbread');
  assert.equal(days[15].type, 'tictactoe');
  assert.equal(days[13].type, 'christmas-places');
  assert.equal(days[4].type, 'christmas-tree');
  assert.ok(germanDays[8].text.includes('12. Dezember'));
});

test('door 24 opens the Santa game, which is not a placeholder', () => {
  assert.equal(days[24].type, 'santa-rpg');
  assert.equal(germanDays[24].title, 'Santas Flucht');
});

test('every referenced asset exists, relative to the file that uses it', async () => {
  for (const file of files) {
    // CSS url() resolves against the stylesheet; JS and HTML paths resolve against the page.
    const from = pathToFileURL(join(site, file.endsWith('.css') ? file : 'index.html'));
    const text = await readFile(join(site, file), 'utf8');
    for (const [, ref] of text.matchAll(/((?:\.\.\/|\.\/)*assets\/[^"'()\s]+)/g)) {
      await access(new URL(ref, from)).catch(() => assert.fail(`${file} references missing ${ref}`));
    }
  }
});

test('no image is inlined as base64, which would bloat the page', async () => {
  for (const file of files) {
    assert.doesNotMatch(await readFile(join(site, file), 'utf8'), /data:image\//, file);
  }
});

test('stockings contain guaranteed chocolate coins and distinct mystery gifts', async () => {
  const { stockingGifts } = await import('../public/js/stockings.js');
  for (const random of [() => 0, () => .5, () => .999]) {
    const gifts = stockingGifts(random);
    assert.equal(gifts[2], 'coins');
    assert.equal(new Set(gifts).size, 5);
    assert.ok(gifts.every(gift => ['coins', 'gold', 'nicholas', 'toothpaste', 'nuts', 'orange'].includes(gift)));
  }
});


test('door two has eleven translated debates with two choices and the dog image', () => {
  assert.equal(days[2].type, 'poll');
  assert.equal(days[2].rounds.length, 11);
  assert.equal(germanDays[2].rounds.length, 11);
  for (const round of [...days[2].rounds, ...germanDays[2].rounds]) assert.equal(round.choices.length, 2);
  assert.equal(days[2].rounds[7].image, 'assets/images/day-02-dog.png');
  assert.ok(germanDays[2].rounds[7].alt);
});


test('published debate results have two percentages that add up to 100', () => {
  for (const round of germanDays[2].rounds) assert.ok(round.verdict);
  for (const round of days[2].rounds) {
    assert.ok(round.verdict);
    assert.ok(round.percentages, `Missing results for ${round.question}`);
    assert.equal(round.percentages.length, round.choices.length);
    assert.equal(round.percentages.reduce((sum, value) => sum + value, 0), 100);
    assert.ok(round.votes > 0);
  }
});

test('door one uses all matching English and German fortunes', async () => {
  const { fortunes } = await import('../public/js/fortunes.js');
  const markdown = await readFile(join(site, '..', 'data', 'fortunes.md'), 'utf8');
  const [, english, german] = markdown.split(/## (?:English|Deutsch)\n/);
  for (const [language, section] of [['en', english], ['de', german]]) {
    const source = [...section.matchAll(/^\d+\. (.+)$/gm)].map(match => match[1]);
    assert.deepEqual(fortunes[language], source);
    assert.ok(source.length > 0);
  }
  assert.equal(fortunes.en.length, fortunes.de.length);
  assert.equal(days[1].type, 'fortune');
});

test('fortune cookie reveals a fortune after opening, including reduced motion', async () => {
  const { renderFortune } = await import('../public/js/fortune-cookie.js');
  const originalDocument = globalThis.document;
  const originalMatchMedia = globalThis.matchMedia;
  const originalTimeout = globalThis.setTimeout;
  class Element {
    constructor() { this.children = []; this.style = {}; this.hidden = false; }
    append(...children) { this.children.push(...children); }
    setAttribute() {}
    addEventListener(type, callback) { this.callback = callback; }
  }
  try {
    globalThis.document = { createElement: () => new Element() };
    for (const reduced of [false, true]) {
      const timers = [];
      globalThis.matchMedia = () => ({ matches: reduced });
      globalThis.setTimeout = callback => timers.push(callback);
      const content = new Element();
      renderFortune(content, 'de');
      const [cookie, hint, paper] = content.children[0].children;
      assert.equal(paper.hidden, true);
      cookie.callback();
      assert.equal(cookie.disabled, true);
      assert.equal(hint.hidden, true);
      if (!reduced) {
        assert.equal(timers.length, 4);
        for (const timer of timers) timer();
      }
      assert.equal(paper.hidden, false);
      assert.ok(paper.children[2].textContent.length > 0);
      assert.equal(cookie.style.backgroundPosition, '100% 100%');
    }
  } finally {
    globalThis.document = originalDocument;
    globalThis.matchMedia = originalMatchMedia;
    globalThis.setTimeout = originalTimeout;
  }
});
