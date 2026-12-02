export const levels = [
  {size:4, common:'🎄', odd:'🎁', difficulty:0, target:5},
  {size:5, common:'🎅', odd:'🤶', difficulty:0, target:19},
  {size:6, common:'🌟', odd:'⭐', difficulty:1, target:8},
  {size:6, common:'🦌', odd:'🫎', difficulty:1, target:25},
  {size:7, common:'🎄', odd:'🌲', difficulty:1, target:16},
  {size:8, common:'🌕', odd:'🌝', difficulty:2, target:34},
  {size:9, common:'⛄', odd:'☃️', difficulty:2, target:59},
  {size:10, common:'😃', odd:'😄', difficulty:3, target:72},
  {size:10, common:'☃️', odd:'⛄', difficulty:3, target:33},
  {size:12, common:'😃', distractors:['😄','😁'], odd:'😆', difficulty:4, target:127}
];

export function renderOddOneOut(container, language) {
  const de = language === 'de';
  const text = de ? {
    start:'Los geht’s', again:'Nochmal spielen', level:(n, difficulty) => `Level ${n} von ${levels.length} · ${difficulty}`,
    difficulties:['Leicht','Mittel','Schwer','Profi','Ultimativ'],
    wrong:'Nicht ganz – such weiter!', done:'Geschafft! 🎉', time:n => `Gesamtzeit: ${n} Sekunden`,
    hint:'Tippe auf das Emoji, das nur einmal vorkommt.'
  } : {
    start:'Start', again:'Play again', level:(n, difficulty) => `Level ${n} of ${levels.length} · ${difficulty}`,
    difficulties:['Easy','Medium','Hard','Expert','Ultimate'],
    wrong:'Not quite – keep looking!', done:'You did it! 🎉', time:n => `Total time: ${n} seconds`,
    hint:'Tap the emoji that appears only once.'
  };
  const game = document.createElement('section'); game.className = 'odd-game';
  const header = document.createElement('strong'); header.className = 'odd-header';
  const status = document.createElement('p'); status.className = 'odd-status'; status.setAttribute('role', 'status');
  const board = document.createElement('div'); board.className = 'odd-board';
  const results = document.createElement('ol'); results.className = 'odd-results';
  const action = document.createElement('button'); action.type = 'button'; action.className = 'odd-action';
  let level = 0, started = 0, times = [];
  function draw() {
    const round = levels[level];
    header.textContent = text.level(level + 1, text.difficulties[round.difficulty]); status.textContent = text.hint;
    board.replaceChildren(); board.className = `odd-board odd-density-${round.difficulty}`;
    board.style.gridTemplateColumns = `repeat(${round.size}, 1fr)`;
    board.style.setProperty('--columns', round.size);
    const count = round.size * round.size;
    const target = round.target;
    const distractors = [round.common, ...(round.distractors || [])];
    const tiles = Array.from({length:count - 1}, (_, i) => distractors[i % distractors.length]);
    let seed = level + 78;
    for (let i = tiles.length - 1; i > 0; i--) {
      seed = (seed * 16807) % 2147483647;
      const j = seed % (i + 1);
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
    for (let i = 0; i < round.size * round.size; i++) {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'odd-cell';
      button.textContent = i === target ? round.odd : tiles[i < target ? i : i - 1];
      button.addEventListener('click', () => {
        if (i !== target) { status.textContent = text.wrong; return; }
        times.push(Date.now() - started);
        level++;
        if (level < levels.length) draw();
        else {
          board.replaceChildren(); header.textContent = text.done;
          status.textContent = text.time((times.reduce((sum, time) => sum + time, 0) / 1000).toFixed(1));
          times.forEach((time, i) => {
            const result = document.createElement('li');
            result.textContent = `${text.level(i + 1, text.difficulties[levels[i].difficulty])}: ${(time / 1000).toFixed(1)} s`;
            results.append(result);
          });
          action.textContent = text.again; action.hidden = false; action.focus();
        }
      });
      board.append(button);
    }
    board.children[0].focus();
    started = Date.now();
  }
  action.textContent = text.start;
  action.addEventListener('click', () => { level = 0; times = []; results.replaceChildren(); action.hidden = true; draw(); });
  game.append(header, status, board, results, action); container.append(game); action.hidden = true; draw();
}
