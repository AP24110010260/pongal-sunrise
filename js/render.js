// Scene rendering. Reads the shared game state `s`.
function scenery() {
  const bright = s.scene === 'finale' ? 1 : s.level / 3;
  const sky = c.createLinearGradient(0, 0, 0, 175);
  sky.addColorStop(0, `hsl(${230 - bright * 22},58%,${20 + bright * 34}%)`);
  sky.addColorStop(1, `hsl(${20 + bright * 22},88%,${54 + bright * 16}%)`);
  box(sky, 0, 0, 640, 180);
  const sunY = 120 - bright * 60;
  sunRays(430, sunY, 12, 26, 110, s.time, `rgba(255,220,107,${0.12 + bright * 0.14})`);
  glow(430, sunY, 96, '255,214,90', 0.65);
  disc('#ffdc6b', 430, sunY, 24);
  disc('#fff5c0', 425, sunY - 5, 8);
  for (let i = 0; i < 3; i++) {
    const x = (s.time * 12 + i * 250) % 720 - 40, y = 30 + i * 18;
    disc('rgba(255,245,225,.55)', x, y, 34, 9);
    disc('rgba(255,245,225,.55)', x + 14, y - 6, 18, 11);
  }
  // Distant sunrise birds gliding peacefully across the sky
  for (let i = 0; i < 4; i++) {
    const bx = (s.time * (18 + i * 4) + i * 170) % 700 - 30;
    const by = 48 + Math.sin(s.time * 1.4 + i * 2) * 8 + i * 11;
    const wing = Math.sin(s.time * 6 + i * 1.7) * 4;
    line('rgba(46,24,14,.55)', 1.6, bx - 7, by - wing, bx, by, bx + 7, by - wing);
  }
  shape('#51756a', 0, 170, 90, 90, 200, 150, 320, 100, 450, 155, 560, 85, 640, 140, 640, 180);
  box(s.level ? '#5d9b3f' : '#7d8048', 0, 160, 640, 320);
  for (const fx of [20, 450]) for (let row = 0; row < 5; row++) for (let i = 0; i < 17; i++) {
    const x = fx + i * 10, y = 385 + row * 20;
    line(s.level ? '#d8c04a' : '#9a9355', 2, x, y, x + Math.sin(s.time * 2 + i + row) * 3, y - 12);
  }
  shape('#c98a52', 296, 165, 344, 165, 390, 480, 250, 480);
  box('#c98a52', 30, 275, 580, 36, 18);
  temple(320, 180);
  house(70, 170, '#f3dfb0', '#a64b2a');
  house(180, 165, '#efc48d', '#8f3b22');
  house(465, 165, '#f3dfb0', '#8f3b22');
  house(575, 170, '#e9b7a0', '#a64b2a');
  line('#3b5a2a', 2, 20, 100, 220, 118, 420, 112, 620, 98);
  for (let x = 40; x < 620; x += 26) {
    shape(
      ['#ff8a1f', '#ffd23f', '#d94666'][(x / 26 | 0) % 3],
      x, 108, x + 14, 109, x + 7, 124 + Math.sin(s.time * 3 + x) * 2
    );
  }
  if (s.level > 1) for (let x = 30; x < 640; x += 65) {
    glow(x, 200, 18, '255,170,40');
    box('#a64b2a', x - 6, 201, 12, 5, 3);
    disc('#ffd23f', x, 196, 3, 6);
  }
}

function petals(n) {
  for (let i = 0; i < n; i++) {
    disc(
      ['#ff8a1f', '#ffd23f', '#ff6f91'][i % 3],
      (i * 97 + Math.sin(s.time + i) * 20) % 640,
      (i * 53 + s.time * 40) % 480,
      4, 2.5, s.time + i
    );
  }
}

function drawParticles() {
  for (const p of s.particles) {
    const a = Math.max(0, p.life / p.max);
    c.globalAlpha = a;
    disc(p.color, p.x, p.y, p.r * (0.4 + 0.6 * a));
  }
  c.globalAlpha = 1;
}

function drawPopups() {
  for (const f of s.popups) {
    c.globalAlpha = Math.max(0, f.life / f.max);
    label(f.text, f.x, f.y, f.size || 18, f.color || '#ffd23f');
  }
  c.globalAlpha = 1;
}

function drawVillage() {
  scenery();
  disc('#8f4029', SHRINE.x, SHRINE.y + 12, 46, 24);
  if (s.level > 0) glow(SHRINE.x, SHRINE.y + 12, 44 + s.level * 14, '255,210,63', 0.45);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, col = s.level > 2 ? '#ffd23f' : '#fff4d6';
    line(col, 2, SHRINE.x, SHRINE.y + 12, SHRINE.x + Math.cos(a) * 36, SHRINE.y + 12 + Math.sin(a) * 18);
    disc(col, SHRINE.x + Math.cos(a) * 40, SHRINE.y + 12 + Math.sin(a) * 20, 3);
  }
  // Well and cow
  disc('#8d8479', 190, 250, 24, 14);
  disc('#24566b', 190, 247, 17, 8);
  const rip = (s.time * 0.8) % 1;
  ring(`rgba(190,235,245,${(1 - rip) * 0.45})`, 1.4, 190, 247, 4 + rip * 11, 2 + rip * 5);
  line('#5a3018', 4, 168, 250, 168, 212, 212, 212, 212, 250);
  disc('#f4ead8', 90, 205, 28, 16);
  disc('#8a5532', 80, 200, 10, 7);
  disc('#f4ead8', 118, 192, 11, 12);
  // Subtle garland on the festive village cow once shrines awaken
  if (s.level >= 2) line('#ff8a1f', 3, 108, 201, 116, 206, 124, 201);
  line('#5a3018', 4, 74, 218, 74, 232);
  line('#5a3018', 4, 104, 218, 104, 232);
  disc('#22130c', 121, 190, 2);

  // Subtle ground click destination ring
  if (s.scene === 'village' && s.target) {
    const pulse = (Math.sin(s.time * 8) + 1) / 2;
    ring(`rgba(255,210,63,${0.4 + pulse * 0.4})`, 2.5, s.target[0], s.target[1], 10 + pulse * 5, 5 + pulse * 2.5);
  }

  // Highlight interactables when ready
  const shrineReady = s.bag.length === 6 && s.level < 3;
  const potReady = s.level === 3;
  if (shrineReady) {
    ring(`rgba(255,210,63,${0.55 + Math.sin(s.time * 5) * 0.3})`, 3, SHRINE.x, SHRINE.y + 12, 54, 30);
  }
  if (potReady) {
    ring(`rgba(255,210,63,${0.55 + Math.sin(s.time * 5) * 0.3})`, 3, POT.x, POT.y + 16, 36, 16);
  }

  for (const k of CROPS) if (!s.bag.includes(k.name)) {
    glow(k.x, k.y, 34, '255,240,150');
    crop(k.name, k.x, k.y, s.time);
    if (s.scene === 'village') label(k.name, k.x, k.y + 34, 13);
  }
  person(380, 355, '#7b3f6b', 0, '#cfc8c0');
  person(SHRINE.x + 58, SHRINE.y + 5, '#e8860c');
  pot(POT.x, POT.y);
  // Warm steam rising from the Pongal pot once all three shrines are lit
  if (s.level >= 3 || s.scene === 'finale') {
    for (let i = 0; i < 4; i++) {
      const sy = POT.y - 24 - ((s.time * 24 + i * 16) % 52);
      const sx = POT.x + Math.sin(s.time * 2.5 + i * 1.8) * 8;
      disc('rgba(255,250,240,.28)', sx, sy, 5 + (POT.y - 24 - sy) * 0.08);
    }
  }

  if (s.scene === 'finale') {
    ['#d94666', '#2d8a84', '#e8860c', '#7b3f6b'].forEach((col, i) =>
      person(130 + i * 125, 430 - Math.abs(Math.sin(s.time * 4 + i)) * 18, col, s.time + i)
    );
    box('rgba(46,20,8,.76)', 105, 118, 430, 178, 22);
    strokeBox('#ffd23f', 3, 105, 118, 430, 178, 22);
    label('HAPPY PONGAL!', 320, 166, 38, '#ffd23f');
    label(`Score ${s.score}  •  Best ${best}`, 320, 206, 20, '#fff4d6');
    const rank = s.score > 2400 ? 'Harvest Master' : s.score > 1800 ? 'Kolam Keeper' : 'Village Helper';
    label(rank, 320, 240, 22, '#ffae42');
    const totalStars = (s.kolamStars || []).reduce((a, b) => a + b, 0);
    if (totalStars > 0) {
      label(`Kolam Stars: ${totalStars} / 9`, 320, 272, 16, '#ffd23f');
    }
    petals(60);
  } else {
    person(s.x, s.y - 6, '#1f6f8b', s.moving ? s.time : 0);
    const close = [...CROPS.filter((k) => !s.bag.includes(k.name)), SHRINE, POT].find(near);
    if (close && s.scene === 'village') {
      const prompt = close.name ? `Gather ${close.name} (E)` : close === SHRINE ? 'Shrine (E)' : 'Pongal Pot (E)';
      const py = s.y - 54 + Math.sin(s.time * 5) * 3;
      const w = Math.max(96, prompt.length * 7.8 + 18);
      box('rgba(42,18,8,.85)', s.x - w / 2, py - 18, w, 24, 12);
      strokeBox('#ffd23f', 1.5, s.x - w / 2, py - 18, w, 24, 12);
      label(prompt, s.x, py - 1, 13, '#ffd23f');
    }
    petals(s.level * 6);
  }
  drawParticles();
  drawPopups();
}

function drawKolam() {
  const bg = c.createRadialGradient(320, 240, 40, 320, 240, 400);
  bg.addColorStop(0, '#8d3a1c');
  bg.addColorStop(0.55, '#5c2214');
  bg.addColorStop(1, '#31100a');
  box(bg, 0, 0, 640, 480);

  const boardSize = 344;
  const ox = (640 - boardSize) / 2;
  const oy = 76;
  const size = boardSize / s.n;
  const { lit, solved } = Kolam.trace(s.tiles, s.n);

  // Subtle decorative brass frame around the board
  box('rgba(32,12,6,.55)', ox - 10, oy - 10, boardSize + 20, boardSize + 20, 18);
  strokeBox('rgba(232,163,23,.55)', 2.5, ox - 10, oy - 10, boardSize + 20, boardSize + 20, 18);

  // Sun entry & pot exit indicators
  const entryY = oy + size / 2;
  const exitY = oy + boardSize - size / 2;
  sunRays(ox - 54, entryY, 10, 18, 42, s.time, 'rgba(255,214,90,.24)');
  glow(ox - 54, entryY, 46, '255,214,90', 0.7);
  disc('#ffdc6b', ox - 54, entryY, 19);
  disc('#fff6cc', ox - 58, entryY - 5, 6);
  const arrowPulse = Math.sin(s.time * 6) * 3;
  const startConnected = (s.tiles[0] & 8) !== 0;
  chevron(startConnected ? '#ffd23f' : 'rgba(255,214,90,.7)', ox - 20 + arrowPulse, entryY, 8, 1);

  if (solved) glow(ox + boardSize + 54, exitY, 54, '255,210,63', 0.8);
  pot(ox + boardSize + 54, exitY, solved ? 1.1 : 1);
  chevron(solved ? '#ffd23f' : 'rgba(255,244,214,.6)', ox + boardSize + 19 + (solved ? 0 : arrowPulse), exitY, 8, 1);

  // Subtle background pulli dot grid between tiles
  for (let gx = 0; gx <= s.n; gx++) {
    for (let gy = 0; gy <= s.n; gy++) {
      disc('rgba(255,244,214,.2)', ox + gx * size, oy + gy * size, 2.2);
    }
  }

  s.tiles.forEach((mask, i) => {
    const col = i % s.n;
    const row = Math.floor(i / s.n);
    const x = ox + col * size;
    const y = oy + row * size;
    const mx = x + size / 2;
    const my = y + size / 2;
    const isLit = lit.has(i);
    const isHover = !solved && (s.hoverTile === i || s.focusTile === i);
    const isHint = !solved && s.hintTile === i && s.hintTimer > 0;
    const angle = (s.tileAngles && s.tileAngles[i]) || 0;

    // Terracotta tile body
    const tileGrad = c.createRadialGradient(mx, my - size * 0.14, size * 0.06, mx, my, size * 0.65);
    if (isLit) {
      tileGrad.addColorStop(0, '#c66335');
      tileGrad.addColorStop(1, '#8f3b20');
    } else {
      tileGrad.addColorStop(0, '#8d3f26');
      tileGrad.addColorStop(1, '#682a19');
    }
    box(tileGrad, x + 3, y + 3, size - 6, size - 6, 12);
    strokeBox(
      isHint ? '#ffd23f' : isLit ? 'rgba(255,214,90,.65)' : 'rgba(255,244,214,.16)',
      isHint ? 3 : isLit ? 2 : 1.2,
      x + 3, y + 3, size - 6, size - 6, 12
    );

    // Subtle traditional corner pulli dots
    const inset = 11;
    for (const [dx, dy] of [[inset, inset], [size - inset, inset], [inset, size - inset], [size - inset, size - inset]]) {
      disc(isLit ? 'rgba(255,220,107,.55)' : 'rgba(255,244,214,.25)', x + dx, y + dy, 2);
    }

    if (isLit) glow(mx, my, size * 0.56, '255,210,63', 0.45);
    if (isHint) {
      const hp = (Math.sin(s.time * 12) + 1) / 2;
      glow(mx, my, size * 0.62, '255,230,90', 0.35 + hp * 0.35);
      strokeBox(`rgba(255,235,130,${0.55 + hp * 0.45})`, 3.5, x + 2, y + 2, size - 4, size - 4, 13);
    }
    if (isHover) {
      strokeBox('rgba(255,244,214,.85)', 2.5, x + 4, y + 4, size - 8, size - 8, 11);
    }

    // Rotate drawn rice-flour Kolam strokes smoothly inside the clipped tile bounds
    c.save();
    c.beginPath();
    c.roundRect(x + 3, y + 3, size - 6, size - 6, 12);
    c.clip();
    c.translate(mx, my);
    c.rotate(angle);
    const half = size / 2;
    const strokeMain = isLit ? '#ffd23f' : '#fff4d6';
    const strokeOuter = isLit ? 'rgba(255,155,30,.55)' : 'rgba(59,31,11,.45)';
    const armWidth = Math.max(6.5, size * 0.088);

    const arms = [
      [1, 0, -half],
      [2, half, 0],
      [4, 0, half],
      [8, -half, 0],
    ];
    const activeArms = arms.filter(([bit]) => mask & bit);
    const isCorner =
      activeArms.length === 2 &&
      !((mask === 5) || (mask === 10));

    function strokePath(colour, width) {
      c.strokeStyle = colour;
      c.lineWidth = width;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      if (isCorner) {
        const [, x1, y1] = activeArms[0];
        const [, x2, y2] = activeArms[1];
        c.moveTo(x1, y1);
        c.quadraticCurveTo(0, 0, x2, y2);
      } else {
        for (const [, ex, ey] of activeArms) {
          c.moveTo(0, 0);
          c.lineTo(ex, ey);
        }
      }
      c.stroke();
    }

    strokePath(strokeOuter, armWidth + 4);
    strokePath(strokeMain, armWidth);
    strokePath('rgba(255,255,255,.45)', Math.max(1.8, armWidth * 0.28));

    if (isLit) {
      const t = (s.time * 0.95 + i * 0.17) % 1;
      if (isCorner) {
        const [, x1, y1] = activeArms[0];
        const [, x2, y2] = activeArms[1];
        const inv = 1 - t;
        const bx = inv * inv * x1 + t * t * x2;
        const by = inv * inv * y1 + t * t * y2;
        disc('#ffffff', bx, by, 3.4);
      } else {
        for (const [, ex, ey] of activeArms) {
          disc('#ffffff', ex * t, ey * t, 3.2);
        }
      }
    }
    // Traditional center pulli flower knot (offset subtly toward inner curve on corners)
    if (isCorner) {
      const [, x1, y1] = activeArms[0];
      const [, x2, y2] = activeArms[1];
      const kx = (x1 + x2) * 0.22;
      const ky = (y1 + y2) * 0.22;
      disc(isLit ? '#ff9d1c' : '#d6b28a', kx, ky, Math.max(6, size * 0.08));
      disc(isLit ? '#fff8d4' : '#fff4d6', kx, ky, Math.max(3.6, size * 0.048));
    } else {
      disc(isLit ? '#ff9d1c' : '#d6b28a', 0, 0, Math.max(7.5, size * 0.1));
      disc(isLit ? '#fff8d4' : '#fff4d6', 0, 0, Math.max(4.5, size * 0.06));
    }
    c.restore();
  });

  // Top HUD strip inside canvas
  const displayPattern = solved ? Math.min(3, s.level) : Math.min(3, s.level + 1);
  label(`Pattern ${displayPattern} of 3`, 200, 42, 22, '#ffd23f');
  label(`Turns: ${s.turns}  (Par ${s.par})`, 432, 42, 18, '#fff4d6');

  // Star rating preview bar
  const earnedStars = Kolam.stars(Math.max(1, s.turns), s.par);
  for (let k = 0; k < 3; k++) {
    starShape(k < earnedStars ? '#ffd23f' : 'rgba(255,244,214,.22)', 294 + k * 26, 444, 10);
  }

  if (solved) {
    box('rgba(46,20,8,.82)', 170, 212, 300, 74, 18);
    strokeBox('#ffd23f', 2.5, 170, 212, 300, 74, 18);
    label(['', 'Water flows!', 'Lamps lit!', 'Hearth awakes!'][s.level] || 'Lit!', 320, 246, 26, '#ffd23f');
    const gained = s.lastKolamScore || 0;
    label(`+${gained} pts  •  ${earnedStars} star${earnedStars === 1 ? '' : 's'}`, 320, 272, 15, '#fff4d6');
    petals(55);
  }
  drawParticles();
  drawPopups();
}

function drawHarvest() {
  const shakeX = s.shake > 0 ? Math.sin(s.time * 65) * s.shake * 7 : 0;
  c.save();
  c.translate(shakeX, 0);
  const bg = c.createRadialGradient(320, 200, 30, 320, 240, 390);
  bg.addColorStop(0, '#317a4d');
  bg.addColorStop(1, '#163c27');
  box(bg, 0, 0, 640, 480);
  glow(320, 185, 220, '255,230,130', 0.55);
  crop(s.crop.name, 320, 200, s.time, 3.8);

  // Progress cut pips (positioned cleanly above all crop tops)
  for (let i = 0; i < 3; i++) {
    const px = 280 + i * 40;
    disc(i < s.hits ? '#ffd23f' : 'rgba(255,244,214,.2)', px, 56, 12);
    ring('#fff4d6', 2, px, 56, 12);
  }

  // Timing bar
  const barX = 100;
  const barW = 440;
  const b = band();
  const perf = b * 0.38;
  box('#3b1f0b', barX - 8, 294, barW + 16, 52, 26);
  strokeBox('#e8a317', 2, barX - 8, 294, barW + 16, 52, 26);
  box('#57c84d', 320 - b * barW, 301, b * 2 * barW, 38, 8);
  box('#ffd23f', 320 - perf * barW, 301, perf * 2 * barW, 38, 5);
  line('rgba(255,255,255,.55)', 2, 320, 297, 320, 343);
  box('#ffffff', barX + s.marker * barW - 3, 286, 6, 68, 3);

  label(`${s.crop.name}: ${s.hits} of 3 cuts`, 320, 396, 24);
  label('Gold center = Perfect (+80)  •  Green = Good (+50)', 320, 428, 14, '#ffe5a3');
  drawParticles();
  drawPopups();
  c.restore();
}

function drawCook() {
  const bg = c.createLinearGradient(0, 0, 0, 480);
  bg.addColorStop(0, '#2d1a33');
  bg.addColorStop(1, '#4d2b47');
  box(bg, 0, 0, 640, 480);
  box('#8f4029', 0, 390, 640, 90);
  glow(320, 390, 80 + s.heat, '255,120,30', 0.65);
  for (let i = 0; i < 5; i++) {
    const h = 20 + s.heat * 0.7 + Math.sin(s.time * 9 + i * 2) * 10, x = 260 + i * 30;
    shape('#ff8a1f', x - 15, 400, x, 400 - h, x + 15, 400);
    shape('#ffd23f', x - 7, 400, x, 400 - h / 2, x + 7, 400);
  }
  pot(320, 280, 4);
  if (s.added >= 3) {
    disc('#fffaf0', 320, 193 - s.foam * 16, 56, 6 + s.foam * 14);
  }
  if (s.overflowed) {
    for (let i = 0; i < 7; i++) {
      line('#fffaf0', 11, 265 + i * 18, 190, 265 + i * 18, 225 + 25 * Math.abs(Math.sin(s.time * 2 + i)));
    }
  }
  for (let i = 0; i < s.added * 3; i++) {
    disc(
      'rgba(255,255,255,.32)',
      270 + (i * 37) % 100 + Math.sin(s.time * 2 + i) * 8,
      180 - (s.time * 40 + i * 33) % 120,
      8
    );
  }

  // Heat gauge (left)
  box('#221622', 46, 120, 26, 250, 13);
  strokeBox('rgba(255,244,214,.35)', 1.5, 46, 120, 26, 250, 13);
  box('#57c84d', 47, 182, 24, 75, 4);
  box('#ff8a1f', 38, 364 - s.heat * 2.4, 42, 9, 4);
  label('Heat', 59, 402, 16);

  // Foam / boil-over gauge (left-inner, visible once milk is added)
  if (s.added >= 3 && !s.overflowed) {
    const fX = 98;
    const fH = 250;
    const fY = 120;
    box('#221622', fX, fY, 22, fH, 11);
    strokeBox('rgba(255,244,214,.35)', 1.5, fX, fY, 22, fH, 11);
    // Shout window: foam 0.8 .. 1.2
    const winTop = fY + fH * (1 - 1.2 / 1.25);
    const winBot = fY + fH * (1 - 0.8 / 1.25);
    box('#ffd23f', fX + 1, winTop, 20, winBot - winTop, 4);
    const filledH = Math.min(1, s.foam / 1.25) * fH;
    box('#fffaf0', fX + 3, fY + fH - filledH, 16, filledH, 4);
    label('Foam', fX + 11, 402, 15);
    if (s.foam >= 0.8 && s.foam <= 1.2) {
      const pulse = (Math.sin(s.time * 10) + 1) / 2;
      label('SHOUT NOW!', 320, 96, 26 + pulse * 3, '#ffd23f');
    }
  }

  label(`Added ${s.added} of 6`, 320, 44, 24);
  ORDER.forEach((name, i) => {
    if (i < s.added) crop(name, 590, 70 + i * 62, s.time);
  });
  drawParticles();
  drawPopups();
}

function drawHelpOverlay() {
  box('rgba(20,10,5,.82)', 0, 0, 640, 480);
  box('rgba(52,22,11,.96)', 68, 56, 504, 368, 20);
  strokeBox('#ffd23f', 2.5, 68, 56, 504, 368, 20);
  label('Pongal: Sunrise of the Harvest', 320, 102, 24, '#ffd23f');
  c.font = '15px Georgia, serif';
  c.fillStyle = '#ffe5a3';
  c.textAlign = 'center';
  const lines = [
    'Celebrate Thai Pongal: gather 6 harvest gifts, awaken 3',
    'Pulli-Kolam light circuits, and cook the sweet rice pot.',
    '',
    'Village: WASD / Arrows or click any crop, shrine, or pot',
    'Interact: E (or auto-walk by clicking the object)',
    'Harvest: Space or tap inside green (gold = Perfect +80)',
    'Kolam: Click tile (or Arrows + Space)  •  H Hint  •  R Reset',
    'Cooking: Order the 6 gifts, keep heat green, shout in gold',
    'Pause: P   •   Close this guide: ?, Esc, or click anywhere',
  ];
  lines.forEach((txt, idx) => {
    c.fillStyle = idx < 2 ? '#ffe5a3' : idx === 8 ? '#ffd23f' : '#fff4d6';
    c.fillText(txt, 320, 146 + idx * 28);
  });
}
