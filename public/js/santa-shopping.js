export const budget = 26000000;
export const categories = [
  { en:'Creative', de:'Kreatives', emoji:'🎨', children:150000, gifts:[
    ['Crayons and coloring book','Stifte und Malbuch',5,45,'🖍️'], ['Sidewalk chalk','Straßenkreide',6,45,'🌈'], ['Origami kit','Origami-Set',8,50,'📄'], ['Watercolors','Wasserfarben',12,60,'🎨'], ['Modeling clay','Knete',15,65,'🟣'], ['Bracelet kit','Freundschaftsarmband-Set',18,65,'📿'], ['Craft box','Bastelkiste',25,70,'✂️'], ['Knitting kit','Strickset',30,70,'🧶'], ['Jewelry kit','Schmuckbastelset',40,75,'💎'], ['Drawing tablet','Zeichentablett',70,85,'✍️'], ['Instant camera','Sofortbildkamera',100,90,'📷'], ['Art workshop','Kunstworkshop',150,100,'🖼️']
  ]},
  { en:'Digital & tech', de:'Digitales & Technik', emoji:'🎮', children:150000, gifts:[
    ['Phone stand','Handyständer',5,20,'📱'], ['Wired earbuds','Kopfhörer mit Kabel',12,40,'🎧'], ['Mini speaker','Mini-Lautsprecher',20,55,'🔊'], ['Coding game','Programmierspiel',25,60,'💻'], ['Wireless headphones','Kabellose Kopfhörer',40,70,'🎧'], ['Gaming mouse','Gaming-Maus',50,70,'🖱️'], ['Digital pet','Digitales Haustier',60,75,'🐣'], ['Coding robot','Programmierroboter',90,80,'🤖'], ['Portable game console','Tragbare Spielekonsole',150,90,'🎮'], ['Tablet','Tablet',250,90,'📱'], ['Game console','Spielekonsole',400,100,'🕹️'], ['Gaming laptop','Gaming-Laptop',900,100,'💻']
  ]},
  { en:'Learning & science', de:'Lernen & Wissenschaft', emoji:'🔬', children:100000, gifts:[
    ['Puzzle book','Rätselbuch',5,40,'📖'], ['Children’s book','Kinderbuch',10,55,'📚'], ['World map poster','Weltkartenposter',12,45,'🗺️'], ['Dinosaur fact cards','Dinosaurierkarten',15,55,'🦖'], ['Explorer kit','Entdecker-Set',20,65,'🔎'], ['Science kit','Experimentierkasten',30,75,'🧪'], ['Globe','Globus',35,65,'🌍'], ['Chemistry set','Chemiebaukasten',45,80,'⚗️'], ['Microscope','Mikroskop',70,85,'🔬'], ['Telescope','Teleskop',120,90,'🔭'], ['Museum membership','Museumsmitgliedschaft',150,90,'🏛️'], ['Space camp','Weltraumcamp',600,100,'🚀']
  ]},
  { en:'Sports & outdoors', de:'Sport & draußen', emoji:'⚽', children:150000, gifts:[
    ['Jump rope','Springseil',5,45,'🪢'], ['Flying disc','Frisbee',8,50,'🥏'], ['Football','Fußball',15,65,'⚽'], ['Badminton set','Badminton-Set',20,70,'🏸'], ['Skateboard','Skateboard',40,80,'🛹'], ['Roller skates','Rollschuhe',60,80,'🛼'], ['Basketball hoop','Basketballkorb',80,85,'🏀'], ['Scooter','Roller',100,85,'🛴'], ['Bicycle','Fahrrad',200,95,'🚲'], ['Surfing lessons','Surfkurs',250,95,'🏄'], ['Trampoline','Trampolin',350,100,'🤸'], ['Ski trip','Skiausflug',800,100,'⛷️']
  ]},
  { en:'Games & toys', de:'Spiele & Spielzeug', emoji:'🧸', children:200000, gifts:[
    ['Bouncy ball','Flummi',2,30,'🔴'], ['Card game','Kartenspiel',8,50,'🃏'], ['Plush toy','Kuscheltier',15,65,'🧸'], ['Jigsaw puzzle','Puzzle',18,60,'🧩'], ['Board game','Brettspiel',25,70,'🎲'], ['Action figure','Actionfigur',30,75,'🦸'], ['Doll','Puppe',35,75,'🪆'], ['Magic set','Zauberkasten',40,80,'🪄'], ['Remote-control car','Ferngesteuertes Auto',50,85,'🏎️'], ['Dollhouse','Puppenhaus',80,85,'🏠'], ['Giant plush animal','Riesenkuscheltier',100,90,'🐻'], ['Table football','Tischkicker',150,90,'⚽'], ['Train set','Eisenbahnset',200,95,'🚂'], ['Ride-on car','Elektro-Kinderauto',300,95,'🚗'], ['Arcade machine','Spielautomat',700,100,'🕹️'], ['Dinosaur costume','Dinosaurierkostüm',1000,100,'🦖']
  ]},
  { en:'Building & LEGO', de:'Bauen & LEGO', emoji:'🧱', children:100000, gifts:[
    ['Mini block set','Mini-Bausteinset',5,40,'🧱'], ['Wooden blocks','Holzbausteine',15,55,'🪵'], ['LEGO animal','LEGO-Tier',20,65,'🐼'], ['Marble run','Kugelbahn',30,70,'🔵'], ['LEGO vehicle','LEGO-Fahrzeug',40,75,'🚙'], ['Magnetic tiles','Magnetbausteine',50,75,'🔷'], ['LEGO house','LEGO-Haus',70,80,'🏠'], ['Model airplane','Modellflugzeug',90,80,'✈️'], ['LEGO castle','LEGO-Burg',120,90,'🏰'], ['Block roller coaster','Baustein-Achterbahn',180,95,'🎢'], ['LEGO robot','LEGO-Roboter',250,95,'🤖'], ['Giant LEGO spaceship','Riesiges LEGO-Raumschiff',500,100,'🚀']
  ]},
  { en:'Food & treats', de:'Essen & Naschen', emoji:'🍭', children:100000, gifts:[
    ['Candy cane','Zuckerstange',1,25,'🍬'], ['Chocolate bar','Schokolade',2,35,'🍫'], ['Popcorn box','Popcorn',4,40,'🍿'], ['Cookie decorating kit','Keks-Dekoset',8,60,'🍪'], ['Hot chocolate set','Kakao-Geschenkset',10,65,'☕'], ['Giant gummy bear','Riesengummibärchen',15,70,'🐻'], ['Ice cream voucher','Eisgutschein',20,75,'🍦'], ['Pizza party','Pizzaparty',30,85,'🍕'], ['Candy box','Naschbox',40,85,'🍭'], ['Birthday cake','Geburtstagstorte',50,90,'🎂'], ['Cooking class','Kochkurs',100,95,'👩‍🍳'], ['Chocolate factory visit','Besuch in der Schokoladenfabrik',200,100,'🏭']
  ]},
  { en:'Experiences & travel', de:'Erlebnisse & Reisen', emoji:'🎡', children:50000, gifts:[
    ['Cinema ticket','Kinokarte',12,50,'🎬'], ['Mini-golf outing','Minigolf',15,55,'⛳'], ['Zoo visit','Zoobesuch',25,65,'🦒'], ['Aquarium visit','Aquariumsbesuch',30,70,'🐠'], ['Trampoline park','Trampolinpark',35,75,'🤸'], ['Concert ticket','Konzertkarte',60,80,'🎵'], ['Theme park day','Freizeitpark',100,90,'🎡'], ['Camping weekend','Campingwochenende',150,85,'⛺'], ['Disneyland visit','Disneyland-Besuch',300,95,'🏰'], ['Family beach trip','Familienurlaub am Meer',500,95,'🏖️'], ['Northern lights trip','Nordlichterreise',1500,100,'🌌'], ['Meet Santa in Lapland','Santa in Lappland besuchen',2500,100,'🎅']
  ]}
];

export function calculateShopping(quantities) {
  let cost = 0, covered = 0, points = 0, valid = true, index = 0;
  const counts = categories.map(category => {
    let count = 0;
    for (const gift of category.gifts) {
      const quantity = quantities[index++] ?? 0;
      if (!Number.isSafeInteger(quantity) || quantity < 0 || quantity > category.children) { valid = false; continue; }
      count += quantity;
      cost += quantity * gift[2];
      points += quantity * gift[3];
    }
    if (count > category.children) valid = false;
    covered += count;
    return count;
  });
  return { cost, covered, counts, satisfaction: points / 1000000, valid: valid && cost <= budget };
}

export function renderSantaShopping(content, language) {
  const de = language === 'de';
  const format = new Intl.NumberFormat(de ? 'de-DE' : 'en-GB');
  const quantities = categories.flatMap(category => category.gifts.map(() => 0));
  const game = document.createElement('section');
  game.className = 'shopping-game';
  const summary = document.createElement('div');
  summary.className = 'shopping-summary';
  const message = document.createElement('p');
  message.className = 'shopping-message';
  message.setAttribute('role', 'status');
  const result = document.createElement('div');
  result.className = 'shopping-result';
  result.hidden = true;
  const buy = document.createElement('button');
  buy.type = 'button';
  buy.className = 'shopping-buy';
  buy.textContent = de ? '🎁 Geschenke kaufen & Ergebnis ansehen' : '🎁 Buy gifts & see the result';
  const list = document.createElement('div');
  list.className = 'shopping-categories';
  const countLabels = [];
  let index = 0;
  categories.forEach((category, categoryIndex) => {
    const section = document.createElement('details');
    section.className = 'shopping-category';
    section.open = categoryIndex === 0;
    const heading = document.createElement('summary');
    heading.innerHTML = `<span>${category.emoji} <strong>${category[language]}</strong><small>${format.format(category.children)} ${de ? 'Kinder' : 'children'} · ${category.children / 10000}%</small></span><span class="shopping-count"></span>`;
    countLabels.push(heading.querySelector('.shopping-count'));
    const cards = document.createElement('div');
    cards.className = 'shopping-cards';
    category.gifts.forEach(gift => {
      const giftIndex = index++;
      const card = document.createElement('label');
      card.className = 'shopping-card';
      card.innerHTML = `<span class="shopping-emoji" aria-hidden="true">${gift[4]}</span><span class="shopping-name">${gift[de ? 1 : 0]}</span><span class="shopping-meta">€${format.format(gift[2])} · 💖 ${gift[3]}%</span><span class="shopping-quantity">${de ? 'Anzahl' : 'Quantity'} <input type="number" min="0" max="${category.children}" step="1" inputmode="numeric" placeholder="0" aria-label="${de ? 'Anzahl' : 'Quantity'}: ${gift[de ? 1 : 0]}"></span>`;
      const input = card.querySelector('input');
      input.addEventListener('input', () => {
        quantities[giftIndex] = input.value === '' ? 0 : input.valueAsNumber;
        result.hidden = true;
        update();
      });
      cards.append(card);
    });
    section.append(heading, cards);
    list.append(section);
  });
  function update() {
    const state = calculateShopping(quantities);
    summary.innerHTML = `<div><small>${de ? 'Budget übrig' : 'Budget remaining'}</small><strong>€${format.format(budget - state.cost)}</strong></div><div><small>${de ? 'Kinder beschenkt' : 'Children covered'}</small><strong>${format.format(state.covered)} / ${format.format(1000000)}</strong></div>`;
    countLabels.forEach((label, i) => { label.textContent = `${format.format(state.counts[i])} / ${format.format(categories[i].children)}`; });
    message.textContent = state.valid ? (de ? 'Ein Geschenk pro Kind. Fehlende Geschenke zählen mit 0 %.' : 'One gift per child. Children without a gift count as 0%.') : (de ? 'Bitte prüfe Budget, ganze positive Mengen und die Anzahl der Kinder pro Kategorie.' : 'Check your budget, whole-number quantities, and the number of children in each category.');
    message.classList.toggle('error', !state.valid);
    buy.disabled = !state.valid;
    return state;
  }
  buy.onclick = () => {
    const state = update();
    if (!state.valid) return;
    result.innerHTML = `<span>✨</span><strong>${format.format(Number(state.satisfaction.toFixed(2)))}%</strong><p>${de ? 'Zufriedenheit insgesamt' : 'overall satisfaction'}</p><small>${de ? 'Die Wichtel haben gerechnet: Jedes Kind zählt gleich viel, auch ohne Geschenk.' : 'The elves have done the maths: every child counts equally, including those without a gift.'}</small>`;
    result.hidden = false;
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  game.append(summary, message, list, buy, result);
  content.append(game);
  update();
}
