import { test } from 'node:test';
import assert from 'node:assert/strict';
import { days, germanDays } from '../public/js/days.js';
import { renderWishGlobe } from '../public/js/wish-globe.js';

test('door 16 moves from the wish tree to a replayable snow globe in both languages', () => {
  assert.equal(days[16].type, 'wish-globe');
  assert.ok(germanDays[16].text);
  class Element {
    constructor() { this.children = []; this.style = {setProperty(){}}; this.classes = new Set(); this.classList = {add: c => this.classes.add(c), remove: c => this.classes.delete(c)}; }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    setAttribute() {}
    focus() { this.focused = true; }
    closest() { return null; }
    play() { this.plays = (this.plays || 0) + 1; return Promise.resolve(); }
  }
  const oldDocument = globalThis.document;
  globalThis.document = {createElement: () => new Element()};
  try {
    for (const language of ['en', 'de']) {
      const content = new Element(), title = new Element(), intro = new Element();
      renderWishGlobe(content, language, title, intro);
      const root = content.children[0];
      assert.match(root.children[0].src, /wish-tree/);
      root.children[1].onclick();
      const [stage, shake, message, sound] = root.children;
      assert.match(sound.src, /wish-chime\.wav\?v=2$/);
      assert.equal(shake.focused, true);
      const snow = stage.children[0].children[1];
      assert.equal(snow.children.filter(child => child.className === 'wish-flake').length, 160);
      assert.equal(snow.children.filter(child => child.className === 'wish-magic').length, 12);
      shake.onclick();
      assert.equal(sound.plays, 1);
      assert.ok(stage.classes.has('is-shaking'));
      assert.ok(snow.classes.has('is-swirling'));
      assert.equal(message.textContent, language === 'de' ? 'Möge dein Wunsch in Erfüllung gehen' : 'May your wish come true');
      assert.equal(stage.children[0].children[2].textContent, message.textContent);
      shake.onclick();
      assert.ok(snow.classes.has('is-swirling'));
      assert.equal(sound.plays, 2);
    }
  } finally { globalThis.document = oldDocument; }
});
