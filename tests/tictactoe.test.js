import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bestMove, easyMove, hasWon, legalMoves, place } from '../public/js/tictactoe.js';

test('oldest mark disappears before checking the completed line', () => {
  assert.deepEqual(place([0, 1, 4], 2), [1, 4, 2]);
  assert.equal(hasWon(place([0, 1, 4], 2)), false);
  assert.ok(!legalMoves([0, 1, 4], [3, 5, 6]).includes(0));
});

test('bot chooses a winning opening and takes a win when available', () => {
  assert.ok([1, 3, 5, 7].includes(bestMove([], [])));
  assert.equal(bestMove([0, 1], [3, 4]), 2);
});


test('easy opponent blocks a real immediate threat', () => {
  assert.equal(easyMove([3, 8], [0, 1]), 2);
});

test('classic marks stay on the board and the easy opponent blocks them', () => {
  assert.deepEqual(place([0, 1, 8], 2, false), [0, 1, 8, 2]);
  assert.equal(easyMove([3, 6], [0, 1, 5]), 2);
});

test('both opponents choose only unoccupied cells', () => {
  const own = [0, 4, 8], other = [1, 2, 3];
  for (const move of [easyMove(own, other), bestMove(own, other)]) {
    assert.ok(legalMoves(own, other).includes(move));
  }
});

test('Santa blocks an immediate win even in a losing position', () => {
  // The first player opened on an edge and can force a win, but 7 must be blocked now.
  assert.equal(bestMove([0], [1, 4]), 7);
});
