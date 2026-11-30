import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dropChip, hasFour, chooseBotColumn, renderConnectFour } from '../public/js/connect-four.js';

test('chips fall to the bottom and full columns reject moves', () => {
  const board = Array.from({ length: 6 }, () => Array(7).fill(null));
  for (let row = 5; row >= 0; row--) assert.equal(dropChip(board, 2, 'red'), row);
  assert.equal(dropChip(board, 2, 'green'), -1);
  assert.ok(board.every(row => row[2] === 'red'));
});

test('the game records a player win and can start again', () => {
  class Element {
    constructor() { this.children = []; this.style = { setProperty() {} }; }
    setAttribute() {}
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    focus() {}
  }
  const oldDocument = globalThis.document, oldRandom = Math.random, oldWindow = globalThis.window, oldTimeout = globalThis.setTimeout, oldClear = globalThis.clearTimeout;
  const timers = [];
  globalThis.document = { createElement: () => new Element() };
  globalThis.window = { matchMedia: () => ({ matches: false }) };
  globalThis.setTimeout = callback => { timers.push(callback); return callback; };
  globalThis.clearTimeout = callback => { const i = timers.indexOf(callback); if (i >= 0) timers.splice(i, 1); };
  Math.random = () => 0;
  try {
    const content = new Element();
    let completed;
    const game = renderConnectFour(content, 'en', () => {}, result => { completed = result; });
    const [opponents, status, board, controls] = game.children;
    assert.equal(opponents.children[1].children[0].checked, true);
    assert.deepEqual(opponents.children.slice(1).map(option => option.children[0].value), [1, 4]);
    for (const row of [5, 4, 3, 2]) {
      board.children[0].onclick();
      assert.equal(board.children[0].disabled, true);
      assert.equal(board.children[0].children[row].className, 'roof-game-cell red dropping');
      timers.shift()();
      if (row !== 2) { timers.shift()(); timers.shift()(); }
    }
    assert.equal(status.textContent, 'You win! 🔴');
    assert.equal(completed[5][0], 'red');
    assert.equal(completed[5][3], 'green');
    assert.ok(board.children.every(column => column.disabled));
    controls.children[1].onclick();
    assert.equal(board.children[1].children[5].className, 'roof-game-cell ');
    assert.equal(board.children[1].disabled, false);
    opponents.children[2].children[0].onchange();
    board.children[0].onclick();
    timers.shift()(); timers.shift()(); timers.shift()();
    assert.equal(board.children[2].children[5].className, 'roof-game-cell green');
  } finally { globalThis.document = oldDocument; globalThis.window = oldWindow; globalThis.setTimeout = oldTimeout; globalThis.clearTimeout = oldClear; Math.random = oldRandom; }
});

test('bot takes a win even when the player also threatens to win', () => {
  const board = Array.from({ length: 6 }, () => Array(7).fill(null));
  board[5][0] = board[4][0] = board[3][0] = 'green';
  board[5][6] = board[4][6] = board[3][6] = 'red';
  const original = board.map(row => [...row]);
  for (const depth of [1, 4]) assert.equal(chooseBotColumn(board, depth), 0);
  assert.deepEqual(board, original);
});

test('bot blocks playable threats without changing the board', () => {
  const board = Array.from({ length: 6 }, () => Array(7).fill(null));
  board[5][0] = board[5][1] = board[5][2] = 'red';
  const original = board.map(row => [...row]);
  assert.equal(chooseBotColumn(board, 4), 3);
  assert.deepEqual(board, original);
  board[5][3] = 'green';
  board[4][0] = board[4][1] = board[4][2] = 'red';
  assert.equal(chooseBotColumn(board, 4), 3);
});

test('four chips win horizontally, vertically and on either diagonal', () => {
  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const board = Array.from({ length: 6 }, () => Array(7).fill(null));
    for (let i = 0; i < 4; i++) board[1 + dr * i][3 + dc * i] = 'red';
    assert.equal(hasFour(board, 1 + dr, 3 + dc, 'red'), true);
    assert.equal(hasFour(board, 1 + dr, 3 + dc, 'green'), false);
  }
});
