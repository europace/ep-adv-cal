// Ranking snapshot: data/top-christmas-movies.csv
export const movies = [
  {
    "rank": 1,
    "de": "Der Grinch",
    "en": "The Grinch",
    "year": 2018
  },
  {
    "rank": 2,
    "de": "Kevin – Allein zu Haus",
    "en": "Home Alone",
    "year": 1990
  },
  {
    "rank": 3,
    "de": "Alvin und die Chipmunks – Der Kinofilm",
    "en": "Alvin and the Chipmunks",
    "year": 2007
  },
  {
    "rank": 4,
    "de": "Kevin – Allein in New York",
    "en": "Home Alone 2: Lost in New York",
    "year": 1992
  },
  {
    "rank": 5,
    "de": "Der Grinch",
    "en": "How the Grinch Stole Christmas",
    "year": 2000
  },
  {
    "rank": 6,
    "de": "Der Polarexpress",
    "en": "The Polar Express",
    "year": 2004
  },
  {
    "rank": 7,
    "de": "Disneys Eine Weihnachtsgeschichte",
    "en": "A Christmas Carol",
    "year": 2009
  },
  {
    "rank": 8,
    "de": "Batmans Rückkehr",
    "en": "Batman Returns",
    "year": 1992
  },
  {
    "rank": 9,
    "de": "Tatsächlich... Liebe",
    "en": "Love Actually",
    "year": 2003
  },
  {
    "rank": 10,
    "de": "Stirb langsam 2",
    "en": "Die Hard 2",
    "year": 1990
  },
  {
    "rank": 11,
    "de": "Buddy – Der Weihnachtself",
    "en": "Elf",
    "year": 2003
  },
  {
    "rank": 12,
    "de": "Liebe braucht keine Ferien",
    "en": "The Holiday",
    "year": 2006
  },
  {
    "rank": 13,
    "de": "Santa Clause – Eine schöne Bescherung",
    "en": "The Santa Clause",
    "year": 1994
  },
  {
    "rank": 14,
    "de": "Red One – Alarmstufe Weihnachten",
    "en": "Red One",
    "year": 2024
  },
  {
    "rank": 15,
    "de": "Während du schliefst",
    "en": "While You Were Sleeping",
    "year": 1995
  },
  {
    "rank": 16,
    "de": "Daddy's Home 2 – Mehr Väter, mehr Probleme!",
    "en": "Daddy's Home 2",
    "year": 2017
  },
  {
    "rank": 17,
    "de": "Der Nussknacker und die vier Reiche",
    "en": "The Nutcracker and the Four Realms",
    "year": 2018
  },
  {
    "rank": 18,
    "de": "Santa Clause 2 – Eine noch schönere Bescherung",
    "en": "The Santa Clause 2",
    "year": 2002
  },
  {
    "rank": 19,
    "de": "Mein Schatz, unsere Familie und ich",
    "en": "Four Christmases",
    "year": 2008
  },
  {
    "rank": 20,
    "de": "Gremlins – Kleine Monster",
    "en": "Gremlins",
    "year": 1984
  }
];

// Short forms are deliberately explicit: a partial title should not reveal another film.
const aliases = [
  ['grinch 2018'], ['kevin allein zuhaus'], ['alvin und die chipmunks', 'alvin and the chipmunks'],
  ['home alone 2', 'kevin allein in new york 2'], ['grinch 2000', 'how the grinch stole christmas'],
  ['polar express', 'polarexpress'], ['christmas carol', 'eine weihnachtsgeschichte'],
  ['batmans rueckkehr'], ['tatsaechlich liebe'], ['die hard 2', 'stirb langsam 2'],
  ['buddy der weihnachtself', 'weihnachtself'], ['holiday'], ['santa clause'], ['red one'],
  ['waehrend du schliefst'], ['daddys home 2'], ['nussknacker und die vier reiche'],
  ['santa clause 2'], ['four christmases'], ['gremlins']
];
const sequels = new Set([4, 10, 16, 18]);

export function normalize(value) {
  return value.toLowerCase().replace(/[äöüß]/g, c => ({ä:'ae', ö:'oe', ü:'ue', ß:'ss'}[c]))
    .normalize('NFD').replace(/\p{M}/gu, '').replace(/[’'`]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ')
    .replace(/\b(two|zwei|second|zweite|zweiten|ii)\b/g, '2')
    .replace(/\b(part|teil)\b/g, '').replace(/\s+/g, ' ').trim();
}

export function distance(a, b) {
  const d = Array.from({length:a.length + 1}, (_, i) => Array.from({length:b.length + 1}, (_, j) => i === 0 ? j : j === 0 ? i : 0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1]+(a[i-1] === b[j-1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) d[i][j] = Math.min(d[i][j], d[i-2][j-2]+1);
  }
  return d[a.length][b.length];
}

// Match each word once, permitting word order changes and small spelling errors.
export function wordScore(input, target) {
  const a = input.split(' '), b = target.split(' ');
  if (a.length !== b.length || a.length > 14) return Infinity;
  function compare(i, used, score) {
    if (score > 2) return Infinity;
    if (i === a.length) return score;
    let best = Infinity;
    for (let j = 0; j < b.length; j++) if (!(used & (1 << j))) {
      const edits = distance(a[i], b[j]);
      const limit = Math.min(a[i].length, b[j].length) >= 9 ? 2 : Math.min(a[i].length, b[j].length) >= 5 ? 1 : 0;
      if (edits <= limit) best = Math.min(best, compare(i+1, used | (1 << j), score + edits));
    }
    return best;
  }
  return compare(0, 0, 0);
}

export function matchMovie(guess) {
  const normalized = normalize(guess.slice(0, 160));
  if (!normalized) return null;
  // This German sequel title identifies the film even without its part number.
  if (wordScore(normalized, normalize('Kevin allein in New York')) <= 2) return movies[3];
  const parts = normalized.split(' '), years = parts.filter(p => /^(19|20)\d{2}$/.test(p));
  if (years.length > 1) return null;
  const number = parts.includes('2');
  if ((number && parts.includes('1')) || parts.some(p => /^\d+$/.test(p) && p !== '1' && p !== '2' && !years.includes(p))) return null;
  const clean = parts.filter(p => p !== '1' && p !== '2' && !years.includes(p)).join(' ');
  if (!clean) return null;
  let best = Infinity, matches = [];
  for (const movie of movies) {
    if (sequels.has(movie.rank) !== number || (years.length && Number(years[0]) !== movie.year)) continue;
    const choices = [movie.de, movie.en, ...aliases[movie.rank-1]];
    let score = Infinity;
    for (const choice of choices) {
      const alias = normalize(choice).split(' ').filter(p => p !== '2' && !/^(19|20)\d{2}$/.test(p)).join(' ');
      score = Math.min(score, wordScore(clean, alias));
    }
    if (score < best) { best = score; matches = [movie]; }
    else if (score === best && score !== Infinity) matches.push(movie);
  }
  // Shared titles default to the highest-ranked match; sequels still require their number.
  return best !== Infinity ? matches[0] : null;
}

export function resultsMessage(count, language) {
  const messages = language === 'de' ? [
    'Eine neue Filmliste wartet auf dich! Such dir einen Film für deinen nächsten Filmabend aus. 🍿',
    'Ein guter Anfang! Entdecke noch mehr Weihnachtsfilme und such dir einen für deinen nächsten Filmabend aus. 🍿',
    'Gut gemacht! Du kennst dich mit Weihnachtsfilmen aus. ✨',
    'Super gemacht! Du hast ein gutes Gespür für Weihnachtsfilme. 🎬',
    'Beeindruckend! Du bist ein echter Weihnachtsfilm-Profi. 🌟',
    'Wow, neun von zehn! Dein Weihnachtsfilm-Wissen ist wirklich filmreif. 🌟',
    'Alle zehn! Du bist der ultimative Weihnachtsfilm-Champion. 🎄🏆'
  ] : [
    'A fresh watchlist awaits! Pick one of these films for your next movie night. 🍿',
    'Nice start! There are plenty more to discover—try one from the list for your next movie night. 🍿',
    'Well done! You know your Christmas movies. ✨',
    'Great job! You’ve got a real feel for festive films. 🎬',
    'Impressive! You’re a Christmas movie expert. 🌟',
    'Wow, nine out of ten! Your Christmas movie knowledge is ready for the big screen. 🌟',
    'Perfect score! You’re the ultimate Christmas movie champion. 🎄🏆'
  ];
  const index = count === 0 ? 0 : count <= 2 ? 1 : count <= 4 ? 2 : count <= 6 ? 3 : count <= 8 ? 4 : count === 9 ? 5 : 6;
  return messages[index];
}

export function revealMessage(count, language) {
  const score = language === 'de' ? `${count} von 10 richtig.` : `${count} out of 10 correct.`;
  return `${score} ${resultsMessage(count, language)}`;
}

const boxOffice = [552976825, 476684675, 365352546, 358994850, 350474504, 328972415, 325286646, 266831698, 245203167, 240031274];

export function renderMovies(container, language) {
  const de = language === 'de';
  const text = de ? {
    progress:n => `${n} von 10 gefunden`, label:'Deine Filmidee', placeholder:'Filmtitel eingeben …', submit:'Raten',
    empty:'Hier wartet noch ein Film', initial:'',
    wrong:'Leider kein Treffer. Versuch es mit einem anderen Titel!',
    again:'Den Film hast du schon gefunden!', hit:'Richtig! Ein weiterer Film für deine Liste. ✨',
    outside:(title, rank) => `Guter Tipp! „${title}“ liegt auf Platz ${rank} – knapp außerhalb der Top 10. ✨`,
    done:'Alle zehn gefunden – filmreif! ✨', reveal:'Ergebnisse anzeigen', reset:'Noch einmal spielen'
  } : {
    progress:n => `${n} of 10 found`, label:'Your movie guess', placeholder:'Type a movie title…', submit:'Guess',
    empty:'A movie is waiting here', initial:'',
    wrong:'Not quite a match. Try another title!',
    again:'You’ve already found that one!', hit:'That’s right! Another movie for your list. ✨',
    outside:(title, rank) => `Great guess! “${title}” is number ${rank}, just outside the top 10. ✨`,
    done:'You found all ten – that’s a wrap! ✨', reveal:'Show results', reset:'Play again'
  };
  const game = document.createElement('section'); game.className = 'movies-game';
  const header = document.createElement('div'); header.className = 'movies-header';
  const progress = document.createElement('strong');
  header.append(progress);
  const track = document.createElement('div'); track.className = 'movies-progress'; track.setAttribute('aria-hidden', 'true');
  const fill = document.createElement('span'); track.append(fill);
  const board = document.createElement('ol'); board.className = 'movies-board';
  const rows = movies.slice(0, 10).map(movie => {
    const row = document.createElement('li'); row.className = 'movies-row';
    const rank = document.createElement('span'); rank.className = 'movies-rank'; rank.textContent = String(movie.rank).padStart(2, '0');
    const name = document.createElement('span'); name.className = 'movies-name';
    const chart = document.createElement('div'); chart.className = 'chart-detail'; const bar = document.createElement('span'); bar.className = 'chart-bar'; const value = document.createElement('span'); value.className = 'chart-value'; chart.append(bar, value); row.append(rank, name, chart); board.append(row); return {row, name, chart, bar, value};
  });
  const axis = document.createElement('li'); axis.className = 'chart-axis'; axis.setAttribute('aria-label', de ? 'Kinoeinnahmen (Mio. US-Dollar)' : 'Box office (USD millions)'); axis.dataset.label = de ? 'Kinoeinnahmen · Mio. US-Dollar' : 'Box office · USD millions';
  for (const tick of ['0','150','300','450','600']) { const mark = document.createElement('span'); mark.textContent = tick; axis.append(mark); } board.append(axis);
  const form = document.createElement('form'); form.className = 'movies-form';
  const label = document.createElement('label'); label.htmlFor = 'movie-guess'; label.textContent = text.label;
  const controls = document.createElement('div'); controls.className = 'movies-controls';
  const input = document.createElement('input'); input.id = 'movie-guess'; input.type = 'text'; input.maxLength = 160; input.placeholder = text.placeholder; input.autocomplete = 'off';
  const submit = document.createElement('button'); submit.type = 'submit'; submit.textContent = text.submit;
  controls.append(input, submit); form.append(label, controls);
  const status = document.createElement('p'); status.className = 'movies-status'; status.setAttribute('role', 'status');
  const reveal = document.createElement('button'); reveal.type = 'button'; reveal.className = 'movies-reveal'; reveal.textContent = text.reveal;
  const reset = document.createElement('button'); reset.type = 'button'; reset.className = 'movies-reset'; reset.textContent = text.reset;
  const found = new Set();
  let showAll = false;
  function draw() {
    progress.textContent = text.progress(found.size); fill.style.width = `${found.size * 10}%`;
    rows.forEach(({row, name, chart, bar, value}, index) => {
      const movie = movies[index], revealed = showAll || found.has(movie.rank);
      row.classList.toggle('is-found', revealed); name.textContent = revealed ? `${movie[language]} (${movie.year})` : text.empty; bar.hidden = !revealed; value.hidden = !revealed; bar.style.width = `${boxOffice[index] / 600000000 * 100}%`; value.textContent = new Intl.NumberFormat(de ? 'de-DE' : 'en-US', {style:'currency', currency:'USD', maximumFractionDigits:0}).format(boxOffice[index]);
    });
  }
  form.addEventListener('submit', event => {
    event.preventDefault(); if (!input.value.trim()) return;
    const movie = matchMovie(input.value); input.value = '';
    if (!movie) status.textContent = text.wrong;
    else if (movie.rank > 10) status.textContent = text.outside(movie[language], movie.rank);
    else if (found.has(movie.rank)) status.textContent = text.again;
    else { found.add(movie.rank); draw(); status.textContent = found.size === 10 ? text.done : text.hit; }
    input.focus();
  });
  reveal.addEventListener('click', () => {
    showAll = true; draw();
    status.textContent = revealMessage(found.size, language); reveal.hidden = true; input.disabled = true; submit.disabled = true;
  });
  reset.addEventListener('click', () => { found.clear(); showAll = false; draw(); status.textContent = text.initial; reveal.hidden = false; input.disabled = false; submit.disabled = false; input.value = ''; input.focus(); });
  status.textContent = text.initial; draw();
  const actions = document.createElement('div'); actions.className = 'movies-actions'; actions.append(reveal, reset);
  game.append(header, track, board, form, status, actions); container.append(game);
}
