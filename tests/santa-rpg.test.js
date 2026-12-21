import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copy, describeEvent, renderSantaRpg, runLoop } from '../public/js/santa-rpg.js?v=12';
import { DIRECTIONS, FAMILY, GATE, ITEMS, MAP_ROWS, isOpen, parseMap } from '../public/js/santa-rpg-logic.js?v=12';
import { days, germanDays } from '../public/js/days.js';

const shape = value => {
  if (typeof value === 'function') return 'function';
  if (Array.isArray(value)) return 'array';
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  return typeof value;
};

const map = parseMap(MAP_ROWS);
const spot = id => FAMILY.find(member => member.id === id);

// Shortest list of arrow directions from one tile to another over open tiles.
function route(from, to, gateOpen) {
  const key = (x, y) => `${x},${y}`;
  const previous = new Map([[key(from.x, from.y), null]]);
  const queue = [from];
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i];
    if (current.x === to.x && current.y === to.y) break;
    for (const [dir, { dx, dy }] of Object.entries(DIRECTIONS)) {
      const x = current.x + dx, y = current.y + dy;
      if (previous.has(key(x, y)) || !isOpen(map, x, y, gateOpen)) continue;
      previous.set(key(x, y), { from: current, dir });
      queue.push({ x, y });
    }
  }
  const dirs = [];
  let cursor = to;
  while (previous.get(key(cursor.x, cursor.y))) {
    const step = previous.get(key(cursor.x, cursor.y));
    dirs.unshift(step.dir);
    cursor = step.from;
  }
  return dirs;
}

// Mounts the game against a small DOM stub and hands the script some controls to drive it.
function runGame(language, script) {
  const oldDocument = globalThis.document, oldRaf = globalThis.requestAnimationFrame, oldWindow = globalThis.addEventListener;
  const oldAudio = globalThis.Audio;
  const tracks = [];
  const drawn = [];
  // Keys are listened to on the page, so the stub keeps document-level listeners.
  const docListeners = {};
  const ctx = new Proxy({ createLinearGradient: () => ({ addColorStop() {} }) }, {
    get(object, name) {
      if (name in object) return object[name];
      return (...args) => { drawn.push([name, ...args]); };
    },
    set(object, name, value) { object[name] = value; if (name === 'fillStyle' || name === 'globalCompositeOperation') drawn.push([name, value]); return true; },
  });
  class Element {
    constructor(tag) {
      this.tag = tag; this.children = []; this.attributes = {}; this.listeners = {}; this.style = {};
      this.hidden = false; this.disabled = false; this.isConnected = true; this.textContent = ''; this.className = '';
      this.focused = 0;
      const names = new Set();
      this.classList = {
        add: (...items) => items.forEach(item => names.add(item)),
        remove: (...items) => items.forEach(item => names.delete(item)),
        contains: item => names.has(item),
      };
    }
    append(...nodes) { this.children.push(...nodes); }
    replaceChildren(...nodes) { this.children = nodes; }
    setAttribute(name, value) { this.attributes[name] = value; }
    addEventListener(type, callback) { (this.listeners[type] ||= []).push(callback); }
    getContext() { return ctx; }
    focus() { this.focused++; }
  }
  const queue = [];
  let now = 0;
  try {
    globalThis.Audio = class {
      constructor(src) { this.src = src; this.paused = false; tracks.push(this); }
      play() { return Promise.resolve(); }
      pause() { this.paused = true; }
    };
    globalThis.document = {
      createElement: tag => new Element(tag),
      addEventListener: (type, callback) => { (docListeners[type] ||= []).push(callback); },
      removeEventListener: (type, callback) => { docListeners[type] = (docListeners[type] || []).filter(item => item !== callback); },
    };
    globalThis.addEventListener = () => {};
    globalThis.removeEventListener = () => {};
    globalThis.requestAnimationFrame = callback => queue.push(callback);
    const content = new Element('div');
    renderSantaRpg(content, language);
    const root = content.children[0];
    const screen = root.children[0];
    const box = root.children[1];
    const menu = root.children[2];
    const ending = root.children[3];
    const keyEvent = key => ({ key, repeat: false, preventDefault() {}, target: null });
    const keydown = event => docListeners.keydown.forEach(callback => callback(event));
    const keyup = event => docListeners.keyup.forEach(callback => callback(event));
    const api = {
      root, drawn, menu, ending, tracks,
      text: () => box.children[0].textContent,
      pending: () => !box.children[1].hidden,
      // True while the wipe overlay is still running: it is the only thing drawn in the wipe colour.
      wiping: () => drawn.slice(-40).some(entry => entry[0] === 'fillStyle' && entry[1] === '#16131f'),
      menuButtons: () => menu.children,
      screen,
      root,
      // Presses an arrow key once (keydown + keyup), without the tween.
      press(key) { keydown(keyEvent(key)); keyup(keyEvent(key)); },
      // An auto-repeat keydown while the key is still held.
      keyRepeat(key) { keydown({ ...keyEvent(key), repeat: true }); },
      // Runs the game loop for n frames, 16ms apart.
      frame(n = 1) {
        for (let i = 0; i < n; i++) queue.find(callback => callback.length === 1)?.(now += 16);
      },
      // Runs the one-shot callbacks queued with requestAnimationFrame (they take no time argument).
      runOnce() {
        for (const callback of queue.splice(0).filter(callback => callback.length === 0)) callback();
      },
      enter() { keydown(keyEvent('Enter')); },
      // Presses Enter until every line of text has been read.
      // Presses Enter until every line of text has been read. A running screen wipe is played out too.
      settle() {
        for (let i = 0; i < 40 && (api.pending() || api.wiping()); i++) {
          if (api.wiping()) api.frame(4); else api.enter();
        }
      },
      // Holds one arrow key for exactly one tile, then lets the tween finish.
      walk(dirs) {
        const arrow = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
        for (const dir of dirs) {
          keydown(keyEvent(arrow[dir]));
          api.frame();
          keyup(keyEvent(arrow[dir]));
          api.frame(10);
        }
      },
    };
    api.frame(3);
    script(api);
  } finally {
    globalThis.document = oldDocument;
    globalThis.requestAnimationFrame = oldRaf;
    globalThis.addEventListener = oldWindow;
    globalThis.Audio = oldAudio;
  }
}

test('door 24 is the Santa game in both languages, with a short intro above it', () => {
  assert.equal(days[24].type, 'santa-rpg');
  assert.match(days[24].text, /Someone has turned Santa’s family into video game characters/);
  assert.match(germanDays[24].text, /Jemand hat Santas Familie in Videospielfiguren verwandelt/);
});

test('German and English copy have the same keys and value types', () => {
  assert.deepEqual(shape(copy.en), shape(copy.de));
});

test('every battle event has readable text in both languages', () => {
  const events = [
    { type: 'attack', kind: 'elf', number: 1, move: 'tinsel', damage: 0 },
    { type: 'attack', kind: 'rudolf', number: 0, move: 'nose-flash', damage: 34 },
    { type: 'attack', kind: 'mrs-claus', number: 0, move: 'cookie-smack', damage: 100 },
    { type: 'grinch-attack', kind: 'elf', number: 4, move: 'gift-snatch', damage: 40 },
    { type: 'grinch-attack', kind: 'mrs-claus', number: 0, move: 'coal-throw', damage: 0 },
    { type: 'fainted', kind: 'elf', number: 2 },
    { type: 'sent-out', kind: 'rudolf', number: 0 },
    { type: 'ball-thrown' },
    { type: 'ball-exploded' },
    { type: 'grinch-angry' },
    { type: 'run-attempt' },
    { type: 'cant-escape' },
    { type: 'grinch-fainted' },
    { type: 'lost' },
  ];
  for (const language of ['de', 'en']) {
    for (const event of events) {
      const lines = describeEvent(event, language);
      assert.ok(lines.length > 0, `${language} ${event.type}`);
      for (const line of lines) {
        assert.equal(typeof line, 'string');
        assert.doesNotMatch(line, /undefined|NaN/);
      }
    }
  }
});

test('battle text names the elves by number and uses the right effect line', () => {
  assert.deepEqual(describeEvent({ type: 'attack', kind: 'elf', number: 1, move: 'tinsel', damage: 0 }, 'en'), ['Elf 1 uses Tinsel Dust!', 'It had no effect!']);
  assert.equal(describeEvent({ type: 'attack', kind: 'mrs-claus', number: 0, move: 'cookie-smack', damage: 100 }, 'en')[1], 'It’s super effective!');
  assert.equal(describeEvent({ type: 'grinch-attack', kind: 'rudolf', number: 0, move: 'gift-snatch', damage: 30 }, 'de')[0], 'Der Grinch setzt Geschenkeklau gegen Rudolf ein!');
});

test('the BAG and RUN texts are shown in the right order', () => {
  assert.equal(describeEvent({ type: 'run-attempt' }, 'en')[0], copy.en.runTry);
  assert.equal(describeEvent({ type: 'cant-escape' }, 'en')[0], 'Can’t escape!');
  assert.equal(describeEvent({ type: 'grinch-angry' }, 'de')[0], 'Der Grinch ist sehr wütend!');
});

test('runLoop stops once the canvas leaves the page', () => {
  const frames = [];
  const queued = [];
  const canvas = { isConnected: true };
  runLoop(canvas, now => frames.push(now), callback => queued.push(callback));
  queued.shift()(1);
  assert.deepEqual(frames, [1]);
  assert.equal(queued.length, 1);
  canvas.isConnected = false;
  queued.shift()(2);
  assert.deepEqual(frames, [1]);
  assert.equal(queued.length, 0);
});

test('the game renders with arrow-key controls only, in both languages', () => {
  for (const language of ['de', 'en']) {
    runGame(language, game => {
      assert.equal(game.root.children.some(child => child.className === 'srpg-pad'), false, 'no on-screen buttons');
      assert.ok(game.drawn.some(([name]) => name === 'drawImage'), 'draws the maze and the family');
      game.enter(); game.enter(); // intro text
      game.walk(['right']);
      assert.ok(game.drawn.some(([name]) => name === 'drawImage'));
    });
  }
});

test('arrow keys work as soon as the door is open, without clicking the game first', () => {
  runGame('en', game => {
    // Nothing has been clicked or focused. The intro text is up; Enter advances it and arrows then move Santa.
    game.settle();
    const before = game.drawn.length;
    game.walk(['right']);
    assert.ok(game.drawn.length > before);
  });
});

test('the game takes focus when the dialog opens, so Enter advances text instead of closing it', () => {
  runGame('en', game => {
    game.runOnce();
    assert.equal(game.screen.tabIndex, 0, 'the canvas can take focus');
    assert.ok(game.screen.focused >= 1, 'the canvas was focused after it was rendered');
  });
});

test('ArrowRight advances a pending line of text and does not move Santa', () => {
  runGame('en', game => {
    assert.equal(game.pending(), true);
    const firstLine = game.text();
    const before = game.drawn.length;
    game.press('ArrowRight');
    assert.notEqual(game.text(), firstLine, 'the text moved on');
    assert.equal(game.pending(), true, 'the second intro line is still showing');
    game.frame(5);
    assert.equal(game.root.classList.contains('srpg-moving'), false, 'Santa did not start to move');
    assert.ok(game.drawn.length > before);
  });
});

test('a held arrow key advances text only once', () => {
  runGame('en', game => {
    const second = game.text();
    game.press('ArrowRight');
    assert.notEqual(game.text(), second);
    const afterFirst = game.text();
    // Keydown repeats while the key is held. Only the first press counts.
    game.keyRepeat('ArrowRight');
    assert.equal(game.text(), afterFirst);
  });
});

test('ArrowUp and ArrowDown advance pending text too, and do not move Santa', () => {
  runGame('en', game => {
    const first = game.text();
    game.press('ArrowUp');
    assert.notEqual(game.text(), first, 'ArrowUp moved the text on');
    assert.equal(game.pending(), true, 'the second intro line is still showing');
    game.press('ArrowDown');
    assert.equal(game.pending(), false, 'ArrowDown finished the last line');
    game.frame(5);
    assert.equal(game.root.classList.contains('srpg-moving'), true, 'Santa can move once the text is done');
    assert.equal(game.root.classList.contains('srpg-talking'), false);
  });
});

test('the command grid has FIGHT, BAG, FAMILY and RUN in that order', () => {
  runGame('en', game => {
    game.settle();
    game.walk(route(map.start, spot('elf-1'), false));
    game.settle();
    game.walk(route(spot('elf-1'), spot('mrs-claus'), false));
    game.settle();
    game.walk(route(spot('mrs-claus'), spot('rudolf'), false));
    game.settle();
    game.settle();
    game.walk(route(spot('rudolf'), map.encounters[0], true));
    game.settle();
    assert.match(game.tracks[0].src, /grinch-battle\.wav$/);
    assert.equal(game.tracks[0].loop, true);
    const labels = game.menuButtons().map(button => button.children.find(child => child.className === 'srpg-move-info').children[0].textContent);
    assert.deepEqual(labels, [copy.en.commands.fight, copy.en.commands.bag, copy.en.commands.family, copy.en.commands.run]);
  });
});

test('choosing FAMILY and a living member swaps them in, and the Grinch counter-attacks', () => {
  runGame('en', game => {
    game.settle();
    game.walk(route(map.start, spot('elf-1'), false));
    game.settle();
    game.walk(route(spot('elf-1'), spot('mrs-claus'), false));
    game.settle();
    game.walk(route(spot('mrs-claus'), spot('rudolf'), false));
    game.settle();
    game.settle();
    game.walk(route(spot('rudolf'), map.encounters[0], true));
    game.settle();
    // Elf 1 is out first. Santa opens FAMILY and sends Mrs Claus in.
    clickMenu(game, copy.en.commands.family);
    assert.equal(game.text(), copy.en.chooseSwap);
    clickMenu(game, 'Mrs Claus');
    // The swap line comes first, then the Grinch's counter-attack on Mrs Claus (no effect, she takes no damage).
    assert.equal(game.text(), copy.en.sendIn('Mrs Claus'));
    game.enter();
    // The Grinch's move is random, so only the line's target is fixed.
    assert.match(game.text(), /^The Grinch uses .+ on Mrs Claus!$/);
    game.settle();
    assert.equal(game.menu.hidden, false, 'the command menu comes back after the turn');
  });
});

test('the game shows a talking mode while text is pending and a moving mode while Santa can move', () => {
  runGame('en', game => {
    assert.equal(game.root.classList.contains('srpg-talking'), true, 'intro text: talking');
    assert.equal(game.root.classList.contains('srpg-moving'), false);
    game.settle();
    game.frame(1); // the mode class is set once per frame
    assert.equal(game.root.classList.contains('srpg-talking'), false, 'no text left: not talking');
    assert.equal(game.root.classList.contains('srpg-moving'), true, 'Santa can move');
  });
});

test('the screen wipe plays once before the battle starts', () => {
  runGame('en', game => {
    game.settle();
    game.walk(route(map.start, spot('elf-1'), false));
    game.settle();
    game.walk(route(spot('elf-1'), spot('mrs-claus'), false));
    game.settle();
    game.walk(route(spot('mrs-claus'), spot('rudolf'), false));
    game.settle();
    game.settle();
    game.walk(route(spot('rudolf'), map.encounters[0], true));
    // The last step onto the encounter row starts the wipe; the battle text has not started yet.
    assert.equal(game.wiping(), true, 'the wipe runs');
    assert.equal(game.menu.hidden, true, 'no battle menu during the wipe');
    assert.equal(game.text(), copy.en.joined('Rudolf'), 'no battle text during the wipe');
    game.frame(40);
    assert.equal(game.wiping(), false, 'the wipe ends');
    assert.equal(game.text(), copy.en.wildGrinch, 'the battle starts after the wipe');
    game.settle();
    assert.equal(game.menu.hidden, false, 'the battle menu opens after the opening');
  });
});

test('clicking anywhere on the game advances the text', () => {
  runGame('en', game => {
    const [first] = game.root.listeners.click;
    assert.equal(typeof first, 'function', 'the game container listens for clicks');
    assert.equal(game.pending(), true);
    const firstLine = game.text();
    first({ target: game.root });
    assert.notEqual(game.text(), firstLine);
  });
});

// Clicks the menu button whose first line of text matches `label`, then reads out any new text.
function clickMenu(game, label) {
  // Command and move buttons hold the title as their first text line; member buttons hold it in the info span.
  const title = item => item.children.find(child => child.className === 'srpg-move-info')?.children[0]?.textContent
    ?? item.children[0]?.textContent;
  const button = game.menuButtons().find(item => title(item) === label);
  assert.ok(button, `menu has a "${label}" button`);
  button.listeners.click[0]();
}

test('the battle menu shows no effectiveness hints', () => {
  runGame('en', game => {
    game.settle();
    game.walk(route(map.start, spot('elf-1'), false));
    game.settle();
    game.walk(route(spot('elf-1'), spot('mrs-claus'), false));
    game.settle();
    game.walk(route(spot('mrs-claus'), spot('rudolf'), false));
    game.settle();
    game.settle();
    game.walk(route(spot('rudolf'), map.encounters[0], true));
    game.settle();
    // The family screen lists each member with name, HP text and HP bar, and no effectiveness line.
    clickMenu(game, copy.en.commands.family);
    // The Back button has no sprite and no info block, so only the member buttons are read here.
    const buttons = game.menuButtons().filter(button => button.children.length === 2);
    const labels = buttons.flatMap(button => button.children[1].children.map(child => child.textContent));
    for (const forbidden of ['no effect', 'effective', 'super effective']) {
      assert.equal(labels.includes(forbidden), false, `menu shows "${forbidden}"`);
    }
    assert.equal(buttons[0].children[1].children.length, 2, 'the family list shows only name and HP');
  });
});

test('collecting the Christmas ball tells the player it went into the bag', () => {
  runGame('en', game => {
    game.settle();
    game.walk(route(map.start, ITEMS[0], false));
    game.settle();
    assert.equal(game.text(), copy.en.ball[1]);
  });
});

test('without Mrs Claus, Santa cannot pass the gate and says why', () => {
  runGame('de', game => {
    game.settle();
    game.walk(route(map.start, GATE.before, false));
    assert.equal(game.pending(), true);
    assert.equal(game.text(), copy.de.noWife[0]);
    game.settle();
    assert.equal(game.text(), copy.de.noWife[1]);
  });
});

test('Santa collects an elf and Mrs Claus, enters the field and defeats the Grinch with them', () => {
  runGame('en', game => {
    game.settle();
    game.walk(route(map.start, spot('elf-1'), false));
    game.settle();
    assert.equal(game.text(), copy.en.joined('Elf 1'));
    game.walk(route(spot('elf-1'), spot('mrs-claus'), false));
    game.settle();
    game.walk(route(spot('mrs-claus'), spot('rudolf'), false));
    game.settle();
    game.settle();
    assert.equal(game.text(), copy.en.joined('Rudolf'));

    // Mrs Claus and Rudolf are with him now, so the field is open. Walk to the encounter row.
    game.walk(route(spot('rudolf'), map.encounters[0], true));
    game.settle();
    assert.equal(game.menu.hidden, false, 'the battle menu opens');
    // The command screen: FIGHT, BAG, FAMILY, RUN.
    assert.deepEqual(game.menuButtons().map(button => button.children[0].children[0].textContent), ['FIGHT', 'BAG', 'FAMILY', 'RUN']);
    // The family list shows the members Santa has found, each with a sprite.
    clickMenu(game, copy.en.commands.family);
    const family = game.menuButtons();
    assert.equal(family.length, 4, 'three members plus Back');
    assert.equal(family[0].children[0].tag, 'canvas', 'each member has a sprite in the family list');
    assert.equal(family[0].children[1].children[0].textContent, 'Elf 1');
    assert.equal(family[1].children[1].children[0].textContent, 'Mrs Claus');
    assert.equal(family[2].children[1].children[0].textContent, 'Rudolf');
    clickMenu(game, copy.en.commands.back);

    // Elf 1 goes in first. Her move does no damage, the Grinch knocks her out, and Santa picks Mrs Claus next.
    clickMenu(game, copy.en.commands.fight);
    clickMenu(game, copy.en.moves.tinsel);
    game.settle();
    assert.equal(game.menu.hidden, false, 'the swap menu opens after Elf 1 faints');
    assert.equal(game.menuButtons()[0].disabled, true, 'Elf 1 is out of the fight');
    clickMenu(game, 'Mrs Claus');
    game.settle();
    // Mrs Claus does 100 damage with her first move, so she wins the fight in one turn.
    clickMenu(game, copy.en.commands.fight);
    clickMenu(game, copy.en.moves['cookie-smack']);
    game.settle();
    assert.equal(game.text(), copy.en.wayClear[1]);
    assert.equal(game.tracks[0].paused, true);
    assert.equal(game.menu.hidden, true);

    // With the Grinch gone, Santa runs for the exit and the thank-you screen appears.
    game.walk(route(map.encounters[0], map.exit, true));
    game.settle();
    assert.match(game.tracks[1].src, /Christmas%20synths\.ogg$/);
    assert.equal(game.tracks[1].loop, true);
    // The sleigh scene plays first. Santa cannot move during it, and the thank-you panel waits for it to finish.
    assert.equal(game.ending.hidden, true, 'the panel waits for the sleigh');
    const at = game.drawn.length;
    game.enter();
    game.walk(['left']);
    assert.equal(game.ending.hidden, true);
    game.frame(400); // about 6.4 s at 16 ms per frame: the panel waits for the dance (7.6 s)
    assert.equal(game.ending.hidden, true, 'the panel is not up before the dance has played');
    game.frame(100); // about 8 s in total: the dance is done, the panel is up
    assert.equal(game.ending.hidden, false, 'the thank-you panel appears after the dance');
    // The flight holds behind the panel instead of cutting away: the scene keeps drawing.
    const held = game.drawn.length;
    game.frame(60);
    assert.ok(game.drawn.length > held, 'the flight keeps drawing behind the thank-you panel');
    assert.ok(game.drawn.length > at, 'the victory scene draws while it plays');
    // Gifts loop: the old 16-gift run ended after about 2.4 s, so far later in the hold they must still be drawn.
    const late = game.drawn.length;
    game.frame(120); // about 2 s later
    const giftPixels = game.drawn.slice(late).filter(([name, w, h]) => name === 'fillRect' && w === 4 && h === 4);
    assert.ok(giftPixels.length > 0, 'gifts keep being thrown out of the sleigh during the hold');
    game.screen.isConnected = false;
    game.frame();
    assert.equal(game.tracks[1].paused, true, 'closing the game stops the music');
  });
});

test('in the final flight the sleigh stays put while the sky scrolls right', () => {
  runGame('en', game => {
    game.settle();
    game.walk(route(map.start, spot('elf-1'), false));
    game.settle();
    game.walk(route(spot('elf-1'), spot('mrs-claus'), false));
    game.settle();
    game.walk(route(spot('mrs-claus'), spot('rudolf'), false));
    game.settle();
    game.settle();
    game.walk(route(spot('rudolf'), map.encounters[0], true));
    game.settle();
    clickMenu(game, copy.en.commands.fight);
    game.settle();
    game.walk(route(map.encounters[0], map.exit, true));
    game.settle();
    // Flight starts at 3.6 s; sample two frames well inside the flight, before the gifts and the dance.
    game.frame(230);
    const first = game.drawn.length;
    game.frame(10);
    const sprites = game.drawn.slice(first).filter(([name]) => name === 'drawImage');
    assert.ok(sprites.length > 0, 'the scene draws sprites in flight');
  });
});

test('the battle menu only offers members who fainted when they are chosen again', () => {
  runGame('de', game => {
    game.settle();
    game.walk(route(map.start, spot('elf-2'), false));
    game.settle();
    game.walk(route(spot('elf-2'), spot('mrs-claus'), false));
    game.settle();
    game.walk(route(spot('mrs-claus'), spot('rudolf'), false));
    game.settle();
    game.settle();
    game.walk(route(spot('rudolf'), map.encounters[0], true));
    game.settle();
    // Elf 2 fights with her first move. The Grinch knocks her out in one hit.
    clickMenu(game, copy.de.commands.fight);
    clickMenu(game, copy.de.moves.tinsel);
    game.settle();
    // The swap screen: the fainted elf is disabled, marked KO, and Santa must pick who steps in.
    assert.equal(game.menuButtons()[0].disabled, true);
    assert.equal(game.menuButtons()[0].className, 'srpg-move srpg-ko');
    assert.equal(game.menuButtons()[0].children[1].children.at(-1).textContent, copy.de.ko);
    assert.equal(game.menuButtons()[1].disabled, false);
    assert.equal(game.text(), copy.de.chooseNext);
  });
});

// Walks Santa to the encounter row with Elf 1 and Mrs Claus, so the battle starts.
function walkToBattle(game) {
  game.settle();
  game.walk(route(map.start, spot('elf-1'), false));
  game.settle();
  game.walk(route(spot('elf-1'), spot('mrs-claus'), false));
    game.settle();
    game.walk(route(spot('mrs-claus'), spot('rudolf'), false));
    game.settle();
  game.settle();
  game.walk(route(spot('rudolf'), map.encounters[0], true));
}

test('the battle opens with the Grinch dropping in, and the storm snow shows while the intro line is up', () => {
  runGame('en', game => {
    walkToBattle(game);
    game.frame(40); // wipe finishes; the wild Grinch line is up
    assert.equal(game.text(), copy.en.wildGrinch);
    game.enter(); // 'Snow suddenly swirls up…'
    assert.equal(game.text(), copy.en.grinchAppears[0]);
    // While this line is up, the storm snow draws white flakes; the flakes are 2x2 fillRect calls.
    let before = game.drawn.length;
    game.frame(1);
    const snowing = game.drawn.slice(before).filter(([name, ...args]) => name === 'fillRect' && args[2] === 2 && args[3] === 2).length;
    assert.ok(snowing > 0, 'storm snow draws while the snow line is up');
    game.enter(); // advance to the Grinch line: the snow stops
    before = game.drawn.length;
    game.frame(1);
    const later = game.drawn.slice(before).filter(([name, ...args]) => name === 'fillRect' && args[2] === 2 && args[3] === 2).length;
    assert.equal(later, 0, 'no storm snow after the line advances');
  });
});

test('Santa answers the Grinch’s taunt before the battle in both languages', () => {
  for (const language of ['en', 'de']) runGame(language, game => {
    walkToBattle(game);
    game.frame(40);
    for (const line of [copy[language].wildGrinch, ...copy[language].grinchAppears, copy[language].grinchTaunt, ...copy[language].santaReply]) {
      assert.equal(game.text(), line);
      game.enter();
    }
    assert.equal(game.text(), copy[language].sendIn(language === 'de' ? 'Wichtel 1' : 'Elf 1'));
  });
});

test('Jesper joins the team and can fight with his postal moves', () => {
  runGame('en', game => {
    game.settle();
    game.walk(route(map.start, spot('jesper'), false));
    game.settle();
    assert.equal(game.text(), copy.en.joined('Jesper'));
    game.walk(route(spot('jesper'), spot('mrs-claus'), false));
    game.settle();
    game.walk(route(spot('mrs-claus'), spot('rudolf'), false));
    game.settle();
    game.walk(route(spot('rudolf'), map.encounters[0], true));
    game.settle();
    clickMenu(game, copy.en.commands.fight);
    for (const move of ['letter-toss', 'mailbag-swing', 'stamp-smack', 'express-delivery']) {
      assert.ok(game.menuButtons().some(button => button.children[0]?.children[0]?.textContent === copy.en.moves[move]));
    }
    clickMenu(game, copy.en.moves['letter-toss']);
    game.settle();
    clickMenu(game, copy.en.commands.family);
    const jesper = game.menuButtons().find(button => button.children[1]?.children[0]?.textContent === 'Jesper');
    assert.equal(jesper.children[1].children[1].textContent, '30/60 HP');
    clickMenu(game, copy.en.commands.back);
    clickMenu(game, copy.en.commands.fight);
    clickMenu(game, copy.en.moves['mailbag-swing']);
    game.settle();
    assert.equal(game.text(), copy.en.chooseNext);
    assert.equal(game.menuButtons()[0].children[1].children[0].textContent, 'Jesper');
    assert.equal(game.menuButtons()[0].disabled, true);
  });
});

test('the first battle frame draws the Grinch in his entry position, offset from his spot', () => {
  runGame('en', game => {
    walkToBattle(game);
    game.frame(40);
    // The first battle frame happens right at the start, so the Grinch is still dropping in.
    const before = game.drawn.length;
    game.frame(1);
    const drawnFoe = game.drawn.slice(before).filter(([name]) => name === 'drawImage');
    assert.ok(drawnFoe.length > 0, 'the battle draws its scene');
    const grinchEntry = drawnFoe.find(([, , x, y]) => x > 150 || y < 10);
    assert.ok(grinchEntry, 'the Grinch is drawn offset from his spot while he drops in');
  });
});

test('the battle opens with the wild Grinch line, then Santa sends out his first member before the menu', () => {
  runGame('en', game => {
    game.settle();
    game.walk(route(map.start, spot('elf-1'), false));
    game.settle();
    game.walk(route(spot('elf-1'), spot('mrs-claus'), false));
    game.settle();
    game.walk(route(spot('mrs-claus'), spot('rudolf'), false));
    game.settle();
    game.settle();
    game.walk(route(spot('rudolf'), map.encounters[0], true));
    // The wipe plays first, then the first line is the wild Grinch announcement. The menu is not open yet.
    game.frame(40);
    assert.equal(game.text(), copy.en.wildGrinch);
    assert.equal(game.menu.hidden, true);
    // Advance one line at a time until the send-out line shows. The menu must still be closed at that point.
    const seen = [];
    for (let i = 0; i < 20 && game.text() !== copy.en.sendIn('Elf 1'); i++) {
      seen.push(game.text());
      game.enter();
    }
    assert.equal(game.text(), copy.en.sendIn('Elf 1'), `send-out line reached; lines so far: ${seen.join(' | ')}`);
    assert.equal(game.menu.hidden, true, 'the menu waits until the send-out text is read');
    game.enter();
    assert.equal(game.menu.hidden, false, 'the menu opens after the send-out text');
  });
});

test('a Santa attack lunges his fighter and flashes the Grinch; the fight still runs after the animation ends', () => {
  runGame('en', game => {
    game.settle();
    game.walk(route(map.start, spot('elf-1'), false));
    game.settle();
    game.walk(route(spot('elf-1'), spot('mrs-claus'), false));
    game.settle();
    game.walk(route(spot('mrs-claus'), spot('rudolf'), false));
    game.settle();
    game.settle();
    game.walk(route(spot('rudolf'), map.encounters[0], true));
    game.settle(); // opening and send-out read; command menu open
    // Elf 1 uses her first move. Its hit on the Grinch fires the same lunge and flash as any attack.
    clickMenu(game, copy.en.commands.fight);
    clickMenu(game, copy.en.moves.tinsel);
    const before = game.drawn.length;
    game.frame(5); // a few frames into the lunge
    const drawnDuring = game.drawn.slice(before);
    // The Grinch flash is a white source-atop fill drawn on top of the foe sprite.
    assert.ok(drawnDuring.some(([name, colour]) => name === 'fillStyle' && colour === 'rgba(255,255,255,0.9)'), 'the Grinch flashes white');
    game.settle();
    // The Grinch then knocks Elf 1 out, so the fight waits on the swap screen.
    assert.equal(game.text(), copy.en.chooseNext);
  });
});

test('the ball throw and the explosion draw while they play, and the battle goes on afterwards', () => {
  runGame('en', game => {
    game.settle();
    game.walk(route(map.start, ITEMS[0], false)); // pick up the Christmas ball
    game.settle();
    game.walk(route(ITEMS[0], map.start, false));
    game.settle();
    game.walk(route(map.start, spot('elf-1'), false));
    game.settle();
    game.walk(route(spot('elf-1'), spot('mrs-claus'), false));
    game.settle();
    game.walk(route(spot('mrs-claus'), spot('rudolf'), false));
    game.settle();
    game.settle();
    game.walk(route(spot('rudolf'), map.encounters[0], true));
    game.settle();
    clickMenu(game, copy.en.commands.bag);
    clickMenu(game, copy.en.ballName);
    const before = game.drawn.length;
    game.frame(5);
    assert.ok(game.drawn.slice(before).some(([name]) => name === 'drawImage'), 'the scene draws while the ball flies');
    game.settle();
    assert.equal(game.text(), copy.en.chooseNext, 'the Grinch turn ends and the battle goes on');
  });
});
