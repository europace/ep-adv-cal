import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copy } from '../public/js/strings.js';

test('the logo unlocks all doors on the fourth click', async () => {
  class Element {
    constructor() { this.children = []; this.attributes = {}; this.classList = { add() {}, remove() {}, toggle() {} }; this.style = {}; this.isConnected = true; }
    setAttribute(name, value) { this.attributes[name] = value; }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    addEventListener(type, callback) { this[type] = callback; }
    showModal() { this.open = true; }
  }
  const elements = Object.fromEntries(['#modal', '#content', '#doors', '#language', '.close', '.brand-logo', '.intro h1', '#snow'].map(selector => [selector, new Element()]));
  const timers = [];
  const played = [];
  let reducedMotion = false;
  globalThis.document = { querySelector: selector => elements[selector], createElement: () => new Element(), documentElement: {} };
  globalThis.Audio = class { constructor(src) { this.src = src; } canPlayType() { return ''; } play() { played.push(this.src); return Promise.resolve(); } };
  globalThis.matchMedia = () => ({ matches: reducedMotion });
  globalThis.setTimeout = callback => timers.push(callback);
  try {
    await import('../public/js/app.js');
    const door = n => elements['#doors'].children[n - 1].children[0];
    assert.ok(door(1).attributes['aria-label'].includes(copy.de.openLabel));
    assert.ok(door(2).attributes['aria-label'].includes(copy.de.lockedLabel));
    const year = Number(new Intl.DateTimeFormat('en', {timeZone:'Europe/Berlin', year:'numeric'}).format(new Date()));
    const lastAdvent = 25 - (new Date(Date.UTC(year, 11, 25)).getUTCDay() || 7);
    const adventDoor = lastAdvent - 7;
    assert.match(door(adventDoor).innerHTML, /advent-icon/);
    assert.doesNotMatch(door(adventDoor).innerHTML, /is-lit/);
    door(2).click();
    assert.equal(played.length, 0);
    timers.at(-1)();
    assert.equal(elements['#content'].children[0].textContent, 'Noch ein bisschen Geduld!');
    reducedMotion = true;
    door(2).click();
    assert.equal(played.length, 0);
    timers.at(-1)();
    for (let i = 0; i < 3; i++) elements['.brand-logo'].onclick();
    assert.ok(door(24).attributes['aria-label'].includes(copy.de.lockedLabel));
    elements['.brand-logo'].onclick();
    for (let n = 1; n <= 24; n++) assert.ok(door(n).attributes['aria-label'].includes(copy.de.openLabel));
    assert.match(door(adventDoor).innerHTML, /advent-icon is-lit/);
    door(2).click();
    assert.equal(played.at(-1), 'assets/audio/door-open.flac');
    timers.at(-1)();
    assert.equal(elements['#content'].children[0].textContent, 'Die große Debatte');
    elements['#language'].onclick();
    assert.ok(door(24).attributes['aria-label'].includes(copy.en.openLabel));
  } finally {
    delete globalThis.document;
    delete globalThis.Audio;
    delete globalThis.matchMedia;
    globalThis.setTimeout = setTimeoutOriginal;
  }
});

const setTimeoutOriginal = globalThis.setTimeout;
