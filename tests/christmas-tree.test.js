import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderChristmasTree } from '../public/js/christmas-tree.js';
import { days, germanDays } from '../public/js/days.js';

test('dragging, deleting, undo and image download work in both languages', () => {
  const oldDocument = globalThis.document, oldRaf = globalThis.requestAnimationFrame, oldCancel = globalThis.cancelAnimationFrame;
  const drawn = []; let downloaded;
  const gradient = () => ({ addColorStop() {} });
  const context = { createLinearGradient: gradient, createRadialGradient: gradient, fillRect() {}, beginPath() {}, arc() {}, fill() {}, moveTo() {}, lineTo() {}, closePath() {}, bezierCurveTo() {}, quadraticCurveTo() {}, stroke() {}, fillText: (...args) => drawn.push(args) };
  class Element {
    constructor(tag) { this.tag = tag; this.children = []; this.attributes = {}; this.events = {}; this.style = {}; this.classList = { toggle() {}, remove() {} }; }
    append(...children) { this.children.push(...children); }
    setAttribute(name, value) { this.attributes[name] = value; }
    addEventListener(name, fn) { this.events[name] = fn; }
    removeEventListener(name) { delete this.events[name]; }
    setPointerCapture() {}
    closest() { return dialog; }
    remove() {}
    getContext() { return context; }
    getBoundingClientRect() { return this.className === 'tree-trash' ? { left: 0, top: 400, right: 300, bottom: 450 } : { left: 0, top: 0, right: 300, bottom: 350, width: 300, height: 350 }; }
    toDataURL() { return 'data:image/png;base64,test'; }
    click() { downloaded = { href: this.href, name: this.download }; }
  }
  const dialog = new Element('dialog');
  globalThis.document = { createElement: tag => new Element(tag), body: new Element('body') };
  globalThis.requestAnimationFrame = () => 1; globalThis.cancelAnimationFrame = () => {};
  const pointer = (x, y) => ({ button: 0, pointerId: 1, clientX: x, clientY: y, preventDefault() {} });
  try {
    assert.equal(days[13].type, 'christmas-tree'); assert.ok(germanDays[13].text);
    for (const language of ['en', 'de']) {
      const content = new Element('div'); renderChristmasTree(content, language);
      const [stage, panel, actions] = content.children[0].children;
      const [canvas, , backgrounds] = stage.children;
      const palette = panel.children[1];
      assert.equal(palette.children.length, 90);
      assert.ok(palette.children.some(button => button.textContent === '🔥'));
      assert.ok(palette.children.every(button => !['🧦', '🦌', '🎅', '🧝', '🤶', '🕊️'].includes(button.textContent)));
      const bow = palette.children[3]; bow.onpointerdown(pointer(10, 400));
      const ghost = dialog.children.at(-1); assert.equal(ghost.textContent, '🎀'); assert.equal(ghost.style.left, '10px');
      bow.events.pointermove(pointer(100, 125)); assert.equal(ghost.style.top, '125px');
      bow.events.pointerup(pointer(150, 175));
      assert.deepEqual(drawn.at(-1), ['🎀', 300, 350]);
      canvas.onpointerdown(pointer(155, 180));
      assert.equal(dialog.children.at(-1).style.left, '150px');
      assert.equal(dialog.children.at(-1).style.top, '175px');
      canvas.events.pointerup(pointer(185, 205));
      assert.deepEqual(drawn.at(-1), ['🎀', 360, 400]);
      canvas.onpointerdown(pointer(180, 200)); canvas.events.pointerup(pointer(150, 425));
      actions.children[0].onclick(); assert.deepEqual(drawn.at(-1), ['🎀', 360, 400]);
      const name = backgrounds.children[1].textContent; backgrounds.children[2].onclick(); assert.notEqual(backgrounds.children[1].textContent, name);
      backgrounds.children[2].onclick(); assert.equal(backgrounds.children[1].textContent, language === 'de' ? 'Gemütliches Zimmer' : 'Cozy room');
      assert.deepEqual(drawn.at(-1), ['🎀', 360, 400]);
      backgrounds.children[2].onclick(); assert.equal(backgrounds.children[1].textContent, language === 'de' ? 'Nordlichter' : 'Northern lights');
      actions.children[1].onclick(); assert.deepEqual(downloaded, { href: 'data:image/png;base64,test', name: 'christmas-tree.png' });
      canvas.onkeydown({ key: 'Enter', preventDefault() {} }); assert.equal(actions.children[0].disabled, false);
    }
  } finally { globalThis.document = oldDocument; globalThis.requestAnimationFrame = oldRaf; globalThis.cancelAnimationFrame = oldCancel; }
});
