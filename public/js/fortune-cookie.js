import { fortunes } from './fortunes.js';

export function renderFortune(content, language) {
  const area = document.createElement('div');
  area.className = 'fortune-cookie';
  const cookie = document.createElement('button');
  cookie.type = 'button';
  cookie.className = 'fortune-cookie-image';
  cookie.setAttribute('aria-label', language === 'de' ? 'Glückskeks öffnen' : 'Open fortune cookie');
  const hint = document.createElement('p');
  hint.className = 'fortune-hint';
  hint.textContent = language === 'de' ? 'Tippe auf den Keks, um ihn zu öffnen' : 'Tap the cookie to crack it open';
  const paper = document.createElement('div');
  paper.className = 'fortune-paper';
  paper.setAttribute('role', 'status');
  paper.hidden = true;
  const fortuneText = document.createElement('span');
  fortuneText.className = 'fortune-text';
  const left = document.createElement('span');
  left.className = 'fortune-fold fortune-fold-left';
  left.setAttribute('aria-hidden', 'true');
  const right = document.createElement('span');
  right.className = 'fortune-fold fortune-fold-right';
  right.setAttribute('aria-hidden', 'true');
  paper.append(right, left, fortuneText);
  area.append(cookie, hint, paper);
  content.append(area);

  cookie.addEventListener('click', () => {
    cookie.disabled = true;
    hint.hidden = true;
    const list = fortunes[language];
    const fortune = list[Math.floor(Math.random() * list.length)];
    const frames = ['100% 0%', '0% 100%', '50% 100%', '100% 100%'];
    const reveal = () => {
      cookie.style.backgroundPosition = frames[frames.length - 1];
      fortuneText.textContent = fortune;
      paper.hidden = false;
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      reveal();
    } else {
      frames.forEach((position, i) => setTimeout(() => {
        cookie.style.backgroundPosition = position;
        if (i === frames.length - 1) reveal();
      }, i * 220));
    }
  }, { once: true });
}
