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
    focus() {}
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
    renderGingerbread(content, 'en');
    const [scene, controls] = content.children;
    controls.children[2].onclick();
    assert.match(scene.firstElementChild.style.transform, /rotateY\(-5deg\)/);
    scene.events.pointerdown({ clientX: 10, pointerId: 1 });
    scene.events.pointermove({ clientX: 30 });
    assert.match(scene.firstElementChild.style.transform, /rotateY\(9deg\)/);
    scene.events.pointerup();
    scene.events.pointermove({ clientX: 40 });
    assert.match(scene.firstElementChild.style.transform, /rotateY\(9deg\)/);
    const game = content.children[3];
    for (const side of ['.roof-left', '.roof-right']) {
      game.hidden = true;
      scene.querySelector(side).onclick();
      assert.equal(game.hidden, false);
    }
  } finally { globalThis.document = oldDocument; globalThis.window = oldWindow; }
});
