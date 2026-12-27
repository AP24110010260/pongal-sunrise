// Scene rendering with rich 2.5D depth and lighting. Reads the shared game state `s`.
function scenery() {
  const bright = s.scene === 'finale' ? 1 : s.level / 3;
  // Multi-stop atmospheric dawn -> golden sunrise sky
  const sky = c.createLinearGradient(0, 0, 0, 180);
  sky.addColorStop(0, `hsl(${234 - bright * 26},58%,${18 + bright * 34}%)`);
  sky.addColorStop(0.55, `hsl(${12 + bright * 24},72%,${40 + bright * 26}%)`);
  sky.addColorStop(1, `hsl(${26 + bright * 18},92%,${60 + bright * 14}%)`);
  box(sky, 0, 0, 640, 182);

  const sunY = 122 - bright * 62;
  sunRays(430, sunY, 14, 24, 140, s.time, `rgba(255,222,115,${0.12 + bright * 0.14})`);
  // Soft diagonal volumetric morning sunbeams across the village
  c.save();
  for (let i = 0; i < 3; i++) {
    const bx = 360 + i * 95;
    const beam = c.createLinearGradient(bx, 0, bx - 120, 420);
    beam.addColorStop(0, `rgba(255,224,130,${0.08 + bright * 0.08})`);
    beam.addColorStop(1, 'rgba(255,224,130,0)');
    shape(beam, bx - 22, 0, bx + 32, 0, bx - 90, 420, bx - 170, 420);
  }
  c.restore();

  glow(430, sunY, 108, '255,214,90', 0.68);
  disc('#ffdc6b', 430, sunY, 25);
  disc('#fff7cc', 424, sunY - 6, 9);

  for (let i = 0; i < 3; i++) {
    const x = (s.time * 12 + i * 250) % 720 - 40, y = 28 + i * 18;
    disc('rgba(255,245,225,.55)', x, y, 36, 9);
    disc('rgba(255,245,225,.55)', x + 14, y - 6, 20, 11);
  }
  // Distant sunrise birds gliding peacefully across the sky
  for (let i = 0; i < 4; i++) {
    const bx = (s.time * (18 + i * 4) + i * 170) % 700 - 30;
    const by = 48 + Math.sin(s.time * 1.4 + i * 2) * 8 + i * 11;
    const wing = Math.sin(s.time * 6 + i * 1.7) * 4;
    line('rgba(46,24,14,.55)', 1.6, bx - 7, by - wing, bx, by, bx + 7, by - wing);
  }

  // Layered misty hills (atmospheric perspective)
  shape(
    `hsl(${172 - bright * 12},28%,${30 + bright * 16}%)`,
    0, 175, 80, 92, 190, 148, 330, 86, 470, 148, 575, 82, 640, 134, 640, 180
  );
  shape(
    `hsl(${142 - bright * 10},32%,${26 + bright * 14}%)`,
    0, 176, 110, 118, 225, 160, 355, 116, 495, 162, 600, 114, 640, 148, 640, 180
  );

  // Shaded meadow ground plane with warm sunlit center
  const meadow = c.createRadialGradient(320, 260, 40, 320, 340, 440);
  if (s.level) {
    meadow.addColorStop(0, '#72b346');
    meadow.addColorStop(0.6, '#579439');
    meadow.addColorStop(1, '#366628');
  } else {
    meadow.addColorStop(0, '#969354');
    meadow.addColorStop(0.6, '#7a7d44');
    meadow.addColorStop(1, '#505630');
  }
  box(meadow, 0, 160, 640, 320);

  // Gentle grass tufts for organic ground texture
  for (let i = 0; i < 22; i++) {
    const gx = (i * 137 + 34) % 600 + 20;
    const gy = 205 + ((i * 73) % 235);
    if (Math.abs(gx - 320) < 55 || Math.abs(gy - 290) < 24) continue;
    line('rgba(28,55,20,.28)', 1.6, gx - 3, gy, gx - 5, gy - 6);
    line('rgba(28,55,20,.28)', 1.6, gx + 1, gy, gx + 3, gy - 7);
  }

  // Swaying golden paddy plots
  for (const fx of [20, 450]) for (let row = 0; row < 5; row++) for (let i = 0; i < 17; i++) {
    const x = fx + i * 10, y = 386 + row * 20;
    line(s.level ? '#e2c84d' : '#9e9756', 2.2, x, y, x + Math.sin(s.time * 2 + i + row) * 3, y - 13);
  }

  // 2.5D shaded earthen pathways & central courtyard apron
  const road = c.createLinearGradient(250, 170, 390, 480);
  road.addColorStop(0, '#dca068');
  road.addColorStop(1, '#b5723c');
  shape(road, 294, 165, 346, 165, 398, 480, 242, 480);
  box('#cf9156', 28, 274, 584, 38, 19);
  strokeBox('rgba(120,66,24,.3)', 2, 28, 274, 584, 38, 19);

  // Textured circular stone apron under the central Kolam shrine
  disc('rgba(60,30,10,.25)', SHRINE.x, SHRINE.y + 15, 76, 36);
  disc('#b8895c', SHRINE.x, SHRINE.y + 12, 72, 34);
  ring('rgba(255,232,185,.45)', 2, SHRINE.x, SHRINE.y + 12, 66, 30);

  // Lush swaying framing flora (palms & banana plants)
  palmTree(24, 195, 0.9, s.time, 1);
  palmTree(616, 195, 0.9, s.time, -1);
  bananaPlant(128, 176, 0.72, s.time);
  bananaPlant(512, 176, 0.72, s.time);

  temple(320, 180);
  house(70, 170, '#f7e5c0', '#9f4324');
  house(180, 165, '#f2cc99', '#87351e');
  house(465, 165, '#f7e5c0', '#87351e');
  house(575, 170, '#edc0aa', '#9f4324');

  // Festive overhead marigold & mango bunting
  line('#3b5a2a', 2, 16, 100, 220, 120, 420, 114, 624, 98);
  for (let x = 36; x < 620; x += 26) {
    shape(
      ['#ff8a1f', '#ffd23f', '#e0426a'][(x / 26 | 0) % 3],
      x, 108, x + 14, 109, x + 7, 125 + Math.sin(s.time * 3 + x) * 2
    );
  }

  // Brass kuthu vilakku lamps flanking the shrine & village lane (ignite as shrines awaken)
  lamp(242, 260, 0.95, s.time, s.level >= 1);
  lamp(398, 260, 0.95, s.time, s.level >= 1);
  lamp(262, 376, 0.9, s.time, s.level >= 2);
  lamp(378, 376, 0.9, s.time, s.level >= 2);
  if (s.level > 1) for (let x = 42; x < 620; x += 80) {
    glow(x, 200, 18, '255,175,45', 0.55);
    box('#9c4222', x - 6, 201, 12, 5, 3);
    disc('#ffd23f', x, 196, 3, 6);
  }
}

function petals(n) {
  for (let i = 0; i < n; i++) {
    disc(
      ['#ff8a1f', '#ffd23f', '#ff6f91'][i % 3],
      (i * 97 + Math.sin(s.time + i) * 22) % 640,
      (i * 53 + s.time * 40) % 480,
      4.2, 2.5, s.time + i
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
  // Recessed terracotta Kolam altar
  disc('#5a2212', SHRINE.x, SHRINE.y + 15, 48, 25);
  const altar = c.createRadialGradient(SHRINE.x - 8, SHRINE.y + 8, 6, SHRINE.x, SHRINE.y + 12, 48);
  altar.addColorStop(0, '#b55432');
  altar.addColorStop(1, '#7a2f1c');
  disc(altar, SHRINE.x, SHRINE.y + 11, 46, 23);
  if (s.level > 0) glow(SHRINE.x, SHRINE.y + 12, 48 + s.level * 15, '255,210,63', 0.48);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, col = s.level > 2 ? '#ffd23f' : '#fff4d6';
    line(col, 2.2, SHRINE.x, SHRINE.y + 11, SHRINE.x + Math.cos(a) * 36, SHRINE.y + 11 + Math.sin(a) * 18);
    disc(col, SHRINE.x + Math.cos(a) * 40, SHRINE.y + 11 + Math.sin(a) * 19, 3);
  }

  // 2.5D Stone Well & water ripple
  disc('rgba(20,14,8,.28)', 190, 255, 27, 15);
  disc('#787066', 190, 252, 25, 14);
  disc('#9e958a', 190, 248, 24, 13);
  disc('#1b495c', 190, 247, 17, 8.5);
  const rip = (s.time * 0.8) % 1;
  ring(`rgba(190,235,245,${(1 - rip) * 0.5})`, 1.4, 190, 247, 4 + rip * 11, 2 + rip * 5);
  line('#5a3018', 4, 168, 250, 168, 212, 212, 212, 212, 250);

  // Shaded Village Cow with festive horns & garland
  disc('rgba(15,12,6,.26)', 90, 232, 30, 6);
  const cowBody = c.createRadialGradient(84, 198, 4, 90, 205, 30);
  cowBody.addColorStop(0, '#fffaf0');
  cowBody.addColorStop(1, '#d9cbb4');
  disc(cowBody, 90, 205, 28, 16);
  disc('#8a5532', 80, 200, 10, 7);
  disc(cowBody, 118, 192, 11, 12);
  line('#ff8a1f', 2.5, 114, 181, 112, 175); // painted festive horn
  line('#ffd23f', 2.5, 122, 181, 124, 175);
  if (s.level >= 2) line('#ff8a1f', 3.5, 107, 202, 116, 207, 124, 202);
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
    glow(k.x, k.y, 38, '255,240,150', 0.62);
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
      disc('rgba(255,250,240,.32)', sx, sy, 5 + (POT.y - 24 - sy) * 0.08);
    }
  }

  if (s.scene === 'timeout') {
    box('rgba(32,12,8,.84)', 105, 126, 430, 190, 22);
    strokeBox('#ff8f70', 3, 105, 126, 430, 190, 22);
    label('Sunset Fell', 320, 176, 36, '#ff9c78');
    label(`Score ${s.score}  •  Mode: ${MODES[s.mode].label}`, 320, 218, 19, '#fff4d6');
    label(`Gifts ${s.bag.length}/6  •  Kolams ${s.level}/3`, 320, 250, 18, '#ffd23f');
    label('Try again or switch to Easy for relaxed play', 320, 286, 14, '#ffe5a3');
  } else if (s.scene === 'finale') {
    ['#d94666', '#2d8a84', '#e8860c', '#7b3f6b'].forEach((col, i) =>
      person(130 + i * 125, 430 - Math.abs(Math.sin(s.time * 4 + i)) * 18, col, s.time + i)
    );
    box('rgba(38,16,6,.8)', 105, 118, 430, 178, 22);
    strokeBox('#ffd23f', 3, 105, 118, 430, 178, 22);
    label('HAPPY PONGAL!', 320, 166, 38, '#ffd23f');
    label(`Score ${s.score}  •  Best ${best}`, 320, 206, 20, '#fff4d6');
    const rank = s.score > 2400 ? 'Harvest Master' : s.score > 1800 ? 'Kolam Keeper' : 'Village Helper';
    label(rank, 320, 240, 22, '#ffae42');
    const totalStars = (s.kolamStars || []).reduce((a, b) => a + b, 0);
    if (totalStars > 0) label(`Kolam Stars: ${totalStars} / 9`, 320, 272, 16, '#ffd23f');
    petals(65);
  } else {
    person(s.x, s.y - 6, '#1f6f8b', s.moving ? s.time : 0);
    const close = [...CROPS.filter((k) => !s.bag.includes(k.name)), SHRINE, POT].find(near);
    if (close && s.scene === 'village') {
      const prompt = close.name ? `Gather ${close.name} (E)` : close === SHRINE ? 'Shrine (E)' : 'Pongal Pot (E)';
      const py = s.y - 54 + Math.sin(s.time * 5) * 3;
      const w = Math.max(96, prompt.length * 7.8 + 18);
      box('rgba(38,16,6,.88)', s.x - w / 2, py - 18, w, 24, 12);
      strokeBox('#ffd23f', 1.5, s.x - w / 2, py - 18, w, 24, 12);
      label(prompt, s.x, py - 1, 13, '#ffd23f');
    }
    petals(Math.max(6, s.level * 8));
  }
  drawParticles();
  drawPopups();
}

function drawKolam() {
  const bg = c.createRadialGradient(320, 230, 30, 320, 240, 420);
  bg.addColorStop(0, '#963f1e');
  bg.addColorStop(0.55, '#591f12');
  bg.addColorStop(1, '#2a0d08');
  box(bg, 0, 0, 640, 480);

  // Decorative brass lamps flanking the Kolam courtyard
  lamp(76, 396, 1.05, s.time, true);
  lamp(564, 138, 1.0, s.time, true);

  const boardSize = 344;
  const ox = (640 - boardSize) / 2;
  const oy = 76;
  const size = boardSize / s.n;
  const checkpoints = s.checkpoints || [];
  const cpSet = new Set(checkpoints);
  const lockSet = new Set(s.locked || []);
  const { lit, diyasLit, solved } = Kolam.trace(s.tiles, s.n, checkpoints);

  // 3D raised stone courtyard pedestal with soft drop shadow
  box('rgba(10,4,2,.6)', ox - 14, oy - 4, boardSize + 28, boardSize + 28, 22);
  const frameGrad = c.createLinearGradient(ox - 12, oy - 12, ox + boardSize + 12, oy + boardSize + 12);
  frameGrad.addColorStop(0, '#5a2414');
  frameGrad.addColorStop(1, '#2e1008');
  box(frameGrad, ox - 12, oy - 12, boardSize + 24, boardSize + 24, 20);
  strokeBox('rgba(245,185,55,.68)', 2.8, ox - 12, oy - 12, boardSize + 24, boardSize + 24, 20);
  // Corner brass rivets
  for (const [rx, ry] of [
    [ox - 4, oy - 4], [ox + boardSize + 4, oy - 4],
    [ox - 4, oy + boardSize + 4], [ox + boardSize + 4, oy + boardSize + 4],
  ]) {
    disc('#ffd25e', rx, ry, 3.2);
    disc('#fff4d6', rx - 1, ry - 1, 1.2);
  }

  // Sun entry & pot exit indicators
  const entryY = oy + size / 2;
  const exitY = oy + boardSize - size / 2;
  sunRays(ox - 56, entryY, 12, 18, 48, s.time, 'rgba(255,214,90,.28)');
  glow(ox - 56, entryY, 50, '255,214,90', 0.78);
  disc('#ffdc6b', ox - 56, entryY, 20);
  disc('#fff8d4', ox - 60, entryY - 5, 7);
  const arrowPulse = Math.sin(s.time * 6) * 3;
  chevron((s.tiles[0] & 8) ? '#ffd23f' : 'rgba(255,214,90,.7)', ox - 20 + arrowPulse, entryY, 8, 1);

  if (solved) glow(ox + boardSize + 56, exitY, 64, '255,210,63', 0.9);
  pot(ox + boardSize + 56, exitY, solved ? 1.12 : 1.02);
  chevron(solved ? '#ffd23f' : 'rgba(255,244,214,.65)', ox + boardSize + 20 + (solved ? 0 : arrowPulse), exitY, 8, 1);

  // Subtle background pulli dot grid between tiles
  for (let gx = 0; gx <= s.n; gx++) {
    for (let gy = 0; gy <= s.n; gy++) {
      disc('rgba(255,244,214,.22)', ox + gx * size, oy + gy * size, 2.2);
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
    const isLocked = lockSet.has(i);
    const isCheckpoint = cpSet.has(i);
    const isHover = !solved && !isLocked && (s.hoverTile === i || s.focusTile === i);
    const isHint = !solved && s.hintTile === i && s.hintTimer > 0;
    const angle = (s.tileAngles && s.tileAngles[i]) || 0;

    // 3D extruded tile slab base (darker bottom bevel)
    box('rgba(22,8,4,.65)', x + 3, y + 7, size - 6, size - 4, 12);
    box(isLocked ? '#332924' : isLit ? '#692a14' : '#4a1c10', x + 3, y + 6, size - 6, size - 5, 12);

    // Top beveled terracotta tile face (slate-bronze if locked anchor tile)
    const tileGrad = c.createRadialGradient(mx, my - size * 0.18, size * 0.05, mx, my, size * 0.68);
    if (isLocked) {
      tileGrad.addColorStop(0, isLit ? '#7c6148' : '#57483e');
      tileGrad.addColorStop(1, isLit ? '#4d3626' : '#352b25');
    } else if (isLit) {
      tileGrad.addColorStop(0, '#d8723c');
      tileGrad.addColorStop(0.65, '#aa4a25');
      tileGrad.addColorStop(1, '#7c3018');
    } else {
      tileGrad.addColorStop(0, '#9e472b');
      tileGrad.addColorStop(0.7, '#75301d');
      tileGrad.addColorStop(1, '#582114');
    }
    box(tileGrad, x + 3, y + 2, size - 6, size - 8, 12);
    // Sunlit top rim sheen
    line(
      isLit ? 'rgba(255,235,165,.55)' : 'rgba(255,244,214,.22)',
      1.6, x + 14, y + 3.5, x + size - 14, y + 3.5
    );
    strokeBox(
      isHint ? '#ffd23f' : isLocked ? '#d4a23a' : isLit ? 'rgba(255,214,90,.72)' : 'rgba(255,244,214,.18)',
      isHint ? 3 : isLocked ? 2.2 : isLit ? 1.8 : 1.2,
      x + 3, y + 2, size - 6, size - 8, 12
    );

    // Embossed corner pulli dots (brass clamps on locked anchor tiles)
    const inset = 11;
    for (const [dx, dy] of [[inset, inset - 1], [size - inset, inset - 1], [inset, size - inset - 4], [size - inset, size - inset - 4]]) {
      if (isLocked) {
        box('#e0b34c', x + dx - 3, y + dy - 3, 6, 6, 1.5);
        disc('#543a10', x + dx, y + dy, 1.2);
      } else {
        disc(isLit ? 'rgba(255,220,107,.65)' : 'rgba(255,244,214,.28)', x + dx, y + dy, 2.2);
      }
    }

    if (isLit) glow(mx, my - 2, size * 0.56, '255,210,63', 0.45);
    if (isHint) {
      const hp = (Math.sin(s.time * 12) + 1) / 2;
      glow(mx, my - 2, size * 0.62, '255,230,90', 0.35 + hp * 0.35);
      strokeBox(`rgba(255,235,130,${0.55 + hp * 0.45})`, 3.5, x + 2, y + 1, size - 4, size - 6, 13);
    }
    if (isHover) {
      strokeBox('rgba(255,244,214,.9)', 2.5, x + 4, y + 3, size - 8, size - 10, 11);
    }

    // Rotate drawn curved Sikku-Kolam strokes smoothly inside clipped tile face
    c.save();
    c.beginPath();
    c.roundRect(x + 3, y + 2, size - 6, size - 8, 12);
    c.clip();
    c.translate(mx, my - 2);
    c.rotate(angle);
    const half = size / 2;
    const strokeMain = isLit ? '#ffd23f' : '#fff4d6';
    const strokeOuter = isLit ? 'rgba(255,145,20,.65)' : 'rgba(42,18,8,.55)';
    const armWidth = Math.max(6.8, size * 0.09);

    const arms = [
      [1, 0, -half],
      [2, half, 0],
      [4, 0, half],
      [8, -half, 0],
    ];
    const activeArms = arms.filter(([bit]) => mask & bit);
    const isCorner = activeArms.length === 2 && !((mask === 5) || (mask === 10));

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

    strokePath(strokeOuter, armWidth + 4.5);
    strokePath(strokeMain, armWidth);
    strokePath(isLit ? 'rgba(255,255,220,.72)' : 'rgba(255,255,255,.5)', Math.max(2, armWidth * 0.3));

    if (isLit) {
      const t = (s.time * 0.95 + i * 0.17) % 1;
      if (isCorner) {
        const [, x1, y1] = activeArms[0];
        const [, x2, y2] = activeArms[1];
        const inv = 1 - t;
        disc('#ffffff', inv * inv * x1 + t * t * x2, inv * inv * y1 + t * t * y2, 3.6);
      } else {
        for (const [, ex, ey] of activeArms) disc('#ffffff', ex * t, ey * t, 3.4);
      }
    }
    if (isCorner) {
      const [, x1, y1] = activeArms[0];
      const [, x2, y2] = activeArms[1];
      const kx = (x1 + x2) * 0.22, ky = (y1 + y2) * 0.22;
      disc(isLit ? '#ff9d1c' : '#d6b28a', kx, ky, Math.max(6.2, size * 0.082));
      disc(isLit ? '#fff8d4' : '#fff4d6', kx, ky, Math.max(3.6, size * 0.048));
    } else {
      disc(isLit ? '#ff9d1c' : '#d6b28a', 0, 0, Math.max(7.6, size * 0.102));
      disc(isLit ? '#fff8d4' : '#fff4d6', 0, 0, Math.max(4.5, size * 0.06));
    }
    c.restore();

    // Sacred Diya Checkpoint emblem on required tiles
    if (isCheckpoint) {
      const dx = x + size - 18;
      const dy = y + size - 18;
      if (isLit) {
        glow(dx, dy - 4, 18, '255,205,65', 0.85);
        disc('#ff8a1f', dx, dy - 5, 3.6, 6.2 + Math.sin(s.time * 12 + i) * 0.8);
        disc('#fff8d4', dx, dy - 4, 1.8, 3.4);
      } else {
        ring('rgba(255,210,95,.55)', 1.5, dx, dy, 8, 4.5);
      }
      disc(isLit ? '#ffd25e' : '#8c6932', dx, dy + 1, 7, 3.5);
      disc(isLit ? '#ff9d1c' : '#573f1b', dx, dy, 5, 2.2);
    }
  });

  const displayPattern = solved ? Math.min(3, s.level) : Math.min(3, s.level + 1);
  label(`Pattern ${displayPattern}/3`, 122, 42, 20, '#ffd23f');
  label(`Diyas ${diyasLit}/${checkpoints.length}`, 286, 42, 17, diyasLit === checkpoints.length ? '#ffd23f' : '#ffe5a3');
  const limit = s.stepLimit || 0;
  const stepsLeft = limit ? limit - s.turns : Infinity;
  const turnText = limit ? `Steps ${s.turns}/${limit} (Par ${s.par})` : `Turns ${s.turns} (Par ${s.par})`;
  label(turnText, 474, 42, 17, limit && stepsLeft <= 3 ? '#ff9c78' : '#fff4d6');

  const earnedStars = Kolam.stars(Math.max(1, s.turns), s.par);
  for (let k = 0; k < 3; k++) {
    starShape(k < earnedStars ? '#ffd23f' : 'rgba(255,244,214,.22)', 294 + k * 26, 448, 10);
  }
  if (s.levelTimeLimit > 0 && !solved) {
    const tUrgent = s.levelTimeLeft <= 15;
    box('rgba(32,12,6,.82)', 432, 434, 98, 26, 13);
    strokeBox(tUrgent ? '#ff8f70' : '#ffd23f', 1.5, 432, 434, 98, 26, 13);
    label(fmtTime(s.levelTimeLeft), 481, 453, 15, tUrgent ? '#ff9c78' : '#ffd23f');
  }
  if (s.locked && s.locked.length && !solved) {
    label('Brass-clamped = Locked', 152, 452, 12, '#e8cb8c');
  }

  if (solved) {
    box('rgba(42,16,6,.86)', 170, 212, 300, 74, 18);
    strokeBox('#ffd23f', 2.5, 170, 212, 300, 74, 18);
    label(['', 'Water flows!', 'Lamps lit!', 'Hearth awakes!'][s.level] || 'Lit!', 320, 246, 26, '#ffd23f');
    const gained = s.lastKolamScore || 0;
    label(`+${gained} pts  •  ${earnedStars} star${earnedStars === 1 ? '' : 's'}`, 320, 272, 15, '#fff4d6');
    petals(55);
  } else if (s.outOfSteps) {
    box('rgba(42,16,6,.88)', 160, 206, 320, 84, 18);
    strokeBox('#ff8f70', 2.5, 160, 206, 320, 84, 18);
    label('Out of steps!', 320, 242, 26, '#ff9c78');
    label('Press Reset (R) to try this shrine again', 320, 270, 14, '#fff4d6');
  } else if (s.levelTimeOut) {
    box('rgba(42,16,6,.88)', 160, 206, 320, 84, 18);
    strokeBox('#ff8f70', 2.5, 160, 206, 320, 84, 18);
    label("Time's up!", 320, 242, 26, '#ff9c78');
    label('Press Reset (R) to restart this shrine', 320, 270, 14, '#fff4d6');
  }
  drawParticles();
  drawPopups();
}

function drawHarvest() {
  const shakeX = s.shake > 0 ? Math.sin(s.time * 65) * s.shake * 7 : 0;
  c.save();
  c.translate(shakeX, 0);

  // Sunlit golden paddy-field horizon backdrop (replaces flat green)
  const sky = c.createLinearGradient(0, 0, 0, 230);
  sky.addColorStop(0, '#1e4a47');
  sky.addColorStop(0.55, '#468a5c');
  sky.addColorStop(1, '#e8b95c');
  box(sky, 0, 0, 640, 240);
  sunRays(320, 175, 12, 30, 260, s.time, 'rgba(255,232,140,.14)');
  palmTree(52, 236, 0.95, s.time, 1);
  palmTree(588, 236, 0.95, s.time, -1);

  const ground = c.createLinearGradient(0, 220, 0, 480);
  ground.addColorStop(0, '#3e7b37');
  ground.addColorStop(0.5, '#25522d');
  ground.addColorStop(1, '#122b1a');
  box(ground, 0, 220, 640, 260);
  // Subtle swaying background paddy silhouettes
  for (let i = 0; i < 36; i++) {
    const px = i * 19;
    line('rgba(220,200,85,.22)', 2, px, 238, px + Math.sin(s.time * 2 + i) * 4, 212);
  }
  // Soft sunlit bokeh motes
  for (let i = 0; i < 10; i++) {
    const mx = (i * 73 + s.time * 12) % 640;
    const my = 120 + Math.sin(s.time + i * 2) * 35 + (i % 3) * 45;
    disc('rgba(255,238,160,.16)', mx, my, 4 + (i % 4) * 2);
  }

  // Hero crop on soft glowing pedestal
  glow(320, 195, 180, '255,232,130', 0.55);
  disc('rgba(10,18,8,.42)', 320, 258, 92, 16);
  crop(s.crop.name, 320, 200, s.time, 3.8);

  // Progress cut pips cleanly above all crop tops
  for (let i = 0; i < 3; i++) {
    const px = 280 + i * 40;
    disc(i < s.hits ? '#ffd23f' : 'rgba(255,244,214,.22)', px, 56, 12);
    if (i < s.hits) glow(px, 56, 20, '255,214,90', 0.65);
    ring('#fff4d6', 2, px, 56, 12);
  }

  // 3D beveled timing bar with glass sheen
  const barX = 100;
  const barW = 440;
  const b = band();
  const perf = b * 0.38;
  box('rgba(12,6,2,.55)', barX - 8, 298, barW + 16, 52, 26);
  box('#3b1f0b', barX - 8, 294, barW + 16, 52, 26);
  strokeBox('#e8a317', 2.4, barX - 8, 294, barW + 16, 52, 26);
  box('#4bbf42', 320 - b * barW, 301, b * 2 * barW, 38, 8);
  box('#ffd23f', 320 - perf * barW, 301, perf * 2 * barW, 38, 5);
  box('rgba(255,255,255,.16)', barX, 300, barW, 11, 6);
  line('rgba(255,255,255,.65)', 2, 320, 297, 320, 343);
  box('#ffffff', barX + s.marker * barW - 3, 286, 6, 68, 3);

  label(`${s.crop.name}: ${s.hits} of 3 cuts`, 320, 396, 24);
  label('Gold center = Perfect (+80)  •  Green = Good (+50)', 320, 428, 14, '#ffe5a3');
  drawParticles();
  drawPopups();
  c.restore();
}

function drawCook() {
  // Cozy warm courtyard kitchen alcove with brick hearth arch
  const bg = c.createRadialGradient(320, 320, 40, 320, 240, 440);
  bg.addColorStop(0, '#6e321e');
  bg.addColorStop(0.55, '#3b1e28');
  bg.addColorStop(1, '#1c101b');
  box(bg, 0, 0, 640, 480);

  // Subtle decorative brick alcove arch
  strokeBox('rgba(232,163,23,.2)', 4, 155, 76, 330, 340, 140);
  // Marigold garland framing the top of the hearth
  line('#3b5a2a', 2.5, 40, 28, 320, 68, 600, 28);
  for (let x = 60; x <= 580; x += 28) {
    disc((x / 28 | 0) % 2 ? '#ff8a1f' : '#ffd23f', x, 30 + Math.sin(((x - 40) / 560) * Math.PI) * 34, 7.5);
  }

  // Framing banana plants & flickering brass oil lamps
  bananaPlant(168, 392, 0.85, s.time);
  bananaPlant(472, 392, 0.85, s.time);
  lamp(206, 386, 1.0, s.time, true);
  lamp(434, 386, 1.0, s.time, true);

  // 3D terracotta courtyard floor & brick hearth stove
  const floor = c.createLinearGradient(0, 388, 0, 480);
  floor.addColorStop(0, '#9e472c');
  floor.addColorStop(1, '#582214');
  box(floor, 0, 388, 640, 92);
  box('#592517', 236, 368, 168, 28, 8);
  box('#783420', 242, 364, 156, 10, 4);

  // Crackling ember bed & layered flames
  glow(320, 376, 95 + s.heat * 0.9, '255,120,25', 0.72);
  for (let i = 0; i < 5; i++) {
    const h = 22 + s.heat * 0.72 + Math.sin(s.time * 10 + i * 2) * 10, x = 260 + i * 30;
    shape('#ff7a14', x - 16, 392, x, 392 - h, x + 16, 392);
    shape('#ffd23f', x - 8, 392, x, 392 - h * 0.55, x + 8, 392);
    shape('#fff8d4', x - 3, 392, x, 392 - h * 0.25, x + 3, 392);
  }

  pot(320, 276, 4);
  if (s.added >= 3) {
    disc('#fffaf0', 320, 189 - s.foam * 16, 56, 6 + s.foam * 14);
  }
  if (s.overflowed) {
    glow(320, 178, 130, '255,218,95', 0.45);
    for (let i = 0; i < 7; i++) {
      line('#fffaf0', 11, 265 + i * 18, 186, 265 + i * 18, 222 + 24 * Math.abs(Math.sin(s.time * 2 + i)));
    }
    label('Pongalo Pongal!', 320, 92, 26, '#ffd23f');
  }
  for (let i = 0; i < s.added * 3; i++) {
    disc(
      'rgba(255,252,240,.3)',
      270 + (i * 37) % 100 + Math.sin(s.time * 2 + i) * 8,
      176 - (s.time * 42 + i * 33) % 120,
      8.5
    );
  }

  // Beveled glass Heat gauge (left)
  box('rgba(10,5,8,.55)', 46, 124, 28, 250, 14);
  box('#241522', 46, 120, 26, 250, 13);
  box('#4bbf42', 48, 182, 22, 75, 4);
  box('rgba(255,255,255,.15)', 48, 126, 6, 238, 3);
  strokeBox('rgba(255,244,214,.4)', 1.6, 46, 120, 26, 250, 13);
  box('#ff8a1f', 38, 364 - s.heat * 2.4, 42, 9, 4);
  label('Heat', 59, 404, 16);

  // Beveled glass Foam / boil-over gauge
  if (s.added >= 3 && !s.overflowed) {
    const fX = 98, fH = 250, fY = 120;
    box('rgba(10,5,8,.55)', fX, fY + 4, 24, fH, 12);
    box('#241522', fX, fY, 22, fH, 11);
    const winTop = fY + fH * (1 - 1.2 / 1.25);
    const winBot = fY + fH * (1 - 0.8 / 1.25);
    box('#ffd23f', fX + 1, winTop, 20, winBot - winTop, 4);
    const filledH = Math.min(1, s.foam / 1.25) * fH;
    box('#fffaf0', fX + 3, fY + fH - filledH, 16, filledH, 4);
    box('rgba(255,255,255,.15)', fX + 3, fY + 6, 4, fH - 12, 2);
    strokeBox('rgba(255,244,214,.4)', 1.6, fX, fY, 22, fH, 11);
    label('Foam', fX + 11, 404, 15);
    if (s.foam >= 0.8 && s.foam <= 1.2) {
      const pulse = (Math.sin(s.time * 10) + 1) / 2;
      label('SHOUT NOW!', 320, 96, 26 + pulse * 3, '#ffd23f');
    }
  }

  label(`Added ${s.added} of 6`, 320, 44, 24);
  ORDER.forEach((name, i) => {
    if (i < s.added) crop(name, 590, 74 + i * 62, s.time, 0.92);
  });
  drawParticles();
  drawPopups();
}

function drawHelpOverlay() {
  box('rgba(16,8,4,.84)', 0, 0, 640, 480);
  box('rgba(52,22,11,.96)', 68, 56, 504, 368, 20);
  strokeBox('#ffd23f', 2.5, 68, 56, 504, 368, 20);
  label('Pongal: Sunrise of the Harvest', 320, 102, 24, '#ffd23f');
  c.font = '15px Georgia, serif';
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
