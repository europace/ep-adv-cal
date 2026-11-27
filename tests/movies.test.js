import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { matchMovie, movies, resultsMessage, revealMessage } from '../public/js/movies.js';

test('results feedback changes with the score in both languages', () => {
  for (const language of ['de', 'en']) {
    const messages = Array.from({length: 11}, (_, score) => resultsMessage(score, language));
    assert.equal(messages[1], messages[2]);
    assert.equal(messages[3], messages[4]);
    assert.equal(messages[5], messages[6]);
    assert.equal(messages[7], messages[8]);
    assert.equal(new Set(messages).size, 7);
  }
});

test('reveal feedback includes the actual score in both languages', () => {
  assert.ok(revealMessage(2, 'de').startsWith('2 von 10 richtig.'));
  assert.ok(revealMessage(9, 'en').startsWith('9 out of 10 correct.'));
});

test('recognizes bilingual titles, aliases, reordered words and small typos', () => {
  for (const [guess, rank] of [
    ['HOME... ALONE!', 2], ['home alone 1', 2], ['haus allein kevin zu', 2], ['Alvin and the Chipmunks', 3],
    ['polar expres', 6], ['Polarexpress', 6], ['christmas carol', 7],
    ['weihnachtsgeschichte eine', 7], ['batmans rückkehr', 8], ['batmans rueckkehr', 8],
    ['tatsaechlich liebe', 9], ['Stirb langsam zwei', 10], ['elf', 11],
    ['liebe braucht keine ferien', 12], ['gremlins', 20]
  ]) assert.equal(matchMovie(guess)?.rank, rank, guess);
});

test('requires sequel numbers and defaults shared titles to the highest rank', () => {
  for (const guess of ['Die Hard', 'Santa Clause 3', 'x', '']) {
    assert.equal(matchMovie(guess), null, guess);
  }
  for (const [guess, rank] of [['DER GRINCH!', 1], ['grinch', 1], ['der grinhc', 1], ['Der Grinch 2018', 1], ['Der Grinch 2000', 5], ['The Grinch', 1],
    ['How the Grinch Stole Christmas', 5], ['Home Alone 2', 4], ['Kevin allein in New York', 4], ['kevin alleine in new york', 4], ['Kevin allein in New York 2', 4],
    ['home alone two', 4], ['santa clause 2', 18], ['santa clause', 13]]) {
    assert.equal(matchMovie(guess)?.rank, rank, guess);
  }
});

test('game ranking remains aligned with the repository CSV', () => {
  const csv = readFileSync(new URL('../data/top-christmas-movies.csv', import.meta.url), 'utf8');
  const lines = csv.trim().split('\n').slice(1);
  assert.equal(lines.length, movies.length);
  for (const [index, movie] of movies.entries()) {
    assert.ok(lines[index].startsWith(`${movie.rank},`));
    assert.ok(lines[index].includes(movie.de));
    assert.ok(lines[index].includes(movie.en));
    assert.ok(lines[index].endsWith(`,${movie.year}`));
  }
});
