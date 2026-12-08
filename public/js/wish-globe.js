export function renderWishGlobe(content, language, title, intro) {
  const de = language === 'de';
  const root = document.createElement('section'); root.className = 'wish-experience';
  const photo = document.createElement('img'); photo.className = 'wish-photo'; photo.src = 'assets/images/day-16-wish-tree.png';
  photo.alt = de ? 'Ein handgeschriebener Wunsch hängt an einem beleuchteten Wunschbaum.' : 'A handwritten wish hangs on a glowing wish tree.';
  const next = document.createElement('button'); next.type = 'button'; next.className = 'wish-button'; next.textContent = de ? 'Weiter zur Schneekugel ✨' : 'Continue to the snow globe ✨';
  root.append(photo, next); content.append(root);
  next.onclick = () => {
    title.textContent = de ? 'Ein Wunsch für dich' : 'A wish for you';
    intro.textContent = de ? 'Nimm dir einen Moment und denke dir einen Wunsch. Behalte ihn für dich und schüttle die Schneekugel.' : 'Take a moment and make a wish in your head. Keep it close to your heart, then shake the snow globe.';
    const stage = document.createElement('div'); stage.className = 'wish-stage';
    const globe = document.createElement('div'); globe.className = 'wish-globe'; globe.setAttribute('role', 'img'); globe.setAttribute('aria-label', de ? 'Schneekugel mit einem beleuchteten Haus und Weihnachtsbäumen in einer Winterlandschaft' : 'Snow globe with a glowing cottage and Christmas trees in a winter landscape');
    const scene = document.createElement('img'); scene.src = 'assets/images/day-16-globe.svg?v=2'; scene.alt = '';
    const snow = document.createElement('div'); snow.className = 'wish-snow'; snow.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 160; i++) {
      const flake = document.createElement('span'); flake.className = 'wish-flake';
      flake.style.setProperty('--x', `${5 + (i * 47 % 90)}%`); flake.style.setProperty('--y', `${7 + (i * 73 % 78)}%`);
      flake.style.setProperty('--drift', `${(i % 2 ? 1 : -1) * (45 + i % 7 * 17)}px`); flake.style.setProperty('--delay', `${(i % 19) * .035}s`);
      flake.style.setProperty('--duration', `${2.2 + (i % 9) * .18}s`); flake.style.setProperty('--size', `${2 + i % 5}px`); snow.append(flake);
    }
    const magic = ['✨', '⭐', '💫', '❄️', '🌟', '💖', '✨', '🎄', '⭐', '🎁', '💫', '❄️'];
    magic.forEach((emoji, i) => {
      const sparkle = document.createElement('span'); sparkle.className = 'wish-magic'; sparkle.textContent = emoji;
      sparkle.style.setProperty('--x', `${22 + (i * 31 % 58)}%`); sparkle.style.setProperty('--y', `${20 + (i * 43 % 55)}%`);
      sparkle.style.setProperty('--delay', `${.25 + (i % 6) * .4}s`); sparkle.style.setProperty('--drift', `${(i % 2 ? 1 : -1) * (25 + i % 4 * 12)}px`);
      snow.append(sparkle);
    });
    const blessing = document.createElement('div'); blessing.className = 'wish-blessing'; blessing.setAttribute('aria-hidden', 'true');
    blessing.textContent = de ? 'Möge dein Wunsch in Erfüllung gehen' : 'May your wish come true';
    globe.append(scene, snow, blessing);
    const base = document.createElement('div'); base.className = 'wish-base'; base.innerHTML = '<span>✦ &nbsp; ✧ &nbsp; ✦</span>';
    stage.append(globe, base);
    const shake = document.createElement('button'); shake.type = 'button'; shake.className = 'wish-button'; shake.textContent = de ? 'Schneekugel schütteln ✨' : 'Shake the snow globe ✨';
    const message = document.createElement('p'); message.className = 'wish-message'; message.setAttribute('role', 'status');
    const sound = document.createElement('audio'); sound.src = 'assets/audio/wish-chime.wav?v=2'; sound.preload = 'auto'; sound.volume = .55;
    root.closest('dialog')?.addEventListener('close', () => { sound.pause(); sound.currentTime = 0; }, {once: true});
    shake.onclick = () => {
      stage.classList.remove('is-shaking'); snow.classList.remove('is-swirling');
      void stage.offsetWidth;
      stage.classList.add('is-shaking'); snow.classList.add('is-swirling');
      sound.currentTime = 0; sound.play().catch(() => {});
      message.textContent = blessing.textContent;
      shake.textContent = de ? 'Noch einmal schütteln ✨' : 'Shake again ✨';
    };
    root.replaceChildren(stage, shake, message, sound); shake.focus();
  };
}
