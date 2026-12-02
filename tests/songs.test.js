import test from 'node:test';
import assert from 'node:assert/strict';
import { songs, matchSong } from '../public/js/songs.js';

test('recognizes titles and aliases while rejecting unrelated guesses', () => {
  assert.equal(songs.length, 20);
  for (const [guess, rank] of [
    ['last christams', 2], ['Santa tell me', 3], ['rocking around the christmas tree', 6],
    ['most wonderful time of the year', 8], ['let it snow', 11],
    ['feliz navidad', 12], ['war is over', 15], ['driving home for christmas', 20],
    ['santa tell mee', 3], ['snow man', 4], ['jinglebell rock', 5],
    ['all i want for xmas is you', 1], ['last xmas', 2], ['under the tree', 10],
    ['have a holly jolly christmas', 13], ['so this is christmas', 15],
    ['do they know its christmas time', 18], ['driving hom for chistmas', 20]
  ]) assert.equal(matchSong(guess)?.rank, rank, guess);
  assert.equal(matchSong(''), null);
  assert.equal(matchSong('not a christmas song'), null);
  assert.equal(matchSong('jingle bells'), null);
  assert.equal(matchSong('jingle bell'), null);
});

test('guessed songs can be replayed and reset hides their buttons', async () => {
  const { renderSongs } = await import('../public/js/songs.js');
  const originalDocument = globalThis.document, originalFetch = globalThis.fetch;
  class Element {
    constructor(tag) { this.tag = tag; this.children = []; this.listeners = {}; this.style = {}; this.dataset = {}; this.classList = {toggle() {}, add() {}}; this.isConnected = true; }
    append(...children) { this.children.push(...children); }
    setAttribute() {}
    removeAttribute() {}
    addEventListener(type, callback) { this.listeners[type] = callback; }
    closest() { return null; }
    focus() {}
    pause() {}
    play() { plays++; return Promise.resolve(); }
  }
  let plays = 0;
  globalThis.document = {createElement: tag => new Element(tag)};
  globalThis.fetch = async () => ({ok:true, json:async () => ({results:[{artistName:'Wham!', previewUrl:'https://example.com/audio', trackViewUrl:'https://example.com'}]})});
  try {
    const container = new Element('div'); renderSongs(container, 'en');
    const game = container.children[0], board = game.children[2], row = board.children[1], replay = row.children[0];
    const form = game.children[3], input = form.children[1].children[0];
    assert.equal(replay.hidden, true);
    assert.equal(row.children[1].className, 'movies-rank');
    input.value = 'Last Christmas'; form.listeners.submit({preventDefault() {}});
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(replay.hidden, false);
    assert.equal(row.children[3].children[0].hidden, false);
    assert.equal(row.children[3].children[1].textContent, "about 2.29 billion streams");
    assert.equal(plays, 1);
    replay.listeners.click();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(plays, 2);
    game.children[7].children[1].listeners.click();
    assert.equal(replay.hidden, true);
  } finally { globalThis.document = originalDocument; globalThis.fetch = originalFetch; }
});
