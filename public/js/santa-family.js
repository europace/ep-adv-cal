import { SPRITES, bake } from './santa-rpg-sprites.js?v=12';

export const characters = [
  { sprite: 'santaDown', en: ['Santa Claus', 'The gift giver', 'Santa travels the world on Christmas Eve, bringing gifts and a little wonder to children everywhere. At home at the North Pole, he is happiest surrounded by his family and friends.'], de: ['Santa Claus', 'Der Geschenke-Bringer', 'Santa reist an Heiligabend um die Welt und bringt Kindern Geschenke und ein bisschen Zauber. Zu Hause am Nordpol ist er am liebsten mit seiner Familie und seinen Freunden zusammen.'] },
  { sprite: 'mrsClaus', en: ['Mrs Claus', 'Santa’s partner', 'Mrs Claus shares life at the North Pole with Santa. She is known for her warm heart, delicious baking and keeping everyone going through the busy Christmas season.'], de: ['Frau Claus', 'Santas Frau', 'Frau Claus lebt mit Santa am Nordpol. Sie ist bekannt für ihr großes Herz, ihre leckeren Kekse und dafür, dass sie in der geschäftigen Weihnachtszeit für alle da ist.'] },
  { sprite: 'rudolf', en: ['Rudolf', 'The red-nosed reindeer', 'Rudolf’s glowing red nose once made him feel different. Then, on a foggy Christmas Eve, Santa asked him to lead the sleigh and light the way.'], de: ['Rudolf', 'Das Rentier mit der roten Nase', 'Wegen seiner leuchtend roten Nase fühlte Rudolf sich einst anders als die anderen. An einem nebligen Heiligabend bat Santa ihn, den Schlitten anzuführen und den Weg zu erhellen.'] },
  { sprite: 'rudolf', group: 'reindeer', en: ['The reindeer', 'Santa’s sleigh team', 'Dasher, Dancer, Prancer, Vixen, Comet, Cupid, Donner, Blitzen and Rudolf pull Santa’s sleigh through the Christmas Eve sky. The first eight became famous in an 1823 Christmas poem; Rudolf joined their story later.'], de: ['Die Rentiere', 'Santas Schlitten-Team', 'Dasher, Dancer, Prancer, Vixen, Comet, Cupid, Donner, Blitzen und Rudolf ziehen Santas Schlitten an Heiligabend durch den Himmel. Die ersten acht wurden durch ein Weihnachtsgedicht von 1823 bekannt; Rudolf kam später dazu.'] },
  { sprite: 'elf', en: ['The elves', 'Santa’s helpers', 'The elves work together in Santa’s workshop, making toys, wrapping gifts and adding a little magic to Christmas preparations.'], de: ['Die Wichtel', 'Santas Helfer', 'In Santas Werkstatt arbeiten die Wichtel zusammen: Sie bauen Spielzeug, verpacken Geschenke und bringen ein bisschen Magie in die Weihnachtsvorbereitungen.'] },
  { sprite: 'husky', en: ['Snowy', 'The snowy companion', 'Snowy is Santa’s loyal husky, a fluffy companion who loves racing through the snow and curling up after a long day.'], de: ['Snowy', 'Der treue Begleiter', 'Snowy ist Santas treuer Husky. Der flauschige Begleiter flitzt am liebsten durch den Schnee und kuschelt sich nach einem langen Tag gemütlich ein.'] },
  { sprite: 'grinch', en: ['The Grinch', 'A visitor from another story', 'The Grinch is not related to Santa. He once tried to stop Christmas in Whoville, until he discovered that the holiday means more than presents.'], de: ['Der Grinch', 'Ein Besucher aus einer anderen Geschichte', 'Der Grinch ist nicht mit Santa verwandt. Er wollte einst Weihnachten in Whoville verhindern, bis er erkannte, dass das Fest mehr als Geschenke bedeutet.'] },
];

export function renderSantaFamily(content, language) {
  const de = language === 'de';
  const section = document.createElement('section');
  section.className = 'family-carousel';
  section.setAttribute('aria-label', de ? 'Santas Familie und Freunde' : 'Santa’s family and friends');
  const card = document.createElement('div');
  card.className = 'family-card';
  card.setAttribute('aria-live', 'polite');
  const artwork = document.createElement('div');
  artwork.className = 'family-artwork';
  artwork.setAttribute('aria-hidden', 'true');
  const details = document.createElement('div');
  details.className = 'family-details';
  const role = document.createElement('span');
  role.className = 'family-role';
  const name = document.createElement('h3');
  const story = document.createElement('p');
  details.append(role, name, story);
  card.append(artwork, details);
  const nav = document.createElement('div');
  nav.className = 'family-nav';
  const previous = document.createElement('button');
  const next = document.createElement('button');
  previous.type = next.type = 'button';
  previous.textContent = '←';
  next.textContent = '→';
  previous.setAttribute('aria-label', de ? 'Vorherige Figur' : 'Previous character');
  next.setAttribute('aria-label', de ? 'Nächste Figur' : 'Next character');
  const count = document.createElement('span');
  nav.append(previous, count, next);
  section.append(card, nav);
  content.append(section);
  let index = 0;
  function show() {
    const character = characters[index];
    const [characterName, characterRole, characterStory] = character[de ? 'de' : 'en'];
    const sprites = character.group === 'reindeer'
      ? Array.from({ length: 9 }, (_, i) => i === 8 ? {} : { e: '#6b3f22' })
      : character.sprite === 'elf'
      ? [{}, { h: '#e11d48', H: '#9f1239', j: '#f59e0b', J: '#b45309' }, { h: '#7c3aed', H: '#5b21b6', j: '#10b981', J: '#047857' }]
      : [{}];
    artwork.classList.toggle('family-artwork-group', sprites.length > 1);
    artwork.classList.toggle('family-artwork-reindeer', character.group === 'reindeer');
    artwork.replaceChildren(...sprites.map(colours => bake(SPRITES[character.sprite], 1, colours)));
    name.textContent = characterName;
    role.textContent = characterRole;
    story.textContent = characterStory;
    count.textContent = `${index + 1} / ${characters.length}`;
  }
  previous.addEventListener('click', () => { index = (index - 1 + characters.length) % characters.length; show(); });
  next.addEventListener('click', () => { index = (index + 1) % characters.length; show(); });
  show();
}
