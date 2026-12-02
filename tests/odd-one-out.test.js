import { test } from 'node:test';
import assert from 'node:assert/strict';
import { days, germanDays } from '../public/js/days.js';
import { levels, renderOddOneOut } from '../public/js/odd-one-out.js';

test('door ten records each level and resets the results on replay', () => {
  assert.equal(days[10].type, 'odd-one-out');
  assert.ok(germanDays[10].title);
  assert.equal(levels.length, 10);
  assert.deepEqual(levels.map(level => level.difficulty), [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]);
  class Element {
    constructor() { this.children = []; this.style = {setProperty() {}}; }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    setAttribute() {}
    addEventListener(type, callback) { this[type] = callback; }
    focus() {}
  }
  const original = globalThis.document;
  const originalNow = Date.now;
  const originalRandom = Math.random;
  let now = 1000;
  Date.now = () => now;
  Math.random = () => 0;
  globalThis.document = { createElement: () => new Element() };
  try {
    const container = new Element(); renderOddOneOut(container, 'en');
    const [header, status, board, results, action] = container.children[0].children;
    action.click();
    let snowmanPosition;
    const layouts = [];
    levels.forEach((level, i) => {
      assert.equal(board.children.length, level.size ** 2);
      const targets = board.children.filter(button => button.textContent === level.odd);
      assert.equal(targets.length, 1);
      assert.equal(board.children.indexOf(targets[0]), level.target);
      layouts.push(board.children.map(button => button.textContent));
      if (i === 9) for (const emoji of level.distractors) assert.ok(board.children.filter(button => button.textContent === emoji).length > 1);
      if (i === 6) snowmanPosition = board.children.indexOf(targets[0]);
      if (i === 8) {
        const position = board.children.indexOf(targets[0]);
        assert.notDeepEqual([Math.floor(position / level.size), position % level.size], [Math.floor(snowmanPosition / levels[6].size), snowmanPosition % levels[6].size]);
      }
      board.children.find(button => button.textContent === level.common).click();
      assert.match(status.textContent, /keep looking/);
      assert.match(header.textContent, new RegExp(`Level ${i + 1}`));
      now += (i + 1) * 1000;
      targets[0].click();
    });
    assert.equal(status.textContent, 'Total time: 55.0 seconds');
    assert.equal(results.children.length, 10);
    assert.match(results.children[6].textContent, /Level 7 of 10 · Hard: 7.0 s/);
    assert.match(results.children[9].textContent, /Level 10 of 10 · Ultimate: 10.0 s/);
    assert.equal(action.hidden, false);
    action.click();
    assert.equal(board.children.length, 16);
    assert.equal(results.children.length, 0);
    Math.random = () => .99;
    levels.forEach((level, i) => {
      assert.deepEqual(board.children.map(button => button.textContent), layouts[i]);
      board.children[level.target].click();
    });
  } finally { globalThis.document = original; Date.now = originalNow; Math.random = originalRandom; }
});
