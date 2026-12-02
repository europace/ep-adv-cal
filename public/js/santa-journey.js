import { santaLetters } from './santa-letters.js?v=3';

export function renderSantaJourney(content, entries, language, title, intro) {
  let index = 0;
  const journey = document.createElement('section');
  journey.className = 'santa-journey';
  const card = document.createElement('article');
  card.className = 'santa-card';
  card.setAttribute('aria-live', 'polite');
  const nav = document.createElement('div');
  nav.className = 'santa-nav';
  const previous = document.createElement('button');
  const next = document.createElement('button');
  const count = document.createElement('span');
  previous.type = next.type = 'button';
  previous.textContent = language === 'de' ? '← Zurück' : '← Previous';
  next.textContent = language === 'de' ? 'Weiter →' : 'Next →';
  nav.append(previous, count, next);
  journey.append(card, nav);
  content.append(journey);
  function show() {
    const isLetter = index >= entries.length;
    if (title) title.textContent = isLetter ? (language === 'de' ? 'Kinderbriefe' : 'Children’s letters') : (language === 'de' ? 'So erreichst du den Weihnachtsmann' : 'How to reach Santa');
    if (intro) intro.hidden = isLetter;
    const letterIndex = index - entries.length;
    const letter = isLetter ? santaLetters[letterIndex] : null;
    const entry = isLetter ? {
      image: letter.image,
      alt: language === 'de' ? `Brief an den Weihnachtsmann ${letterIndex + 1}` : `Letter to Santa ${letterIndex + 1}`,
      place: language === 'de' ? 'BRIEFE AN DEN WEIHNACHTSMANN' : 'LETTERS TO SANTA',
      name: language === 'de' ? `Brief ${letterIndex + 1}` : `Letter ${letterIndex + 1}`,
      text: letter[language]
    } : entries[index];
    card.replaceChildren();
    const images = document.createElement('div');
    images.className = 'santa-images' + (entry.secondImage ? ' santa-images-pair' : '');
    for (const [src, alt] of [[entry.image, entry.alt], ...(entry.secondImage ? [[entry.secondImage, entry.secondAlt]] : [])]) {
      const link = document.createElement('a');
      link.href = src; link.target = '_blank'; link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', `${language === 'de' ? 'Bild in voller Größe öffnen' : 'Open full-size image'}: ${alt}`);
      const image = document.createElement('img');
      image.src = src; image.alt = alt; link.append(image); images.append(link);
    }
    const body = document.createElement('div'); body.className = 'santa-card-body';
    const place = document.createElement('div'); place.className = 'santa-place'; place.textContent = entry.place;
    const heading = document.createElement('h3'); heading.textContent = entry.name;
    const text = document.createElement('p'); text.textContent = entry.text; if (isLetter) text.className = 'santa-letter-text';
    body.append(place, heading, text);
    if (entry.address) { const address = document.createElement('p'); address.className = 'santa-address'; address.textContent = entry.address; body.append(address); }
    if (entry.link) { const link = document.createElement('a'); link.href = entry.link; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = language === 'de' ? 'Mehr erfahren ↗' : 'Find out more ↗'; body.append(link); }
    card.append(images, body);
    count.textContent = isLetter ? `${letterIndex + 1} / ${santaLetters.length}` : `${index + 1} / ${entries.length}`;
    previous.disabled = index === 0; next.disabled = index === entries.length + santaLetters.length - 1;
  }
  previous.onclick = () => { if (index > 0) { index--; show(); } };
  next.onclick = () => { if (index < entries.length + santaLetters.length - 1) { index++; show(); } };
  let startX, startY;
  card.addEventListener('touchstart', event => { startX = event.changedTouches[0].clientX; startY = event.changedTouches[0].clientY; }, {passive:true});
  card.addEventListener('touchend', event => {
    const dx = event.changedTouches[0].clientX - startX;
    const dy = event.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) next.onclick(); else previous.onclick(); }
  }, {passive:true});
  show();
}
