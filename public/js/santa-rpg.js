import { MAP_ROWS, TILE, DIRECTIONS, GATE, FAMILY, ITEMS, parseMap, tileAt, isOpen, followStep, createBattle, chooseAction, chooseMember, GRINCH_MAX_HP, MEMBER_KINDS } from './santa-rpg-logic.js?v=13';
import { SPRITES, bake } from './santa-rpg-sprites.js?v=13';

const VIEW_W = 240;
const VIEW_H = 160;
const TILE_PX = 16;
const STEP_MS = 140;
const WIPE_MS = 600;
const LUNGE_MS = 250;
const SINK_MS = 400;
const SLIDE_MS = 300;
const THROW_MS = 400;
const BOOM_MS = 300;
const EFFECT_MS = 400;
const KEY_DIRECTIONS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
// The elves get their own hat and tunic colours. Each entry is a palette override for bake().
const ELF_COLOURS = [
  { h: '#2fa37a', H: '#1f7a5c', j: '#3b82f6', J: '#2563c9' },
  { h: '#e11d48', H: '#9f1239', j: '#f59e0b', J: '#b45309' },
  { h: '#7c3aed', H: '#5b21b6', j: '#10b981', J: '#047857' },
  { h: '#f97316', H: '#c2410c', j: '#ef4444', J: '#b91c1c' },
];
const KIND_SPRITE = { elf: SPRITES.elf, jesper: SPRITES.jesper, rudolf: SPRITES.rudolf, 'mrs-claus': SPRITES.mrsClaus, snowman: SPRITES.husky };

export const copy = {
  de: {
    canvasLabel: 'Santa im verschneiten Labyrinth. Bewege Santa mit den Pfeiltasten.',
    controls: 'Bewegen: Pfeiltasten · Weiter: Pfeiltasten, Enter, Leertaste oder Klick',
    intro: ['Ho ho … wo sind denn alle?', 'Jemand hat meine Familie in Videospielfiguren verwandelt! Ich muss sie zuerst finden.'],
    wildGrinch: 'Ein wilder Grinch erscheint!',
    grinchAppears: ['Plötzlich wirbelt der Schnee auf …', 'Der Grinch springt aus dem weißen Gras!'],
    grinchTaunt: 'Grinch: „Du kommst hier nicht raus, Weihnachtsmann!“',
    santaReply: ['Santa: „Aha, du hast uns also in dieses Videospiel gesteckt!', 'Wir entkommen hier und sorgen dafür, dass die Kinder ihre Geschenke bekommen!“'],
    chooseNext: 'Wer kommt als Nächstes ins Gefecht?',
    chooseSwap: 'Wen schickst du in den Kampf?',
    grinchDefeated: 'Der Grinch ist besiegt!',
    wayClear: ['Der Weg zum Ausgang ist frei!', 'Santa rennt los Richtung Ausgang.'],
    joined: name => `${name} folgt dir jetzt!`,
    ball: ['Santa entdeckt eine glänzende Christbaumkugel!', 'Er steckt sie in seinen Beutel.'],
    noWife: ['Oje, ich habe meine Frau total vergessen!', 'Frau Claus muss ich zuerst finden, bevor ich hier durchgehe.'],
    noRudolf: ['Oh nein, Rudolf habe ich ganz vergessen!', 'Ohne mein Rentier kann ich den Schnee nicht betreten. Ich muss ihn zuerst finden.'],
    whiteout: ['Santa ist erschöpft und taumelt zurück zum weißen Gras.', 'Der Grinch wartet noch auf dich.'],
    lost: 'Das Team ist erschöpft. Santa kehrt zum Anfang zurück.',
    exitLines: ['Santa springt in seinen Schlitten …', 'Das Labyrinth schmilzt dahin wie Schnee in der Sonne!'],
    thanksTitle: 'Danke, dass du die Festtage gerettet hast!',
    thanksText: 'Santa ist sicher nach Hause zurückgekehrt. Ob du Weihnachten feierst oder einfach eine ruhige, schöne Zeit hast: Wir wünschen dir von Herzen frohe Festtage und einen wunderbaren Start ins neue Jahr!',
    playAgain: 'Noch einmal spielen',
    againHint: 'Santa steht wieder am Anfang des Labyrinths.',
    names: { elf: 'Wichtel', jesper: 'Jesper', rudolf: 'Rudolf', 'mrs-claus': 'Frau Claus', snowman: 'Snowy', grinch: 'Grinch' },
    attacks: { elf: 'Glitzerstaub', rudolf: 'Rotnasen-Blitz', 'mrs-claus': 'Keksschlag', grinch: 'Geschenkeklau' },
    uses: (name, attack) => `${name} setzt ${attack} ein!`,
    grinchUses: (attack, name) => `Der Grinch setzt ${attack} gegen ${name} ein!`,
    noEffect: 'Es hat keine Wirkung!',
    superEffective: 'Das ist super effektiv!',
    hits: 'Das trifft!',
    fainted: name => `${name} ist kampfunfähig!`,
    sendIn: name => `Los, ${name}!`,
    hpText: (hp, max) => `${hp}/${max} KP`,
    ko: 'KO',
    commands: { fight: 'KAMPF', bag: 'TASCHE', family: 'FAMILIE', run: 'FLUCHT', back: 'Zurück' },
    commandPrompt: 'Was soll Santa tun?',
    moves: {
      tinsel: 'Glitzerstaub', snowball: 'Schneeball-Schlag', jingle: 'Glöckchen-Gebrumm', wink: 'Zwinker-Zauber',
      'letter-toss': 'Briefwurf', 'mailbag-swing': 'Posttaschen-Schwung', 'stamp-smack': 'Briefmarken-Klatscher', 'express-delivery': 'Expresszustellung',
      'nose-flash': 'Rotnasen-Blitz', 'hoof-stomp': 'Hufstampfer', 'antler-bonk': 'Geweih-Bonk', 'bell-ring': 'Schellen-Donner',
      'cookie-smack': 'Keksschlag', 'knit-whack': 'Strickhieb', 'pie-toss': 'Pastetenwurf', fruitcake: 'Früchtekuchen-Fall',
      'snowman-carrot': 'Karotten-Stich', 'snowman-snowball': 'Schneeball', 'snowman-hat-spin': 'Hut-Wirbel', 'snowman-frosty-breath': 'Eisiger Hauch',
    },
    grinchMoves: {
      'gift-snatch': 'Geschenkeklau', 'coal-throw': 'Kohlewurf', 'bah-humbug': 'Bah, Humbug!', 'snow-whirl': 'Schneewirbel',
    },
    ballName: 'Christbaumkugel',
    ballThrown: 'Santa wirft die Christbaumkugel!',
    ballExploded: 'Die Kugel explodiert in einer Glitzerwolke!',
    grinchAngry: 'Der Grinch ist sehr wütend!',
    bagEmpty: 'Die Tasche ist leer.',
    runTry: 'Santa versucht vor dem Grinch zu fliehen …',
    cantEscape: 'Kann nicht fliehen!',
    family: 'Familie',
  },
  en: {
    canvasLabel: 'Santa in a snowy maze. Move Santa with the arrow keys.',
    controls: 'Move: arrow keys · Continue: arrow keys, Enter, Space or click',
    intro: ['Ho ho… where is everyone?', 'Someone turned my family into video game characters! I have to find them first.'],
    wildGrinch: 'A wild Grinch has appeared!',
    grinchAppears: ['Snow suddenly swirls up…', 'The Grinch jumps out of the white grass!'],
    grinchTaunt: 'Grinch: “You’re not getting out of here, Santa!”',
    santaReply: ['Santa: “Aha, so you’re the one who put us in this video game!', 'We’ll escape and make sure the kids get their presents!”'],
    chooseNext: 'Who steps in next?',
    chooseSwap: 'Who do you send into the fight?',
    grinchDefeated: 'The Grinch is defeated!',
    wayClear: ['The way to the exit is clear!', 'Santa runs toward the exit.'],
    joined: name => `${name} is following you now!`,
    ball: ['Santa spots a shiny Christmas ball!', 'He tucks it into his bag.'],
    noWife: ['Oh no, I totally forgot my wife!', 'Mrs Claus first, then I can go in there.'],
    noRudolf: ['Oh no, I totally forgot Rudolf!', 'No snowy field without my reindeer. Let me find him first.'],
    whiteout: ['Santa is exhausted and stumbles back to the white grass.', 'The Grinch is still waiting for you.'],
    lost: 'The team is exhausted. Santa returns to the start.',
    exitLines: ['Santa jumps into his sleigh…', 'The maze melts away like snow in the sun!'],
    thanksTitle: 'Thank you for saving the holidays!',
    thanksText: 'Santa made it safely home. Whether you celebrate Christmas or simply enjoy a calm, cozy time, we wish you warm and happy holidays and a wonderful start to the new year!',
    playAgain: 'Play again',
    againHint: 'Santa is back at the start of the labyrinth.',
    names: { elf: 'Elf', jesper: 'Jesper', rudolf: 'Rudolf', 'mrs-claus': 'Mrs Claus', snowman: 'Snowy', grinch: 'Grinch' },
    attacks: { elf: 'Tinsel Dust', rudolf: 'Red Nose Flash', 'mrs-claus': 'Cookie Smack', grinch: 'Gift Snatch' },
    uses: (name, attack) => `${name} uses ${attack}!`,
    grinchUses: (attack, name) => `The Grinch uses ${attack} on ${name}!`,
    noEffect: 'It had no effect!',
    superEffective: 'It’s super effective!',
    hits: 'It hits!',
    fainted: name => `${name} fainted!`,
    sendIn: name => `Go, ${name}!`,
    hpText: (hp, max) => `${hp}/${max} HP`,
    ko: 'KO',
    commands: { fight: 'FIGHT', bag: 'BAG', family: 'FAMILY', run: 'RUN', back: 'Back' },
    commandPrompt: 'What will Santa do?',
    moves: {
      tinsel: 'Tinsel Dust', snowball: 'Snowball Smack', jingle: 'Jingle Spin', wink: 'Wink Wizardry',
      'letter-toss': 'Letter Toss', 'mailbag-swing': 'Mailbag Swing', 'stamp-smack': 'Stamp Smack', 'express-delivery': 'Express Delivery',
      'nose-flash': 'Red Nose Flash', 'hoof-stomp': 'Hoof Stomp', 'antler-bonk': 'Antler Bonk', 'bell-ring': 'Sleigh Bell Boom',
      'cookie-smack': 'Cookie Smack', 'knit-whack': 'Knit Whack', 'pie-toss': 'Pie Toss', fruitcake: 'Fruitcake Drop',
      'snowman-carrot': 'Carrot Poke', 'snowman-snowball': 'Snowball Toss', 'snowman-hat-spin': 'Hat Spin', 'snowman-frosty-breath': 'Frosty Breath',
    },
    grinchMoves: {
      'gift-snatch': 'Gift Snatch', 'coal-throw': 'Coal Throw', 'bah-humbug': 'Bah, Humbug!', 'snow-whirl': 'Snow Whirl',
    },
    ballName: 'Christmas Ball',
    ballThrown: 'Santa throws the Christmas ball!',
    ballExploded: 'The ball bursts into a cloud of glitter!',
    grinchAngry: 'The Grinch is very angry!',
    bagEmpty: 'The bag is empty.',
    runTry: 'Santa tries to run away from the Grinch…',
    cantEscape: 'Can’t escape!',
    family: 'Family',
  },
};

// Elves are labelled by number; everyone else by name. Works for battle members and events alike.
export function memberLabel(member, t) {
  return member.kind === 'elf' ? `${t.names.elf} ${member.number}` : t.names[member.kind];
}

// The text that follows an attack. It only appears after an attack has been made.
function effectLine(damage, t) {
  if (damage === 0) return t.noEffect;
  return damage >= GRINCH_MAX_HP ? t.superEffective : t.hits;
}

// The name of the move a member used, looked up by the move id the logic sends.
const moveName = (event, t) => t.moves[event.move];

// Turns one battle event into the lines the text box shows.
export function describeEvent(event, language = 'de') {
  const t = copy[language] ?? copy.de;
  switch (event.type) {
    case 'attack':
      return [t.uses(memberLabel(event, t), moveName(event, t)), effectLine(event.damage, t)];
    case 'grinch-attack':
      return [t.grinchUses(t.grinchMoves[event.move], memberLabel(event, t)), effectLine(event.damage, t)];
    case 'fainted':
      return [t.fainted(memberLabel(event, t))];
    case 'sent-out':
      return [t.sendIn(memberLabel(event, t))];
    case 'grinch-fainted':
      return [t.grinchDefeated];
    case 'ball-thrown':
      return [t.ballThrown];
    case 'ball-exploded':
      return [t.ballExploded];
    case 'grinch-angry':
      return [t.grinchAngry];
    case 'run-attempt':
      return [t.runTry];
    case 'cant-escape':
      return [t.cantEscape];
    case 'lost':
      return [t.lost];
    default:
      return [];
  }
}

// Calls step(now) once per frame. When the canvas leaves the page (the dialog clears its content
// when it closes), it calls onStop once and stops scheduling frames.
export function runLoop(canvas, step, schedule = callback => requestAnimationFrame(callback), onStop = () => {}) {
  const frame = now => {
    if (!canvas.isConnected) return onStop();
    step(now);
    schedule(frame);
  };
  schedule(frame);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const lerp = (from, to, amount) => from + (to - from) * amount;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Where a follower is drawn during a step. Its path holds the tiles it walks this step (usually one tile).
function followerPosition(member, progress) {
  const path = member.path ?? [{ x: member.x, y: member.y }];
  if (path.length === 1) return path[0];
  const segments = path.length - 1;
  const at = progress * segments;
  const i = Math.min(segments - 1, Math.floor(at));
  const amount = at - i;
  return { x: lerp(path[i].x, path[i + 1].x, amount), y: lerp(path[i].y, path[i + 1].y, amount) };
}

export function renderSantaRpg(content, language = 'de') {
  const t = copy[language] ?? copy.de;
  const map = parseMap(MAP_ROWS);
  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
  let music;
  function stopMusic() {
    if (!music) return;
    music.pause();
    music = null;
  }
  function playMusic(src, volume = 0.35) {
    stopMusic();
    if (typeof Audio === 'undefined') return;
    music = new Audio(src);
    music.loop = true;
    music.volume = volume;
    music.play().catch(() => {});
  }

  const tiles = { wall: bake(SPRITES.wall), path: bake(SPRITES.path), grass: bake(SPRITES.grass), exit: bake(SPRITES.exit) };
  const sleighSprite = bake(SPRITES.sleigh, 3);
  const santa = { down: bake(SPRITES.santaDown), up: bake(SPRITES.santaUp), side: bake(SPRITES.santaSide) };
  const foe = bake(SPRITES.grinch, 4);
  const santaBattle = bake(SPRITES.santaSide, 4); // Santa's place before his first member is sent out
  const ballSprite = bake(SPRITES.ball);
  const ballThrowSprite = bake(SPRITES.ball, 2);
  const boomSprite = bake(SPRITES.explosion, 3);
  const artCache = new Map();
  // One baked canvas per member and scale; elves get their own colours.
  const artFor = (member, scale) => {
    const id = `${member.kind}-${member.number}-${scale}`;
    if (!artCache.has(id)) {
      const overrides = member.kind === 'elf' ? ELF_COLOURS[member.number - 1] : {};
      artCache.set(id, bake(KIND_SPRITE[member.kind], scale, overrides));
    }
    return artCache.get(id);
  };

  const state = {
    mode: 'intro', // intro | explore | battle | ending | victory
    victory: null, // { start } while the sleigh scene plays
    player: null,
    held: [],
    encounterDone: false,
    battle: null,
    view: null,
    pending: null,
    family: [],
    items: [],
    bag: [],        // item ids Santa carries; nothing uses the bag yet
    trail: [],      // tiles Santa has walked, oldest first; followers stand on it
    followers: [],  // family members who joined, nearest to Santa first
    pickup: null,   // what Santa picked up on the last step, shown when he arrives
    lastNow: 0,
    // Battle animations, one per side: { kind, start, until }. Kinds: lunge, hit, sink, slide, flash.
    anim: { foe: null, hero: null },
  };
  const resetWorld = () => {
    state.family = FAMILY.map(member => ({ ...member, collected: false }));
    state.items = ITEMS.map(item => ({ ...item, collected: false }));
    state.bag = [];
    state.followers = [];
    state.trail = [{ x: map.start.x, y: map.start.y }];
    state.player = { x: map.start.x, y: map.start.y, dir: 'down', moving: false, from: null, to: null, progress: 0, startedAt: 0 };
  };
  resetWorld();

  // The field opens only once Santa has both his wife and Rudolf with him.
  const gateOpen = () => ['mrs-claus', 'rudolf'].every(id => state.followers.some(member => member.id === id));
  // Family members and items still hidden in the labyrinth. Followers never stand on them.
  const hiddenTiles = () => [...state.family.filter(member => !member.collected), ...state.items.filter(item => !item.collected)];

  const root = el('div', 'santa-rpg');
  const screen = el('canvas', 'srpg-screen');
  screen.width = VIEW_W;
  screen.height = VIEW_H;
  screen.tabIndex = 0;
  screen.setAttribute('role', 'img');
  screen.setAttribute('aria-label', t.canvasLabel);
  const ctx = screen.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const box = el('div', 'srpg-box');
  const boxText = el('p', 'srpg-text');
  boxText.setAttribute('aria-live', 'polite');
  const marker = el('span', 'srpg-marker', '▼');
  marker.hidden = true;
  marker.setAttribute('aria-hidden', 'true');
  box.append(boxText, marker);

  const menu = el('div', 'srpg-menu');
  menu.hidden = true;
  // A click on a battle button must not also count as a click on the text box.
  menu.addEventListener('click', event => event.stopPropagation());

  const ending = el('div', 'srpg-ending');
  ending.hidden = true;
  ending.addEventListener('click', event => event.stopPropagation());
  const endingTitle = el('h3', '', t.thanksTitle);
  const endingText = el('p', '', t.thanksText);
  const again = el('button', 'srpg-again', t.playAgain);
  again.type = 'button';
  again.addEventListener('click', restart);
  ending.append(endingTitle, endingText, again);

  const help = el('p', 'srpg-help', t.controls);
  root.append(screen, box, menu, ending, help);
  // Clicking anywhere on the game advances the text.
  root.addEventListener('click', () => advance());
  content.append(root);
  // The dialog moves focus to its close button when it opens. Take focus back for the game, so Enter
  // advances the text instead of closing the dialog.
  requestAnimationFrame(() => screen.focus({ preventScroll: true }));

  // Text box: one line at a time, then the callback runs.
  function say(lines, done) {
    state.pending = { lines, index: 0, done };
    showLine();
  }
  function showLine() {
    boxText.textContent = state.pending.lines[state.pending.index];
    marker.hidden = false;
  }
  function advance() {
    const pending = state.pending;
    if (!pending) return;
    pending.index++;
    if (pending.index < pending.lines.length) return showLine();
    state.pending = null;
    marker.hidden = true;
    pending.done?.();
  }
  function setPrompt(text) {
    state.pending = null;
    marker.hidden = true;
    boxText.textContent = text;
  }

  // Keys are listened to on the page, not on the canvas, so arrows work as soon as the door is open.
  // Buttons keep their own Enter and Space, so a focused battle choice still gets picked.
  const onKeyDown = event => {
    const dir = KEY_DIRECTIONS[event.key];
    if (dir && state.pending) {
      // While text is showing, any arrow key advances it. A held key counts once, so it cannot skip lines.
      event.preventDefault();
      if (!event.repeat) advance();
    } else if (dir) {
      event.preventDefault();
      if (!state.held.includes(dir)) state.held.push(dir);
    } else if ((event.key === 'Enter' || event.key === ' ') && !event.repeat && event.target?.tagName !== 'BUTTON') {
      event.preventDefault();
      advance();
    }
  };
  const onKeyUp = event => {
    const dir = KEY_DIRECTIONS[event.key];
    if (dir) state.held = state.held.filter(item => item !== dir);
  };
  const onBlur = () => { state.held = []; };
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup', onKeyUp);
  globalThis.addEventListener?.('blur', onBlur);
  const unbind = () => {
    stopMusic();
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('keyup', onKeyUp);
    globalThis.removeEventListener?.('blur', onBlur);
  };

  // Overworld movement: one tile at a time, with a short tween. Followers move in the same step.
  function tryStep(dir, now) {
    const p = state.player;
    p.dir = dir;
    const to = { x: p.x + DIRECTIONS[dir].dx, y: p.y + DIRECTIONS[dir].dy };
    if (!isOpen(map, to.x, to.y, gateOpen())) return;
    const from = { x: p.x, y: p.y };
    Object.assign(p, { from, to, moving: true, startedAt: now, progress: 0 });

    // Santa picks up whatever lies on the tile he steps onto.
    const member = state.family.find(item => !item.collected && item.x === to.x && item.y === to.y);
    const item = state.items.find(entry => !entry.collected && entry.x === to.x && entry.y === to.y);
    if (member) member.collected = true;
    if (item) {
      item.collected = true;
      state.bag.push(item.id);
    }
    state.pickup = { member, item };

    // A newly joined member starts on the tile Santa just left, which is the tile right behind him.
    if (member) state.followers.push({ id: member.id, kind: member.kind, number: member.number, x: from.x, y: from.y });
    const step = followStep({ map, trail: state.trail, to, count: state.followers.length, hidden: hiddenTiles(), gateOpen: gateOpen() });
    state.trail = step.trail;
    state.followers.forEach((follower, index) => {
      follower.path = [{ x: follower.x, y: follower.y }, step.positions[index]];
      follower.dir = dir;
      follower.x = step.positions[index].x;
      follower.y = step.positions[index].y;
    });
  }
  function arrive() {
    const p = state.player;
    state.followers.forEach(follower => { follower.path = [{ x: follower.x, y: follower.y }]; });
    const pickup = state.pickup;
    state.pickup = null;
    if (pickup?.member) return say([t.joined(memberLabel(pickup.member, t))], () => {});
    if (pickup?.item) return say(t.ball, () => {});
    if (p.x === GATE.before.x && p.y === GATE.before.y && !gateOpen()) {
      const missingRudolf = !state.followers.some(member => member.id === 'rudolf');
      return say(missingRudolf && state.followers.some(member => member.id === 'mrs-claus') ? t.noRudolf : t.noWife, () => {});
    }
    const tile = tileAt(map, p.x, p.y);
    if (tile === TILE.ENCOUNTER && !state.encounterDone) {
      state.encounterDone = true;
      // Pokémon-style wipe: the overworld fades to black, then the battle starts. Reduced motion skips it.
      if (reduced) return startBattle();
      state.wipe = { start: state.lastNow, then: startBattle };
      return;
    }
    if (tile === TILE.EXIT) reachExit();
  }
  // Draws the wipe as black horizontal stripes that sweep in from the left, then runs the battle.
  function drawWipe(now) {
    const progress = Math.min(1, (now - state.wipe.start) / WIPE_MS);
    ctx.fillStyle = '#16131f';
    const bands = 8;
    const band = VIEW_H / bands;
    for (let i = 0; i < bands; i++) {
      // Alternate bands start from opposite sides so the stripes interlock.
      const width = Math.round(VIEW_W * progress);
      const x = i % 2 ? VIEW_W - width : 0;
      ctx.fillRect(x, Math.floor(i * band), width, Math.ceil(band));
    }
    if (progress >= 1) {
      const then = state.wipe.then;
      state.wipe = null;
      then();
    }
  }
  function update(now) {
    if (state.wipe) return;
    const p = state.player;
    if (p.moving) {
      p.progress = reduced ? 1 : Math.min(1, (now - p.startedAt) / STEP_MS);
      if (p.progress >= 1) {
        p.x = p.to.x;
        p.y = p.to.y;
        p.moving = false;
        p.progress = 0;
        arrive();
      }
      return;
    }
    if (state.mode !== 'explore' || state.pending) return;
    const dir = state.held.at(-1);
    if (dir) tryStep(dir, now);
  }

  // Battle flow.
  // The first team member is sent out automatically after the opening text, so the Grinch is seen first.
  function startBattle() {
    playMusic('assets/audio/grinch-battle.wav');
    const team = state.followers.map(member => ({ id: member.id, kind: member.kind, number: member.number }));
    const battle = createBattle(team);
    state.mode = 'battle';
    state.battle = { ...battle, phase: 'swap' };
    state.view = { grinchHp: GRINCH_MAX_HP, team: battle.team.map(member => member.hp), active: null, enterStart: state.lastNow };
    say([t.wildGrinch, ...t.grinchAppears, t.grinchTaunt, ...t.santaReply], () => {
      const { battle: next, events } = chooseMember(state.battle, 0);
      state.battle = next;
      playEvents(events, showMenu);
    });
  }
  // One menu button. `extra` adds a line of text (HP or the move's damage hint).
  function menuButton(className, portrait, title, detail, onClick, disabled = false) {
    const button = el('button', className);
    button.type = 'button';
    button.disabled = disabled;
    const info = el('span', 'srpg-move-info');
    info.append(el('strong', '', title));
    if (detail !== undefined) info.append(el('small', '', detail));
    if (portrait) {
      portrait.className = 'srpg-move-sprite';
      button.append(portrait, info);
    } else {
      button.append(info);
    }
    button.addEventListener('click', onClick);
    return button;
  }
  // Clears the menu and shows the given buttons; `back` adds a Back button to the previous screen.
  function setMenu(buttons, back) {
    menu.replaceChildren(...buttons);
    if (back) menu.append(menuButton('srpg-move', null, t.commands.back, undefined, back));
    menu.hidden = false;
  }
  // Screen 1: the four commands. The turn is only choosable when no text is pending.
  function showCommands() {
    setPrompt(t.commandPrompt);
    setMenu([
      menuButton('srpg-move', null, t.commands.fight, undefined, showMoves),
      menuButton('srpg-move', null, t.commands.bag, undefined, showBag),
      menuButton('srpg-move', null, t.commands.family, undefined, showFamily),
      menuButton('srpg-move', null, t.commands.run, undefined, run),
    ]);
  }
  // Screen 2: the active member's four moves.
  function showMoves() {
    const battle = state.battle;
    const member = battle.team[battle.active];
    setMenu(MEMBER_KINDS[member.kind].moves.map((move, index) =>
      menuButton('srpg-move', null, t.moves[move.id], undefined, () => fight(battle.active, index))), showCommands);
  }
  // Screen 3: the bag. The Christmas ball is listed only after Santa has collected it.
  function showBag() {
    if (!state.bag.length) return say([t.bagEmpty], showCommands);
    setMenu(state.bag.map(id => menuButton('srpg-move', null, t.ballName, undefined, throwBall)), showCommands);
  }
  // Screen 4: the team. Picking a living member who is not already out swaps them in (costs the turn).
  function showFamily() {
    const battle = state.battle;
    setPrompt(t.chooseSwap);
    setMenu(battle.team.map((member, index) => {
      const portrait = artFor(member, 2);
      const blocked = member.hp <= 0 || index === battle.active;
      return menuButton('srpg-move', portrait, memberLabel(member, t), t.hpText(member.hp, MEMBER_KINDS[member.kind].maxHp), () => swap(index), blocked);
    }), showCommands);
  }
  function swap(index) { act({ type: 'swap', index }); }
  // After a member faints, Santa must send in one of the others. This menu lists the team, fainted ones disabled.
  function showSwap() {
    const battle = state.battle;
    setPrompt(t.chooseNext);
    menu.replaceChildren();
    battle.team.forEach((member, index) => {
      const max = MEMBER_KINDS[member.kind].maxHp;
      const fainted = member.hp <= 0;
      const ratio = member.hp / max;
      const fill = el('span', `srpg-hp-fill ${ratio > 0.5 ? 'high' : ratio >= 0.2 ? 'mid' : 'low'}`);
      fill.style.width = `${Math.max(0, ratio) * 100}%`;
      const bar = el('span', 'srpg-hp');
      bar.append(fill);
      const info = el('span', 'srpg-move-info');
      info.append(el('strong', '', memberLabel(member, t)), el('small', '', t.hpText(member.hp, max)), bar);
      if (fainted) info.append(el('span', 'srpg-ko-badge', t.ko));
      const button = el('button', fainted ? 'srpg-move srpg-ko' : 'srpg-move');
      button.type = 'button';
      button.disabled = fainted;
      button.append(artFor(member, 2), info);
      button.addEventListener('click', () => sendIn(index));
      menu.append(button);
    });
    menu.hidden = false;
  }
  function showMenu() {
    if (state.battle.phase === 'swap') return showSwap();
    showCommands();
  }
  // Every action hides the menu, plays its events in order, then returns to the next screen.
  function act(action) {
    menu.hidden = true;
    menu.replaceChildren();
    const { battle, events } = chooseAction(state.battle, action, Math.random());
    state.battle = battle;
    playEvents(events, () => {
      if (battle.phase === 'won') return won();
      if (battle.phase === 'lost') return whiteout();
      showMenu();
    });
  }
  function fight(index, move) { act({ type: 'fight', index, move }); }
  function throwBall() { act({ type: 'ball' }); }
  function run() {
    menu.hidden = true;
    menu.replaceChildren();
    say([t.runTry, t.cantEscape], () => act({ type: 'run' }));
  }
  // Sending in a member after a faint goes through chooseMember, which is a free swap (no Grinch attack).
  function sendIn(index) {
    menu.hidden = true;
    menu.replaceChildren();
    const { battle, events } = chooseMember(state.battle, index);
    state.battle = battle;
    playEvents(events, () => showMenu());
  }
  function playEvents(events, done) {
    const run = i => {
      if (i >= events.length) return done();
      const event = events[i];
      applyView(event);
      say(describeEvent(event, language), () => run(i + 1));
    };
    run(0);
  }
  // Each event changes only its own HP: the Grinch's on an attack, the target's on a Grinch attack.
  // The bar then eases from the old value (shown in view.shown) to the new one while the event plays.
  function applyView(event) {
    const view = state.view;
    if (event.type === 'attack' && event.grinchHp !== undefined) view.grinchHp = event.grinchHp;
    if (event.type === 'grinch-attack') view.team[event.targetIndex] = event.targetHp;
    if (event.type === 'fainted') view.team[event.targetIndex] = 0;
    if (event.index !== undefined && event.index !== view.active) {
      view.active = event.index;
      view.shownHero = undefined; // a newly sent-in member starts with its real HP, not the last one's bar
    }
    const start = state.lastNow;
    const play = (side, kind, ms) => {
      state.anim[side] = { kind, start, until: reduced ? start : start + ms };
    };
    if (event.type === 'attack') {
      play('hero', 'lunge', LUNGE_MS);
      play('foe', 'hit', LUNGE_MS);
    } else if (event.type === 'grinch-attack') {
      play('foe', 'lunge', LUNGE_MS);
      play('hero', 'hit', LUNGE_MS);
      // Each Grinch move adds its own short effect over the scene, drawn by drawGrinchMove.
      state.effect = { kind: event.move, start, until: reduced ? start : start + EFFECT_MS };
    } else if (event.type === 'ball-thrown') {
      state.effect = { kind: 'ball', start, until: reduced ? start : start + THROW_MS };
    } else if (event.type === 'ball-exploded') {
      state.effect = { kind: 'boom', start, until: reduced ? start : start + BOOM_MS };
    } else if (event.type === 'grinch-angry') {
      state.effect = { kind: 'angry', start, until: reduced ? start : start + EFFECT_MS };
    } else if (event.type === 'run-attempt') {
      play('hero', 'run', EFFECT_MS);
    } else if (event.type === 'fainted') {
      play('hero', 'sink', SINK_MS);
    } else if (event.type === 'sent-out') {
      play('hero', 'slide', SLIDE_MS);
    }
  }
  // Progress 0..1 of the animation on one side at time `now`, or 1 once it has finished (or is off).
  function animProgress(side, now) {
    const anim = state.anim[side];
    if (!anim || anim.until <= anim.start) return 1;
    return clamp((now - anim.start) / (anim.until - anim.start), 0, 1);
  }
  function won() {
    stopMusic();
    state.mode = 'explore';
    state.battle = null;
    state.view = null;
    say(t.wayClear, () => {});
  }
  // Unreachable with the current stats (Mrs Claus takes no damage), kept as a safety net.
  // The trail is restarted here, so the followers fall in behind Santa again on the next step.
  function whiteout() {
    stopMusic();
    const spot = map.encounters[0];
    state.mode = 'explore';
    state.battle = null;
    state.view = null;
    state.encounterDone = false;
    Object.assign(state.player, { x: spot.x, y: spot.y - 1, dir: 'down', moving: false });
    state.trail = [{ x: spot.x, y: spot.y - 1 }];
    say(t.whiteout, () => {});
  }
  function reachExit() {
    state.mode = 'ending';
    state.held = [];
    say(t.exitLines, () => {
      playMusic('https://opengameart.org/sites/default/files/Christmas%20synths.ogg', 0.25);
      // The victory scene plays on the canvas, then the thank-you panel appears. Reduced motion goes straight to it.
      state.victory = reduced ? null : { start: state.lastNow };
      if (!state.victory) return showEnding();
      state.mode = 'victory';
    });
  }
  // The thank-you panel goes on top of the flight; the scene keeps drawing until restart.
  function showEnding() {
    box.hidden = true;
    ending.hidden = false;
    again.focus({ preventScroll: true });
  }
  // Escape scene, ms from its start:
  //   0–800: Santa and the family pop out of the pipe, one by one.
  //   800–2800: everyone walks to the sleigh and gets in; Rudolf walks to its front.
  //   2800–3600: Rudolf and the sleigh lift off the ground.
  //   3600–5600: flight. The sleigh stays in place; the sky and snow scroll right, so it looks like it flies left.
  //   5600–7600: gifts drop from the sleigh, each on its own arc (the dance bob starts with them).
  //   7600–9600: victory dance, then the thank-you panel.
  const SCENE = { boarding: 800, harness: 2800, fly: 3600, drop: 5600, dance: 7600 };
  // Gifts keep coming out of the sleigh: one every GIFT_INTERVAL ms, each visible for GIFT_LIFE ms.
  const GIFT_INTERVAL = 90, GIFT_LIFE = 2200;
  // Gift release: a small upward kick, then gravity; x drifts right (the sleigh lags behind as the sky scrolls).
  const GRAVITY = 0.0006; // px per ms² (screen y grows downward)
  const GIFT_COLOURS = ['#d7262e', '#ffcc3d', '#2f9158'];
  // Deterministic 0–1 value per index, so stars do not reshuffle every frame.
  const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  function drawVictory(now) {
    const at = now - state.victory.start;
    // The flight holds until the player restarts, with the thank-you panel shown on top.
    if (at >= SCENE.dance && state.victory.panel !== true) {
      state.victory.panel = true;
      showEnding();
    }
    const flying = at >= SCENE.fly;
    ctx.fillStyle = flying ? '#1b1f4f' : '#e6f1ff';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Sky: two star layers. The far layer scrolls slowly, the near layer faster, both to the right and wrapping.
    const scroll = flying ? Math.max(0, at - SCENE.fly) : 0;
    // Stars cover the full height. A star that scrolls past the right edge is also drawn at the left edge, so no star is cut off.
    [[60, 0.03, 1], [40, 0.07, 1.5]].forEach(([count, speed, size], layer) => {
      ctx.fillStyle = layer ? '#ffffff' : '#8fa3d9';
      for (let i = 0; i < count; i++) {
        const x = (hash(i + layer * 100) * VIEW_W + scroll * speed) % VIEW_W;
        const y = hash(i * 7 + layer * 50) * VIEW_H;
        ctx.fillRect(Math.round(x), Math.round(y), size, size);
        if (x > VIEW_W - size - 1) ctx.fillRect(Math.round(x - VIEW_W), Math.round(y), size, size);
      }
    });
    const pipe = bake(SPRITES.pipe);
    const groundY = 120;
    const pipeX = 16;
    const sleighX = 150, sleighY = groundY - 24;
    const sleighW = sleighSprite.width, sleighH = sleighSprite.height;
    const artWidth = artFor({ kind: 'rudolf', number: 0 }, 1).width;
    // Motion lines behind the sleigh (to its right, since it flies left): streaks that scroll right with the sky.
    if (flying) {
      const streakX = sleighX + sleighW + 4;
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 16; i++) {
        const len = 8 + Math.round(hash(i + 300) * 8);
        const x = streakX + ((hash(i + 310) * (VIEW_W - streakX) + scroll * 0.12) % (VIEW_W - streakX));
        ctx.fillStyle = i % 3 ? '#ffffff' : '#a9c6ec';
        ctx.fillRect(Math.round(x), sleighY + Math.round(hash(i + 400) * (sleighH - 4)) - Math.round(sleighH / 2), len, 1);
      }
    }
    // Lift: 0 on the ground, 1 once they are in the air. Everyone in the sleigh rises with it.
    const lift = Math.min(1, Math.max(0, (at - SCENE.harness) / (SCENE.fly - SCENE.harness)));
    const rise = -Math.round(lift * 40);
    if (lift < 1) ctx.drawImage(pipe, pipeX, groundY - 16);
    // In the air the sleigh stays put and only bobs; this is what makes the scrolling sky read as flight.
    // During the dance everyone bobs in step; before that, only the flight bob.
    const dancing = at >= SCENE.dance;
    const bob = flying ? Math.round(Math.sin(now / (dancing ? 90 : 150)) * (dancing ? 3 : 2)) : 0;
    const riding = [santa.down, ...state.followers.filter(m => m.kind !== 'rudolf').map(m => artFor(m, 1))];
    // Riders are spread across the sleigh's inside, from a margin at the left edge to one before the right edge.
    const seatX = i => sleighX + 6 + i * ((sleighW - 24) / Math.max(1, riding.length - 1));
    // Each character pops out of the pipe, then walks to the sleigh one after another.
    riding.forEach((image, i) => {
      const walk = Math.min(1, Math.max(0, (at - SCENE.boarding - i * 200) / 600));
      const popped = at >= i * 100 ? 12 : 0;
      const x = lerp(pipeX + 4, seatX(i), walk);
      const y = lerp(groundY - 16 - popped, sleighY - 4, walk) + rise;
      ctx.drawImage(image, Math.round(x), Math.round(y + bob));
    });
    // Rudolf walks to the front of the sleigh (left of its box, never on it), then rises with the sleigh.
    const rudolfWalk = Math.min(1, Math.max(0, (at - SCENE.boarding) / 1200));
    const rudolfEnd = sleighX - artWidth - 4;
    const rudolfX = lerp(pipeX + 4, rudolfEnd, rudolfWalk);
    ctx.drawImage(artFor({ kind: 'rudolf', number: 0 }, 1), Math.round(rudolfX), Math.round(sleighY - 4 + 6 + rise + bob));
    ctx.drawImage(sleighSprite, sleighX, Math.round(sleighY + rise + bob));
    // Gifts: thrown from the sleigh's rear in a loop, each on a small upward kick, then pulled down by gravity.
    if (flying && at >= SCENE.drop) {
      const sinceDrop = at - SCENE.drop;
      // Only the gifts still in the air (age 0 to GIFT_LIFE) are drawn, so the work per frame stays small.
      const first = Math.max(0, Math.ceil((sinceDrop - GIFT_LIFE) / GIFT_INTERVAL));
      const last = Math.floor(sinceDrop / GIFT_INTERVAL);
      for (let k = first; k <= last; k++) {
        const t = sinceDrop - k * GIFT_INTERVAL;
        const vx = 0.04 + hash(k + 500) * 0.03;   // drifts right on screen (lags behind the sleigh)
        const vy = -0.12 - hash(k + 600) * 0.05;  // small upward kick
        const launch = hash(k + 700) * 14;        // thrown from a spot around the sleigh's rear, not one line
        const x = sleighX + 4 + launch + vx * t;
        const y = sleighY + 16 + rise + vy * t + 0.5 * GRAVITY * t * t;
        if (y > VIEW_H) continue;
        ctx.globalAlpha = y > VIEW_H - 20 ? Math.max(0, (VIEW_H - y) / 20) : 1;
        ctx.fillStyle = GIFT_COLOURS[k % GIFT_COLOURS.length];
        ctx.fillRect(Math.round(x), Math.round(y), 4, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(x) + 1, Math.round(y), 1, 4); // ribbon
        ctx.globalAlpha = 1;
      }
    }
  }
  function restart() {
    stopMusic();
    state.mode = 'explore';
    state.victory = null;
    state.battle = null;
    state.view = null;
    state.encounterDone = false;
    state.held = [];
    resetWorld();
    ending.hidden = true;
    box.hidden = false;
    setPrompt(t.againHint);
  }

  // Drawing.
  function tileImage(ch) {
    if (ch === TILE.WALL) return tiles.wall;
    if (ch === TILE.GRASS || ch === TILE.ENCOUNTER) return tiles.grass;
    if (ch === TILE.EXIT) return tiles.exit;
    return tiles.path;
  }
  function drawOverworld(now) {
    const p = state.player;
    const px = p.moving ? lerp(p.from.x, p.to.x, p.progress) : p.x;
    const py = p.moving ? lerp(p.from.y, p.to.y, p.progress) : p.y;
    const camX = clamp(Math.round(px * TILE_PX + TILE_PX / 2 - VIEW_W / 2), 0, map.width * TILE_PX - VIEW_W);
    const camY = clamp(Math.round(py * TILE_PX + TILE_PX / 2 - VIEW_H / 2), 0, map.height * TILE_PX - VIEW_H);
    ctx.fillStyle = '#e6f1ff';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    const firstX = Math.floor(camX / TILE_PX), lastX = Math.min(map.width - 1, Math.floor((camX + VIEW_W - 1) / TILE_PX));
    const firstY = Math.floor(camY / TILE_PX), lastY = Math.min(map.height - 1, Math.floor((camY + VIEW_H - 1) / TILE_PX));
    for (let y = firstY; y <= lastY; y++) {
      for (let x = firstX; x <= lastX; x++) {
        ctx.drawImage(tileImage(tileAt(map, x, y)), x * TILE_PX - camX, y * TILE_PX - camY);
      }
    }
    // Family members and items still hidden in the labyrinth wait with a small idle bob.
    const hidden = [
      ...state.family.filter(member => !member.collected).map(member => ({ x: member.x, y: member.y, image: artFor(member, 1) })),
      ...state.items.filter(item => !item.collected).map(item => ({ x: item.x, y: item.y, image: ballSprite })),
    ];
    for (const thing of hidden) {
      const bob = reduced ? 0 : Math.round(Math.sin(now / 400 + thing.x));
      ctx.drawImage(thing.image, thing.x * TILE_PX - camX, thing.y * TILE_PX - camY + bob);
    }
    // Followers walk the trail Santa walked, so they move in the same step as he does.
    for (const member of state.followers) {
      const at = followerPosition(member, p.moving ? p.progress : 1);
      // Same walk bob as Santa while he moves; facing left flips the front sprite.
      const walkBob = p.moving && !reduced ? -Math.round(Math.sin(p.progress * Math.PI)) : 0;
      const fx = Math.round(at.x * TILE_PX - camX);
      const fy = Math.round(at.y * TILE_PX - camY) + walkBob;
      if (member.dir === 'left') {
        ctx.save();
        ctx.translate(fx + TILE_PX, fy);
        ctx.scale(-1, 1);
        ctx.drawImage(artFor(member, 1), 0, 0);
        ctx.restore();
      } else {
        ctx.drawImage(artFor(member, 1), fx, fy);
      }
    }
    const bob = p.moving ? -Math.round(Math.sin(p.progress * Math.PI)) : 0;
    const sx = Math.round(px * TILE_PX - camX);
    const sy = Math.round(py * TILE_PX - camY) + bob;
    if (p.dir === 'left') {
      ctx.save();
      ctx.translate(sx + TILE_PX, sy);
      ctx.scale(-1, 1);
      ctx.drawImage(santa.side, 0, 0);
      ctx.restore();
    } else {
      const frame = p.dir === 'up' ? santa.up : p.dir === 'down' ? santa.down : santa.side;
      ctx.drawImage(frame, sx, sy);
    }
    if (!reduced) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 14; i++) {
        const fx = (i * 41 + now * 0.02) % VIEW_W;
        const fy = (i * 29 + now * 0.03) % VIEW_H;
        ctx.fillRect(Math.floor(fx), Math.floor(fy), 2, 2);
      }
    }
  }
  function drawPlate(x, y, name, hp, max) {
    ctx.fillStyle = 'rgba(22,19,31,0.9)';
    ctx.fillRect(x, y, 108, 30);
    ctx.strokeStyle = '#ffcc3d';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, 106, 28);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(name, x + 6, y + 12);
    const ratio = Math.max(0, hp / max);
    ctx.fillStyle = '#2b1d3a';
    ctx.fillRect(x + 6, y + 18, 96, 6);
    ctx.fillStyle = ratio > 0.5 ? '#4ade80' : ratio > 0.2 ? '#facc15' : '#f87171';
    ctx.fillRect(x + 6, y + 18, Math.round(96 * ratio), 6);
  }
  // Battle backdrop: dusk sky, two snowy hills, a snowy ground with drifts and a pine on each side.
  function drawBattleBackdrop() {
    const sky = ctx.createLinearGradient(0, 0, 0, 96);
    sky.addColorStop(0, '#1d1f4d');
    sky.addColorStop(1, '#4b5fa8');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, 96);
    ctx.fillStyle = '#8fa6d6';
    ctx.beginPath();
    ctx.moveTo(0, 96); ctx.lineTo(0, 70); ctx.lineTo(60, 52); ctx.lineTo(120, 68); ctx.lineTo(180, 48); ctx.lineTo(240, 66); ctx.lineTo(240, 96);
    ctx.fill();
    ctx.fillStyle = '#e6f1ff';
    ctx.beginPath();
    ctx.moveTo(0, 96); ctx.lineTo(0, 82); ctx.lineTo(90, 72); ctx.lineTo(160, 84); ctx.lineTo(240, 74); ctx.lineTo(240, 96);
    ctx.fill();
    ctx.fillStyle = '#e6f1ff';
    ctx.fillRect(0, 96, VIEW_W, VIEW_H - 96);
    ctx.fillStyle = '#cfe2fb';
    ctx.beginPath();
    ctx.ellipse(170, 110, 56, 8, 0, 0, Math.PI * 2);
    ctx.ellipse(50, 150, 64, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Pines on the left and right edges of the field.
    const pine = (x, y) => {
      ctx.fillStyle = '#1f3d4a';
      ctx.fillRect(x + 4, y + 14, 3, 6);
      ctx.beginPath();
      ctx.moveTo(x + 5.5, y); ctx.lineTo(x, y + 15); ctx.lineTo(x + 11, y + 15);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 3, y + 5, 5, 1);
    };
    pine(2, 52);
    pine(226, 56);
  }
  // Storm snow: a few flakes falling and drifting while the 'snow swirls up' line is on screen.
  function drawStormSnow(now) {
    if (reduced) return;
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 24; i++) {
      const fall = (now / 14 + hash(i) * VIEW_H) % VIEW_H;
      const drift = Math.sin(now / 500 + i) * 6;
      ctx.fillRect(Math.round(hash(i + 50) * VIEW_W + drift), Math.round(fall), 2, 2);
    }
  }
  // The Grinch drops in from the top right onto his spot, then bounces once. Reduced motion skips it.
  function foeEntryOffset(now) {
    const start = state.view.enterStart;
    if (reduced || start === undefined) return { x: 0, y: 0 };
    const p = Math.min(1, Math.max(0, (now - start) / 600));
    const bounce = p < 1 ? Math.abs(Math.sin(p * Math.PI * 2)) * 6 * (1 - p) : 0;
    return { x: Math.round((1 - p) * 90), y: Math.round((1 - p) * -60 - bounce) };
  }
  function drawBattle(now) {
    const view = state.view;
    const member = view.active === null ? null : state.battle.team[view.active];
    drawBattleBackdrop();
    if (state.pending && state.pending.lines[state.pending.index] === t.grinchAppears[0]) drawStormSnow(now);
    const entry = foeEntryOffset(now);
    drawFighter(foe, 150 + entry.x, 10 + entry.y, 'foe', now);
    drawFighter(member ? artFor(member, 4) : santaBattle, 22, 72, 'hero', now);
    drawEffect(now);
    // Each bar eases toward its real HP over about 300 ms, so the drop is visible after the attack animation.
    const ease = (shown, target) => shown + (target - shown) * Math.min(1, 16 / 300);
    view.shownGrinch = ease(view.shownGrinch ?? view.grinchHp, view.grinchHp);
    drawPlate(8, 8, t.names.grinch, view.shownGrinch, GRINCH_MAX_HP);
    if (member) {
      const hp = view.team[view.active];
      view.shownHero = ease(view.shownHero ?? hp, hp);
      drawPlate(126, 98, memberLabel(member, t), view.shownHero, MEMBER_KINDS[member.kind].maxHp);
    }
  }
  // Scene effects for the ball, the Grinch's angry shake, and each Grinch move. One at a time; progress 0..1.
  function drawEffect(now) {
    const fx = state.effect;
    if (!fx || reduced || now >= fx.until) return;
    const p = clamp((now - fx.start) / (fx.until - fx.start), 0, 1);
    if (fx.kind === 'ball') {
      // A parabola from Santa's slot to the Grinch's slot.
      const x = lerp(60, 170, p), y = lerp(110, 40, p) - Math.sin(p * Math.PI) * 40;
      ctx.drawImage(ballThrowSprite, Math.round(x), Math.round(y));
    } else if (fx.kind === 'boom') {
      ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - p)})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.drawImage(boomSprite, 150 + 16 - 8, 10 + 16);
    } else if (fx.kind === 'angry') {
      // The Grinch shakes faster than a hit: the sprite is already drawn, so add a red puff beside him.
      ctx.fillStyle = `rgba(215,38,46,${0.5 * (1 - p)})`;
      ctx.fillRect(150 + (Math.floor(now / 40) % 2 ? 4 : -4), 10 + 40, 60, 6);
    } else {
      drawGrinchMove(fx.kind, p, now);
    }
  }
  // Short canvas effect for each Grinch move, played during his turn.
  function drawGrinchMove(kind, p, now) {
    if (kind === 'gift-snatch') {
      // A gift box slides from the Grinch toward Santa.
      ctx.fillStyle = '#ffcc3d';
      ctx.fillRect(Math.round(lerp(160, 40, p)), Math.round(lerp(50, 90, p)), 10, 10);
      ctx.fillStyle = '#d7262e';
      ctx.fillRect(Math.round(lerp(160, 40, p)) + 4, Math.round(lerp(50, 90, p)), 2, 10);
    } else if (kind === 'coal-throw') {
      // Three coal lumps fall from the Grinch's slot toward Santa.
      ctx.fillStyle = '#16131f';
      for (let i = 0; i < 3; i++) {
        const x = lerp(160 - i * 8, 50 + i * 12, p), y = lerp(40 + i * 10, 100 + i * 4, p);
        ctx.fillRect(Math.round(x), Math.round(y), 5, 5);
      }
    } else if (kind === 'bah-humbug') {
      // The sky goes dark for a moment and the screen shakes.
      ctx.fillStyle = `rgba(22,19,31,${0.6 * Math.sin(p * Math.PI)})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    } else if (kind === 'snow-whirl') {
      // A ring of white pixels expands around Santa.
      const r = lerp(4, 40, p);
      ctx.fillStyle = `rgba(255,255,255,${1 - p})`;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + now / 200;
        ctx.fillRect(Math.round(60 + Math.cos(a) * r), Math.round(100 + Math.sin(a) * r * 0.5), 3, 3);
      }
    }
  }
  // Draws one combatant with its current animation: a lunge toward the other side, a shake with red
  // tint when hit, a sink-and-fade when fainted, or a slide in from the left when sent out.
  function drawFighter(image, x, y, side, now) {
    const anim = state.anim[side];
    const p = animProgress(side, now);
    const shake = (anim?.kind === 'hit' || anim?.kind === 'run') && p < 1 ? (Math.floor(now / 50) % 2 ? 3 : -3) : 0;
    if (anim?.kind === 'sink' && p >= 1) return; // out of the fight until the next member is sent out
    let dx = 0, dy = 0, alpha = anim?.kind === 'run' ? 1 - 0.4 * p : 1;
    if (anim?.kind === 'lunge' && p < 1) dx = Math.round(Math.sin(p * Math.PI) * 6) * (side === 'hero' ? 1 : -1);
    if (anim?.kind === 'sink') {
      dy = Math.round(p * 16);
      alpha = 1 - p;
    }
    if (anim?.kind === 'slide' && p < 1) dx = Math.round((1 - p) * -60);
    const x0 = x + dx + shake, y0 = y + dy;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(image, x0, y0);
    // The flash is a solid colour over the sprite's own pixels (source-atop keeps the transparent edges).
    if (!reduced && anim && p < 1) {
      // The Grinch flashes white when Santa's side hits him; every other hit is a red flash.
      const flash = anim.kind !== 'hit' ? null : side === 'foe' ? 'rgba(255,255,255,0.9)' : 'rgba(215,38,46,0.55)';
      if (flash) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = flash;
        ctx.fillRect(x0, y0, image.width, image.height);
      }
    }
    ctx.restore();
  }

  // Shows the player whether they are reading text or can move Santa. Only touches the DOM when it changes.
  let showing = '';
  const setMode = () => {
    const next = state.pending ? 'srpg-talking' : state.mode === 'explore' ? 'srpg-moving' : '';
    if (next === showing) return;
    root.classList.remove('srpg-talking', 'srpg-moving');
    if (next) root.classList.add(next);
    showing = next;
  };

  runLoop(screen, now => {
    state.lastNow = now;
    update(now);
    if (state.mode === 'victory') drawVictory(now);
    else if (state.mode === 'battle' && state.view) drawBattle(now);
    else drawOverworld(now);
    if (state.wipe) drawWipe(now);
    setMode();
  }, undefined, unbind);

  say(t.intro, () => { state.mode = 'explore'; });
}
