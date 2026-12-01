import { renderConnectFour } from './connect-four.js';

export function renderGingerbread(content, language) {
  const scene = document.createElement('div');
  scene.className = 'gingerbread-scene';
  scene.innerHTML = '<div class="gingerbread-house"><div class="gingerbread-wall front"><div class="gingerbread-gable"></div><span class="gingerbread-window left"></span><span class="gingerbread-window right"></span><span class="gingerbread-door"></span></div><div class="gingerbread-wall back"><div class="gingerbread-gable"></div><span class="gingerbread-window left"></span><span class="gingerbread-window right"></span></div><div class="gingerbread-wall side left-side"><span class="gingerbread-window left"></span><span class="gingerbread-window right"></span></div><div class="gingerbread-wall side right-side"><span class="gingerbread-window left"></span><span class="gingerbread-window right"></span></div><button type="button" class="gingerbread-roof roof-left"></button><button type="button" class="gingerbread-roof roof-right"></button></div>';
  const house = scene.firstElementChild;
  const roof = scene.querySelector('.roof-right');
  const roofs = [scene.querySelector('.roof-left'), roof];
  function decorate(board) {
    for (const side of roofs) {
      side.replaceChildren();
      const decorations = document.createElement('span');
      decorations.className = 'roof-decoration';
      decorations.setAttribute('aria-hidden', 'true');
      for (const row of board) for (const chip of row) {
        const piece = document.createElement('span');
        piece.className = `roof-decoration-chip ${chip || ''}`;
        decorations.append(piece);
      }
      side.append(decorations);
    }
  }
  try {
    const saved = JSON.parse(localStorage.getItem('gingerbread-roof'));
    if (Array.isArray(saved) && saved.length === 6 && saved.every(row => Array.isArray(row) && row.length === 7 && row.every(chip => chip === null || chip === 'red' || chip === 'green'))) decorate(saved);
  } catch {} // Storage can be unavailable or contain invalid data.
  for (const side of roofs) side.setAttribute('aria-label', language === 'de' ? 'Vier gewinnt auf dem Dach spielen' : 'Play Connect Four on the roof');
  let angle = -35;
  function rotate() { house.style.transform = `rotateX(-12deg) rotateY(${angle}deg)`; }
  rotate();
  let startX;
  scene.addEventListener('pointerdown', event => { if (roofs.includes(event.target)) return; startX = event.clientX; scene.setPointerCapture(event.pointerId); });
  scene.addEventListener('pointermove', event => { if (startX === undefined) return; angle += (event.clientX - startX) * .7; startX = event.clientX; rotate(); });
  scene.addEventListener('pointerup', () => { startX = undefined; });
  scene.addEventListener('pointercancel', () => { startX = undefined; });
  const controls = document.createElement('div');
  controls.className = 'gingerbread-controls';
  for (const [direction, symbol] of [[-1, '↶'], [1, '↷']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = symbol;
    button.setAttribute('aria-label', language === 'de' ? (direction < 0 ? 'Nach links drehen' : 'Nach rechts drehen') : (direction < 0 ? 'Rotate left' : 'Rotate right'));
    button.onclick = () => { angle += direction * 30; rotate(); };
    controls.append(button);
  }
  const hint = document.createElement('span');
  hint.textContent = language === 'de' ? 'Ziehen oder drehen' : 'Drag or rotate';
  controls.insertBefore(hint, controls.lastChild);
  const playButton = document.createElement('button');
  playButton.type = 'button';
  playButton.className = 'gingerbread-play';
  playButton.textContent = language === 'de' ? 'Vier gewinnt auf dem Dach spielen' : 'Play Connect Four on the roof';
  content.append(scene, controls, playButton);
  const game = renderConnectFour(content, language, () => {
    game.hidden = true; scene.hidden = false; controls.hidden = false; playButton.hidden = false; playButton.focus();
  }, board => {
    decorate(board);
    try { localStorage.setItem('gingerbread-roof', JSON.stringify(board)); } catch {}
  });
  game.hidden = true;
  const openGame = () => { scene.hidden = true; controls.hidden = true; playButton.hidden = true; game.hidden = false; game.querySelector('.roof-game-column').focus(); };
  for (const side of roofs) side.onclick = openGame;
  playButton.onclick = openGame;
}
