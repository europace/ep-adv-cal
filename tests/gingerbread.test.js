import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderGingerbread } from '../public/js/gingerbread.js';

test('gingerbread house rotates with buttons and dragging', () => {
  class Element {
    constructor() { this.children = []; this.style = { setProperty() {} }; this.events = {}; this.firstElementChild = { style: {} }; }
    setAttribute() {}
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    querySelector(selector) { this.queries ||= {}; return this.queries[selector] ||= new Element(); }
    focus() { this.focused = true; }
    insertBefore(child, before) { this.children.splice(this.children.indexOf(before), 0, child); }
    get lastChild() { return this.children.at(-1); }
    addEventListener(type, listener) { this.events[type] = listener; }
    setPointerCapture() {}
  }
  const oldDocument = globalThis.document, oldWindow = globalThis.window;
  globalThis.document = { createElement: () => new Element() };
  globalThis.window = { matchMedia: () => ({ matches: false }) };
  try {
    const content = new Element();
    const text = { textContent: 'Help decorate the roof.' };
    renderGingerbread(content, 'en', text);
    const [scene, controls] = content.children;
    controls.children[2].onclick();
    assert.match(scene.firstElementChild.style.transform, /rotateY\(-5deg\)/);
    scene.events.pointerdown({ clientX: 10, pointerId: 1 });
    scene.events.pointermove({ clientX: 30 });
    assert.match(scene.firstElementChild.style.transform, /rotateY\(9deg\)/);
    scene.events.pointerup();
    scene.events.pointermove({ clientX: 40 });
    assert.match(scene.firstElementChild.style.transform, /rotateY\(9deg\)/);
    assert.equal(content.children.length, 3);
    const game = content.children[2];
    for (const side of ['.roof-left', '.roof-right']) {
      scene.querySelector(side).onclick();
      assert.equal(game.hidden, false);
      assert.match(text.textContent, /connect four.*horizontally, vertically or diagonally/);
      game.children[3].children[0].onclick();
      assert.equal(game.hidden, true);
      assert.equal(text.textContent, 'Help decorate the roof.');
      assert.equal(scene.querySelector(side).focused, true);
    }
    const germanContent = new Element();
    const germanText = { textContent: 'Hilf beim Verzieren.' };
    renderGingerbread(germanContent, 'de', germanText);
    germanContent.children[0].querySelector('.roof-right').onclick();
    assert.match(germanText.textContent, /vier.*waagerecht, senkrecht oder diagonal/);
    germanContent.children[2].children[3].children[0].onclick();
    assert.equal(germanText.textContent, 'Hilf beim Verzieren.');
  } finally { globalThis.document = oldDocument; globalThis.window = oldWindow; }
});
