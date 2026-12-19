#!/usr/bin/env node
'use strict';

/*
 * Akuarium Terminal 1.0.0
 * Akuarium ASCII/ANSI 256 warna untuk terminal. Tanpa dependensi.
 *
 *   node aquarium.js
 *   node aquarium.js --once
 *
 * Tombol: + tambah ikan, - hapus ikan, f beri makan, c ganti palet, q keluar.
 */

const VERSION = '1.0.0';
const MIN_COLS = 40;
const MIN_ROWS = 14;
const FPS = 10;
const MAX_FISH = 24;
const MAX_FOOD = 16;
const MAX_BUBBLES = 28;

const ESC = '\x1b';
const RESET = ESC + '[0m';
const ALT_ENTER = ESC + '[?1049h';
const ALT_LEAVE = ESC + '[?1049l';
const CURSOR_HIDE = ESC + '[?25l';
const CURSOR_SHOW = ESC + '[?25h';
const SYNC_ON = ESC + '[?2026h';
const SYNC_OFF = ESC + '[?2026l';
const CLEAR = ESC + '[2J' + ESC + '[H';
const EYE = 231;

const HELP = `Akuarium Terminal ${VERSION} - akuarium ASCII/ANSI 256 warna.

Pemakaian:
  node aquarium.js                    jalankan akuarium interaktif
  node aquarium.js --once             cetak satu frame lalu keluar

Tombol:
  + / =     tambah ikan
  - / _     hapus ikan terakhir
  f         beri makan
  c         ganti palet warna
  q, Ctrl+C keluar dengan rapi

Opsi:
  --once              cetak satu frame (cocok untuk pipa/berkas)
  --cols N            lebar frame untuk --once (10-300, bawaan 80)
  --rows N            tinggi frame untuk --once (8-120, bawaan 24)
  --palette N|nama    palet awal: 1 Samudra, 2 Senja, 3 Hutan, 4 Neon
  --seed N            seed acak (--once jadi deterministik)
  -h, --help          bantuan ini
  -v, --version       versi

Contoh:
  node aquarium.js
  node aquarium.js --once --cols 100 --rows 30 --palette neon
`;

const PALETTES = [
  {
    name: 'Samudra',
    water: [25, 24, 24, 18, 18, 17],
    ground: [180, 137, 94],
    groundSpeck: [94, 94, 58],
    plants: [28, 34, 40, 46, 76, 71],
    coral: [203, 209, 168, 132, 211, 213],
    bubbles: [51, 87, 159, 195],
    food: [220, 208, 214, 178, 227],
    shimmer: [153, 195, 231, 159, 123],
    hud: { bg: 17, fg: 195 },
    toast: { bg: 220, fg: 17 },
    pools: {
      sarden: [39, 45, 51, 87, 75, 123, 159],
      ikan: [196, 202, 208, 214, 220, 226, 203, 209, 213],
      koki: [208, 214, 202, 196, 220, 209],
      buntal: [220, 226, 214, 208, 45, 51, 159],
      ubur: [213, 219, 207, 159, 123, 195, 51],
      kepiting: [196, 202, 208, 160, 203],
    },
  },
  {
    name: 'Senja',
    water: [98, 97, 91, 90, 54, 53],
    ground: [216, 210, 174],
    groundSpeck: [174, 138, 95],
    plants: [35, 41, 48, 78, 114, 156],
    coral: [204, 213, 219, 210, 203, 177],
    bubbles: [219, 213, 159, 195],
    food: [220, 214, 208, 178, 227],
    shimmer: [225, 219, 231, 183, 159],
    hud: { bg: 54, fg: 226 },
    toast: { bg: 226, fg: 53 },
    pools: {
      sarden: [45, 51, 87, 159, 195, 219],
      ikan: [226, 220, 214, 208, 196, 213, 203],
      koki: [208, 214, 220, 226, 202],
      buntal: [226, 220, 214, 210, 219],
      ubur: [219, 213, 207, 204, 195, 159],
      kepiting: [208, 214, 202, 196, 203],
    },
  },
  {
    name: 'Hutan',
    water: [36, 30, 29, 23, 22, 22],
    ground: [143, 107, 100],
    groundSpeck: [100, 58, 58],
    plants: [46, 82, 118, 154, 76, 47, 41, 156],
    coral: [203, 210, 216, 213, 176, 183],
    bubbles: [87, 159, 195, 123],
    food: [220, 214, 226, 178, 227],
    shimmer: [159, 195, 231, 156, 123],
    hud: { bg: 22, fg: 231 },
    toast: { bg: 154, fg: 16 },
    pools: {
      sarden: [51, 45, 87, 123, 159, 156, 154],
      ikan: [220, 226, 214, 196, 208, 203, 213],
      koki: [208, 214, 220, 196, 203],
      buntal: [226, 220, 214, 154, 156, 159],
      ubur: [213, 219, 159, 123, 195, 207],
      kepiting: [196, 202, 208, 214, 160],
    },
  },
  {
    name: 'Neon',
    water: [235, 235, 54, 55, 56, 56],
    ground: [236, 235, 234],
    groundSpeck: [201, 165, 127],
    plants: [46, 51, 201, 45, 39, 87, 207],
    coral: [201, 207, 51, 45, 213, 226],
    bubbles: [51, 87, 201, 213],
    food: [226, 220, 214, 201, 227],
    shimmer: [51, 87, 201, 213, 231],
    hud: { bg: 235, fg: 51 },
    toast: { bg: 51, fg: 16 },
    pools: {
      sarden: [51, 45, 87, 201, 207, 123],
      ikan: [201, 207, 226, 51, 213, 196, 220],
      koki: [201, 207, 213, 226, 208],
      buntal: [226, 51, 45, 201, 159],
      ubur: [207, 213, 51, 87, 201, 159],
      kepiting: [201, 208, 226, 196, 207],
    },
  },
];

const SPECIES = {
  sarden: {
    name: 'Sarden',
    art: ['><o>'],
    weight: 26,
    speed: [5.5, 8.5],
    bob: [0.4, 1.0],
    freq: [1.6, 2.6],
  },
  ikan: {
    name: 'Ikan',
    art: ['><(((o>'],
    weight: 24,
    speed: [3.2, 5.2],
    bob: [0.5, 1.1],
    freq: [1.2, 2.0],
  },
  koki: {
    name: 'Koki',
    art: ['    __/\\_   ', '><((o)    >-'],
    weight: 16,
    speed: [2.0, 3.2],
    bob: [0.4, 1.0],
    freq: [1.0, 1.8],
  },
  buntal: {
    name: 'Buntal',
    art: [' ^^^^ ', '<(oo)>', ' vvvv '],
    weight: 12,
    speed: [1.0, 1.8],
    bob: [0.7, 1.4],
    freq: [0.8, 1.4],
  },
  ubur: {
    name: 'Ubur-ubur',
    art: [' .---. ', '( o o )'],
    weight: 11,
    speed: [0.4, 0.9],
    bob: [1.0, 2.0],
    freq: [0.5, 0.9],
    tentacles: 3,
  },
  kepiting: {
    name: 'Kepiting',
    art: ['  \\_/   \\_/  ', '   o  _  o   ', ' /\\_/   \\_/\\ '],
    weight: 11,
    speed: [0.6, 1.3],
    bob: [0, 0],
    freq: [0, 0],
    bottom: true,
  },
};

const CORAL_PATTERNS = [
  [' \\|/ ', '  *  ', ' /|\\ '],
  [' .*. ', ' *** ', '  *  '],
  [' \\ / ', '  *  ', '  |  '],
  ['  |  ', ' \\|/ ', '  |  '],
];

const MIRROR = { '(': ')', ')': '(', '<': '>', '>': '<', '/': '\\', '\\': '/', '[': ']', ']': '[' };

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function rand(a, b) {
  return a + rng() * (b - a);
}

function pick(arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function hash2(x, y, seed) {
  let h = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 2246822519, 3266489917) ^ Math.imul(seed + 1013904223, 2654435761);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function flipRow(row) {
  let out = '';
  for (let i = row.length - 1; i >= 0; i--) {
    const ch = row[i];
    out += MIRROR[ch] || ch;
  }
  return out;
}

function flipArt(art) {
  return art.map(flipRow);
}

let rng = Math.random;

const state = {
  cols: 0,
  rows: 0,
  waterH: 0,
  groundH: 0,
  small: true,
  time: 0,
  paletteIndex: 0,
  fish: [],
  foods: [],
  bubbles: [],
  plants: [],
  corals: [],
  nextId: 1,
  totalEaten: 0,
  toast: null,
  bubbleTimer: 0.4,
  running: false,
};

function pal() {
  return PALETTES[state.paletteIndex % PALETTES.length];
}

let frame = null;
let prev = null;

function allocBuffers(cols, rows) {
  const n = cols * rows;
  frame = {
    cols,
    rows,
    ch: new Array(n).fill(' '),
    fg: new Uint8Array(n),
    bg: new Uint8Array(n),
  };
  prev = null;
}

function fillFrame(bg) {
  const n = frame.ch.length;
  for (let i = 0; i < n; i++) {
    frame.ch[i] = ' ';
    frame.fg[i] = 231;
    frame.bg[i] = bg;
  }
}

function setCell(x, y, ch, fg, bg) {
  if (y < 0 || y >= frame.rows || x < 0 || x >= frame.cols) return;
  const i = y * frame.cols + x;
  frame.ch[i] = ch;
  if (fg !== undefined) frame.fg[i] = fg;
  if (bg !== undefined) frame.bg[i] = bg;
}

function drawText(x, y, str, fg, bg) {
  if (y < 0 || y >= frame.rows) return;
  let cx = x;
  for (const ch of str) {
    if (cx >= frame.cols) break;
    if (cx >= 0) {
      const i = y * frame.cols + cx;
      frame.ch[i] = ch;
      frame.fg[i] = fg;
      frame.bg[i] = bg;
    }
    cx++;
  }
}

function drawArt(art, x0, y0, color) {
  for (let r = 0; r < art.length; r++) {
    const row = art[r];
    const y = y0 + r;
    if (y < 0 || y >= frame.rows) continue;
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === ' ') continue;
      const x = x0 + c;
      if (x < 0 || x >= frame.cols) continue;
      const i = y * frame.cols + x;
      frame.ch[i] = ch;
      frame.fg[i] = ch === 'o' ? EYE : color;
    }
  }
}

function setToast(text, seconds = 2.2) {
  state.toast = { text, until: state.time + seconds };
}

function layout(cols, rows) {
  cols = Math.max(1, Math.floor(cols) || 1);
  rows = Math.max(1, Math.floor(rows) || 1);
  if (cols === state.cols && rows === state.rows && frame) return;

  state.cols = cols;
  state.rows = rows;
  state.groundH = Math.max(2, Math.min(4, Math.floor(rows / 7)));
  state.waterH = Math.max(1, rows - state.groundH);
  state.small = cols < MIN_COLS || rows < MIN_ROWS;
  allocBuffers(cols, rows);

  if (!state.small) {
    generateScenery();
    for (const f of state.fish) fitFish(f);
    for (const b of state.bubbles) {
      b.x = clamp(b.x, 0, Math.max(0, cols - 1));
      b.y = clamp(b.y, 1, Math.max(1, state.waterH - 1));
    }
  }
}

function generateScenery() {
  const { cols, waterH } = state;
  state.plants = [];
  state.corals = [];

  const plantCount = Math.max(3, Math.min(14, Math.round(cols / 13)));
  for (let i = 0; i < plantCount; i++) {
    const slot = (i + 0.5) / plantCount;
    const x = Math.round(slot * cols + (rng() - 0.5) * (cols / plantCount) * 0.5);
    const maxH = Math.max(3, waterH - 3);
    const h = clamp(Math.round(3 + rng() * Math.max(1, Math.min(waterH * 0.45, maxH - 3))), 3, maxH);
    state.plants.push({
      x: clamp(x, 2, Math.max(2, cols - 3)),
      h,
      phase: rng() * Math.PI * 2,
      sway: rand(1.2, 2.8),
      speed: rand(0.9, 1.8),
      color: Math.floor(rng() * 97),
    });
  }

  const coralCount = Math.max(2, Math.min(9, Math.round(cols / 18)));
  for (let i = 0; i < coralCount; i++) {
    const slot = (i + 0.35 + rng() * 0.3) / coralCount;
    state.corals.push({
      x: clamp(Math.round(slot * cols), 1, Math.max(1, cols - 6)),
      type: Math.floor(rng() * CORAL_PATTERNS.length),
      color: Math.floor(rng() * 89),
    });
  }
}

function fitFish(f) {
  const sp = SPECIES[f.species];
  const extra = sp.tentacles || 0;
  f.minY = 2;
  f.maxY = Math.max(f.minY, state.waterH - f.h - extra);
  f.baseY = clamp(f.baseY, f.minY, f.maxY);
  f.cruiseY = clamp(f.cruiseY, f.minY, f.maxY);
  if (sp.bottom) f.x = clamp(f.x, 0, Math.max(0, state.cols - f.w));
  else f.x = clamp(f.x, -f.w, state.cols);
}

function pickSpecies() {
  const entries = Object.entries(SPECIES);
  let total = 0;
  for (const entry of entries) total += entry[1].weight;
  let r = rng() * total;
  for (const entry of entries) {
    r -= entry[1].weight;
    if (r <= 0) return entry[0];
  }
  return 'ikan';
}

function createFish(key, opts = {}) {
  const speciesKey = SPECIES[key] ? key : pickSpecies();
  const sp = SPECIES[speciesKey];
  const artR = sp.art;
  const artL = flipArt(artR);
  const w = Math.max(...artR.map((row) => row.length));
  const h = artR.length;
  const extra = sp.tentacles || 0;
  const minY = 2;
  const maxY = Math.max(minY, state.waterH - h - extra);
  const baseY = opts.baseY !== undefined ? clamp(opts.baseY, minY, maxY) : rand(minY, maxY);
  const dir = opts.dir !== undefined ? opts.dir : rng() < 0.5 ? -1 : 1;
  const x = opts.x !== undefined ? opts.x : rand(0, Math.max(0, state.cols - w));

  return {
    id: state.nextId++,
    species: speciesKey,
    name: sp.name,
    artR,
    artL,
    w,
    h,
    x: sp.bottom ? clamp(x, 0, Math.max(0, state.cols - w)) : x,
    baseY,
    cruiseY: baseY,
    minY,
    maxY,
    dir,
    speed: rand(sp.speed[0], sp.speed[1]),
    bobAmp: rand(sp.bob[0], sp.bob[1]),
    bobFreq: rand(sp.freq[0], sp.freq[1]),
    phase: rng() * Math.PI * 2,
    tint: Math.floor(rng() * 997),
    ate: 0,
  };
}

function addFish(key, opts = {}) {
  if (state.fish.length >= MAX_FISH) {
    if (!opts.silent) setToast(`Akuarium penuh (maks ${MAX_FISH} ikan).`);
    return false;
  }
  const f = createFish(key, opts);
  state.fish.push(f);
  if (!opts.silent) setToast(`+ ${f.name} berenang masuk.`);
  return true;
}

function removeFish() {
  if (!state.fish.length) {
    setToast('Tidak ada ikan untuk dihapus.');
    return;
  }
  const f = state.fish.pop();
  setToast(`- ${f.name} pamit pulang.`);
}

function feed() {
  if (state.foods.length >= MAX_FOOD) {
    setToast('Makanan sudah banyak!');
    return;
  }
  state.foods.push({
    x: rand(3, Math.max(3, state.cols - 4)),
    y: 1.2,
    rest: false,
    restTimer: 0,
    phase: rng() * Math.PI * 2,
    tint: Math.floor(rng() * 97),
  });
  setToast('Makanan ditaburkan. *nom nom*');
}

function populate(withToast) {
  const keys = ['sarden', 'sarden', 'ikan', 'koki', 'sarden', 'buntal', 'ubur', 'kepiting', 'ikan'];
  for (const key of keys) addFish(key, { silent: true });

  const schools = state.fish.filter((f) => f.species === 'sarden');
  if (schools.length > 1) {
    const y = schools[0].cruiseY;
    for (const f of schools) {
      f.baseY = y;
      f.cruiseY = y;
    }
  }

  if (withToast) setToast('+/- ikan, f makan, c palet, q keluar', 6);
}

function spawnBubbleAt(y) {
  if (state.small || state.bubbles.length >= MAX_BUBBLES) return;
  state.bubbles.push({
    x: rand(1, Math.max(1, state.cols - 2)),
    y,
    speed: rand(1.8, 4.2),
    wob: rand(0.2, 1.0),
    wobFreq: rand(1.4, 3.0),
    phase: rng() * Math.PI * 2,
    big: rng() < 0.22,
    dot: rng() < 0.3,
    tint: Math.floor(rng() * 89),
  });
}

function eat(f, fd) {
  const idx = state.foods.indexOf(fd);
  if (idx < 0) return;
  state.foods.splice(idx, 1);
  f.ate += 1;
  state.totalEaten += 1;
  setToast(`${f.name} menyantap makanan. Nom nom!`, 1.8);
  for (let k = 0; k < 2 && state.bubbles.length < MAX_BUBBLES; k++) {
    state.bubbles.push({
      x: clamp(fd.x + rand(-0.8, 0.8), 1, Math.max(1, state.cols - 2)),
      y: Math.max(1.1, fd.y - 0.2),
      speed: rand(2, 3.5),
      wob: rand(0.2, 0.7),
      wobFreq: rand(1.6, 2.8),
      phase: rng() * Math.PI * 2,
      big: false,
      dot: true,
      tint: Math.floor(rng() * 89),
    });
  }
}

function updateFish(f, dt, t) {
  const { cols, waterH } = state;

  if (f.species === 'kepiting') {
    let target = null;
    let best = Infinity;
    const cx = f.x + f.w / 2;
    for (const fd of state.foods) {
      if (!fd.rest) continue;
      const d = Math.abs(fd.x - cx);
      if (d < best) {
        best = d;
        target = fd;
      }
    }
    if (target) {
      const dx = target.x - cx;
      if (best <= f.w / 2 + 1.2) {
        eat(f, target);
      } else {
        f.dir = dx > 0 ? 1 : -1;
        f.x += f.dir * f.speed * 1.8 * dt;
      }
    } else {
      f.x += f.dir * f.speed * dt;
    }
    const maxX = Math.max(0, cols - f.w);
    if (f.x < 0) {
      f.x = 0;
      f.dir = 1;
    }
    if (f.x > maxX) {
      f.x = maxX;
      f.dir = -1;
    }
    return;
  }

  let target = null;
  let best = Infinity;
  const cx = f.x + f.w / 2;
  const cy = f.baseY + f.h / 2;
  const reach = f.species === 'ubur' ? 14 : 20;
  for (const fd of state.foods) {
    const dx = fd.x - cx;
    const dy = fd.y - cy;
    const d = dx * dx + dy * dy;
    if (d < best && d <= reach * reach) {
      best = d;
      target = fd;
    }
  }

  if (target) {
    const dx = target.x - (f.x + f.w / 2);
    const dy = target.y - (f.baseY + f.h / 2);
    if (Math.abs(dx) <= f.w / 2 + 1.4 && Math.abs(dy) <= f.h / 2 + 1.4) {
      eat(f, target);
    } else {
      f.dir = dx >= 0 ? 1 : -1;
      const vSpeed = f.species === 'ubur' ? 1.6 : 3.4;
      if (Math.abs(dy) > 0.3) f.baseY += Math.sign(dy) * Math.min(Math.abs(dy), vSpeed * dt);
      f.x += f.dir * f.speed * 1.9 * dt;
    }
  } else {
    const dy = f.cruiseY - f.baseY;
    if (Math.abs(dy) > 0.05) f.baseY += Math.sign(dy) * Math.min(Math.abs(dy), 0.8 * dt);
    f.x += f.dir * f.speed * dt;
  }

  f.baseY = clamp(f.baseY, f.minY, f.maxY);
  if (f.dir > 0 && f.x >= cols) f.dir = -1;
  else if (f.dir < 0 && f.x + f.w <= 0) f.dir = 1;
}

function update(dt) {
  state.time += dt;
  const t = state.time;
  const { waterH } = state;

  for (const f of state.fish) updateFish(f, dt, t);

  for (let i = state.foods.length - 1; i >= 0; i--) {
    const fd = state.foods[i];
    if (!fd.rest) {
      fd.y += 2.2 * dt;
      if (fd.y >= waterH) {
        fd.y = waterH;
        fd.rest = true;
        fd.restTimer = 7 + rng() * 4;
      }
    } else {
      fd.restTimer -= dt;
      if (fd.restTimer <= 0) state.foods.splice(i, 1);
    }
  }

  state.bubbleTimer -= dt;
  if (state.bubbleTimer <= 0) {
    if (state.bubbles.length < MAX_BUBBLES && waterH > 5 && !state.small) {
      state.bubbleTimer = rand(0.3, 0.9);
      const plant = state.plants.length && rng() < 0.65 ? pick(state.plants) : null;
      state.bubbles.push({
        x: plant ? clamp(plant.x + rand(-1, 1), 0, state.cols - 1) : rand(1, Math.max(1, state.cols - 2)),
        y: waterH - 1.1,
        speed: rand(1.8, 4.2),
        wob: rand(0.2, 1.0),
        wobFreq: rand(1.4, 3.0),
        phase: rng() * Math.PI * 2,
        big: rng() < 0.22,
        dot: rng() < 0.3,
        tint: Math.floor(rng() * 89),
      });
    } else {
      state.bubbleTimer = 0.6;
    }
  }

  for (let i = state.bubbles.length - 1; i >= 0; i--) {
    const b = state.bubbles[i];
    b.y -= b.speed * dt;
    if (b.y < 1) state.bubbles.splice(i, 1);
  }

  if (state.toast && t > state.toast.until) state.toast = null;
}

function fishTop(f, t) {
  if (f.species === 'kepiting') return Math.max(0, state.waterH - 2);
  const y = f.baseY + Math.sin(t * f.bobFreq + f.phase) * f.bobAmp;
  return Math.round(clamp(y, f.minY, f.maxY));
}

function fishColor(f, palette) {
  const pool = palette.pools[f.species] || palette.pools.ikan;
  return pool[f.tint % pool.length];
}

function drawPlant(p, t, palette) {
  const { waterH } = state;
  const baseColor = p.color % palette.plants.length;
  let prevK = 0;

  for (let s = 0; s < p.h; s++) {
    const y = waterH - 1 - s;
    if (y < 2) break;
    const rel = (s + 1) / p.h;
    const k = Math.sin(t * p.speed + p.phase + s * 0.42) * p.sway * rel;
    const dk = k - prevK;
    prevK = k;

    let ch = '|';
    if (dk > 0.16) ch = '/';
    else if (dk < -0.16) ch = '\\';

    const ci = (baseColor + Math.floor(rel * 3)) % palette.plants.length;
    const color = palette.plants[ci];
    const x = p.x + Math.round(k);
    setCell(x, y, ch, color);

    if (s > 1 && s % 4 === 2) {
      const side = Math.floor(s / 4) % 2 === 0 ? 1 : -1;
      setCell(x + side, y, side > 0 ? ')' : '(', palette.plants[(ci + 1) % palette.plants.length]);
    }
  }
}

function drawCoral(c, palette) {
  const pat = CORAL_PATTERNS[c.type % CORAL_PATTERNS.length];
  const top = state.waterH - 2;
  const color = palette.coral[c.color % palette.coral.length];
  const accent = palette.coral[(c.color + 1) % palette.coral.length];

  for (let r = 0; r < pat.length; r++) {
    const y = top + r;
    if (y < 0 || y >= frame.rows) continue;
    for (let i = 0; i < pat[r].length; i++) {
      const ch = pat[r][i];
      if (ch === ' ') continue;
      setCell(c.x + i, y, ch, ch === '*' ? accent : color);
    }
  }
}

function drawFood(fd, t, palette) {
  const x = Math.round(fd.x + Math.sin(t * 2.4 + fd.phase) * 0.45);
  const y = Math.round(fd.y);
  const ch = fd.rest ? '*' : Math.floor(t * 5 + fd.phase) % 3 === 0 ? '+' : '*';
  const color = palette.food[(fd.tint + Math.floor(t * 1.5)) % palette.food.length];
  setCell(x, y, ch, color);
}

function drawTentacles(f, x0, y0, t, color) {
  const cols = [1, 3, 5];
  for (let r = 0; r < 3; r++) {
    const y = y0 + r;
    if (y >= state.waterH) break;
    for (let k = 0; k < cols.length; k++) {
      const ang = t * 2.1 + f.phase + k * 1.1 + r * 0.8;
      const sway = Math.sin(ang) * (0.7 + r * 0.4);
      const d = Math.cos(ang);
      let ch;
      if (r === 2) ch = d > 0 ? ')' : '(';
      else ch = Math.abs(sway) < 0.4 ? '|' : d > 0 ? '/' : '\\';
      setCell(x0 + cols[k] + Math.round(sway), y, ch, color);
    }
  }
}

function drawFish(f, t, palette) {
  const art = f.dir < 0 ? f.artL : f.artR;
  const x0 = Math.round(f.x);
  const y0 = fishTop(f, t);
  const color = fishColor(f, palette);
  drawArt(art, x0, y0, color);
  if (f.species === 'ubur') drawTentacles(f, x0, y0 + art.length, t, color);
}

function drawBubble(b, t, palette) {
  const x = Math.round(b.x + Math.sin(t * b.wobFreq + b.phase) * b.wob);
  const y = Math.round(b.y);
  if (x < 0 || x >= state.cols || y < 1 || y >= state.waterH) return;
  const i = y * state.cols + x;
  if (frame.ch[i] !== ' ') return;
  const ch = b.big ? 'O' : b.dot ? '.' : 'o';
  frame.ch[i] = ch;
  frame.fg[i] = palette.bubbles[b.tint % palette.bubbles.length];
}

function drawHud(palette) {
  const { cols } = state;
  let hud;
  if (cols >= 62) {
    hud = ` Akuarium Terminal | Ikan: ${state.fish.length} | Makanan: ${state.foods.length} | Palet: ${palette.name} `;
  } else if (cols >= 44) {
    hud = ` Ikan: ${state.fish.length} | Makanan: ${state.foods.length} | ${palette.name} `;
  } else {
    hud = ` Ikan: ${state.fish.length} | ${palette.name} `;
  }
  drawText(0, 0, hud.slice(0, cols), palette.hud.fg, palette.hud.bg);
}

function drawToast(palette) {
  if (!state.toast || state.waterH < 4) return;
  const { cols } = state;
  let msg = ` ${state.toast.text} `;
  if (msg.length > cols - 2) msg = msg.slice(0, Math.max(0, cols - 2));
  const x = Math.max(0, Math.floor((cols - msg.length) / 2));
  drawText(x, 1, msg, palette.toast.fg, palette.toast.bg);
}

function composeSmall() {
  fillFrame(234);
  const { cols, rows } = state;
  const lines = [
    'Terminal terlalu kecil',
    `Minimal ${MIN_COLS}x${MIN_ROWS}, sekarang ${cols}x${rows}`,
    'Perbesar jendela.',
  ];
  const top = Math.max(0, Math.floor((rows - lines.length) / 2));
  for (let i = 0; i < lines.length; i++) {
    const s = lines[i].slice(0, cols);
    const x = Math.max(0, Math.floor((cols - s.length) / 2));
    drawText(x, top + i, s, i === 0 ? 226 : 252, 234);
  }
}

function compose() {
  if (state.small) {
    composeSmall();
    return;
  }

  const palette = pal();
  const { cols, rows, waterH, groundH } = state;
  const t = state.time;

  fillFrame(palette.water[palette.water.length - 1]);

  for (let y = 0; y < waterH; y++) {
    const wc = palette.water[Math.min(palette.water.length - 1, Math.floor((y * palette.water.length) / waterH))];
    for (let x = 0; x < cols; x++) frame.bg[y * cols + x] = wc;
  }

  for (let gy = 0; gy < groundH; gy++) {
    const y = waterH + gy;
    if (y >= rows) break;
    const bg = palette.ground[Math.min(palette.ground.length - 1, gy)];
    const fg = palette.groundSpeck[Math.min(palette.groundSpeck.length - 1, gy)];
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      frame.bg[i] = bg;
      const h = hash2(x, gy, 17);
      let ch = ' ';
      if (gy === 0 && h > 0.9) ch = '^';
      else if (h > 0.84) ch = '.';
      else if (h > 0.72) ch = ',';
      if (ch !== ' ') {
        frame.ch[i] = ch;
        frame.fg[i] = fg;
      }
    }
  }

  for (let x = 0; x < cols; x++) {
    const v = Math.sin(t * 1.7 + x * 0.45) * 0.6 + Math.sin(t * 2.6 - x * 0.21 + 1.7) * 0.4;
    let ch = null;
    if (v > 0.62) ch = '~';
    else if (v > 0.36) ch = '-';
    else if (v > 0.16) ch = '`';
    if (ch) {
      const ci = Math.floor((x * 0.37 + t * 2.2 + (v + 1) * 3) % palette.shimmer.length);
      frame.ch[x] = ch;
      frame.fg[x] = palette.shimmer[ci];
    }
  }

  for (const p of state.plants) drawPlant(p, t, palette);
  for (const c of state.corals) drawCoral(c, palette);
  for (const fd of state.foods) drawFood(fd, t, palette);
  for (const f of state.fish) drawFish(f, t, palette);
  for (const b of state.bubbles) drawBubble(b, t, palette);

  drawHud(palette);
  drawToast(palette);
}

function copyFrame() {
  prev = {
    cols: frame.cols,
    rows: frame.rows,
    ch: frame.ch.slice(),
    fg: frame.fg.slice(),
    bg: frame.bg.slice(),
  };
}

function renderFull() {
  const { cols, rows } = frame;
  let out = '';
  let curFg = -1;
  let curBg = -1;
  for (let y = 0; y < rows; y++) {
    out += `${ESC}[${y + 1};1H`;
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      if (frame.fg[i] !== curFg || frame.bg[i] !== curBg) {
        curFg = frame.fg[i];
        curBg = frame.bg[i];
        out += `${ESC}[38;5;${curFg};48;5;${curBg}m`;
      }
      out += frame.ch[i];
    }
  }
  copyFrame();
  return SYNC_ON + out + RESET + SYNC_OFF;
}

function renderFrame() {
  if (!prev || prev.cols !== frame.cols || prev.rows !== frame.rows) return renderFull();

  const { cols, rows } = frame;
  let out = '';
  let curFg = -1;
  let curBg = -1;

  for (let y = 0; y < rows; y++) {
    let x = 0;
    while (x < cols) {
      const i = y * cols + x;
      if (frame.ch[i] === prev.ch[i] && frame.fg[i] === prev.fg[i] && frame.bg[i] === prev.bg[i]) {
        x++;
        continue;
      }
      out += `${ESC}[${y + 1};${x + 1}H`;
      while (x < cols) {
        const j = y * cols + x;
        if (frame.ch[j] === prev.ch[j] && frame.fg[j] === prev.fg[j] && frame.bg[j] === prev.bg[j]) break;
        if (frame.fg[j] !== curFg || frame.bg[j] !== curBg) {
          curFg = frame.fg[j];
          curBg = frame.bg[j];
          out += `${ESC}[38;5;${curFg};48;5;${curBg}m`;
        }
        out += frame.ch[j];
        x++;
      }
    }
  }

  if (!out) return '';
  copyFrame();
  return SYNC_ON + out + RESET + SYNC_OFF;
}

function renderOnce() {
  const { cols, rows } = frame;
  let out = '';
  let curFg = -1;
  let curBg = -1;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      if (frame.fg[i] !== curFg || frame.bg[i] !== curBg) {
        curFg = frame.fg[i];
        curBg = frame.bg[i];
        out += `${ESC}[38;5;${curFg};48;5;${curBg}m`;
      }
      out += frame.ch[i];
    }
    out += RESET + '\n';
    curFg = -1;
    curBg = -1;
  }

  return out + CURSOR_SHOW;
}

let ticker = null;
let resizeTimer = null;
let lastTime = 0;
let cleanupDone = false;

function drawNow() {
  compose();
  const payload = renderFrame();
  if (payload) process.stdout.write(payload);
}

function tick() {
  const now = Date.now();
  let dt = (now - lastTime) / 1000;
  lastTime = now;
  if (dt < 0) dt = 0;
  if (dt > 0.25) dt = 0.25;
  update(dt);
  drawNow();
}

function cyclePalette() {
  state.paletteIndex = (state.paletteIndex + 1) % PALETTES.length;
  setToast(`Palet: ${pal().name}`);
}

function onInput(chunk) {
  for (const ch of chunk) {
    if (ch === '\x03' || ch === 'q' || ch === 'Q') {
      quit('q');
      return;
    }
    if (ch === '+' || ch === '=') addFish();
    else if (ch === '-' || ch === '_') removeFish();
    else if (ch === 'f' || ch === 'F') feed();
    else if (ch === 'c' || ch === 'C') cyclePalette();
  }
}

function onResize() {
  if (resizeTimer) clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    resizeTimer = null;
    if (!state.running) return;
    const cols = process.stdout.columns || state.cols || 80;
    const rows = process.stdout.rows || state.rows || 24;
    if (cols === state.cols && rows === state.rows) return;
    layout(cols, rows);
    process.stdout.write(CLEAR);
    drawNow();
  }, 80);
}

function cleanup() {
  if (cleanupDone) return;
  cleanupDone = true;

  if (resizeTimer) {
    clearTimeout(resizeTimer);
    resizeTimer = null;
  }
  if (ticker) {
    clearInterval(ticker);
    ticker = null;
  }
  if (!state.running) return;

  state.running = false;
  try {
    process.stdin.setRawMode(false);
  } catch (err) {
    /* stdin mungkin sudah tertutup */
  }
  process.stdin.pause();
  process.stdout.write(RESET + CURSOR_SHOW + ALT_LEAVE);
}

function quit(reason) {
  if (cleanupDone) return;
  cleanup();
  if (reason === 'q' || reason === 'SIGINT') {
    process.stdout.write('Sampai jumpa di akuarium.\n');
  }
  process.exit(0);
}

function startInteractive() {
  state.running = true;
  process.stdout.write(ALT_ENTER + CURSOR_HIDE + CLEAR);
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', onInput);
  process.stdout.on('resize', onResize);
  process.on('SIGWINCH', onResize);
  process.on('SIGINT', () => quit('SIGINT'));
  process.on('SIGTERM', () => quit('SIGTERM'));
  process.on('SIGHUP', () => quit('SIGHUP'));
  process.on('exit', cleanup);

  lastTime = Date.now();
  tick();
  ticker = setInterval(tick, 1000 / FPS);
}

function clampInt(v, lo, hi) {
  return clamp(Math.round(v), lo, hi);
}

function paletteFromArg(value) {
  if (value === undefined) return 0;
  const raw = String(value).trim().toLowerCase();
  const n = Number(raw);
  if (Number.isInteger(n) && n >= 0 && n <= PALETTES.length) return n === 0 ? 0 : n - 1;
  return PALETTES.findIndex((p) => p.name.toLowerCase() === raw);
}

function parseArgs(argv) {
  const opts = { once: false, help: false, version: false, cols: 0, rows: 0, palette: undefined, seed: 0 };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--once') opts.once = true;
    else if (a === '-h' || a === '--help') opts.help = true;
    else if (a === '-v' || a === '--version') opts.version = true;
    else if (a === '--cols' || a === '--width') opts.cols = parseInt(argv[++i], 10);
    else if (a.startsWith('--cols=')) opts.cols = parseInt(a.slice(7), 10);
    else if (a.startsWith('--width=')) opts.cols = parseInt(a.slice(8), 10);
    else if (a === '--rows' || a === '--height') opts.rows = parseInt(argv[++i], 10);
    else if (a.startsWith('--rows=')) opts.rows = parseInt(a.slice(7), 10);
    else if (a.startsWith('--height=')) opts.rows = parseInt(a.slice(9), 10);
    else if (a === '--palette' || a === '-p') opts.palette = argv[++i];
    else if (a.startsWith('--palette=')) opts.palette = a.slice(10);
    else if (a.startsWith('-p=')) opts.palette = a.slice(3);
    else if (a === '--seed') opts.seed = parseInt(argv[++i], 10);
    else if (a.startsWith('--seed=')) opts.seed = parseInt(a.slice(7), 10);
    else return { error: `Argumen tidak dikenal: ${a}` };
  }

  if (opts.cols !== 0 && !Number.isFinite(opts.cols)) return { error: 'Nilai --cols tidak valid.' };
  if (opts.rows !== 0 && !Number.isFinite(opts.rows)) return { error: 'Nilai --rows tidak valid.' };
  if (opts.seed !== 0 && !Number.isFinite(opts.seed)) return { error: 'Nilai --seed tidak valid.' };

  return opts;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.error) {
    process.stderr.write(`${opts.error}\nGunakan --help untuk melihat pemakaian.\n`);
    process.exitCode = 1;
    return;
  }
  if (opts.help) {
    process.stdout.write(HELP);
    return;
  }
  if (opts.version) {
    process.stdout.write(`Akuarium Terminal ${VERSION}\n`);
    return;
  }

  const paletteIndex = paletteFromArg(opts.palette);
  if (paletteIndex < 0) {
    process.stderr.write(`Palet tidak dikenal: ${opts.palette}\nPilihan: 1 Samudra, 2 Senja, 3 Hutan, 4 Neon.\n`);
    process.exitCode = 1;
    return;
  }
  state.paletteIndex = paletteIndex;

  if (opts.once) {
    rng = mulberry32(Number.isFinite(opts.seed) && opts.seed !== 0 ? opts.seed : 1998);
    const cols = clampInt(opts.cols || 80, 10, 300);
    const rows = clampInt(opts.rows || 24, 8, 120);
    layout(cols, rows);
    if (!state.small) {
      populate(false);
      for (let i = 0; i < 12; i++) spawnBubbleAt(rand(1.2, Math.max(1.2, state.waterH - 1)));
      state.time = 4.2;
    }
    compose();
    process.stdout.write(renderOnce());
    return;
  }

  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    process.stderr.write('Akuarium Terminal butuh terminal interaktif (TTY).\nCoba: node aquarium.js --once\n');
    process.exitCode = 1;
    return;
  }

  if (Number.isFinite(opts.seed) && opts.seed !== 0) rng = mulberry32(opts.seed);
  layout(process.stdout.columns || 80, process.stdout.rows || 24);
  populate(true);
  for (let i = 0; i < 12; i++) spawnBubbleAt(rand(1.2, Math.max(1.2, state.waterH - 1)));
  startInteractive();
}

process.stdout.on('error', (err) => {
  if (err && err.code === 'EPIPE') process.exit(0);
});

main();

