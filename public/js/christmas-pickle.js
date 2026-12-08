// Door 20: hide one Christmas pickle among emoji ornaments placed on the tree in the photo.
// Positions are percentages of the square photo, so they line up at any width.

// There is no pickle emoji; the cucumber is the closest. Green look-alikes make it blend in.
export const pickle = '🥒';
const ornaments = ['⭐','🌟','✨','🎀','🔴','🟠','🟡','🔵','🟣','🟢','🔔','🎁','🧸','🍪','🍬','🍭','🧁','🍫','❄️','☃️','🌙','🕯️','🛷','🏠','💫','🧣','🧤','🎶','🪩','🛸','🐱','🦖','💎','🌈','🚀','🦄','🐙','🐸','🐼','🐝','🍄','🍩','🍦','🍉','🥨','🥑','🍿','🪐','🎈','🎉','🎸','⚽','🏆','🪁','🌻','🍓','🍒','🍌','🍍','🐢','🍏','🥝','🥦','🦎','🥬'];

// Rough triangle over the photo's tree, kept slightly inside its edges (percent of the photo).
function inTree(x, y) {
  return y > 12 && y < 80 && Math.abs(x - 50) < (y - 9) * 35 / 75 * 0.9;
}

export function layoutOrnaments(random = Math.random) {
  const randomSpot = () => ({ x: 15 + random() * 70, y: 10 + random() * 75 });
  const spots = [];
  let spacing = 2.4;
  const place = () => {
    let spot = null;
    while (!spot) {
      for (let attempt = 0; attempt < 300 && !spot; attempt++) {
        const candidate = randomSpot();
        if (inTree(candidate.x, candidate.y) && spots.every(s => Math.hypot(s.x - candidate.x, s.y - candidate.y) >= spacing)) spot = candidate;
      }
      if (!spot) spacing = Math.max(0, spacing - .3); // crowded: let the emojis sit a little closer
    }
    spots.push(spot);
    return spot;
  };
  const items = Array.from({ length: 359 }, (_, i) => ({ ...place(), emoji: ornaments[i % ornaments.length], pickle: false }));

  // The cucumber goes on the most crowded of 200 random spots, so it hides among the most emojis.
  let best = null, most = -1;
  for (let i = 0; i < 200; i++) {
    const candidate = randomSpot();
    if (!inTree(candidate.x, candidate.y)) continue;
    const crowd = spots.filter(s => Math.hypot(s.x - candidate.x, s.y - candidate.y) < 4).length;
    if (crowd > most) { most = crowd; best = candidate; }
  }
  return [...items, { ...best, emoji: pickle, pickle: true }]; // last, so it is drawn on top and never covered
}

export function renderChristmasPickle(content, language) {
  const de = language === 'de';
  const start = de ? 'Finde die versteckte Weihnachtsgurke zwischen dem Schmuck.' : 'Find the hidden Christmas pickle among the ornaments.';

  const status = document.createElement('p'); status.className = 'hunt-status'; status.setAttribute('role', 'status');
  const reset = document.createElement('button'); reset.type = 'button'; reset.className = 'hunt-reset';
  reset.textContent = de ? 'Neue Gurke verstecken' : 'Hide a new pickle';
  const controls = document.createElement('div'); controls.className = 'hunt-controls';
  controls.append(status, reset);

  const scroll = document.createElement('div'); scroll.className = 'hunt-scroll'; scroll.tabIndex = 0;
  const scene = document.createElement('div'); scene.className = 'hunt-scene';
  const photo = document.createElement('img'); photo.className = 'hunt-background';
  photo.src = 'assets/images/door-20-pickle-tree.jpg';
  photo.alt = de ? 'Ein geschmückter Weihnachtsbaum in einem gemütlichen Wohnzimmer mit Kamin und Geschenken.' : 'A decorated Christmas tree in a cosy living room with a fireplace and presents.';
  scene.append(photo);
  scroll.append(scene);
  content.append(controls, scroll);

  function celebrate() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const emojis = ['✨', '⭐', '🌟', '🎉', '❄️', '🎄', '🎁', '🥳', '💫', '🥒', '🍀'];
    for (let k = 0; k < 140; k++) {
      const piece = document.createElement('span');
      piece.className = 'hunt-confetti'; piece.setAttribute('aria-hidden', 'true');
      piece.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      piece.style.left = Math.random() * 96 + '%'; piece.style.top = Math.random() * 95 + '%';
      piece.style.setProperty('--drift', Math.random() * 160 - 80 + 'px');
      piece.style.setProperty('--spin', Math.random() * 720 - 360 + 'deg');
      scene.append(piece);
    }
  }

  function build() {
    scene.querySelectorAll('.pickle-ornament, .hunt-confetti').forEach(node => node.remove());
    status.textContent = start;
    let found = false, attempts = 0;
    layoutOrnaments().forEach((item, index) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'pickle-ornament';
      button.style.left = item.x + '%'; button.style.top = item.y + '%';
      button.textContent = item.emoji;
      button.setAttribute('aria-label', (de ? 'Schmuck ' : 'Ornament ') + (index + 1)); // the label must not reveal the pickle
      button.onclick = () => {
        if (found || button.disabled) return;
        if (item.pickle) {
          found = true;
          button.classList.add('found');
          status.textContent = de ? 'Du hast die Weihnachtsgurke gefunden! Viel Glück für das kommende Jahr 🍀' : 'You found the Christmas pickle! Good luck for the year ahead 🍀';
          celebrate();
        } else {
          attempts++;
          button.disabled = true;
          status.textContent = (de ? 'Nur ein Schmuckstück. Suche weiter! Versuche: ' : 'Just a decoration. Keep looking! Attempts: ') + attempts;
        }
      };
      scene.append(button);
    });
  }

  reset.onclick = build;
  build();
}
