// Hand-drawn 16x16 pixel sprites for the door-24 game. Each row is one line of pixels,
// '.' is transparent. Colours come from one shared palette so every sprite stays consistent.

export const PALETTE = {
  o: '#2b1d3a', // outline
  w: '#ffffff', // white
  c: '#c3d1e6', // white shade (hair, fur)
  s: '#e6f1ff', // packed snow
  d: '#a9c6ec', // snow shade
  D: '#7d9fd6', // deep snow shade
  g: '#1f6b4a', // dark pine
  G: '#2f9158', // green
  l: '#7fd36a', // light green
  x: '#7fd65a', // grinch skin
  z: '#2e6f2a', // grinch nose and shade
  r: '#d7262e', // red
  R: '#8e1b25', // dark red
  k: '#ffd2a6', // skin
  K: '#e9a77a', // skin shade
  b: '#16131f', // black
  y: '#ffcc3d', // gold
  Y: '#fff3a8', // light gold
  n: '#b8743f', // brown (Rudolf)
  m: '#d9a06a', // light brown (Rudolf)
  N: '#6b3f22', // dark brown (Rudolf)
  e: '#ff3b30', // red nose
  p: '#ff8fb1', // pink
  h: '#2fa37a', // elf hat (variant colour)
  H: '#1f7a5c', // elf hat shade (variant colour)
  j: '#3b82f6', // elf tunic (variant colour)
  J: '#2563c9', // elf tunic shade (variant colour)
  O: '#ff8a1f', // husky nose / shading
  q: '#344f85', // Jesper's postal uniform
  Q: '#1d315b', // uniform shadow
};

export const SPRITES = {
  wall: [
    'oooooooooooooooo',
    'owwwwwwwwwwwwwwo',
    'owwswwwwwwwswwwo',
    'owwwwwwwwwwwwwwo',
    'osssssssssssssso',
    'oGGGGGGGGGGGGGGo',
    'oGlGGGGGGGGGGlGo',
    'oGGGGGGGgGGGGGGo',
    'oGGlGGGGGGGGGGGo',
    'oggggggggggggggo',
    'oggggggggggggggo',
    'oggggggggggggggo',
    'oooooooooooooooo',
    'DDDDDDDDDDDDDDDD',
    'DDDDDDDDDDDDDDDD',
    'DDDDDDDDDDDDDDDD',
  ],
  path: [
    'ssssssssssssssss',
    'ssssssssdsssssss',
    'ssssssssssssssss',
    'sssdssssssssssss',
    'ssssssssssssssss',
    'ssssssssssssssss',
    'ssssssssssswssss',
    'ssssssssssssssss',
    'ssssssssssssssss',
    'sssssdssssssssss',
    'ssssssssssssssss',
    'ssssssssssssssss',
    'ssssssssssssssss',
    'sssssssssssdssss',
    'ssssssssssssssss',
    'ssssssssssssssss',
  ],
  grass: [
    'dddddddddddddddd',
    'dddwdddddddwdddd',
    'ddwwdddddddwwddd',
    'ddwwdddddddwwddd',
    'dwwwdddddwwwdddd',
    'dwwwdddddwwwdddd',
    'dddddddddddddddd',
    'dddddwdddddddwdd',
    'ddddwwwdddddwwwd',
    'ddddwwwdddddwwwd',
    'dddddddddddddddd',
    'ddwdddddwdddwddd',
    'ddwwdddddwwddddd',
    'dddddddddddddddd',
    'dDdddDdddDdddDdd',
    'dddddddddddddddd',
  ],
  // Santa's sixth family member: a cute sled husky (kept as the Snowy character).
  husky: [
    '....oooo........',
    '...owwwwo.......',
    '..owwwwwwo......',
    '.owcwwwwwwo.....',
    '.owwwwwwwwwoo...',
    '.owwwwwwwwwwwo..',
    '.owwbbwwwwbbwo..',
    '.owwwwwwwwwwwo..',
    '..owwwwwwNwwwo..',
    '..owwwwwwwwwwo..',
    '..orrrrrrrrrro..',
    '...oowwwwwwwo...',
    '..owwwwwwwwwwo..',
    '..owwwwwwwwwwo..',
    '..oooooooooooo..',
    '................',
  ],
  // Snow-dusted green pipe segment: outline, highlight stripe on the left, shadow on the right, snow cap on top.
  pipe: [
    '..oooooooooooo..',
    '.owwwwwwwwwwwwo.',
    'owwwwwwwwwwwwwwo',
    'oGGGGGGGGGGGGGGo',
    'oGlGGGGGGGGGGGgo',
    'oGlGGGGGGGGGGGgo',
    'oGlGGGGGGGGGGGgo',
    'oGlGGGGGGGGGGGgo',
    'oGlGGGGGGGGGGGgo',
    'oGlGGGGGGGGGGGgo',
    'oGlGGGGGGGGGGGgo',
    'oGlGGGGGGGGGGGgo',
    'oGlGGGGGGGGGGGgo',
    'oGlGGGGGGGGGGGgo',
    'oggggggggggggggo',
    '.oooooooooooooo.',
  ],
  // Santa's sleigh, facing right: red body, gold trim, gift pile, curled runner, snow trail behind.
  sleigh: [
    '................',
    '.........yy.....',
    '.......yyYyy....',
    '..yyy..yRRRRy...',
    '.yYyyyyyRRrrRy..',
    'yYyrrrrrrrrrrRy.',
    'yyrrrrrryyyrrrRy',
    'yyrrrrrrrrrrrRyy',
    'yYrRRRRRRRRRRRry',
    'yyyyyyyyyyyyyyyy',
    '.wwwwwwwwwwwwwww',
    '..oooooooooooo..',
    '.ooo..o....o.oo.',
    'ooo.....o.o.....',
    '..yy....o.......',
    '................',
  ],
  exit: [
    'ssssssssssssssss',
    'ssooooooooooooss',
    'ssoYYYYYYYYYYoss',
    'ssoYyyyyyyyyYoss',
    'ssoYyyyyyyyyYoss',
    'ssoYyywwyyyyYoss',
    'ssoYyyyyyyyyYoss',
    'ssoYyyyyyyyyYoss',
    'ssoYyyyyyyyyYoss',
    'ssoYyyyyyyyyYoss',
    'ssoYyyyyyyyyYoss',
    'ssoYYYYYYYYYYoss',
    'ssooooooooooooss',
    'ssssssssssssssss',
    'ssssssssssssssss',
    'ssssssssssssssss',
  ],
  // Santa on the overworld, facing the camera, away from the camera, and to the right.
  santaDown: [
    '.......ww.......',
    '......rrrr......',
    '.....rrrrrr.....',
    '....rrrrrrrr....',
    '...wwwwwwwwww...',
    '..wwwwwwwwwwww..',
    '..wkkkkkkkkkkw..',
    '..wkbkkkkkkbkw..',
    '..wwwwwwwwwwww..',
    '...wwwwwwwwww...',
    '....rrrrrrrr....',
    '...rrrrrrrrrr...',
    '..rrrryrrrryrr..',
    '..rrrrrrrrrrrr..',
    '..bbbbbbbbbbbb..',
    '...bbb....bbb...',
  ],
  santaUp: [
    '.......ww.......',
    '......rrrr......',
    '.....rrrrrr.....',
    '....rrrrrrrr....',
    '...wwwwwwwwww...',
    '..wwwwwwwwwwww..',
    '..wwwwwwwwwwww..',
    '..wwwwwwwwwwww..',
    '..wwwwwwwwwwww..',
    '...wwwwwwwwww...',
    '....rrrrrrrr....',
    '...rrrrrrrrrr...',
    '..rrrrrryrrrrr..',
    '..rrrrrrrrrrrr..',
    '..bbbbbbbbbbbb..',
    '...bbb....bbb...',
  ],
  santaSide: [
    '......ww........',
    '....rrrrrr......',
    '...rrrrrrrr.....',
    '..rrrrrrrrrr....',
    '..wwwwwwwwwww...',
    '.wwwwwwwwwwwww..',
    '.wkkkkkkkkkkkw..',
    '.wkkkkkkkkkbkw..',
    '..wwwwwwwwwwww..',
    '...wwwwwwwwww...',
    '....rrrrrrrr....',
    '...rrrrrrrrrr...',
    '...rrrrrryrrrr..',
    '...rrrrrrrrrrr..',
    '...bbbbbbbbbbb..',
    '...bbbbb..bbbb..',
  ],
  // Christmas bauble for Santa's bag: red glass, a gold cap and band, white sparkles.
  ball: [
    '.......oo.......',
    '......oyyo......',
    '.....oooooo.....',
    '....orrrrrro....',
    '...orwrrrrRro...',
    '..orwrrrrrRRro..',
    '..orrrrrrrrrRo..',
    '..oyyyyyyyyyyo..',
    '..oyyYyyyyyyyo..',
    '..orrrwrrrrrRo..',
    '..orrwrrrrrrRo..',
    '..orrrrrrrrRRo..',
    '...orrrrrrRRo...',
    '...oRRRRRRRRo...',
    '....oRRRRRRo....',
    '.....oooooo.....',
  ],
  // Family and the Grinch, drawn with outlines and two shades so they read at 1x and at battle size.
  grinch: [
    '.......oo.......',
    '......oxxo......',
    '...oooxxxxooo...',
    '..oxxxxxxxxxxo..',
    '..oxzzzxxzzzxo..',
    '..oxbbwxxwbbxo..',
    '..oxxxxxxxxxxo..',
    '..oxxxzxxzxxxo..',
    '...oxxxoooxxo...',
    '....oxxwwxxo....',
    '....orrrrrro....',
    '.....oxxxxo.....',
    '...oxxxxxxxxo...',
    '..oxxxxxxxxxxo..',
    '..oxxxxxxxxxxo..',
    '..ozzoo..oozzo..',
  ],
  // Ball hit: a bright burst with a white core, yellow ring and red sparks.
  explosion: [
    '.....r....r.....',
    '..r..y....y..r..',
    '....yy.Yy.yy....',
    '..r.yYYyyYYy.r..',
    '....YYwwwwYY....',
    '.yyYYwwwwwwYYyy.',
    '..yYwwwwwwwwYy..',
    '.rYYwwwwwwwwYYr.',
    '.rYYwwwwwwwwYYr.',
    '..yYwwwwwwwwYy..',
    '.yyYYwwwwwwYYyy.',
    '....YYwwwwYY....',
    '..r.yYYyyYYy.r..',
    '....yy.Yy.yy....',
    '..r..y....y..r..',
    '.....r....r.....',
  ],
  rudolf: [
    '..N..........N..',
    '.NN..........NN.',
    '.N.N........N.N.',
    '...oooooooooo...',
    '..onnnnnnnnnno..',
    '..onnbnnnnbnno..',
    '..onnnnnnnnnno..',
    '..onnnnennnnno..',
    '..onnnnnnnnnno..',
    '...oooooooooo...',
    '....orrrrrrrro..',
    '...orrrrrrrrrro.',
    '..onnnnnnnnnnno.',
    '..onnmnnnnnnmno.',
    '..onnnnnnnnnnno.',
    '...NNN....NNN...',
  ],
  mrsClaus: [
    '.....oooooo.....',
    '....owwwwwwo....',
    '...owwwwwwwwo...',
    '..owwcwwwwcwwo..',
    '..owwwkkkkwwwo..',
    '..owkkkkkkkkwo..',
    '..owkbkkkkbkwo..',
    '..owpkkkkkkpwo..',
    '..owkkkRRkkkwo..',
    '..owwwwwwwwwwo..',
    '...orrrrrrrro...',
    '..orrrrwrrrrro..',
    '..orrrrrrrrrro..',
    '..oRRRRRRRRRRo..',
    '..oRRRRRRRRRRo..',
    '..obbbo..obbbo..',
  ],
  elf: [
    '.......ww.......',
    '......oooo......',
    '.....ohhhho.....',
    '....ohhhhhho....',
    '...ohhHhhHhho...',
    '..owwwwwwwwwwo..',
    '..okkkkkkkkkko..',
    '..okbkkkkkkbko..',
    '..okkkkRRkkkko..',
    '..opkkkkkkkkpo..',
    '...ojjjjjjjjo...',
    '..ojjjjjjjjjjo..',
    '..ojjyjjjJjjjo..',
    '..oGGGGGGGGGGo..',
    '..oGGGo..oGGGo..',
    '..obbbbo..obbbbo',
  ],
  // Jesper's blue postman's cap and coat, orange hair, and brown mailbag.
  jesper: [
    '....oooooooo....',
    '...oqqqqqqqqo...',
    '..oqqqqqqqqqqo..',
    '..oQQQQQQQQQQo..',
    '.ooooobbbboooo..',
    '...oOOkkkkOOo...',
    '...oOkbkkbOko...',
    '...oOkkkkkkko...',
    '....okkkKkko....',
    '....oQQqqQQo....',
    '...oqNqqqqqqo...',
    '..oqNqQqqQqqqo..',
    '..oqNqqyyqqqqo..',
    '..oNNNqqqqqqqo..',
    '...oQQQQQQQQo...',
    '...obbb..bbbo...',
  ],
};

// Turns a sprite's rows into an offscreen canvas. `overrides` swaps palette colours (used for elf variants).
export function bake(rows, scale = 1, overrides = {}) {
  const palette = { ...PALETTE, ...overrides };
  const canvas = document.createElement('canvas');
  canvas.width = rows[0].length * scale;
  canvas.height = rows.length * scale;
  const ctx = canvas.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    const colour = palette[ch];
    if (!colour) return;
    ctx.fillStyle = colour;
    ctx.fillRect(x * scale, y * scale, scale, scale);
  }));
  return canvas;
}
