const decorations = [
  ['⭐', 'star', 'Stern'], ['🌟', 'glowing star', 'leuchtender Stern'], ['✨', 'sparkles', 'Funkeln'], ['🎀', 'bow', 'Schleife'],
  ['🔴', 'red bauble', 'rote Kugel'], ['🟠', 'orange bauble', 'orange Kugel'], ['🟡', 'gold bauble', 'goldene Kugel'], ['🔵', 'blue bauble', 'blaue Kugel'],
  ['🟣', 'purple bauble', 'lila Kugel'], ['🟢', 'green bauble', 'grüne Kugel'], ['🔔', 'bell', 'Glocke'], ['🍬', 'candy', 'Bonbon'],
  ['🍭', 'lollipop', 'Lutscher'], ['🍪', 'cookie', 'Keks'], ['🧸', 'teddy bear', 'Teddybär'], ['🎁', 'gift', 'Geschenk'],
  ['❄️', 'snowflake', 'Schneeflocke'], ['☃️', 'snowman', 'Schneemann'], ['🌙', 'moon', 'Mond'], ['🕯️', 'candle', 'Kerze'],
  ['🛷', 'sleigh', 'Schlitten'], ['🏠', 'little house', 'Häuschen'], ['🛎️', 'little bell', 'Glöckchen'], ['🥁', 'drum', 'Trommel'],
  ['💫', 'twinkling star', 'Sternschnuppe'], ['🧣', 'scarf', 'Schal'], ['🧤', 'mittens', 'Handschuhe'], ['🍫', 'chocolate', 'Schokolade'],
  ['🧁', 'cupcake', 'Cupcake'], ['🎶', 'music notes', 'Musiknoten'], ['🔥', 'fire', 'Feuer'], ['🪩', 'disco ball', 'Discokugel'],
  ['🛸', 'flying saucer', 'Ufo'], ['🍕', 'pizza', 'Pizza'], ['🐉', 'dragon', 'Drache'], ['🐱', 'cat', 'Katze'],
  ['🦖', 'dinosaur', 'Dinosaurier'], ['💎', 'gem', 'Edelstein'], ['🌈', 'rainbow', 'Regenbogen'], ['🚀', 'rocket', 'Rakete'],
  ['🦄', 'unicorn', 'Einhorn'], ['🐙', 'octopus', 'Oktopus'], ['🐸', 'frog', 'Frosch'], ['🐼', 'panda', 'Panda'],
  ['🐢', 'turtle', 'Schildkröte'], ['🐝', 'bee', 'Biene'], ['🍄', 'mushroom', 'Pilz'], ['🍩', 'doughnut', 'Donut'],
  ['🍦', 'ice cream', 'Eis'], ['🍉', 'watermelon', 'Wassermelone'], ['🥨', 'pretzel', 'Brezel'], ['🧀', 'cheese', 'Käse'],
  ['🥑', 'avocado', 'Avocado'], ['🌮', 'taco', 'Taco'], ['🍿', 'popcorn', 'Popcorn'], ['🪐', 'planet', 'Planet'],
  ['☄️', 'comet', 'Komet'], ['💥', 'burst', 'Knall'], ['🎲', 'dice', 'Würfel'], ['🎮', 'game controller', 'Spielcontroller'],
  ['🐶', 'dog', 'Hund'], ['🐻', 'bear', 'Bär'], ['🦊', 'fox', 'Fuchs'], ['🐨', 'koala', 'Koala'],
  ['🐯', 'tiger', 'Tiger'], ['🐵', 'monkey', 'Affe'], ['🐰', 'rabbit', 'Hase'], ['🐷', 'pig', 'Schwein'],
  ['🐮', 'cow', 'Kuh'], ['🐠', 'tropical fish', 'Tropenfisch'], ['🦋', 'butterfly', 'Schmetterling'], ['🐞', 'ladybug', 'Marienkäfer'],
  ['🌻', 'sunflower', 'Sonnenblume'], ['🌵', 'cactus', 'Kaktus'], ['🌸', 'cherry blossom', 'Kirschblüte'], ['🌼', 'flower', 'Blume'],
  ['🍍', 'pineapple', 'Ananas'], ['🍓', 'strawberry', 'Erdbeere'], ['🍒', 'cherries', 'Kirschen'], ['🍌', 'banana', 'Banane'],
  ['🍔', 'burger', 'Burger'], ['🍟', 'fries', 'Pommes'], ['🍣', 'sushi', 'Sushi'], ['🥐', 'croissant', 'Croissant'],
  ['🎈', 'balloon', 'Luftballon'], ['🎉', 'party popper', 'Konfettikanone'], ['🎸', 'guitar', 'Gitarre'], ['⚽', 'football', 'Fußball'],
  ['🏆', 'trophy', 'Pokal'], ['🪁', 'kite', 'Drachen']
];
const backgrounds = [
  { en: 'Snowy night', de: 'Verschneite Nacht', sky: ['#172c57', '#526d95'], ground: '#e8f4f5', snow: true },
  { en: 'Winter sunrise', de: 'Wintersonne', sky: ['#df8f80', '#f8d9a7'], ground: '#fff2e7', snow: true },
  { en: 'Cozy room', de: 'Gemütliches Zimmer', sky: ['#7c4740', '#d89c78'], ground: '#805448', snow: false },
  { en: 'Northern lights', de: 'Nordlichter', sky: ['#061934', '#075b69'], ground: '#b7dadb', snow: true }
];

export function renderChristmasTree(content, language) {
  const de = language === 'de';
  const area = document.createElement('div'); area.className = 'tree-maker';
  const canvas = document.createElement('canvas'); canvas.width = 600; canvas.height = 700; canvas.className = 'tree-canvas'; canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', de ? 'Weihnachtsbaum. Pfeiltasten bewegen den Cursor. Eingabe platziert oder verschiebt eine Verzierung, Entfernen löscht sie.' : 'Christmas tree. Arrow keys move the cursor. Enter places or moves a decoration; Delete removes one.');
  const context = canvas.getContext('2d');
  const trash = document.createElement('div'); trash.className = 'tree-trash'; trash.textContent = de ? '🗑️ Hier ablegen zum Entfernen' : '🗑️ Drop here to remove';
  const backgroundControls = document.createElement('div'); backgroundControls.className = 'tree-background-controls';
  const previous = document.createElement('button'); previous.type = 'button'; previous.textContent = '←'; previous.setAttribute('aria-label', de ? 'Vorheriger Hintergrund' : 'Previous background');
  const backgroundName = document.createElement('span'); backgroundName.setAttribute('aria-live', 'polite');
  const next = document.createElement('button'); next.type = 'button'; next.textContent = '→'; next.setAttribute('aria-label', de ? 'Nächster Hintergrund' : 'Next background');
  backgroundControls.append(previous, backgroundName, next);
  const label = document.createElement('p'); label.className = 'tree-palette-label'; label.textContent = de ? 'Wähle deinen Schmuck' : 'Choose your decorations';
  const palette = document.createElement('div'); palette.className = 'tree-palette'; palette.setAttribute('role', 'group'); palette.setAttribute('aria-label', label.textContent);
  const stage = document.createElement('div'); stage.className = 'tree-stage'; stage.append(canvas, trash, backgroundControls);
  const decorationsPanel = document.createElement('div'); decorationsPanel.className = 'tree-decorations'; decorationsPanel.append(label, palette);
  const actions = document.createElement('div'); actions.className = 'tree-actions';
  const undo = document.createElement('button'); undo.type = 'button'; undo.textContent = de ? 'Rückgängig' : 'Undo';
  const download = document.createElement('button'); download.type = 'button'; download.textContent = de ? 'Bild herunterladen' : 'Download image';
  actions.append(undo, download);
  const status = document.createElement('p'); status.className = 'tree-status'; status.setAttribute('role', 'status');
  area.append(stage, decorationsPanel, actions, status); content.append(area);
  let selected = 0, background = 0, cursor = { x: 300, y: 350 }, showCursor = false;
  let placed = [], keyboardGrab = -1, draggedIndex = -1;
  const history = [];
  const buttons = decorations.map(([emoji, en, german], index) => {
    const button = document.createElement('button'); button.type = 'button'; button.textContent = emoji;
    button.setAttribute('aria-label', de ? german : en);
    button.onclick = () => { selected = index; updatePalette(); };
    button.onpointerdown = event => startDrag(event, { emoji, source: button });
    palette.append(button); return button;
  });
  function updatePalette() { buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === selected))); }
  function draw(includeCursor = false) {
    const scene = backgrounds[background];
    const gradient = context.createLinearGradient(0, 0, 0, 700); gradient.addColorStop(0, scene.sky[0]); gradient.addColorStop(1, scene.sky[1]);
    context.fillStyle = gradient; context.fillRect(0, 0, 600, 700);
    if (scene.snow) {
      if (background === 0 || background === 1) {
        context.fillStyle = background === 0 ? '#fff4d1' : '#fff1c6'; context.beginPath(); context.arc(490, 100, background === 0 ? 27 : 43, 0, Math.PI * 2); context.fill();
        context.fillStyle = background === 0 ? '#a6bacb88' : '#eab9a088';
        context.beginPath(); context.moveTo(0, 500); context.lineTo(105, 330); context.lineTo(215, 500); context.lineTo(420, 370); context.lineTo(600, 500); context.lineTo(600, 595); context.lineTo(0, 595); context.fill();
        context.fillStyle = background === 0 ? '#d3e6edaa' : '#fff4e6bb';
        context.beginPath(); context.moveTo(0, 535); context.quadraticCurveTo(105, 485, 200, 535); context.quadraticCurveTo(410, 475, 600, 530); context.lineTo(600, 595); context.lineTo(0, 595); context.fill();
        context.fillStyle = background === 0 ? '#315369' : '#a46d68';
        for (const [x, y, size] of [[35, 510, 43], [105, 535, 35], [525, 520, 48], [580, 535, 32]]) {
          context.beginPath(); context.moveTo(x, y - size); context.lineTo(x - size * .45, y); context.lineTo(x + size * .45, y); context.closePath(); context.fill();
        }
      } else {
        const aurora = context.createLinearGradient(0, 10, 0, 370);
        aurora.addColorStop(0, '#53ffca00'); aurora.addColorStop(.35, '#40ffd49c'); aurora.addColorStop(.7, '#1edab988'); aurora.addColorStop(1, '#11c5af00');
        context.fillStyle = aurora; context.beginPath(); context.moveTo(0, 35); context.bezierCurveTo(140, 0, 155, 235, 310, 140); context.bezierCurveTo(435, 55, 485, 145, 600, 50); context.lineTo(600, 300); context.bezierCurveTo(460, 210, 435, 340, 300, 245); context.bezierCurveTo(130, 345, 120, 125, 0, 210); context.closePath(); context.fill();
        for (let i = 0; i < 9; i++) {
          const ray = context.createLinearGradient(0, 80, 0, 325); ray.addColorStop(0, '#aaffea00'); ray.addColorStop(.45, '#aaffea33'); ray.addColorStop(1, '#aaffea00');
          context.fillStyle = ray; context.beginPath(); context.moveTo(i * 76 - 30, 60); context.lineTo(i * 76 + 5, 75); context.lineTo(i * 76 + 58, 320); context.lineTo(i * 76 + 22, 290); context.closePath(); context.fill();
        }
        context.fillStyle = '#102f40'; context.beginPath(); context.moveTo(0, 515); context.lineTo(100, 452); context.lineTo(188, 515); context.lineTo(460, 440); context.lineTo(600, 510); context.lineTo(600, 595); context.lineTo(0, 595); context.fill();
      }
      context.fillStyle = '#fff';
      for (let i = 0; i < 55; i++) { const x = (i * 137 + 31) % 600, y = (i * 83 + 17) % 560; context.globalAlpha = .35 + (i % 3) * .2; context.beginPath(); context.arc(x, y, 1 + i % 3, 0, Math.PI * 2); context.fill(); }
      context.globalAlpha = 1;
    } else {
      context.fillStyle = '#613d36'; for (let x = 0; x < 600; x += 65) context.fillRect(x, 0, 2, 595);
      context.fillStyle = '#edc38e'; context.fillRect(18, 300, 185, 20);
      context.fillStyle = '#a97459'; context.fillRect(28, 320, 165, 245);
      context.fillStyle = '#38231e'; context.fillRect(46, 370, 129, 180);
      const glow = context.createRadialGradient(110, 530, 5, 110, 530, 95); glow.addColorStop(0, '#ffad3e'); glow.addColorStop(1, '#52281c');
      context.fillStyle = glow; context.fillRect(47, 440, 127, 110);
      context.font = '55px "Apple Color Emoji", "Segoe UI Emoji", sans-serif'; context.textAlign = 'center'; context.fillText('🔥', 110, 520);
      for (const x of [50, 100, 150]) {
        context.fillStyle = '#ba2935'; context.beginPath(); context.moveTo(x - 10, 319); context.lineTo(x + 10, 319); context.lineTo(x + 10, 343); context.quadraticCurveTo(x + 9, 353, x - 2, 353); context.lineTo(x - 17, 353); context.quadraticCurveTo(x - 23, 347, x - 10, 341); context.closePath(); context.fill();
        context.fillStyle = '#fff0da'; context.fillRect(x - 12, 318, 24, 7);
      }
      context.fillStyle = '#f5d2a5'; context.fillRect(438, 65, 115, 155); context.fillStyle = '#68849a'; context.fillRect(449, 76, 93, 133);
      context.fillStyle = '#f5d2a5'; context.fillRect(491, 76, 9, 133); context.fillRect(449, 137, 93, 9);
    }
    context.fillStyle = scene.ground; context.fillRect(0, 595, 600, 105);
    const shadow = context.createRadialGradient(300, 635, 5, 300, 635, 190);
    shadow.addColorStop(0, '#122b2580'); shadow.addColorStop(1, '#122b2500'); context.fillStyle = shadow; context.fillRect(105, 595, 390, 85);
    const trunk = context.createLinearGradient(270, 0, 330, 0); trunk.addColorStop(0, '#89553b'); trunk.addColorStop(.5, '#c58b63'); trunk.addColorStop(1, '#86543b');
    context.fillStyle = trunk; context.fillRect(274, 515, 52, 125);
    for (const [top, bottom, width, light, dark] of [[355, 585, 250, '#52ad62', '#2d8052'], [260, 500, 213, '#5bb76a', '#338b59'], [165, 405, 165, '#67c277', '#3c9762'], [65, 300, 112, '#75cc83', '#49a46e']]) {
      const foliage = context.createLinearGradient(0, top, 0, bottom + 20);
      foliage.addColorStop(0, light); foliage.addColorStop(.75, light); foliage.addColorStop(1, dark);
      context.beginPath(); context.moveTo(300, top + 8);
      context.quadraticCurveTo(298, top + 8, 293, top + 20);
      context.bezierCurveTo(300 - width * .18, top + 75, 300 - width * .56, bottom - 45, 300 - width + 8, bottom - 24);
      context.quadraticCurveTo(300 - width - 2, bottom - 18, 300 - width + 8, bottom - 12);
      context.quadraticCurveTo(300 - width * .82, bottom + 8, 300 - width * .6, bottom - 5);
      context.quadraticCurveTo(300 - width * .42, bottom + 25, 300 - width * .22, bottom + 4);
      context.quadraticCurveTo(300, bottom + 32, 300 + width * .22, bottom + 4);
      context.quadraticCurveTo(300 + width * .42, bottom + 25, 300 + width * .6, bottom - 5);
      context.quadraticCurveTo(300 + width * .82, bottom + 8, 300 + width - 8, bottom - 12);
      context.quadraticCurveTo(300 + width + 2, bottom - 18, 300 + width - 8, bottom - 24);
      context.bezierCurveTo(300 + width * .56, bottom - 45, 300 + width * .18, top + 75, 307, top + 20);
      context.quadraticCurveTo(302, top + 8, 300, top + 8);
      context.closePath(); context.fillStyle = foliage; context.fill();
      context.strokeStyle = '#267650aa'; context.lineWidth = 3; context.lineJoin = 'round'; context.stroke();
      context.strokeStyle = '#e1f9c855'; context.lineWidth = 2;
      for (const side of [-1, 1]) for (let i = 1; i <= 2; i++) {
        const y = top + (bottom - top) * (.5 + i * .15), length = width * (.12 + i * .13);
        context.beginPath(); context.moveTo(300 + side * 14, y - 15); context.quadraticCurveTo(300 + side * length * .5, y + 4, 300 + side * length, y); context.stroke();
      }
    }
    context.textAlign = 'center'; context.textBaseline = 'middle'; context.font = '52px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    placed.forEach((item, index) => { if (index !== draggedIndex) context.fillText(item.emoji, item.x, item.y); });
    if (includeCursor) { context.beginPath(); context.arc(cursor.x, cursor.y, 22, 0, Math.PI * 2); context.strokeStyle = '#fff'; context.lineWidth = 3; context.stroke(); }
    backgroundName.textContent = scene[de ? 'de' : 'en']; undo.disabled = history.length === 0;
  }
  function save() { history.push(placed.map(item => ({ ...item }))); }
  function point(event) { const rect = canvas.getBoundingClientRect(); return { x: (event.clientX - rect.left) * 600 / rect.width, y: (event.clientY - rect.top) * 700 / rect.height }; }
  function hit(x, y) { for (let i = placed.length - 1; i >= 0; i--) if (Math.hypot(placed[i].x - x, placed[i].y - y) < 32) return i; return -1; }
  function contains(rect, x, y) { return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom; }
  function startDrag(event, drag) {
    if (event.button !== 0) return;
    event.preventDefault(); drag.source.setPointerCapture(event.pointerId);
    const dialog = area.closest('dialog');
    const ghost = document.createElement('span'); ghost.className = 'tree-drag-ghost'; ghost.textContent = drag.emoji; ghost.setAttribute('aria-hidden', 'true'); (dialog || document.body).append(ghost);
    draggedIndex = drag.index ?? -1; if (draggedIndex !== -1) draw();
    let pointerY = event.clientY, scrollFrame;
    const scroll = () => {
      if (!dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (pointerY < rect.top + 55) dialog.scrollTop -= 12;
      else if (pointerY > rect.bottom - 55) dialog.scrollTop += 12;
      scrollFrame = requestAnimationFrame(scroll);
    };
    const move = e => { pointerY = e.clientY; ghost.style.left = `${e.clientX - (drag.offsetX || 0)}px`; ghost.style.top = `${e.clientY - (drag.offsetY || 0)}px`; trash.classList.toggle('is-over', contains(trash.getBoundingClientRect(), e.clientX, e.clientY)); };
    const finish = (e, cancelled = false) => {
      drag.source.removeEventListener('pointermove', move); drag.source.removeEventListener('pointerup', end); drag.source.removeEventListener('pointercancel', cancel);
      cancelAnimationFrame(scrollFrame); ghost.remove(); trash.classList.remove('is-over'); draggedIndex = -1;
      if (cancelled) { draw(); return; }
      if (drag.index !== undefined && contains(trash.getBoundingClientRect(), e.clientX, e.clientY)) { save(); placed.splice(drag.index, 1); status.textContent = de ? 'Verzierung entfernt.' : 'Decoration removed.'; }
      else if (contains(canvas.getBoundingClientRect(), e.clientX, e.clientY)) {
        const { x, y } = point({ clientX: e.clientX - (drag.offsetX || 0), clientY: e.clientY - (drag.offsetY || 0) }); save();
        if (drag.index === undefined) placed.push({ emoji: drag.emoji, x, y }); else Object.assign(placed[drag.index], { x, y });
        status.textContent = de ? 'Verzierung platziert.' : 'Decoration placed.';
      }
      draw();
    };
    const end = e => finish(e), cancel = e => finish(e, true);
    drag.source.addEventListener('pointermove', move); drag.source.addEventListener('pointerup', end); drag.source.addEventListener('pointercancel', cancel);
    move(event); scrollFrame = requestAnimationFrame(scroll);
  }
  previous.onclick = () => { background = (background + backgrounds.length - 1) % backgrounds.length; draw(showCursor); };
  next.onclick = () => { background = (background + 1) % backgrounds.length; draw(showCursor); };
  canvas.onpointerdown = event => { const { x, y } = point(event); const index = hit(x, y); if (index !== -1) { const rect = canvas.getBoundingClientRect(); startDrag(event, { emoji: placed[index].emoji, index, source: canvas, offsetX: (x - placed[index].x) * rect.width / 600, offsetY: (y - placed[index].y) * rect.height / 700 }); } };
  canvas.onkeydown = event => {
    const directions = { ArrowLeft: [-25, 0], ArrowRight: [25, 0], ArrowUp: [0, -25], ArrowDown: [0, 25] };
    if (directions[event.key]) { event.preventDefault(); const [x, y] = directions[event.key]; cursor.x = Math.max(25, Math.min(575, cursor.x + x)); cursor.y = Math.max(25, Math.min(675, cursor.y + y)); showCursor = true; draw(true); }
    else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault(); showCursor = true;
      if (keyboardGrab !== -1) { save(); Object.assign(placed[keyboardGrab], cursor); keyboardGrab = -1; status.textContent = de ? 'Verzierung verschoben.' : 'Decoration moved.'; }
      else { const index = hit(cursor.x, cursor.y); if (index !== -1) { keyboardGrab = index; status.textContent = de ? 'Verzierung aufgenommen. Mit den Pfeiltasten verschieben und mit Eingabe ablegen.' : 'Decoration picked up. Use arrow keys and Enter to move it.'; } else { save(); placed.push({ emoji: decorations[selected][0], ...cursor }); status.textContent = de ? 'Verzierung platziert.' : 'Decoration placed.'; } }
      draw(true);
    } else if (event.key === 'Delete' || event.key === 'Backspace') { const index = keyboardGrab !== -1 ? keyboardGrab : hit(cursor.x, cursor.y); if (index !== -1) { event.preventDefault(); save(); placed.splice(index, 1); keyboardGrab = -1; status.textContent = de ? 'Verzierung entfernt.' : 'Decoration removed.'; draw(true); } }
  };
  canvas.onblur = () => { showCursor = false; draw(); };
  undo.onclick = () => { if (!history.length) return; placed = history.pop(); keyboardGrab = -1; status.textContent = de ? 'Letzte Änderung rückgängig gemacht.' : 'Last change undone.'; draw(showCursor); };
  download.onclick = () => { draw(); const link = document.createElement('a'); link.download = 'christmas-tree.png'; link.href = canvas.toDataURL('image/png'); link.click(); draw(showCursor); };
  updatePalette(); draw();
}
