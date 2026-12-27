const $ = (id) => document.getElementById(id);

const CROPS = [
  { name: 'Rice', x: 100, y: 330, speed: 1 },
  { name: 'Sugarcane', x: 540, y: 330, speed: 1.2 },
  { name: 'Turmeric', x: 210, y: 420, speed: 1.4 },
  { name: 'Ginger', x: 430, y: 420, speed: 1.6 },
  { name: 'Milk', x: 70, y: 220, speed: 1.3 },
  { name: 'Flowers', x: 570, y: 220, speed: 1.8 },
];
const SHRINE = { x: 320, y: 250 };
const POT = { x: 320, y: 370 };
const ORDER = ['Turmeric', 'Ginger', 'Milk', 'Rice', 'Sugarcane', 'Flowers'];
const KOLAM_BOARD = 344;
const KOLAM_OX = (640 - KOLAM_BOARD) / 2;
const KOLAM_OY = 76;

const MODES = {
  easy: {
    label: 'Easy',
    timeLimit: 0, // untimed cozy play
    cropSpeed: 0.8,
    bandBonus: 0.035,
    stepExtra: 0, // unlimited steps
    hints: Infinity,
    heatDecay: 8,
    scoreMult: 1,
  },
  medium: {
    label: 'Medium',
    timeLimit: 450, // 7:30 global sunrise budget matching deeper Kolams
    cropSpeed: 1,
    bandBonus: 0,
    stepExtra: 12,
    hints: 3,
    heatDecay: 11,
    scoreMult: 1.25,
  },
  hard: {
    label: 'Hard',
    timeLimit: 270, // 4:30 global sunrise budget matching deeper Kolams
    cropSpeed: 1.32,
    bandBonus: -0.025,
    stepExtra: 5,
    hints: 1,
    heatDecay: 14.5,
    scoreMult: 1.6,
  },
};

let selectedMode = 'medium';
try {
  const m = localStorage.getItem('pongal-mode');
  if (m && MODES[m]) selectedMode = m;
} catch { /* storage blocked */ }

let s, best = 0;
try { best = Number(localStorage.getItem('pongal-best')) || 0; } catch { /* storage blocked */ }

const modeCfg = () => MODES[s.mode] || MODES.medium;
const band = () => Math.max(0.055, 0.14 - s.bag.length * 0.01 + modeCfg().bandBonus);
const say = (text) => { $('msg').textContent = text; };
const fmtTime = (sec) => {
  const v = Math.max(0, Math.ceil(sec));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
};
const addPoints = (pts) => {
  const gained = Math.round(pts * modeCfg().scoreMult);
  s.score += gained;
  return gained;
};

function spawnPopup(text, x, y, color = '#ffd23f', size = 18) {
  s.popups.push({ text, x, y, color, size, life: 1.05, max: 1.05, vy: -36 });
}

function spawnBurst(x, y, count = 14, colors = ['#ffd23f', '#ff9d1c', '#fff4d6']) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const spd = 45 + Math.random() * 115;
    s.particles.push({
      x, y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 20,
      r: 2.5 + Math.random() * 3.5,
      color: colors[i % colors.length],
      life: 0.45 + Math.random() * 0.35,
      max: 0.8,
    });
  }
}

function buttons(list) {
  $('actions').replaceChildren(...list.map(([label, action, cls]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    if (cls) b.className = cls;
    b.onclick = () => {
      Sound.start();
      Sound.click();
      action();
    };
    return b;
  }));
}

function updatePips() {
  const host = $('pips');
  if (s.scene === 'title') {
    if (host.childElementCount) host.replaceChildren();
    host.dataset.state = '';
    return;
  }
  const key = `${s.bag.length}:${s.level}`;
  if (host.dataset.state === key) return;
  host.dataset.state = key;
  const nodes = [];
  for (let i = 0; i < 6; i++) {
    const dot = document.createElement('span');
    dot.className = `pip${i < s.bag.length ? ' done' : ''}`;
    dot.title = i < s.bag.length ? `Gift ${i + 1} gathered` : `Gift ${i + 1} remaining`;
    nodes.push(dot);
  }
  for (let i = 0; i < 3; i++) {
    const sh = document.createElement('span');
    sh.className = `pip shrine${i < s.level ? ' done' : ''}`;
    sh.title = i < s.level ? `Kolam ${i + 1} lit` : `Kolam ${i + 1} unlit`;
    nodes.push(sh);
  }
  host.replaceChildren(...nodes);
}

function save() {
  if (!['village', 'harvest', 'kolam'].includes(s.scene)) return;
  try {
    localStorage.setItem('pongal-save', JSON.stringify({
      bag: s.bag,
      level: s.level,
      score: s.score,
      x: Math.round(s.x),
      y: Math.round(s.y),
      kolamStars: s.kolamStars,
      mode: s.mode,
      timeLeft: s.timeLeft,
      hintsLeft: Number.isFinite(s.hintsLeft) ? s.hintsLeft : null,
    }));
  } catch { /* storage blocked */ }
}

function reset(saved = {}) {
  const mode = saved.mode && MODES[saved.mode] ? saved.mode : selectedMode;
  const cfg = MODES[mode];
  s = {
    scene: 'title',
    mode,
    timeLeft: typeof saved.timeLeft === 'number' ? saved.timeLeft : cfg.timeLimit,
    hintsLeft: typeof saved.hintsLeft === 'number' ? saved.hintsLeft : cfg.hints,
    bag: [],
    level: 0,
    score: 0,
    time: 0,
    x: 320,
    y: 440,
    keys: {},
    paused: false,
    particles: [],
    popups: [],
    shake: 0,
    kolamStars: [],
    hoverTile: -1,
    focusTile: 0,
    hintTile: -1,
    hintTimer: 0,
    stepLimit: 0,
    outOfSteps: false,
    levelTimeLimit: 0,
    levelTimeLeft: 0,
    levelTimeOut: false,
    checkpoints: [],
    locked: [],
    autoInteract: null,
    showHelp: false,
    ...saved,
  };
  s.mode = mode;
  Sound.setScene('title');
}

function syncMuteLabel() {
  $('mute').textContent = Sound.muted ? 'Sound off' : 'Sound on';
}

function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem('pongal-save'));
    if (!raw || typeof raw !== 'object') return null;
    if (!Array.isArray(raw.bag) || typeof raw.level !== 'number' || typeof raw.score !== 'number') return null;
    const validNames = new Set(CROPS.map((k) => k.name));
    const bag = [...new Set(raw.bag.filter((n) => validNames.has(n)))];
    const level = Math.min(3, Math.max(0, Math.floor(raw.level)));
    const score = Math.max(0, Math.floor(raw.score));
    const x = typeof raw.x === 'number' ? Math.min(620, Math.max(20, raw.x)) : 320;
    const y = typeof raw.y === 'number' ? Math.min(455, Math.max(170, raw.y)) : 440;
    const kolamStars = Array.isArray(raw.kolamStars)
      ? raw.kolamStars.slice(0, 3).map((v) => Math.min(3, Math.max(0, Math.floor(Number(v) || 0))))
      : [];
    const mode = raw.mode && MODES[raw.mode] ? raw.mode : selectedMode;
    const cfg = MODES[mode];
    const timeLeft = typeof raw.timeLeft === 'number' && raw.timeLeft >= 0 ? raw.timeLeft : cfg.timeLimit;
    const hintsLeft = typeof raw.hintsLeft === 'number' && raw.hintsLeft >= 0 ? raw.hintsLeft : cfg.hints;
    return { bag, level, score, x, y, kolamStars, mode, timeLeft, hintsLeft };
  } catch {
    return null;
  }
}

function setMode(m) {
  if (!MODES[m]) return;
  selectedMode = m;
  try { localStorage.setItem('pongal-mode', m); } catch { /* storage blocked */ }
  title();
}

function modeSummary(m) {
  const c = MODES[m];
  const t = c.timeLimit ? `${fmtTime(c.timeLimit)} + level timers` : 'No timer';
  const st = c.stepExtra ? 'Limited steps' : 'Unlimited steps';
  const h = Number.isFinite(c.hints) ? `${c.hints} hint${c.hints === 1 ? '' : 's'}` : 'Unlimited hints';
  return `${c.label}: ${t} • ${st} • ${h} • ${c.scoreMult}× score`;
}

function title() {
  reset();
  say(modeSummary(selectedMode));
  const saved = loadSave();
  const list = [
    ['Easy', () => setMode('easy'), selectedMode === 'easy' ? 'active-mode' : 'secondary'],
    ['Medium', () => setMode('medium'), selectedMode === 'medium' ? 'active-mode' : 'secondary'],
    ['Hard', () => setMode('hard'), selectedMode === 'hard' ? 'active-mode' : 'secondary'],
    ['New game', () => village()],
    ['How to play', help, 'secondary'],
    ['Settings', settings, 'secondary'],
  ];
  if (saved) list.push(['Continue', () => { reset(saved); village(); }]);
  buttons(list);
}

function panel(text) {
  say(text);
  buttons([['Back to menu', title, 'secondary']]);
}

const help = () => panel(
  '1. Gather six gifts: tap a crop or walk up and press E, then time three cuts (gold center = Perfect!). ' +
  '2. At the shrine, rotate Kolam tiles to carry sunlight from the sun (left) into the pot (right). ' +
  '3. At the pot, add ingredients in order, keep heat green, and shout Pongalo Pongal! in the gold foam band. ' +
  'Keys: WASD/Arrows, E, Space, P.'
);

function settings() {
  say(`Volume ${Math.round(Sound.volume * 100)}% • ${Sound.muted ? 'Muted' : 'Sound on'}`);
  const change = (step) => {
    Sound.setVolume(Sound.volume + step);
    settings();
  };
  buttons([
    ['Quieter', () => change(-0.25)],
    ['Louder', () => change(0.25)],
    [Sound.muted ? 'Unmute' : 'Mute', () => { Sound.setMuted(!Sound.muted); syncMuteLabel(); settings(); }, 'secondary'],
    ['Back to menu', title, 'secondary'],
  ]);
}

function village() {
  s.scene = 'village';
  s.keys = {};
  s.target = null;
  s.autoInteract = null;
  Sound.setScene('village');
  buttons([['Interact (E)', interact]]);
  if (s.bag.length < 6) {
    say('Tap a crop or walk with WASD/arrows. Gather all six harvest gifts.');
  } else if (s.level < 3) {
    say('All gifts gathered! Head to the Kolam shrine at the centre.');
  } else {
    say('All three Kolams glow! Visit the clay pot to cook Pongal.');
  }
  save();
}

const goal = () => {
  if (s.scene === 'kolam') {
    const active = s.done ? Math.min(3, s.level) : Math.min(3, s.level + 1);
    return `Kolam: Pattern ${active}/3`;
  }
  if (s.bag.length < 6) return `Harvest ${s.bag.length}/6`;
  if (s.level < 3) return `Kolam shrine ${s.level}/3`;
  return 'Cook at the pot';
};

const near = (p) => Math.hypot(s.x - p.x, s.y - p.y) < 58;

function interact() {
  if (s.scene !== 'village') return;
  const crop = CROPS.find((k) => near(k) && !s.bag.includes(k.name));
  if (crop) return harvest(crop);
  if (near(SHRINE)) {
    if (s.bag.length < 6) return say('Priest: Bring all six harvest gifts first.');
    if (s.level < 3) return kolam();
    return say('The Kolam is already glowing. Go to the pot.');
  }
  if (near(POT)) {
    return s.level < 3
      ? say('Paati: The hearth is cold. Light the three Kolams at the centre.')
      : cook();
  }
  say('Stand beside a crop, the Kolam shrine, or the pot, then interact.');
}

function harvest(crop) {
  Object.assign(s, { scene: 'harvest', crop, hits: 0, marker: 0, clock: 0, shake: 0 });
  Sound.setScene('harvest');
  say(`Gather ${crop.name}: press Cut (or Space) inside the green band. Hit gold for Perfect!`);
  buttons([['Cut (Space)', cut], ['Back', village, 'secondary']]);
}

function cut() {
  if (s.scene !== 'harvest') return;
  const dist = Math.abs(s.marker - 0.5);
  const b = band();
  const perf = b * 0.38;
  const markerX = 100 + s.marker * 440;

  if (dist < perf) {
    s.hits++;
    const gained = addPoints(80);
    Sound.perfect();
    spawnBurst(markerX, 320, 18, ['#ffd23f', '#fff4d6', '#57c84d']);
    spawnPopup(`Perfect! +${gained}`, 320, 265, '#ffd23f', 22);
    say(`Perfect cut! ${3 - s.hits} left for ${s.crop.name}.`);
  } else if (dist < b) {
    s.hits++;
    const gained = addPoints(50);
    Sound.good();
    spawnBurst(markerX, 320, 12, ['#57c84d', '#ffd23f', '#fff4d6']);
    spawnPopup(`Good! +${gained}`, 320, 265, '#8ef083', 20);
    say(`Good cut! ${3 - s.hits} left for ${s.crop.name}.`);
  } else {
    s.score = Math.max(0, s.score - 10);
    s.shake = 1;
    Sound.bad();
    const hint = s.marker < 0.5 ? 'Too early! -10' : 'Too late! -10';
    spawnPopup(hint, markerX, 268, '#ff8f70', 17);
    say(`${hint} Aim for the green band.`);
  }

  if (s.hits === 3) {
    s.bag.push(s.crop.name);
    village();
    spawnPopup(`${s.crop.name} gathered!`, s.x, s.y - 44, '#ffd23f', 19);
    spawnBurst(s.x, s.y - 16, 16);
    say(
      s.bag.length === 6
        ? `All six gifts gathered! Bring them to the Kolam shrine at the centre.`
        : `${s.crop.name} added to your basket (${s.bag.length}/6).`
    );
  }
}

function setupKolamButtons() {
  if (s.done) {
    buttons([[s.level < 3 ? 'Next pattern' : 'Return to village', s.level < 3 ? kolam : village]]);
    return;
  }
  if (s.outOfSteps || s.levelTimeOut) {
    buttons([
      ['Reset pattern (R)', resetKolam],
      ['Back', village, 'secondary'],
    ]);
    return;
  }
  const hintLabel = Number.isFinite(s.hintsLeft) ? `Hint (${s.hintsLeft})` : 'Hint';
  buttons([
    [hintLabel, showKolamHint, 'secondary'],
    ['Reset', resetKolam, 'secondary'],
    ['Back', village, 'secondary'],
  ]);
}

function kolam() {
  s.scene = 'kolam';
  s.n = 3 + s.level;
  const board = Kolam.create(s.n, { mode: s.mode });
  s.tiles = board.tiles;
  s.initialTiles = board.initial;
  s.solution = board.solution;
  s.pathIndices = board.pathIndices;
  s.checkpoints = board.checkpoints;
  s.locked = board.locked;
  s.par = board.par;
  const extra = modeCfg().stepExtra;
  s.stepLimit = extra ? s.par + extra + (s.mode === 'medium' ? s.n : Math.floor(s.n / 2)) : 0;
  s.levelTimeLimit = Kolam.levelTimer(s.n, s.par, s.mode);
  s.levelTimeLeft = s.levelTimeLimit;
  s.levelTimeOut = false;
  s.outOfSteps = false;
  s.tileAngles = Array(s.n * s.n).fill(0);
  s.turns = 0;
  s.done = false;
  s.hintTile = -1;
  s.hintTimer = 0;
  s.hoverTile = -1;
  s.focusTile = 0;
  Sound.setScene('kolam');
  const diyaNote = `${s.checkpoints.length} Diya${s.checkpoints.length === 1 ? '' : 's'}`;
  const lockNote = s.locked.length ? ` • ${s.locked.length} locked anchor${s.locked.length === 1 ? '' : 's'}` : '';
  const timeNote = s.levelTimeLimit ? ` • ${fmtTime(s.levelTimeLimit)}` : '';
  say(`Pattern ${s.level + 1}/3: light ${diyaNote} and reach the pot${lockNote}${timeNote}.`);
  setupKolamButtons();
}

function resetKolam() {
  if (s.scene !== 'kolam' || s.done) return;
  s.tiles = [...s.initialTiles];
  s.tileAngles = Array(s.n * s.n).fill(0);
  s.turns = 0;
  s.outOfSteps = false;
  s.levelTimeLeft = s.levelTimeLimit;
  s.levelTimeOut = false;
  s.hintTile = -1;
  s.hintTimer = 0;
  say('Board reset. Timer and steps restored!');
  setupKolamButtons();
}

function showKolamHint() {
  if (s.scene !== 'kolam' || s.done || s.outOfSteps || s.levelTimeOut) return;
  if (s.hintsLeft <= 0) {
    Sound.bad();
    return say(`No hints left in ${modeCfg().label} mode.`);
  }
  const idx = Kolam.hint(s.tiles, s.solution, s.pathIndices, s.locked);
  if (idx < 0) return;
  if (Number.isFinite(s.hintsLeft)) s.hintsLeft--;
  s.hintTile = idx;
  s.hintTimer = 2.6;
  s.focusTile = idx;
  Sound.hint();
  say('Rotate the highlighted tile to extend the sunlight path.');
  setupKolamButtons();
}

function rotateKolamTile(i) {
  if (s.done || s.outOfSteps || s.levelTimeOut || i < 0 || i >= s.n * s.n) return;
  if (s.locked && s.locked.includes(i)) {
    Sound.bad();
    const size = KOLAM_BOARD / s.n;
    const tx = KOLAM_OX + (i % s.n) * size + size / 2;
    const ty = KOLAM_OY + Math.floor(i / s.n) * size + size / 2;
    spawnPopup('Locked', tx, ty - 14, '#e8cb8c', 15);
    return say('That brass-clamped tile is a locked anchor—build the path around it!');
  }
  s.tiles[i] = Kolam.rotate(s.tiles[i]);
  s.tileAngles[i] = (s.tileAngles[i] || 0) - Math.PI / 2;
  s.turns++;
  if (s.hintTile === i && Kolam.minTurns(s.tiles[i], s.solution[i]) === 0) {
    s.hintTile = -1;
    s.hintTimer = 0;
  }
  Sound.rotate();

  const res = Kolam.trace(s.tiles, s.n, s.checkpoints);
  if (!res.solved) {
    if (s.stepLimit && s.turns >= s.stepLimit) {
      s.outOfSteps = true;
      Sound.bad();
      say('Out of steps! Press Reset (R) to try this shrine again.');
      setupKolamButtons();
    } else if (res.diyasLit < (s.checkpoints || []).length && res.lit.has(s.n * s.n - 1) && (s.tiles[s.n * s.n - 1] & 2) !== 0) {
      say(`Pot reached, but light all ${s.checkpoints.length} Diya checkpoints (${res.diyasLit}/${s.checkpoints.length} lit)!`);
    }
    return;
  }

  s.done = true;
  const earnedStars = Kolam.stars(s.turns, s.par);
  s.kolamStars[s.level] = earnedStars;
  s.level++;
  const timeBonus = s.levelTimeLimit ? Math.round(s.levelTimeLeft * 2) : 0;
  const base = Math.max(150, 520 - Math.max(0, s.turns - s.par) * 15) + earnedStars * 40 + timeBonus;
  const gained = addPoints(base);
  s.lastKolamScore = gained;
  Sound.shrineLit();
  const potY = KOLAM_OY + KOLAM_BOARD - KOLAM_BOARD / (s.n * 2);
  spawnBurst(KOLAM_OX + KOLAM_BOARD + 54, potY, 26, ['#ffd23f', '#ff9d1c', '#fff4d6']);
  save();
  say([
    '',
    'Water flows to the fields! (Thai Pongal honours the sun and harvest.)',
    'The lamps are lit! (Decorated Kolams welcome prosperity and warmth.)',
    'The hearth awakens! (Now gather around the clay pot to cook Pongal.)',
  ][s.level]);
  setupKolamButtons();
}

function tileAtPoint(px, py) {
  const size = KOLAM_BOARD / s.n;
  const x = Math.floor((px - KOLAM_OX) / size);
  const y = Math.floor((py - KOLAM_OY) / size);
  if (x < 0 || y < 0 || x >= s.n || y >= s.n) return -1;
  return y * s.n + x;
}

function cook() {
  Object.assign(s, { scene: 'cook', added: 0, heat: 30, progress: 0, foam: 0, overflowed: false });
  Sound.setScene('cook');
  say('Add ingredients in order: the two roots tied to the pot, then what boils over, the grain, the sweet, the offering.');
  const shuffled = [...ORDER].sort(() => Math.random() - 0.5);
  buttons(shuffled.map((name) => [name, () => add(name)]));
}

function add(name) {
  if (name !== ORDER[s.added] || (s.added === 3 && !s.overflowed)) {
    s.score = Math.max(0, s.score - 30);
    Sound.bad();
    spawnPopup('-30', 320, 140, '#ff8f70', 18);
    if (s.added === 3 && !s.overflowed) {
      return say('Wait! Bring the milk to a boil and shout Pongalo Pongal! before adding the rice.');
    }
    return say('Not yet. Think about what comes next in the Pongal pot.');
  }
  s.added++;
  Sound.good();
  spawnBurst(320, 210, 14);
  spawnPopup(`${name}!`, 320, 165, '#ffd23f', 19);
  if (s.added === 3) {
    const rest = [...ORDER.slice(3)].sort(() => Math.random() - 0.5);
    say('Keep the heat green. When the foam enters the golden band, shout Pongalo Pongal! (or press Space).');
    buttons([
      ['Stoke fire', stokeFire],
      ['Pongalo Pongal!', shout],
      ...rest.map((n) => [n, () => add(n), 'secondary']),
    ]);
  }
  if (s.added === 6) finale();
}

function stokeFire() {
  if (s.scene !== 'cook') return;
  s.heat = Math.min(100, s.heat + 14);
  Sound.stoke();
  spawnBurst(320, 390, 8, ['#ff8a1f', '#ffd23f']);
}

function shout() {
  if (s.scene !== 'cook' || s.added < 3 || s.overflowed) return;
  if (s.foam < 0.8) {
    Sound.bad();
    spawnPopup('Too early!', 320, 150, '#ff8f70', 18);
    return say('Too early! Stoke the fire and wait until the foam reaches the golden band.');
  }
  s.overflowed = true;
  const base = Math.max(300, Math.round(1000 - Math.abs(s.foam - 1) * 1600));
  const bonus = addPoints(base);
  Sound.shrineLit();
  spawnBurst(320, 185, 28, ['#fffaf0', '#ffd23f', '#ff9d1c']);
  spawnPopup(`Pongalo Pongal! +${bonus}`, 320, 140, '#ffd23f', 22);
  say('Pongalo Pongal! Now add the rice, then the sugarcane sweet, then the flowers.');
}

function timeoutScene() {
  s.scene = 'timeout';
  s.timeLeft = 0;
  Sound.bad();
  try { localStorage.removeItem('pongal-save'); } catch { /* storage blocked */ }
  say(`Time ran out in ${modeCfg().label} mode! Score ${s.score}. Try again or switch to Easy.`);
  buttons([
    ['Try again', () => { reset({ mode: s.mode }); village(); }],
    ['Switch to Easy', () => { setMode('easy'); village(); }, 'secondary'],
    ['Back to menu', title, 'secondary'],
  ]);
}

function finale() {
  s.scene = 'finale';
  Sound.setScene('finale');
  Sound.victory();
  best = Math.max(best, s.score);
  try {
    localStorage.setItem('pongal-best', best);
    localStorage.removeItem('pongal-save');
  } catch { /* storage blocked */ }
  const rank = s.score > 2400 ? 'Harvest Master' : s.score > 1800 ? 'Kolam Keeper' : 'Village Helper';
  const awards = ['Full Basket', 'Kolam Light Bearer', 'Pongalo Pongal'];
  if ((s.kolamStars || []).reduce((a, b) => a + b, 0) === 9) awards.push('Kolam Master');
  if (s.score > 2400) awards.push('Perfect Harvest');
  say(`Happy Pongal! Score ${s.score} (best ${best}). Title: ${rank}. Achievements: ${awards.join(', ')}.`);
  buttons([['Play again', title]]);
}

function update(dt) {
  s.time += dt;
  if (s.scene === 'kolam' && !s.done && !s.outOfSteps && !s.levelTimeOut && s.levelTimeLimit > 0) {
    s.levelTimeLeft = Math.max(0, s.levelTimeLeft - dt);
    if (s.levelTimeLeft <= 0) {
      s.levelTimeOut = true;
      Sound.bad();
      say("Time's up on this shrine! Press Reset (R) to restart it with a fresh timer.");
      setupKolamButtons();
    }
  }
  if (modeCfg().timeLimit > 0 && ['village', 'harvest', 'kolam', 'cook'].includes(s.scene)) {
    s.timeLeft = Math.max(0, s.timeLeft - dt);
    if (s.timeLeft <= 0) return timeoutScene();
  }
  if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 4.5);
  if (s.hintTimer > 0) s.hintTimer = Math.max(0, s.hintTimer - dt);

  if (s.tileAngles) {
    const decay = Math.exp(-14 * dt);
    for (let i = 0; i < s.tileAngles.length; i++) {
      if (Math.abs(s.tileAngles[i]) > 0.002) s.tileAngles[i] *= decay;
      else s.tileAngles[i] = 0;
    }
  }

  for (let i = s.particles.length - 1; i >= 0; i--) {
    const p = s.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 180 * dt;
    p.life -= dt;
    if (p.life <= 0) s.particles.splice(i, 1);
  }
  for (let i = s.popups.length - 1; i >= 0; i--) {
    const f = s.popups[i];
    f.y += f.vy * dt;
    f.life -= dt;
    if (f.life <= 0) s.popups.splice(i, 1);
  }

  if (s.scene === 'village') {
    const k = s.keys;
    let dx = !!(k.arrowright || k.d) - !!(k.arrowleft || k.a);
    let dy = !!(k.arrowdown || k.s) - !!(k.arrowup || k.w);
    if (dx || dy) {
      s.target = null;
      s.autoInteract = null;
    } else if (s.target && Math.hypot(s.target[0] - s.x, s.target[1] - s.y) > 8) {
      [dx, dy] = [s.target[0] - s.x, s.target[1] - s.y];
    } else if (s.target) {
      s.target = null;
    }
    s.moving = !!(dx || dy);
    const d = Math.hypot(dx, dy) || 1;
    const x = Math.min(620, Math.max(20, s.x + (dx / d) * 180 * dt));
    const y = Math.min(455, Math.max(170, s.y + (dy / d) * 180 * dt));
    const blocked = (a, b) => [[POT.x, POT.y], [190, 250], [95, 208]].some(([ox, oy]) => Math.hypot(a - ox, b - oy) < 28);
    if (!blocked(x, s.y)) s.x = x;
    if (!blocked(s.x, y)) s.y = y;

    if (s.autoInteract && near(s.autoInteract)) {
      const target = s.autoInteract;
      s.autoInteract = null;
      s.target = null;
      if (target.name && !s.bag.includes(target.name)) harvest(target);
      else if (target === SHRINE || target === POT) interact();
    }
  }
  if (s.scene === 'harvest') {
    s.clock += dt * s.crop.speed * modeCfg().cropSpeed;
    s.marker = (Math.sin(s.clock * 2.5) + 1) / 2;
  }
  if (s.scene === 'cook' && s.added >= 3 && !s.overflowed) {
    s.heat = Math.max(0, s.heat - modeCfg().heatDecay * dt);
    const ideal = s.heat > 45 && s.heat < 75;
    s.foam = Math.max(0, s.foam + (ideal ? 0.095 : s.heat >= 75 ? 0.2 : -0.04) * dt);
    if (s.foam > 1.25) {
      s.foam = 0.35;
      s.score = Math.max(0, s.score - 100);
      Sound.bad();
      spawnPopup('Boiled over! -100', 320, 145, '#ff8f70', 20);
      say('The milk spilled before the blessing. Bring it up again and shout in the gold band.');
    }
  }
}

let last = 0;
function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (!s.paused && !s.showHelp) update(dt);
  ({ kolam: drawKolam, harvest: drawHarvest, cook: drawCook }[s.scene] || drawVillage)();
  if (s.scene === 'title') {
    box('rgba(36,16,6,.68)', 90, 188, 460, 158, 24);
    strokeBox('#ffd23f', 3, 90, 188, 460, 158, 24);
    label('PONGAL', 320, 266 + Math.sin(s.time * 2) * 4, 70, '#ffd23f');
    label('Sunrise of the Harvest', 320, 316, 28, '#fff4d6');
    petals(30);
  }
  if (s.showHelp) {
    drawHelpOverlay();
  } else if (s.paused) {
    box('rgba(20,10,5,.72)', 0, 0, 640, 480);
    label('Paused', 320, 230, 48, '#ffd23f');
    label('Press Resume or P', 320, 276, 18);
  }
  const basket = s.scene === 'title' ? '' : `Basket: ${s.bag.join(', ') || 'empty'}`;
  if ($('bag').textContent !== basket) $('bag').textContent = basket;
  const timed = modeCfg().timeLimit > 0 && s.scene !== 'title' && s.scene !== 'finale';
  const timerPart = timed ? `  •  ${fmtTime(s.timeLeft)}` : s.scene !== 'title' ? `  •  ${modeCfg().label}` : '';
  const gText = s.scene === 'title' ? 'Pongal: Sunrise of the Harvest' : `${goal()}  •  Score ${s.score}${timerPart}`;
  if ($('goal').textContent !== gText) $('goal').textContent = gText;
  const urgent = timed && s.timeLeft <= 30;
  if ($('goal').classList.contains('urgent') !== urgent) $('goal').classList.toggle('urgent', urgent);
  updatePips();
  requestAnimationFrame(loop);
}

function canvasPoint(e) {
  const r = canvas.getBoundingClientRect();
  return [
    ((e.clientX - r.left) / r.width) * LOGIC_W,
    ((e.clientY - r.top) / r.height) * LOGIC_H,
  ];
}

canvas.addEventListener('pointermove', (e) => {
  if (s.paused || s.scene !== 'kolam') {
    s.hoverTile = -1;
    return;
  }
  const [x, y] = canvasPoint(e);
  s.hoverTile = tileAtPoint(x, y);
});

canvas.addEventListener('pointerleave', () => {
  s.hoverTile = -1;
});

canvas.addEventListener('pointerdown', (e) => {
  Sound.start();
  if (s.showHelp) { toggleHelp(false); return; }
  const [x, y] = canvasPoint(e);
  if (s.paused) return;
  if (s.scene === 'village') {
    const clickedCrop = CROPS.find((k) => !s.bag.includes(k.name) && Math.hypot(x - k.x, y - k.y) < 38);
    if (clickedCrop) {
      s.target = [clickedCrop.x, clickedCrop.y];
      s.autoInteract = clickedCrop;
    } else if (Math.hypot(x - SHRINE.x, y - (SHRINE.y + 10)) < 50) {
      s.target = [SHRINE.x, SHRINE.y + 22];
      s.autoInteract = SHRINE;
    } else if (Math.hypot(x - POT.x, y - POT.y) < 38) {
      s.target = [POT.x, POT.y + 28];
      s.autoInteract = POT;
    } else {
      s.target = [x, y];
      s.autoInteract = null;
    }
  }
  if (s.scene === 'kolam') {
    const idx = tileAtPoint(x, y);
    if (idx >= 0) {
      s.focusTile = idx;
      rotateKolamTile(idx);
    }
  }
  if (s.scene === 'harvest') cut();
});

addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key.startsWith('arrow') || key === ' ') e.preventDefault();
  if (key === '?' || key === 'escape' && s.showHelp) return toggleHelp();
  if (s.showHelp) return;
  if (key === 'p') return $('pause').onclick();
  if (s.paused) return;
  s.keys[key] = true;

  if (s.scene === 'kolam' && !s.done) {
    const col = s.focusTile % s.n;
    const row = Math.floor(s.focusTile / s.n);
    if (key === 'arrowleft' || key === 'a') s.focusTile = row * s.n + ((col + s.n - 1) % s.n);
    if (key === 'arrowright' || key === 'd') s.focusTile = row * s.n + ((col + 1) % s.n);
    if (key === 'arrowup' || key === 'w') s.focusTile = ((row + s.n - 1) % s.n) * s.n + col;
    if (key === 'arrowdown' || key === 's') s.focusTile = ((row + 1) % s.n) * s.n + col;
    if ((key === ' ' || key === 'enter') && !e.repeat) {
      Sound.start();
      rotateKolamTile(s.focusTile);
    }
    if (key === 'h' && !e.repeat) showKolamHint();
    if (key === 'r' && !e.repeat) resetKolam();
    return;
  }

  if (key === 'e') interact();
  if (key === ' ' && !e.repeat) {
    if (s.scene === 'harvest') cut();
    else if (s.scene === 'cook' && s.added >= 3 && !s.overflowed) {
      if (s.foam >= 0.8 && s.foam <= 1.2) shout();
      else stokeFire();
    }
  }
});

addEventListener('keyup', (e) => { s.keys[e.key.toLowerCase()] = false; });

function toggleHelp(force) {
  s.showHelp = typeof force === 'boolean' ? force : !s.showHelp;
  Sound.setPaused(s.paused || s.showHelp);
  $('actions').inert = s.paused || s.showHelp;
  $('helpBtn').setAttribute('aria-pressed', String(s.showHelp));
}

$('helpBtn').onclick = () => {
  Sound.start();
  Sound.click();
  toggleHelp();
};

$('mute').onclick = () => {
  Sound.start();
  Sound.setMuted(!Sound.muted);
  syncMuteLabel();
};

$('pause').onclick = () => {
  if (s.showHelp) toggleHelp(false);
  s.paused = !s.paused;
  Sound.setPaused(s.paused);
  $('pause').textContent = s.paused ? 'Resume' : 'Pause';
  $('actions').inert = s.paused;
};

syncMuteLabel();
title();
requestAnimationFrame(loop);
