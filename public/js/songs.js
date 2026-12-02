import { distance, normalize, wordScore } from './movies.js?v=9';

// Spotify streams in November 2026: https://www.broadwayworld.com/bwwmusic/article/Mariah-Carey-Tops-Streams-for-Christmas-Songs-Michael-Bubl-Leads-Festive-Catalogues-20261129
export const songs = [
  ['All I Want for Christmas Is You', 'Mariah Carey', ['all i want for christmas', 'all i want for xmas is you', 'all i want for christmas you']],
  ['Last Christmas', 'Wham!', ['last xmas']],
  ['Santa Tell Me', 'Ariana Grande', ['santa tell me if youre really there']],
  ['Snowman', 'Sia', ['snow man']],
  ['Jingle Bell Rock', 'Bobby Helms'],
  ["Rockin’ Around the Christmas Tree", 'Brenda Lee', ['rocking around the christmas tree', 'rockin around the xmas tree', 'rocking around the xmas tree']],
  ["It’s Beginning to Look a Lot Like Christmas", 'Michael Bublé', ['beginning to look a lot like christmas', 'its beginning to look like christmas', 'beginning to look like christmas']],
  ["It’s the Most Wonderful Time of the Year", 'Andy Williams', ['the most wonderful time of the year', 'most wonderful time of the year', 'its the most wonderful time']],
  ['Mistletoe', 'Justin Bieber'],
  ['Underneath the Tree', 'Kelly Clarkson', ['under the tree']],
  ['Let It Snow! Let It Snow! Let It Snow!', 'Dean Martin', ['let it snow', 'let it snow let it snow']],
  ['Feliz Navidad', 'José Feliciano'],
  ['Holly Jolly Christmas', 'Michael Bublé', ['a holly jolly christmas', 'have a holly jolly christmas']],
  ['Sleigh Ride', 'The Ronettes'],
  ['Happy Xmas (War Is Over)', 'John Lennon', ['happy christmas', 'happy xmas', 'war is over', 'happy christmas war is over', 'so this is christmas']],
  ['The Christmas Song (Merry Christmas to You)', 'Nat King Cole', ['the christmas song', 'merry christmas to you', 'chestnuts roasting on an open fire']],
  ['Let It Snow! Let It Snow! Let It Snow!', 'Frank Sinatra', ['let it snow', 'let it snow let it snow']],
  ["Do They Know It’s Christmas?", 'Band Aid', ['do they know its christmas', 'do they know its christmas time']],
  ['Wonderful Christmastime', 'Paul McCartney', ['wonderful christmas time', 'simply having a wonderful christmas time']],
  ['Driving Home for Christmas', 'Chris Rea']
].map(([title, artist, aliases = []], index) => ({rank:index + 1, title, artist, aliases}));

export function matchSong(guess) {
  const input = normalize(guess.slice(0, 160));
  if (!input) return null;
  let best = Infinity, result = null;
  for (const song of songs) for (const title of [song.title, ...song.aliases]) {
    const target = normalize(title);
    const edits = distance(input, target);
    const limit = Math.min(input.length, target.length) >= 25 ? 3 : Math.min(input.length, target.length) >= 12 ? 2 : Math.min(input.length, target.length) >= 5 ? 1 : 0;
    const score = Math.min(wordScore(input, target), edits <= limit ? edits : Infinity);
    if (score < best) { best = score; result = song; }
  }
  return result;
}

const streams = [2.57, 2.29, 1.55, 1.54, 1.49, 1.44, 1.38, 1.22, 1.10, 1.04];

export function renderSongs(container, language) {
  const de = language === 'de';
  const t = de ? {
    progress:n => `${n} von 10 gefunden`, label:'Dein Songtipp', placeholder:'Songtitel eingeben …', submit:'Raten', empty:'Hier wartet noch ein Song', wrong:'Leider kein Treffer. Versuch es mit einem anderen Titel!', again:'Den Song hast du schon gefunden!', hit:'Richtig! 🎵', done:'Alle zehn gefunden – wunderbar! 🎄', outside:(song) => `Guter Tipp! „${song.title}“ liegt auf Platz ${song.rank} – knapp außerhalb der Top 10. ✨`, reveal:'Ergebnisse anzeigen', reset:'Noch einmal spielen', audio:'Songvorschau', unavailable:'Die Hörprobe ist gerade nicht verfügbar.', credit:'Rangliste: Spotify-Streams, November 2026', preview:'Hörproben von Apple Music'
  } : {
    progress:n => `${n} of 10 found`, label:'Your song guess', placeholder:'Type a song title…', submit:'Guess', empty:'A song is waiting here', wrong:'Not quite a match. Try another title!', again:'You’ve already found that one!', hit:'That’s right! 🎵', done:'You found all ten – wonderful! 🎄', outside:(song) => `Great guess! “${song.title}” is number ${song.rank}, just outside the top 10. ✨`, reveal:'Show results', reset:'Play again', audio:'Song preview', unavailable:'The audio preview is currently unavailable.', credit:'Ranking: Spotify streams, November 2026', preview:'Previews by Apple Music'
  };
  const game = document.createElement('section'); game.className = 'movies-game';
  const header = document.createElement('div'); header.className = 'movies-header';
  const progress = document.createElement('strong'); header.append(progress);
  const track = document.createElement('div'); track.className = 'movies-progress'; track.setAttribute('aria-hidden', 'true');
  const fill = document.createElement('span'); track.append(fill);
  const board = document.createElement('ol'); board.className = 'movies-board songs-board';
  const rows = songs.slice(0, 10).map(song => {
    const row = document.createElement('li'); row.className = 'movies-row';
    const rank = document.createElement('span'); rank.className = 'movies-rank'; rank.textContent = String(song.rank).padStart(2, '0');
    const name = document.createElement('span'); name.className = 'movies-name';
    const replay = document.createElement('button'); replay.type = 'button'; replay.className = 'song-replay'; replay.textContent = '▶'; replay.hidden = true; replay.setAttribute('aria-label', `${de ? 'Hörprobe abspielen' : 'Play preview'}: ${song.title}`); replay.addEventListener('click', () => play(song));
    const chart = document.createElement('div'); chart.className = 'chart-detail'; const bar = document.createElement('span'); bar.className = 'chart-bar'; const value = document.createElement('span'); value.className = 'chart-value'; chart.append(bar, value); row.append(replay, rank, name, chart); board.append(row); return {row, name, replay, chart, bar, value};
  });
  const axis = document.createElement('li'); axis.className = 'chart-axis'; axis.setAttribute('aria-label', de ? 'Streams (Milliarden)' : 'Streams (billions)'); axis.dataset.label = de ? 'Streams · Milliarden' : 'Streams · billions';
  for (const tick of (de ? ['0','0,75','1,5','2,25','3'] : ['0','0.75','1.5','2.25','3'])) { const mark = document.createElement('span'); mark.textContent = tick; axis.append(mark); } board.append(axis);
  const form = document.createElement('form'); form.className = 'movies-form';
  const label = document.createElement('label'); label.htmlFor = 'song-guess'; label.textContent = t.label;
  const controls = document.createElement('div'); controls.className = 'movies-controls';
  const input = document.createElement('input'); input.id = 'song-guess'; input.type = 'text'; input.maxLength = 160; input.placeholder = t.placeholder; input.autocomplete = 'off';
  const submit = document.createElement('button'); submit.type = 'submit'; submit.textContent = t.submit; controls.append(input, submit); form.append(label, controls);
  const status = document.createElement('p'); status.className = 'movies-status'; status.setAttribute('role', 'status');
  const audio = document.createElement('audio'); audio.volume = 0.5; audio.controls = true; audio.hidden = true; audio.setAttribute('aria-label', t.audio);
  const musicLink = document.createElement('a'); musicLink.target = '_blank'; musicLink.rel = 'noopener noreferrer'; musicLink.hidden = true; musicLink.textContent = t.preview;
  let request = 0;
  function stop() { request++; audio.pause(); audio.removeAttribute('src'); audio.hidden = true; musicLink.hidden = true; }
  async function play(song) {
    stop(); const current = request;
    try {
      const query = new URLSearchParams({term:`${song.title} ${song.artist}`, media:'music', entity:'song', limit:'10', country:'US'});
      const response = await fetch(`https://itunes.apple.com/search?${query}`);
      if (!response.ok) throw new Error('Preview lookup failed');
      const data = await response.json();
      const result = data.results.find(item => normalize(item.artistName || '').includes(normalize(song.artist)) && item.previewUrl);
      if (!result) throw new Error('Preview not found');
      if (current !== request || !game.isConnected) return;
      audio.src = result.previewUrl; audio.hidden = false; musicLink.href = result.trackViewUrl; musicLink.hidden = false;
      audio.play().catch(() => {});
    } catch { if (current === request && game.isConnected) status.textContent += ` ${t.unavailable}`; }
  }
  audio.addEventListener('error', () => { status.textContent += ` ${t.unavailable}`; });
  const reveal = document.createElement('button'); reveal.type = 'button'; reveal.className = 'movies-reveal'; reveal.textContent = t.reveal;
  const reset = document.createElement('button'); reset.type = 'button'; reset.className = 'movies-reset'; reset.textContent = t.reset;
  const found = new Set();
  let showAll = false;
  function draw() { progress.textContent = t.progress(found.size); fill.style.width = `${found.size * 10}%`; rows.forEach(({row, name, replay, chart, bar, value}, i) => { const song = songs[i], visible = showAll || found.has(song.rank); row.classList.toggle('is-found', visible); name.textContent = visible ? `${song.title} — ${song.artist}` : t.empty; replay.hidden = !visible; bar.hidden = !visible; value.hidden = !visible; bar.style.width = `${streams[i] / 3 * 100}%`; value.textContent = de ? `ca. ${streams[i].toFixed(2).replace('.', ',')} Mrd. Streams` : `about ${streams[i].toFixed(2)} billion streams`; }); }
  form.addEventListener('submit', event => {
    event.preventDefault(); if (!input.value.trim()) return;
    const song = matchSong(input.value); input.value = '';
    if (!song) status.textContent = t.wrong;
    else if (song.rank > 10) { status.textContent = t.outside(song); play(song); }
    else if (found.has(song.rank)) status.textContent = t.again;
    else { found.add(song.rank); draw(); status.textContent = found.size === 10 ? t.done : t.hit; play(song); }
    input.focus();
  });
  reveal.addEventListener('click', () => { stop(); showAll = true; draw(); status.textContent = de ? `${found.size} von 10 richtig.` : `${found.size} out of 10 correct.`; reveal.hidden = true; input.disabled = true; submit.disabled = true; });
  reset.addEventListener('click', () => { stop(); found.clear(); showAll = false; draw(); status.textContent = ''; reveal.hidden = false; input.disabled = false; submit.disabled = false; input.value = ''; input.focus(); });
  container.closest('dialog')?.addEventListener('close', stop, {once:true});
  const actions = document.createElement('div'); actions.className = 'movies-actions'; actions.append(reveal, reset);
  const credit = document.createElement('p'); const source = document.createElement('a'); source.href = 'https://www.broadwayworld.com/bwwmusic/article/Mariah-Carey-Tops-Streams-for-Christmas-Songs-Michael-Bubl-Leads-Festive-Catalogues-20261129'; source.target = '_blank'; source.rel = 'noopener noreferrer'; source.textContent = t.credit; credit.append(source);
  draw(); game.append(header, track, board, form, status, audio, musicLink, actions, credit); container.append(game);
}
