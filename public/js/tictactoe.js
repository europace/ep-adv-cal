const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
export const hasWon = marks => lines.some(line => line.every(cell => marks.includes(cell)));
export const legalMoves = (own, other) => Array.from({length:9}, (_, i) => i).filter(i => !own.includes(i) && !other.includes(i));
export const place = (marks, cell, vanishing = true) => vanishing ? [...marks, cell].slice(-3) : [...marks, cell];
const key = (own, other) => `${own.join('')}|${other.join('')}`;
let outcomes;

// Retrograde analysis labels wins and losses; unresolved cycles are draws.
function solve() {
  const start = key([], []), states = new Map([[start, [[], []]]]), edges = new Map(), parents = new Map(), wins = [];
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {
    const state = queue[i], [own, other] = states.get(state), next = [];
    for (const cell of legalMoves(own, other)) {
      const moved = place(own, cell);
      if (hasWon(moved)) { wins.push(state); continue; }
      const child = key(other, moved);
      next.push(child);
      if (!parents.has(child)) parents.set(child, []);
      parents.get(child).push(state);
      if (!states.has(child)) { states.set(child, [other, moved]); queue.push(child); }
    }
    edges.set(state, next);
  }
  const result = new Map(), remaining = new Map([...edges].map(([state, next]) => [state, next.length]));
  const distance = new Map(), longest = new Map(), pending = [];
  for (const state of wins) if (!result.has(state)) { result.set(state, 1); distance.set(state, 1); pending.push(state); }
  for (let i = 0; i < pending.length; i++) {
    const state = pending[i];
    for (const parent of parents.get(state) || []) {
      if (result.has(parent)) continue;
      if (result.get(state) === -1) { result.set(parent, 1); distance.set(parent, distance.get(state) + 1); pending.push(parent); }
      else {
        remaining.set(parent, remaining.get(parent) - 1);
        longest.set(parent, Math.max(longest.get(parent) || 0, distance.get(state) + 1));
        if (remaining.get(parent) === 0) { result.set(parent, -1); distance.set(parent, longest.get(parent)); pending.push(parent); }
      }
    }
  }
  return { result, distance };
}

export function bestMove(own, other) {
  outcomes ||= solve();
  const moves = legalMoves(own, other);
  let best = -2, bestDistance = 0, choices = [];
  for (const cell of moves) {
    const moved = place(own, cell);
    const child = key(other, moved), won = hasWon(moved);
    const score = won ? 1 : -(outcomes.result.get(child) || 0);
    const distance = won ? 1 : (outcomes.distance.get(child) || 0) + 1;
    const better = score > best || (score === best && ((score === 1 && distance < bestDistance) || (score === -1 && distance > bestDistance)));
    if (better) { best = score; bestDistance = distance; choices = [cell]; }
    else if (score === best && (score === 0 || distance === bestDistance)) choices.push(cell);
  }
  return choices[Math.floor(Math.random() * choices.length)];
}

export function easyMove(own, other) {
  const moves = legalMoves(own, other);
  const threats = legalMoves(other, own).filter(cell => hasWon(place(other, cell, false)));
  let choices = moves;
  if (threats.length) {
    let fewest = Infinity;
    for (const cell of moves) {
      const moved = place(own, cell, false);
      const remaining = hasWon(moved) ? -1 : legalMoves(other, moved).filter(next => hasWon(place(other, next, false))).length;
      if (remaining < fewest) { fewest = remaining; choices = [cell]; }
      else if (remaining === fewest) choices.push(cell);
    }
  }
  return choices[Math.floor(Math.random() * choices.length)];
}

export function renderTicTacToe(container, language) {
  const de = language === 'de';
  const text = de ? {
    you:'Du', bot:'Bot', choose:'Wähle deinen Gegner', easy:'Level 1 · Leicht', hard:'Level 2 · Schwer', elf:'Wichtel', santa:'Weihnachtsmann', turn:'Du bist am Zug.', thinking:'Der Bot ist am Zug …', win:'Du hast gewonnen!', lose:'Der Bot hat gewonnen!', draw:'Unentschieden – die Stellung hat sich dreimal wiederholt.', fullDraw:'Unentschieden – das Spielfeld ist voll.', classicRules:'Drei in einer Reihe gewinnen. Alle Zeichen bleiben auf dem Spielfeld.', infiniteRules:'Drei in einer Reihe gewinnen. Beim vierten Zeichen verschwindet das älteste. Verblasste Zeichen sind als Nächstes dran.', restart:'Noch einmal spielen', empty:'frei', oldest:'verschwindet beim nächsten Zug', square:'Feld'
  } : {
    you:'You', bot:'Bot', choose:'Choose your opponent', easy:'Level 1 · Easy', hard:'Level 2 · Hard', elf:'Elf', santa:'Santa', turn:'Your turn.', thinking:'The bot is thinking…', win:'You win!', lose:'The bot wins!', draw:'Draw — the position repeated three times.', fullDraw:'Draw — the board is full.', classicRules:'Get three in a row to win. All marks stay on the board.', infiniteRules:'Get three in a row to win. Your fourth mark replaces your oldest. Faded marks are next to go.', restart:'Play again', empty:'empty', oldest:'disappears on the next move', square:'Square'
  };
  const game = document.createElement('div'); game.className = 'ttt';
  const selector = document.createElement('fieldset'); selector.className = 'ttt-levels';
  const label = document.createElement('legend'); label.textContent = text.choose; selector.append(label);
  const options = [[text.easy, text.elf, 'assets/images/elf-avatar.svg'], [text.hard, text.santa, 'assets/images/santa-avatar.svg']];
  let level = 0;
  options.forEach(([difficulty, name, image], index) => {
    const option = document.createElement('label'); option.className = 'ttt-level';
    const input = document.createElement('input'); input.type = 'radio'; input.name = 'ttt-level'; input.value = index; input.checked = index === 0;
    const portrait = document.createElement('img'); portrait.src = image; portrait.alt = '';
    const info = document.createElement('span');
    const title = document.createElement('strong'); title.textContent = name;
    const subtitle = document.createElement('small'); subtitle.textContent = difficulty;
    info.append(title, subtitle); option.append(input, portrait, info); selector.append(option);
    input.addEventListener('change', () => { level = index; updateOpponent(); start(); });
  });
  const rules = document.createElement('p'); rules.className = 'ttt-rules';
  const legend = document.createElement('p'); legend.className = 'ttt-legend'; 
  const status = document.createElement('p'); status.className = 'ttt-status'; status.setAttribute('role', 'status');
  const board = document.createElement('div'); board.className = 'ttt-board'; board.setAttribute('role', 'group'); board.setAttribute('aria-label', de ? 'Spielfeld' : 'Game board');
  const cells = Array.from({length:9}, (_, i) => {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'ttt-cell';
    button.addEventListener('click', () => play(i)); board.append(button); return button;
  });
  const restart = document.createElement('button'); restart.type = 'button'; restart.className = 'ttt-restart'; restart.textContent = text.restart; restart.addEventListener('click', start);
  game.append(selector, rules, legend, status, board, restart); container.append(game);
  let marks, turn, finished, seen, timer;
  function updateOpponent() { rules.textContent = level === 0 ? text.classicRules : text.infiniteRules; legend.textContent = `${text.you} ✕  ·  ${options[level][1]} ○`; }
  function draw() {
    cells.forEach((button, i) => {
      const owner = marks[0].includes(i) ? 0 : marks[1].includes(i) ? 1 : -1;
      const old = level === 1 && owner !== -1 && marks[owner].length === 3 && marks[owner][0] === i;
      button.textContent = owner === 0 ? '✕' : owner === 1 ? '○' : '';
      button.classList.toggle('ttt-old', old); button.classList.toggle('ttt-bot', owner === 1);
      button.disabled = finished || turn !== 0 || owner !== -1;
      button.setAttribute('aria-label', `${text.square} ${i + 1}: ${owner === -1 ? text.empty : owner === 0 ? text.you : text.bot}${old ? ', ' + text.oldest : ''}`);
    });
  }
  function scheduleBot() {
    status.textContent = text.thinking;
    timer = setTimeout(() => { if (!game.isConnected) return; play((level === 0 ? easyMove : bestMove)(marks[1], marks[0])); }, 100);
  }
  function play(cell) {
    if (finished || !legalMoves(marks[turn], marks[1-turn]).includes(cell)) return;
    marks[turn] = place(marks[turn], cell, level === 1);
    if (hasWon(marks[turn])) { finished = true; status.textContent = turn === 0 ? text.win : text.lose; }
    else if (level === 0 && legalMoves(marks[0], marks[1]).length === 0) { finished = true; status.textContent = text.fullDraw; }
    else {
      turn = 1 - turn;
      const position = key(marks[turn], marks[1-turn]);
      seen.set(position, (seen.get(position) || 0) + 1);
      if (seen.get(position) === 3) { finished = true; status.textContent = text.draw; }
      else if (turn === 1) scheduleBot();
      else status.textContent = text.turn;
    }
    draw();
  }
  function start() {
    clearTimeout(timer); marks = [[], []]; turn = Math.random() < .5 ? 0 : 1; finished = false;
    seen = new Map([[key([], []), 1]]);
    if (turn === 1) scheduleBot(); else status.textContent = text.turn;
    draw();
  }
  updateOpponent();
  start();
}
