// Pure game logic for the door-24 Santa game: the maze, the family, the followers, the bag and the Grinch battle.
// No DOM access here, so everything in this file is covered by node --test.

export const GRINCH_MAX_HP = 100;

export const TILE = { WALL: '#', PATH: '.', START: 'S', GRASS: 'G', ENCOUNTER: 'T', EXIT: 'E' };
export const DIRECTIONS = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

// Legend: # snowy hedge, . packed snow, S start, G white grass (decorative),
// T encounter grass (last row before the exit: stepping here starts the Grinch fight),
// E exit.
export const MAP_ROWS = [
  '###############################',
  '#S#.#....G.G#....G..#GGGGGGGGG#',
  '#.#.#.#.###.#.#####.#GGGGGGGGG#',
  '#.#.#.#.#.....#.#...#GGGGGGGGG#',
  '#.#.#.#.#######.#.###GGGGGGGGG#',
  '#.#...#.....#...#G..#GGGGGGGGG#',
  '#.###.#####.#.#####.#GGGGGGGGG#',
  '#..G#..G..#G#..G.G#.#GGGGGGGGG#',
  '###.#######.###.###.#GGGGGGGGG#',
  '#G#.........#G..#...#GGGGGGGGG#',
  '#.###########.#.#.###GGGGGGGGG#',
  '#.......#.....#.#.#.#GGGGGGGGG#',
  '#.#.###.#.###.###.#.#GGGGGGGGG#',
  '#.#.#.#.#.#.#.#...#..GGGGGGGGG#',
  '#.#.#.#.#.#.#.#.###.#GGGGGGGGG#',
  '#.#.#...#...#...#..G#TTTTTTTTT#',
  '#.#.#######.#####.#.#.........#',
  '#.#G..............#.#......E..#',
  '###############################',
];

// The white-grass field is locked until Mrs Claus has joined Santa. `before` is the last
// labyrinth tile, `entry` is the first field tile.
export const GATE = { before: { x: 20, y: 13 }, entry: { x: 21, y: 13 } };

// Santa's family, hidden in dead ends of the labyrinth.
export const FAMILY = [
  { id: 'mrs-claus', kind: 'mrs-claus', number: 0, x: 5, y: 13 },
  { id: 'rudolf', kind: 'rudolf', number: 0, x: 1, y: 17 },
  { id: 'elf-1', kind: 'elf', number: 1, x: 1, y: 9 },
  { id: 'elf-2', kind: 'elf', number: 2, x: 19, y: 11 },
  { id: 'jesper', kind: 'jesper', number: 0, x: 15, y: 3 },
  { id: 'snowman', kind: 'snowman', number: 0, x: 11, y: 13 },
];

// Things Santa can pick up. The Christmas ball goes into his bag; nothing uses the bag yet.
export const ITEMS = [
  { id: 'christmas-ball', kind: 'ball', x: 19, y: 17 },
];

// Team members used in battle: only the ones Santa has found are taken into the fight.
export const TEAM = FAMILY.map(({ id, kind, number }) => ({ id, kind, number }));

// Damage each member deals to the Grinch (toGrinch) and the damage the Grinch deals back (fromGrinch).
// Each kind has four moves (ids; the text lives in santa-rpg.js). `power` is the damage a move does to the Grinch.
// `fromGrinch` is what the Grinch does to this member, whichever move he picks.
const moves = (power, ids) => ids.map(id => ({ id, power }));
export const MEMBER_KINDS = {
  elf: { maxHp: 20, fromGrinch: 40, moves: moves(0, ['tinsel', 'snowball', 'jingle', 'wink']) },
  jesper: { maxHp: 60, fromGrinch: 30, moves: moves(25, ['letter-toss', 'mailbag-swing', 'stamp-smack', 'express-delivery']) },
  rudolf: { maxHp: 60, fromGrinch: 30, moves: moves(34, ['nose-flash', 'hoof-stomp', 'antler-bonk', 'bell-ring']) },
  'mrs-claus': { maxHp: 60, fromGrinch: 0, moves: moves(100, ['cookie-smack', 'knit-whack', 'pie-toss', 'fruitcake']) },
  snowman: { maxHp: 40, fromGrinch: 30, moves: moves(25, ['snowman-carrot', 'snowman-snowball', 'snowman-hat-spin', 'snowman-frosty-breath']) },
};
// The Grinch picks one of these. The choice changes the animation and text only, not the damage.
export const GRINCH_MOVES = ['gift-snatch', 'coal-throw', 'bah-humbug', 'snow-whirl'];

const key = (x, y) => `${x},${y}`;
const sameTile = (a, b) => a.x === b.x && a.y === b.y;

export function parseMap(rows = MAP_ROWS) {
  const width = rows[0].length;
  if (rows.some(row => row.length !== width)) throw new Error('Santa maze rows must have the same length');
  const map = { rows, width, height: rows.length, start: null, exit: null, encounters: [] };
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === TILE.START) map.start = { x, y };
    if (ch === TILE.EXIT) map.exit = { x, y };
    if (ch === TILE.ENCOUNTER) map.encounters.push({ x, y });
  }));
  if (!map.start || !map.exit || !map.encounters.length) throw new Error('Santa maze needs a start, an exit and encounter grass');
  return map;
}

// Tiles outside the map count as walls.
export function tileAt(map, x, y) {
  return map.rows[y]?.[x] ?? TILE.WALL;
}

export function isWalkable(map, x, y) {
  return tileAt(map, x, y) !== TILE.WALL;
}

// Santa and his followers may stand on a tile only if it is walkable and the field gate is not closed on it.
export function isOpen(map, x, y, gateOpen) {
  if (!isWalkable(map, x, y)) return false;
  return gateOpen || x !== GATE.entry.x || y !== GATE.entry.y;
}

// Breadth-first search. `blocked(tile)` lets tests ask "can I get there without stepping on X?".
export function canReach(map, from, to, blocked = () => false) {
  const seen = new Set([key(from.x, from.y)]);
  const queue = [from];
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i];
    if (current.x === to.x && current.y === to.y) return true;
    for (const { dx, dy } of Object.values(DIRECTIONS)) {
      const x = current.x + dx, y = current.y + dy;
      if (seen.has(key(x, y)) || !isWalkable(map, x, y) || blocked(tileAt(map, x, y))) continue;
      seen.add(key(x, y));
      queue.push({ x, y });
    }
  }
  return false;
}

// Nearest open tile (by walking distance) that satisfies `free`. The starting tile is never returned.
export function nearestFree(map, from, free, gateOpen) {
  const seen = new Set([key(from.x, from.y)]);
  const queue = [from];
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i];
    for (const { dx, dy } of Object.values(DIRECTIONS)) {
      const x = current.x + dx, y = current.y + dy;
      if (seen.has(key(x, y)) || !isOpen(map, x, y, gateOpen)) continue;
      seen.add(key(x, y));
      if (free(x, y)) return { x, y };
      queue.push({ x, y });
    }
  }
  return null;
}

// Santa's trail: the tiles he has walked, oldest first. He always stands on the last tile and no tile
// appears twice. Followers stand on the trail just behind him: follower 0 on the tile before his,
// follower 1 on the one before that, and so on. So followers only ever stand where Santa has been.
export function followerSpots(trail, count) {
  return Array.from({ length: count }, (_, j) => trail[trail.length - 2 - j]);
}

// Santa steps onto `to`. If `to` is already on the trail (he is stepping back), the trail is cut there,
// so the followers behind him fall back along the same path. Otherwise `to` is added to the end.
export function stepTrail(trail, to) {
  const back = trail.findLastIndex(tile => sameTile(tile, to));
  if (back >= 0) return trail.slice(0, back + 1);
  return [...trail, { x: to.x, y: to.y }];
}

// Makes sure there is a trail tile for each of `count` followers, by adding open tiles at the old end.
// Tiles in `blocked` (family members and items still hidden) are never used. Keeps the trail short.
export function ensureRoom({ map, trail, count, blocked = [], gateOpen = false }) {
  const path = [...trail];
  while (path.length < count + 1) {
    const used = new Set([...path, ...blocked].map(tile => key(tile.x, tile.y)));
    const free = (x, y) => isOpen(map, x, y, gateOpen) && !used.has(key(x, y));
    const oldest = path[0];
    const next = Object.values(DIRECTIONS)
      .map(({ dx, dy }) => ({ x: oldest.x + dx, y: oldest.y + dy }))
      .find(tile => free(tile.x, tile.y)) ?? nearestFree(map, oldest, free, gateOpen);
    if (!next) break; // the maze always has room next to the trail, so this is only a guard
    path.unshift(next);
  }
  const keep = count + 16;
  return path.length > keep ? path.slice(path.length - keep) : path;
}

// One step of Santa's walk. Followers are listed oldest first, and each one moves onto the trail tile
// that matches its place in line, so they only ever stand where Santa has walked. Returns the new trail
// and each follower's new tile, in the same order.
export function followStep({ map, trail, to, count, hidden = [], gateOpen = false }) {
  const next = ensureRoom({ map, trail: stepTrail(trail, to), count, blocked: hidden, gateOpen });
  return { trail: next, positions: followerSpots(next, count).reverse() };
}

export function hitsToKo(hp, damage) {
  return damage > 0 ? Math.ceil(hp / damage) : Infinity;
}

export function createBattle(team = TEAM) {
  const members = team.map(member => ({ ...member, hp: MEMBER_KINDS[member.kind].maxHp }));
  return { grinchHp: GRINCH_MAX_HP, team: members, active: null, phase: 'choose' };
}

// Battle actions, all pure. Each returns { battle, events }; every event carries only the change it makes:
//   sent-out        { index, kind, number }
//   attack          { index, kind, number, move, damage, grinchHp }  (the member hits the Grinch; grinchHp is the new value)
//   grinch-attack   { index, kind, number, move, damage, targetIndex, targetHp }  (the Grinch hits one member)
//   fainted         { index, kind, number, targetIndex }
//   ball-thrown / ball-exploded / grinch-angry / run-attempt / cant-escape   (no HP change)
//   grinch-fainted  { grinchHp: 0 }
//   lost
// Phases: 'choose' (pick a fight move, the ball or run), 'swap' (a member fainted: send in a new one, free).
// action: { type: 'fight', index, move } | { type: 'ball' } | { type: 'run' }.
// roll (0..1) picks the Grinch's move; default 0.
export function chooseAction(battle, action, roll = 0) {
  if (battle.phase === 'swap') {
    const index = action.index;
    const member = battle.team[index];
    if (!member || member.hp <= 0) return { battle, events: [] };
    const next = { ...battle, active: index, phase: 'choose' };
    return { battle: next, events: [{ type: 'sent-out', index, kind: member.kind, number: member.number }] };
  }
  if (battle.phase !== 'choose') return { battle, events: [] };

  const team = battle.team.map(item => ({ ...item }));
  const events = [];
  let grinchHp = battle.grinchHp;
  let active = battle.active;

  if (action.type === 'fight') {
    const index = action.index;
    const member = team[index];
    if (!member || member.hp <= 0) return { battle, events: [] };
    const move = MEMBER_KINDS[member.kind].moves[action.move];
    if (!move) return { battle, events: [] };
    active = index;
    grinchHp = Math.max(0, grinchHp - move.power);
    events.push({ type: 'attack', index, kind: member.kind, number: member.number, move: move.id, damage: move.power, grinchHp });
    if (grinchHp === 0) {
      events.push({ type: 'grinch-fainted', grinchHp: 0 });
      return { battle: { grinchHp, team, active, phase: 'won' }, events };
    }
  } else if (action.type === 'ball') {
    // The ball makes the Grinch angry but does not hurt him; then he takes his turn.
    events.push({ type: 'ball-thrown' }, { type: 'ball-exploded' }, { type: 'grinch-angry' });
  } else if (action.type === 'run') {
    events.push({ type: 'run-attempt' }, { type: 'cant-escape' });
  } else if (action.type === 'swap') {
    // Voluntary swap costs the turn: the new member comes in, then the Grinch hits it.
    const member = team[action.index];
    if (!member || member.hp <= 0 || action.index === battle.active) return { battle, events: [] };
    active = action.index;
    events.push({ type: 'sent-out', index: active, kind: member.kind, number: member.number });
  } else {
    return { battle, events: [] };
  }

  // The Grinch's turn: he picks one of his moves and hits the active member (the one who just acted, or the
  // member who was active before a ball or run).
  const target = action.type === 'fight' ? action.index : active;
  if (target === null || target === undefined) return { battle: { ...battle, grinchHp, team, active }, events };
  const member = team[target];
  const grinchMove = GRINCH_MOVES[Math.min(GRINCH_MOVES.length - 1, Math.floor(roll * GRINCH_MOVES.length))];
  const damage = MEMBER_KINDS[member.kind].fromGrinch;
  member.hp = Math.max(0, member.hp - damage);
  events.push({ type: 'grinch-attack', index: target, kind: member.kind, number: member.number, move: grinchMove, damage, targetIndex: target, targetHp: member.hp });
  let phase = 'choose';
  if (member.hp === 0) {
    events.push({ type: 'fainted', index: target, kind: member.kind, number: member.number, targetIndex: target });
    // Mrs Claus takes no damage, so this is unreachable with the current stats. Kept as a safety net.
    phase = team.every(item => item.hp === 0) ? 'lost' : 'swap';
    if (phase === 'lost') events.push({ type: 'lost' });
  }
  return { battle: { grinchHp, team, active: target, phase }, events };
}

// Fight with a member's move. Kept for callers that only fight.
export function chooseMember(battle, index, roll = 0) {
  return chooseAction(battle, { type: 'fight', index, move: 0 }, roll);
}
