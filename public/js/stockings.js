export function stockingGifts(random = Math.random) {
  const mystery = ['gold', 'nicholas', 'toothpaste', 'nuts', 'orange'];
  for (let i = mystery.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [mystery[i], mystery[j]] = [mystery[j], mystery[i]];
  }
  return [mystery[0], mystery[1], 'coins', mystery[2], mystery[3]];
}

let choice = null;
let stage = 'choice';
let gifts = [];

export function renderStockings(content, language) {
  const de = language === 'de';
  const labels = de
    ? {coins:'Schokoladentaler', gold:'Goldener Nikolaus', nicholas:'Schoko-Nikolaus', orange:'Mandarinen', nuts:'Nüsse', toothpaste:'Zahnpasta', money:'1.000.000 $', car:'Auto', house:'Haus', island:'Insel'}
    : {coins:'Chocolate coins', gold:'Golden Nicholas', nicholas:'Chocolate Nicholas', orange:'Mandarins', nuts:'Nuts', toothpaste:'Toothpaste', money:'$1,000,000', car:'Car', house:'House', island:'Island'};
  const icons = {coins:'🪙', gold:'🌟', nicholas:'🎅', orange:'🍊', nuts:'🌰', toothpaste:'🪥', money:'💸', car:'🚗', house:'🏠', island:'🏝️'};
  const scene = document.createElement('div');
  scene.className = 'stocking-scene';
  scene.innerHTML = '<div class="stocking-garland" aria-hidden="true">✦　🌲　✦　🌲　✦</div><div class="mantel" aria-hidden="true"></div><div class="stocking-row"></div><div class="fireplace" aria-hidden="true"><div class="fireplace-opening"><div class="fire-glow"></div><div class="flames">🔥</div><div class="logs">🪵</div></div></div><div class="hearth" aria-hidden="true"></div>';
  const row = scene.querySelector('.stocking-row');
  const status = document.createElement('p');
  status.className = 'stocking-status';
  status.setAttribute('role', 'status');
  const giftsDisplay = document.createElement('div'); giftsDisplay.className = 'stocking-gifts';
  const controls = document.createElement('div');
  controls.className = 'stocking-controls';
  content.append(scene, status, giftsDisplay, controls);
  function render() {
    row.replaceChildren(); controls.replaceChildren(); giftsDisplay.replaceChildren();
    const remaining = ['money', choice?.gift === 'gold' ? 'island' : 'gold', 'car', 'house'];
    let other = 0;
    for (let i = 0; i < 5; i++) {
      const gift = choice && i === choice.index ? choice.gift : stage === 'joke' ? remaining[other++] : stage === 'truth' ? gifts[i] : null;
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'stocking stocking-' + i;
      button.disabled = !!choice;
      button.setAttribute('aria-label', (de ? `Strumpf ${i + 1}` : `Stocking ${i + 1}`) + (i === 2 ? (de ? ', Münzen schauen heraus' : ', coins peeking out') : '') + (gift ? `: ${labels[gift]}` : ''));
      button.innerHTML = `${i === 2 && !gift ? '<span class="peeking-coins" aria-hidden="true"><i></i><i></i></span>' : ''}<svg viewBox="0 0 90 125" aria-hidden="true"><path class="sock-body" d="M25 18h48v62c0 22-15 36-38 36H19C4 116 1 96 15 90l10-5z"/><path class="sock-heel" d="M25 71c16 1 20 13 12 23-5 7-17 10-29 9 0-6 3-11 7-13l10-5z"/><path class="sock-toe" d="M8 103c10 0 20 4 24 13H19c-7 0-11-5-11-13z"/><rect class="sock-cuff" x="20" y="9" width="58" height="22" rx="7"/><path class="sock-detail" d="M33 48h31M33 55h31"/></svg>`;
      button.onclick = () => { gifts = stockingGifts(); choice = {index:i, gift:gifts[i]}; render(); };
      row.append(button);
      if (gift) {
        const card = document.createElement('div'); card.className = 'gift-card';
        const art = document.createElement('span'); art.className = 'gift-art'; art.setAttribute('aria-hidden', 'true');
        if (['coins', 'gold', 'nicholas'].includes(gift)) { const img = document.createElement('img'); img.src = `assets/images/${{coins:'chocolate-coins', gold:'gold-nicholas', nicholas:'chocolate-nicholas'}[gift]}.png`; img.alt = ''; art.append(img); } else art.textContent = icons[gift];
        const label = document.createElement('strong'); label.textContent = labels[gift];
        const number = document.createElement('small'); number.textContent = de ? `Strumpf ${i + 1}` : `Stocking ${i + 1}`;
        card.append(number, art, label); giftsDisplay.append(card);
      }
    }
    status.textContent = choice ? (de ? `Dein Geschenk: ${labels[choice.gift]}!` : `Your gift: ${labels[choice.gift]}!`) : (de ? 'Wähle einen Strumpf und entdecke dein Geschenk.' : 'Choose a stocking to discover your gift.');
    if (choice && stage === 'choice') {
      const show = document.createElement('button'); show.type = 'button'; show.textContent = de ? 'Geschenke in den anderen Strümpfen ansehen' : 'See gifts in other stockings';
      show.onclick = () => {
        controls.replaceChildren();
        const question = document.createElement('span'); question.textContent = de ? 'Bist du sicher?' : 'Are you sure?';
        const yes = document.createElement('button'); yes.type = 'button'; yes.textContent = de ? 'Ja, zeigen!' : 'Yes, show me!';
        yes.onclick = () => { stage = 'joke'; render(); };
        const no = document.createElement('button'); no.type = 'button'; no.className = 'stocking-cancel'; no.textContent = de ? 'Lieber nicht' : 'Not yet'; no.onclick = render;
        controls.append(question, yes, no);
      };
      controls.append(show);
    }
    if (stage === 'joke') {
      const prompt = document.createElement('span'); prompt.textContent = de ? 'Wie fühlst du dich?' : 'How do you feel?'; controls.append(prompt);
      for (const [emoji, english, german] of [['😢','Sad','Traurig'],['😲','Surprised','Überrascht'],['😂','Amused','Amüsiert']]) {
        const reaction = document.createElement('button'); reaction.type = 'button'; reaction.textContent = emoji; reaction.setAttribute('aria-label', de ? german : english);
        reaction.onclick = () => { stage = 'truth'; render(); }; controls.append(reaction);
      }
    }
    if (stage === 'truth') {
      const joke = document.createElement('p'); joke.className = 'stocking-joke'; joke.textContent = de ? 'Reingelegt! Das waren nur Spaßgeschenke. Jetzt siehst du, was wirklich in den Strümpfen war. ✨' : 'Got you! Those were joke gifts. These are the true contents of the stockings. ✨'; controls.append(joke);
    }
  }
  render();
}
