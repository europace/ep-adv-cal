export function dropChip(board, column, chip) {
  for (let row = 5; row >= 0; row--) {
    if (!board[row][column]) { board[row][column] = chip; return row; }
  }
  return -1;
}

export function hasFour(board, row, column, chip) {
  return [[0, 1], [1, 0], [1, 1], [1, -1]].some(([dr, dc]) => {
    let count = 1;
    for (const direction of [-1, 1]) {
      let r = row + dr * direction, c = column + dc * direction;
      while (r >= 0 && r < 6 && c >= 0 && c < 7 && board[r][c] === chip) {
        count++; r += dr * direction; c += dc * direction;
      }
    }
    return count >= 4;
  });
}

export function chooseBotColumn(board, depth = 1) {
  const order = [3, 2, 4, 1, 5, 0, 6];
  function evaluate() {
    let score = 0;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
      for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
        const endRow = r + dr * 3, endCol = c + dc * 3;
        if (endRow >= 6 || endCol < 0 || endCol >= 7) continue;
        let green = 0, red = 0;
        for (let i = 0; i < 4; i++) {
          const chip = board[r + dr * i][c + dc * i];
          if (chip === 'green') green++;
          else if (chip === 'red') red++;
        }
        if (!red) score += [0, 1, 6, 30, 0][green];
        if (!green) score -= [0, 1, 6, 30, 0][red];
      }
    }
    return score;
  }
  function search(depth, greenTurn, alpha, beta) {
    const available = order.filter(column => !board[0][column]);
    if (!available.length) return 0;
    if (!depth) return evaluate();
    let best = greenTurn ? -Infinity : Infinity;
    const chip = greenTurn ? 'green' : 'red';
    for (const column of available) {
      const row = dropChip(board, column, chip);
      const score = hasFour(board, row, column, chip)
        ? (greenTurn ? 1 : -1) * (1000000 + depth)
        : search(depth - 1, !greenTurn, alpha, beta);
      board[row][column] = null;
      if (greenTurn) { best = Math.max(best, score); alpha = Math.max(alpha, best); }
      else { best = Math.min(best, score); beta = Math.min(beta, best); }
      if (alpha >= beta) break;
    }
    return best;
  }
  let bestColumn, bestScore = -Infinity;
  for (const column of order.filter(c => !board[0][c])) {
    const row = dropChip(board, column, 'green');
    const score = hasFour(board, row, column, 'green') ? 1000000 + depth : search(depth - 1, false, -Infinity, Infinity);
    board[row][column] = null;
    if (score > bestScore) { bestScore = score; bestColumn = column; }
  }
  return bestColumn;
}

export function renderConnectFour(content, language, back, onComplete = () => {}) {
  const de = language === 'de';
  const area = document.createElement('div');
  area.className = 'roof-game';
  const status = document.createElement('p');
  status.className = 'roof-game-status';
  status.setAttribute('role', 'status');
  const boardElement = document.createElement('div');
  boardElement.className = 'roof-game-board';
  const controls = document.createElement('div');
  controls.className = 'roof-game-controls';
  const opponents = document.createElement('fieldset');
  opponents.className = 'ttt-levels';
  const legend = document.createElement('legend');
  legend.textContent = de ? 'Wähle deinen Gegner' : 'Choose your opponent';
  opponents.append(legend);
  let depth = 1;
  for (const [value, name, level, image] of [
    [1, de ? 'Wichtel' : 'Elf', de ? 'Level 1 · Leicht' : 'Level 1 · Easy', 'assets/images/elf-avatar.svg'],
    [4, de ? 'Weihnachtsmann' : 'Santa', de ? 'Level 2 · Schwer' : 'Level 2 · Hard', 'assets/images/santa-avatar.svg']
  ]) {
    const option = document.createElement('label'); option.className = 'ttt-level';
    const input = document.createElement('input'); input.type = 'radio'; input.name = 'connect-four-opponent'; input.value = value; input.checked = value === 1;
    input.onchange = () => { depth = value; };
    const portrait = document.createElement('img'); portrait.src = image; portrait.alt = '';
    const info = document.createElement('span');
    const title = document.createElement('strong'); title.textContent = name;
    const subtitle = document.createElement('small'); subtitle.textContent = level;
    info.append(title, subtitle); option.append(input, portrait, info); opponents.append(option);
  }
  const backButton = document.createElement('button');
  backButton.type = 'button';
  backButton.textContent = de ? '← Zurück zum Haus' : '← Back to the house';
  backButton.onclick = back;
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.textContent = de ? 'Neues Spiel' : 'New game';
  controls.append(backButton, reset);
  area.append(opponents, status, boardElement, controls);
  content.append(area);
  let board, finished, busy, message, timer;
  const opponentName = () => depth === 1 ? (de ? 'Der Wichtel' : 'The elf') : (de ? 'Der Weihnachtsmann' : 'Santa');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw(drop) {
    status.textContent = message;
    boardElement.replaceChildren();
    for (let column = 0; column < 7; column++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'roof-game-column';
      button.disabled = finished || busy || !!board[0][column];
      const chips = board.map(row => row[column] === 'red' ? (de ? 'Rot' : 'red') : row[column] === 'green' ? (de ? 'Grün' : 'green') : (de ? 'leer' : 'empty'));
      button.setAttribute('aria-label', `${de ? 'Spalte' : 'Column'} ${column + 1}: ${chips.join(', ')}`);
      for (let row = 0; row < 6; row++) {
        const cell = document.createElement('span');
        cell.className = `roof-game-cell ${board[row][column] || ''}${drop && drop.row === row && drop.column === column ? ' dropping' : ''}`;
        if (drop && drop.row === row && drop.column === column) cell.style.setProperty('--fall', `calc(-${(row + 1) * 100}% - ${(row + 1) * 5}px)`);
        cell.setAttribute('aria-hidden', 'true');
        button.append(cell);
      }
      button.onclick = () => play(column);
      boardElement.append(button);
    }
  }
  function move(column, chip) {
    const row = dropChip(board, column, chip);
    if (row < 0) return;
    busy = true;
    message = chip === 'red' ? (de ? `${opponentName()} ist am Zug …` : `${opponentName()} is thinking…`) : (de ? `${opponentName()} setzt …` : `${opponentName()} is dropping a chip…`);
    draw({ row, column });
    timer = setTimeout(() => {
      if (hasFour(board, row, column, chip)) {
        finished = true;
        message = chip === 'red' ? (de ? 'Du hast gewonnen! 🔴' : 'You win! 🔴') : (de ? `${opponentName()} gewinnt! 🟢` : `${opponentName()} wins! 🟢`);
      } else if (board[0].every(Boolean)) {
        finished = true;
        message = de ? 'Unentschieden!' : 'It’s a draw!';
      }
      if (finished) {
        busy = false;
        onComplete(board.map(line => [...line]));
        draw();
      } else if (chip === 'red') {
        draw();
        timer = setTimeout(() => {
          move(chooseBotColumn(board, depth), 'green');
        }, 650);
      } else {
        busy = false;
        message = de ? 'Du bist Rot. Wähle eine Spalte.' : 'You are red. Choose a column.';
        draw();
      }
    }, reducedMotion ? 0 : 500);
  }
  function play(column) {
    if (finished || busy) return;
    move(column, 'red');
    reset.focus();
  }
  reset.onclick = () => {
    clearTimeout(timer);
    board = Array.from({ length: 6 }, () => Array(7).fill(null));
    finished = false;
    busy = false;
    message = de ? 'Du bist Rot, der Bot ist Grün. Wähle eine Spalte.' : 'You are red, the bot is green. Choose a column.';
    draw();
  };
  reset.onclick();
  return area;
}
