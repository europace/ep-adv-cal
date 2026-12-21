import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAP_ROWS, TILE, FAMILY, ITEMS, TEAM, GATE, DIRECTIONS, MEMBER_KINDS, GRINCH_MAX_HP,
  parseMap, tileAt, canReach, isOpen, nearestFree, followStep, followerSpots, ensureRoom, hitsToKo, createBattle, chooseMember, chooseAction, GRINCH_MOVES,
} from '../public/js/santa-rpg-logic.js';
import { SPRITES, PALETTE } from '../public/js/santa-rpg-sprites.js';

const map = parseMap(MAP_ROWS);
const key = (x, y) => `${x},${y}`;
const idOf = id => TEAM.findIndex(member => member.id === id);
const ELF = idOf('elf-1'), RUDOLF = idOf('rudolf'), MRS_CLAUS = idOf('mrs-claus');

// Small deterministic random generator so the walks below are the same on every run.
function random(seed) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

// Plays a random walk the way the game does. Stepping onto a family member makes them join, on the tile
// Santa has just left. Stepping onto the ball removes it. `check` runs after every step.
// `preset` puts that many followers on the trail before the walk starts, so the followers are tested
// even when the random walk never reaches a dead end.
function randomWalk({ seed, steps, gateOpen, start = map.start, check, preset = 0 }) {
  const rand = random(seed);
  let santa = { ...start };
  let trail = [{ ...santa }];
  let hidden = [...FAMILY, ...ITEMS].map(({ id, x, y }) => ({ id, x, y }));
  let followers = [];
  if (preset) {
    trail = ensureRoom({ map, trail, count: preset, blocked: hidden, gateOpen });
    followers = followerSpots(trail, preset).map(({ x, y }) => ({ x, y }));
  }
  let joined = 0;
  for (let step = 0; step < steps; step++) {
    const options = Object.values(DIRECTIONS)
      .map(({ dx, dy }) => ({ x: santa.x + dx, y: santa.y + dy }))
      .filter(tile => isOpen(map, tile.x, tile.y, gateOpen));
    if (!options.length) break;
    const to = options[Math.floor(rand() * options.length)];
    const before = followers.map(({ x, y }) => ({ x, y }));
    const found = hidden.find(item => item.x === to.x && item.y === to.y);
    if (found) {
      hidden = hidden.filter(item => item !== found);
      if (FAMILY.some(member => member.id === found.id)) {
        followers = [...followers, { x: santa.x, y: santa.y }];
        before.push({ x: santa.x, y: santa.y });
        joined++;
      }
    }
    const result = followStep({ map, trail, to, count: followers.length, hidden, gateOpen });
    trail = result.trail;
    const routes = followers.map((follower, i) => [follower, result.positions[i]]);
    followers = result.positions;
    check({ santa, to, before, routes, followers, hidden, gateOpen });
    santa = to;
  }
  return { joined };
}

test('the maze is rectangular, with one start, one exit and encounter grass on one row only', () => {
  assert.ok(MAP_ROWS.every(row => row.length === map.width));
  assert.equal(map.encounters.length, 9);
  assert.ok(map.encounters.every(tile => tile.y === map.encounters[0].y));
  assert.equal(map.encounters[0].y, 15);
  assert.equal(MAP_ROWS.join('').split('T').length - 1, 9);
});

test('the exit is reachable only by stepping through the encounter row', () => {
  assert.equal(canReach(map, map.start, map.exit), true);
  assert.equal(canReach(map, map.start, map.exit, tile => tile === TILE.ENCOUNTER), false);
});

test('the snow field below the encounter row holds only the exit corridor', () => {
  for (let y = 16; y < map.height - 1; y++) {
    for (let x = 21; x < 30; x++) assert.notEqual(tileAt(map, x, y), TILE.GRASS, `grass at ${x},${y}`);
  }
});

test('anything outside the maze counts as a wall', () => {
  assert.equal(tileAt(map, -1, 0), TILE.WALL);
  assert.equal(tileAt(map, map.width, 1), TILE.WALL);
  assert.equal(tileAt(map, 1, map.height), TILE.WALL);
});

test('parseMap rejects broken layouts', () => {
  assert.throws(() => parseMap(['###', '#S']), /same length/);
  assert.throws(() => parseMap(['###', '#S#']), /start, an exit/);
});

test('the field gate blocks the field entrance until Mrs Claus is with Santa', () => {
  assert.equal(tileAt(map, GATE.before.x, GATE.before.y), TILE.PATH);
  assert.equal(isOpen(map, GATE.entry.x, GATE.entry.y, false), false);
  assert.equal(isOpen(map, GATE.entry.x, GATE.entry.y, true), true);
  assert.equal(isOpen(map, GATE.before.x, GATE.before.y, false), true);
});

test('the family hides in six distinct dead ends deep in the labyrinth, and the ball in a seventh', () => {
  assert.equal(FAMILY.length, 6);
  assert.deepEqual(FAMILY.map(member => member.id).sort(), ['elf-1', 'elf-2', 'jesper', 'mrs-claus', 'rudolf', 'snowman']);
  assert.deepEqual(ITEMS.map(item => item.id), ['christmas-ball']);
  const spots = [...FAMILY, ...ITEMS].map(({ x, y }) => key(x, y));
  assert.equal(new Set(spots).size, spots.length, 'no two hidden things share a tile');
  for (const thing of [...FAMILY, ...ITEMS]) {
    const openNeighbours = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => isOpen(map, thing.x + dx, thing.y + dy, true));
    assert.equal(openNeighbours.length, 1, `${thing.id} is not in a dead end`);
    assert.ok(thing.x <= 19, `${thing.id} is outside the labyrinth`);
    assert.notEqual(tileAt(map, thing.x, thing.y), TILE.ENCOUNTER);
  }
  assert.deepEqual(TEAM.map(({ id, kind, number }) => ({ id, kind, number })), FAMILY.map(({ id, kind, number }) => ({ id, kind, number })));
});

test('every sprite is a 16x16 grid whose characters all exist in the palette', () => {
  for (const [name, rows] of Object.entries(SPRITES)) {
    assert.equal(rows.length, 16, `${name} height`);
    for (const row of rows) {
      assert.equal(row.length, 16, `${name} row "${row}"`);
      for (const ch of row) assert.ok(ch === '.' || ch in PALETTE, `${name} uses unknown colour ${ch}`);
    }
  }
});

test('nearestFree finds the closest open tile that is still free, never the starting tile', () => {
  const small = parseMap(['#######', '#S...E#', '#TTTTT#', '#######']);
  const taken = new Set([key(2, 1), key(2, 2)]);
  const spot = nearestFree(small, { x: 2, y: 1 }, (x, y) => !taken.has(key(x, y)), true);
  assert.deepEqual(spot, { x: 1, y: 1 });
  assert.equal(nearestFree(small, { x: 2, y: 1 }, () => false, true), null);
});

test('followers move forward onto the trail, one tile each, when Santa walks on', () => {
  const corridor = parseMap(['#########', '#S.....TE', '#########']);
  // Santa walked x=1..4. Two followers sit on x=2 (oldest) and x=3 (newest). He steps to x=5.
  const trail = [1, 2, 3, 4].map(x => ({ x, y: 1 }));
  const result = followStep({ map: corridor, trail, to: { x: 5, y: 1 }, count: 2 });
  assert.deepEqual(result.positions, [{ x: 3, y: 1 }, { x: 4, y: 1 }]);
  assert.deepEqual(result.trail.at(-1), { x: 5, y: 1 });
});

test('when Santa backs up, the followers fall back along the tiles he walked', () => {
  const corridor = parseMap(['#########', '#S.....TE', '#########']);
  // Santa is on x=4 with followers on x=2 (oldest) and x=3 (newest). He steps back to x=3.
  const trail = [1, 2, 3, 4].map(x => ({ x, y: 1 }));
  const result = followStep({ map: corridor, trail, to: { x: 3, y: 1 }, count: 2 });
  assert.deepEqual(result.positions, [{ x: 1, y: 1 }, { x: 2, y: 1 }]);
  assert.equal(result.positions.some(p => p.x === 3), false, 'nobody stays on the tile Santa stepped onto');
});

test('followers only stand on walkable tiles Santa has walked, never share a tile, never sit on hidden things', () => {
  let steps = 0;
  let bigMoves = 0;
  for (let seed = 1; seed <= 25; seed++) {
    randomWalk({
      seed: seed * 2024,
      steps: 1200,
      gateOpen: true,
      preset: 5,
      check({ santa, to, routes, followers, hidden }) {
        const taken = new Set([key(to.x, to.y)]);
        routes.forEach(([from, spot]) => {
          // Several tiles in one step happens when Santa backs up. The game draws it as a slide.
          if (Math.abs(spot.x - from.x) + Math.abs(spot.y - from.y) > 1) bigMoves++;
        });
        followers.forEach(spot => {
          steps++;
          assert.ok(isOpen(map, spot.x, spot.y, true), `follower on a wall at ${spot.x},${spot.y}`);
          assert.ok(!taken.has(key(spot.x, spot.y)), `two characters on ${spot.x},${spot.y}`);
          assert.ok(!hidden.some(item => item.x === spot.x && item.y === spot.y), `follower on a hidden thing at ${spot.x},${spot.y}`);
          taken.add(key(spot.x, spot.y));
        });
        assert.notEqual(key(santa.x, santa.y), key(to.x, to.y));
      },
    });
  }
  assert.ok(steps > 50000, `only ${steps} follower positions were checked, so the walks did not test much`);
  assert.ok(bigMoves > 0, 'walks should include backing up, which makes followers move more than one tile');
});

test('with the gate closed, neither Santa nor the followers ever stand on the field entrance', () => {
  let stepsChecked = 0;
  randomWalk({
    seed: 99,
    steps: 800,
    gateOpen: false,
    start: GATE.before,
    check({ followers }) {
      stepsChecked++;
      followers.forEach(spot => assert.notDeepEqual(spot, GATE.entry));
    },
  });
  assert.ok(stepsChecked > 0);
});

test('hit counts match the design: elf never hurts the Grinch, Rudolf needs three, Mrs Claus one', () => {
  const power = kind => MEMBER_KINDS[kind].moves[0].power;
  assert.equal(hitsToKo(GRINCH_MAX_HP, power('elf')), Infinity);
  assert.equal(hitsToKo(GRINCH_MAX_HP, power('rudolf')), 3);
  assert.equal(hitsToKo(GRINCH_MAX_HP, power('mrs-claus')), 1);
  assert.equal(hitsToKo(MEMBER_KINDS.elf.maxHp, MEMBER_KINDS.elf.fromGrinch), 1);
  assert.equal(hitsToKo(MEMBER_KINDS.rudolf.maxHp, MEMBER_KINDS.rudolf.fromGrinch), 2);
  assert.equal(hitsToKo(MEMBER_KINDS['mrs-claus'].maxHp, MEMBER_KINDS['mrs-claus'].fromGrinch), Infinity);
});

test('Mrs Claus defeats the Grinch in one turn without taking a hit', () => {
  const { battle, events } = chooseMember(createBattle(TEAM), MRS_CLAUS);
  assert.equal(battle.phase, 'won');
  assert.equal(battle.grinchHp, 0);
  assert.deepEqual(events.map(event => event.type), ['attack', 'grinch-fainted']);
  assert.equal(battle.team[MRS_CLAUS].hp, MEMBER_KINDS['mrs-claus'].maxHp);
  assert.equal(events[0].grinchHp, 0);
});

test('an elf does no damage and is knocked out by one Grinch hit', () => {
  const { battle, events } = chooseMember(createBattle(TEAM), ELF);
  assert.equal(battle.grinchHp, GRINCH_MAX_HP);
  assert.equal(battle.team[ELF].hp, 0);
  assert.equal(battle.phase, 'swap');
  assert.deepEqual(events.map(event => event.type), ['attack', 'grinch-attack', 'fainted']);
  assert.equal(events[1].targetHp, 0);
  assert.equal(events[0].damage, 0);
  assert.equal(events[0].kind, 'elf');
  assert.equal(events[0].number, 1);
});

test('Rudolf takes two Grinch hits to faint, so he gets only two attacks in alternating turns', () => {
  let { battle } = chooseMember(createBattle(TEAM), RUDOLF);
  assert.equal(battle.grinchHp, GRINCH_MAX_HP - 34);
  assert.equal(battle.team[RUDOLF].hp, 30);
  assert.equal(battle.phase, 'choose');
  ({ battle } = chooseMember(battle, RUDOLF));
  assert.equal(battle.grinchHp, GRINCH_MAX_HP - 68);
  assert.equal(battle.team[RUDOLF].hp, 0);
  assert.equal(battle.phase, 'swap');
});

test('each Jesper move deals a quarter of the Grinch’s HP, and Jesper faints after two hits', () => {
  const index = idOf('jesper');
  for (let move = 0; move < MEMBER_KINDS.jesper.moves.length; move++) {
    let { battle, events } = chooseAction(createBattle(TEAM), { type: 'fight', index, move });
    assert.equal(events[0].damage, GRINCH_MAX_HP / 4);
    assert.equal(battle.grinchHp, GRINCH_MAX_HP * 3 / 4);
    assert.equal(battle.team[index].hp, MEMBER_KINDS.jesper.maxHp / 2);
    ({ battle, events } = chooseAction(battle, { type: 'fight', index, move }));
    assert.equal(battle.grinchHp, GRINCH_MAX_HP / 2);
    assert.equal(battle.team[index].hp, 0);
    assert.equal(battle.phase, 'swap');
    assert.equal(events.at(-1).type, 'fainted');
  }
  assert.equal(MEMBER_KINDS.jesper.moves.length, 4);
});

test('a battle only contains the members Santa has found', () => {
  const team = [{ id: 'mrs-claus', kind: 'mrs-claus', number: 0 }, { id: 'jesper', kind: 'jesper', number: 0 }];
  const battle = createBattle(team);
  assert.equal(battle.team.length, 2);
  assert.equal(chooseMember(battle, 1).events[0].kind, 'jesper');
  assert.equal(chooseMember(battle, 0).battle.phase, 'won');
});

test('a fainted member cannot be chosen, and a swap costs no Grinch attack', () => {
  let { battle } = chooseMember(createBattle(TEAM), ELF);
  const blocked = chooseMember(battle, ELF);
  assert.equal(blocked.battle, battle);
  assert.deepEqual(blocked.events, []);

  const swapped = chooseMember(battle, RUDOLF);
  assert.equal(swapped.battle.phase, 'choose');
  assert.equal(swapped.battle.active, RUDOLF);
  assert.deepEqual(swapped.events.map(event => event.type), ['sent-out']);
  assert.equal(swapped.battle.grinchHp, GRINCH_MAX_HP);
  assert.equal(swapped.battle.team[RUDOLF].hp, MEMBER_KINDS.rudolf.maxHp);
});

test('Mrs Claus can never be knocked out, so a fight with her on the team is always winnable', () => {
  const rand = random(7);
  for (let run = 0; run < 200; run++) {
    let battle = createBattle(TEAM);
    for (let turn = 0; turn < 200 && battle.phase !== 'won'; turn++) {
      const living = battle.team.map((item, index) => index).filter(index => battle.team[index].hp > 0);
      assert.notEqual(battle.phase, 'lost');
      battle = chooseMember(battle, living[Math.floor(rand() * living.length)]).battle;
    }
    assert.notEqual(battle.phase, 'lost');
  }
});

test('the Grinch is not hit again once he has fallen', () => {
  const { battle } = chooseMember(createBattle(TEAM), MRS_CLAUS);
  assert.equal(chooseMember(battle, RUDOLF).events.length, 0);
});

test('each event carries only its own change: no HP moves before the attack that causes it', () => {
  const { events } = chooseMember(createBattle(TEAM), RUDOLF);
  assert.deepEqual(events.map(event => event.type), ['attack', 'grinch-attack']);
  // The attack changes only the Grinch's HP; the counter-attack changes only Rudolf's.
  assert.equal(events[0].grinchHp, GRINCH_MAX_HP - 34);
  assert.equal('targetHp' in events[0], false);
  assert.equal(events[1].targetHp, MEMBER_KINDS.rudolf.maxHp - MEMBER_KINDS.rudolf.fromGrinch);
  assert.equal('grinchHp' in events[1], false);
  assert.equal('teamHp' in events[0] || 'teamHp' in events[1], false, 'no whole-team snapshot');
});

test('the snowman has four moves of power 25 and sits in a dead end reachable without the encounter row', () => {
  const snowman = FAMILY.find(member => member.id === 'snowman');
  assert.deepEqual(MEMBER_KINDS.snowman.moves.map(move => move.power), [25, 25, 25, 25]);
  assert.equal(hitsToKo(GRINCH_MAX_HP, 25), 4, 'the snowman alone needs four hits');
  assert.equal(canReach(map, map.start, snowman, tile => tile === TILE.ENCOUNTER), true);
});

test('every family member has four moves, and their power matches the design', () => {
  for (const kind of ['elf', 'rudolf', 'mrs-claus', 'snowman']) {
    assert.equal(MEMBER_KINDS[kind].moves.length, 4, `${kind} moves`);
    assert.equal(new Set(MEMBER_KINDS[kind].moves.map(move => move.id)).size, 4, `${kind} move ids are unique`);
  }
  assert.ok(MEMBER_KINDS.elf.moves.every(move => move.power === 0), 'elves do no damage');
  assert.ok(MEMBER_KINDS.rudolf.moves.every(move => move.power === 34), 'Rudolf moves do 34');
  assert.ok(MEMBER_KINDS['mrs-claus'].moves.every(move => move.power === 100), 'Mrs Claus moves do 100');
});

test('a fight move uses the power of the move the player picked', () => {
  const battle = createBattle(TEAM);
  const { battle: after, events } = chooseAction(battle, { type: 'fight', index: ELF, move: 2 });
  assert.equal(events[0].move, MEMBER_KINDS.elf.moves[2].id);
  assert.equal(after.grinchHp, GRINCH_MAX_HP);
});

test('the ball does no damage, makes the Grinch angry, and then the Grinch takes his turn', () => {
  const battle = { ...createBattle(TEAM), active: RUDOLF };
  const { battle: after, events } = chooseAction(battle, { type: 'ball' });
  assert.deepEqual(events.map(event => event.type), ['ball-thrown', 'ball-exploded', 'grinch-angry', 'grinch-attack']);
  assert.equal(after.grinchHp, GRINCH_MAX_HP, 'the ball deals no damage');
  assert.equal(events.at(-1).targetIndex, RUDOLF, 'the Grinch hits the member who was active');
});

test('run shows the attempt and "can\'t escape", and then the Grinch takes his turn', () => {
  const battle = { ...createBattle(TEAM), active: MRS_CLAUS };
  const { battle: after, events } = chooseAction(battle, { type: 'run' });
  assert.deepEqual(events.map(event => event.type), ['run-attempt', 'cant-escape', 'grinch-attack']);
  assert.equal(after.grinchHp, GRINCH_MAX_HP);
  assert.equal(after.team[MRS_CLAUS].hp, MEMBER_KINDS['mrs-claus'].maxHp, 'Mrs Claus takes no damage from the Grinch');
});

test('the roll picks the Grinch move; the damage stays the same whichever move he uses', () => {
  const picked = roll => chooseMember(createBattle(TEAM), RUDOLF, roll).events.find(event => event.type === 'grinch-attack');
  assert.equal(picked(0).move, GRINCH_MOVES[0]);
  assert.equal(picked(0.99).move, GRINCH_MOVES.at(-1));
  for (const roll of [0, 0.3, 0.6, 0.99]) {
    assert.equal(picked(roll).damage, MEMBER_KINDS.rudolf.fromGrinch, `damage with roll ${roll}`);
  }
});

test('each event changes only its own HP: the Grinch on an attack, the target on his counter-attack', () => {
  // Elf 1 (index 0) fights: her move does no damage, then the Grinch knocks her out.
  const { events } = chooseAction(createBattle(TEAM), { type: 'fight', index: ELF, move: 0 });
  const attack = events.find(event => event.type === 'attack');
  const counter = events.find(event => event.type === 'grinch-attack');
  assert.equal(attack.grinchHp, GRINCH_MAX_HP, 'the attack carries the Grinch HP, unchanged by a 0-damage move');
  assert.equal(attack.targetHp, undefined, 'the attack does not carry a member HP');
  assert.equal(counter.targetHp, 0, 'the counter-attack carries the target member HP');
  assert.equal(counter.grinchHp, undefined, 'the counter-attack does not carry the Grinch HP');
  assert.ok(events.indexOf(attack) < events.indexOf(counter), 'the Grinch hits only after the attack');
});

test('a voluntary swap sends the member in and the Grinch hits the newcomer, costing the turn', () => {
  const { battle: start } = chooseAction(createBattle(TEAM), { type: 'fight', index: RUDOLF, move: 0 }, 0);
  const { battle, events } = chooseAction(start, { type: 'swap', index: MRS_CLAUS });
  assert.deepEqual(events.map(event => event.type), ['sent-out', 'grinch-attack']);
  assert.equal(events[0].index, MRS_CLAUS);
  assert.equal(events[1].targetIndex, MRS_CLAUS);
  assert.equal(battle.grinchHp, start.grinchHp, 'the Grinch loses no HP on a swap');
  assert.equal(battle.active, MRS_CLAUS);
  assert.equal(battle.team[MRS_CLAUS].hp, MEMBER_KINDS['mrs-claus'].maxHp, 'Mrs Claus takes no damage');
  assert.equal(battle.phase, 'choose');
});

test('swapping to the active or a fainted member changes nothing', () => {
  const battle = createBattle(TEAM);
  const sameActive = chooseAction({ ...battle, active: ELF }, { type: 'swap', index: ELF });
  assert.equal(sameActive.battle.phase, battle.phase);
  assert.deepEqual(sameActive.events, []);

  const fainted = { ...battle, team: battle.team.map((member, i) => (i === ELF ? { ...member, hp: 0 } : member)) };
  const blocked = chooseAction(fainted, { type: 'swap', index: ELF });
  assert.equal(blocked.battle, fainted);
  assert.deepEqual(blocked.events, []);
});

test('a swap whose newcomer faints from the counter-attack ends in the swap phase', () => {
  // Build a battle where the newcomer is an elf (one hit KO) and the Grinch's roll picks any move.
  const { battle: start } = chooseAction(createBattle(TEAM), { type: 'fight', index: RUDOLF, move: 0 }, 0);
  const { battle, events } = chooseAction(start, { type: 'swap', index: ELF }, 0.99);
  assert.deepEqual(events.map(event => event.type), ['sent-out', 'grinch-attack', 'fainted']);
  assert.equal(battle.team[ELF].hp, 0);
  assert.equal(battle.phase, 'swap');
});

test('the free swap after a faint still costs no Grinch attack', () => {
  const { battle: fainted } = chooseAction(createBattle(TEAM), { type: 'fight', index: ELF, move: 0 }, 0);
  assert.equal(fainted.phase, 'swap');
  const { events } = chooseAction(fainted, { type: 'swap', index: MRS_CLAUS });
  assert.deepEqual(events.map(event => event.type), ['sent-out']);
});
