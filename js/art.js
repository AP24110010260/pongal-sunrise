// Procedural 2.5D vector artwork drawn with Canvas 2D primitives (HiDPI scaled to 640x480 logical space).
const LOGIC_W = 640;
const LOGIC_H = 480;
const canvas = document.getElementById('game');
const c = canvas.getContext('2d');

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const targetW = Math.round(LOGIC_W * dpr);
  const targetH = Math.round(LOGIC_H * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const fill = (colour) => { c.fillStyle = colour; c.fill(); };
function box(colour, x, y, w, h, r = 0) {
  c.beginPath(); c.roundRect(x, y, w, h, r); fill(colour);
}
function strokeBox(colour, width, x, y, w, h, r = 0) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  c.strokeStyle = colour; c.lineWidth = width; c.stroke();
}
function disc(colour, x, y, rx, ry = rx, angle = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2); fill(colour);
}
function ring(colour, width, x, y, rx, ry = rx) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.strokeStyle = colour; c.lineWidth = width; c.stroke();
}
function shape(colour, ...p) {
  c.beginPath(); c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath(); fill(colour);
}
function line(colour, width, ...p) {
  c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.stroke();
}
function chevron(colour, x, y, size, dir = 1) {
  line(colour, 3, x - dir * size * 0.6, y - size, x + dir * size * 0.5, y, x - dir * size * 0.6, y + size);
}
function label(text, x, y, size = 24, colour = '#fff4d6', align = 'center') {
  c.font = `bold ${size}px Georgia, serif`;
  c.textAlign = align;
  c.textBaseline = 'alphabetic';
  c.lineWidth = Math.max(3, size * 0.16);
  c.strokeStyle = '#2d1407';
  c.lineJoin = 'round';
  c.strokeText(text, x, y);
  c.fillStyle = colour;
  c.fillText(text, x, y);
}
function glow(x, y, r, rgb, alpha = 0.6) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  disc(g, x, y, r);
}
function starShape(colour, x, y, outerR, innerR = outerR * 0.45) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath();
  fill(colour);
}
function sunRays(x, y, count, innerR, outerR, t, colour = 'rgba(255,220,107,.16)') {
  c.save();
  c.translate(x, y);
  c.rotate(t * 0.06);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const spread = Math.PI / count * 0.46;
    shape(
      colour,
      Math.cos(a - spread) * innerR, Math.sin(a - spread) * innerR,
      Math.cos(a - spread * 1.45) * outerR, Math.sin(a - spread * 1.45) * outerR,
      Math.cos(a + spread * 1.45) * outerR, Math.sin(a + spread * 1.45) * outerR,
      Math.cos(a + spread) * innerR, Math.sin(a + spread) * innerR
    );
  }
  c.restore();
}
function palmTree(x, y, s = 1, t = 0, flip = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s * flip, s);
  const sway = Math.sin(t * 1.5 + x * 0.04) * 4;
  disc('rgba(20,30,10,.26)', 0, 4, 24, 6);
  // Curved segmented trunk with warm sunlit highlight
  const topX = 14 + sway;
  const topY = -92;
  c.strokeStyle = '#5c3820';
  c.lineWidth = 10;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(2, -48, topX, topY);
  c.stroke();
  c.strokeStyle = '#8b5b36';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(-2, -2);
  c.quadraticCurveTo(0, -48, topX - 2, topY);
  c.stroke();
  // Coconuts
  disc('#4d3316', topX - 4, topY + 6, 4.5);
  disc('#69471f', topX + 4, topY + 7, 4.5);
  disc('#3f2912', topX, topY + 9, 4);
  // Layered palm fronds
  const fronds = [
    [-2.5, 42, '#2d6a2e'], [-1.9, 46, '#3f8a36'], [-1.1, 38, '#53a341'],
    [-0.4, 44, '#3f8a36'], [0.35, 42, '#2f6e30'], [0.95, 34, '#4c993c'],
  ];
  for (const [ang, len, col] of fronds) {
    const a = ang + Math.sin(t * 2 + ang) * 0.06;
    const fx = topX + Math.cos(a) * len;
    const fy = topY + Math.sin(a) * len + 12;
    const mx = (topX + fx) / 2;
    const my = (topY + fy) / 2 - 12;
    c.beginPath();
    c.moveTo(topX, topY);
    c.quadraticCurveTo(mx, my - 5, fx, fy);
    c.quadraticCurveTo(mx, my + 8, topX, topY);
    fill(col);
  }
  c.restore();
}
function bananaPlant(x, y, s = 1, t = 0) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const sway = Math.sin(t * 1.8 + x) * 2.5;
  disc('rgba(20,30,10,.25)', 0, 4, 18, 5);
  box('#4a7b2c', -4, -34, 8, 36, 3);
  box('#69a33d', -2, -32, 3, 30, 2);
  const leaves = [
    [-28 + sway, -44, -20, -28, '#2d7a32'],
    [28 + sway, -42, 20, -26, '#398f38'],
    [-18 + sway * 0.8, -60, -8, -40, '#4ca842'],
    [20 + sway * 0.8, -58, 10, -38, '#5eb84c'],
  ];
  for (const [lx, ly, cx, cy, col] of leaves) {
    c.beginPath();
    c.moveTo(0, -30);
    c.quadraticCurveTo(cx, cy - 12, lx, ly);
    c.quadraticCurveTo(cx, cy + 4, 0, -24);
    fill(col);
  }
  c.restore();
}
function lamp(x, y, s = 1, t = 0, lit = true) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  disc('rgba(0,0,0,.3)', 0, 2, 10, 3.5);
  // Metallic brass base & pillar
  const brass = c.createLinearGradient(-8, -14, 8, 0);
  brass.addColorStop(0, '#ffd25e');
  brass.addColorStop(0.5, '#c98816');
  brass.addColorStop(1, '#7a4b07');
  disc(brass, 0, 0, 8, 3);
  box(brass, -2, -16, 4, 16, 1.5);
  shape(brass, -9, -18, 9, -18, 5, -13, -5, -13);
  if (lit) {
    const fl = Math.sin(t * 14 + x) * 1.4;
    glow(0, -24, 24 + fl * 2, '255,190,60', 0.65);
    disc('#ff8a1f', 0, -23, 4, 7 + fl * 0.4);
    disc('#fff4b8', 0, -22, 2, 4);
  }
  c.restore();
}
function person(x, y, cloth, t = 0, hair = '#22130c') {
  const step = Math.sin(t * 9) * 4;
  disc('rgba(15,10,5,.32)', x, y + 18, 16, 5.5);
  // Legs
  line('#7c4a2a', 5, x - 5, y + 4, x - 5 - step, y + 17);
  line('#7c4a2a', 5, x + 5, y + 4, x + 5 + step, y + 17);
  // 3D-shaded festive tunic / saree drape
  const body = c.createLinearGradient(x - 14, y - 14, x + 14, y + 9);
  body.addColorStop(0, cloth);
  body.addColorStop(1, 'rgba(0,0,0,.28)');
  shape(cloth, x - 9, y - 14, x + 9, y - 14, x + 14, y + 9, x - 14, y + 9);
  shape(body, x - 9, y - 14, x + 9, y - 14, x + 14, y + 9, x - 14, y + 9);
  shape('rgba(255,255,255,.16)', x - 9, y - 14, x, y - 14, x - 2, y + 9, x - 14, y + 9);
  line('#ffd23f', 3, x - 13, y + 7, x + 13, y + 7);
  line('rgba(255,244,214,.6)', 1.2, x - 12, y + 5, x + 12, y + 5);
  // Arms
  line('#c68658', 4, x - 9, y - 11, x - 16, y + step / 2);
  line('#c68658', 4, x + 9, y - 11, x + 16, y - step / 2);
  // Head with subtle volume shading
  disc(hair, x, y - 24, 11.5);
  const face = c.createRadialGradient(x - 2, y - 24, 1, x, y - 21, 9.5);
  face.addColorStop(0, '#dba071');
  face.addColorStop(1, '#a96b40');
  disc(face, x, y - 21, 8.6, 9.2);
  disc('#22130c', x - 3, y - 22, 1.3);
  disc('#22130c', x + 3, y - 22, 1.3);
  disc('#d93829', x, y - 25.5, 1.2); // traditional bindi/pottu
}
function pot(x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  disc('rgba(0,0,0,.36)', 0, 22, 26, 7);
  // Spherical 3D terracotta clay pot
  const body = c.createRadialGradient(-8, -5, 2, 0, 4, 28);
  body.addColorStop(0, '#ee915c');
  body.addColorStop(0.45, '#c46032');
  body.addColorStop(0.85, '#8c3919');
  body.addColorStop(1, '#5d220c');
  disc(body, 0, 4, 24, 21);
  // Glossy rim shadow & neck
  disc('rgba(40,12,4,.35)', 0, -11, 16, 4.5);
  const neck = c.createLinearGradient(-15, -22, 15, -12);
  neck.addColorStop(0, '#cf6a3a');
  neck.addColorStop(0.5, '#a84b24');
  neck.addColorStop(1, '#6f2c12');
  box(neck, -16, -22, 32, 10, 4.5);
  box('#e28450', -17, -23, 34, 4, 2);
  // Decorative rice-flour kolam zigzag around belly
  line('#fff4d6', 2.2, -20, -1, -10, 7, 0, -1, 10, 7, 20, -1);
  disc('#ffd23f', -10, 12, 1.6); disc('#ffd23f', 0, 14, 1.6); disc('#ffd23f', 10, 12, 1.6);
  // Traditional tied turmeric & ginger garland collar
  line('#f2b01e', 4.5, -15, -14, 15, -14);
  disc('#3f8f3a', -16, -13, 4.2, 9.5, 0.85);
  disc('#57b34a', -16, -13, 2, 7, 0.85);
  disc('#3f8f3a', 16, -13, 4.2, 9.5, -0.85);
  disc('#57b34a', 16, -13, 2, 7, -0.85);
  disc('#ffd23f', 0, -14, 3.6);
  disc('#d93829', 0, -14, 1.4);
  // Warm specular clay highlight
  disc('rgba(255,235,205,.32)', -9, -1, 4.5, 8.5, 0.45);
  c.restore();
}
// One plant or gift, centred on (x, y).
function crop(name, x, y, t, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const sway = Math.sin(t * 2 + x) * 3;
  disc('rgba(10,18,6,.28)', 0, 15, 24, 6.5);
  if (name === 'Milk') {
    const can = c.createLinearGradient(-13, -12, 13, 14);
    can.addColorStop(0, '#f4f8fa');
    can.addColorStop(0.6, '#c5d1d8');
    can.addColorStop(1, '#8495a1');
    box(can, -13, -12, 26, 26, 7);
    box('#eef4f7', -9, -19, 18, 8, 3);
    line('#7a8b96', 2, -13, -2, 13, -2);
    disc('rgba(255,255,255,.85)', -6, -3, 3, 8);
  } else for (let i = -2; i <= 2; i++) {
    const bx = i * 9, top = -24 + Math.abs(i) * 4;
    if (name === 'Sugarcane') {
      line('#5c2a4f', 6, bx, 12, bx + sway, top);
      line('#9c5686', 2.4, bx - 1.2, 12, bx + sway - 1.2, top);
      for (let k = -1; k <= 1; k++) {
        line('rgba(255,244,214,.4)', 1.2, bx + sway * (0.5 + k * 0.25) - 3, k * 8, bx + sway * (0.5 + k * 0.25) + 3, k * 8);
      }
    } else {
      line('#3f7d28', 2.6, bx, 12, bx + sway, top);
    }
    disc('#69a83c', bx + sway + 6, top + 8, 9, 3.2, -0.6);
    if (name === 'Rice') {
      disc('#d9a926', bx + sway, top + 1, 4.5, 8.5, i / 4);
      disc('#ffe066', bx + sway - 1, top, 2.8, 6.5, i / 4);
    }
    if (name === 'Flowers') {
      disc(i % 2 ? '#ff7d14' : '#ffc82b', bx + sway, top, 7.6);
      disc(i % 2 ? '#ffb347' : '#ffef8c', bx + sway - 1.5, top - 1.5, 4.2);
      disc('#8a3b12', bx + sway, top, 2.2);
    }
    if (name === 'Turmeric' || name === 'Ginger') {
      disc(name === 'Ginger' ? '#b88f59' : '#c96806', bx, 13, 7.5, 5.2);
      disc(name === 'Ginger' ? '#e5c694' : '#ff9e24', bx - 1.5, 11, 5, 3.2);
    }
  }
  c.restore();
}
function house(x, y, wall, roof) {
  // Ground contact shadow + subtle side wall extrusion for 2.5D depth
  box('rgba(15,12,6,.26)', x - 44, y + 1, 96, 12, 6);
  const wGrad = c.createLinearGradient(x - 36, y - 48, x + 36, y + 4);
  wGrad.addColorStop(0, wall);
  wGrad.addColorStop(1, '#c9ab88');
  box(wGrad, x - 36, y - 48, 72, 52);
  // Subtle right shaded wall facet
  box('rgba(40,20,10,.14)', x + 22, y - 48, 14, 52);
  // Roof with terracotta tile highlight
  const rGrad = c.createLinearGradient(x, y - 78, x, y - 44);
  rGrad.addColorStop(0, '#c85a32');
  rGrad.addColorStop(1, roof);
  shape(rGrad, x - 50, y - 44, x - 28, y - 78, x + 28, y - 78, x + 50, y - 44);
  for (let i = -36; i <= 36; i += 10) line('rgba(40,12,4,.22)', 2, x + i * 0.72, y - 76, x + i, y - 45);
  box('rgba(0,0,0,.18)', x - 36, y - 44, 72, 5); // overhanging eave shadow
  // Door, mango-leaf toranam & warm lit windows
  box('#4a2612', x - 9, y - 28, 18, 32, 8);
  line('#3f8f3a', 3, x - 13, y - 33, x, y - 28, x + 13, y - 33);
  box('#1d4b54', x - 30, y - 30, 12, 13, 2);
  box('#1d4b54', x + 18, y - 30, 12, 13, 2);
  box('rgba(255,214,102,.32)', x - 28, y - 28, 8, 9, 1);
  box('rgba(255,214,102,.32)', x + 20, y - 28, 8, 9, 1);
  // Mini doorway pulli kolam
  disc('#fff4d6', x, y + 6, 7, 2.6);
  disc('#ffd23f', x, y + 6, 2, 1);
}
function temple(x, y) {
  disc('rgba(20,12,6,.3)', x, y + 6, 82, 12);
  const tiers = ['#d9704a', '#e8a317', '#2d8a84', '#d9704a', '#e8a317'];
  tiers.forEach((colour, i) => {
    const w = 68 - i * 11, top = y - 24 - (i + 1) * 17;
    const tGrad = c.createLinearGradient(x - w, top, x + w, top + 17);
    tGrad.addColorStop(0, colour);
    tGrad.addColorStop(0.7, colour);
    tGrad.addColorStop(1, 'rgba(30,10,4,.35)');
    shape(tGrad, x - w, top + 17, x - w + 6, top, x + w - 6, top, x + w, top + 17);
    shape('rgba(255,244,214,.18)', x - w, top + 17, x - w + 6, top, x - w + 18, top, x - w + 14, top + 17);
    for (let k = -w + 14; k < w - 8; k += 14) box('rgba(48,20,8,.52)', x + k, top + 5, 5, 12, 2);
  });
  const baseGrad = c.createLinearGradient(x - 72, y - 24, x + 72, y + 6);
  baseGrad.addColorStop(0, '#faebd0');
  baseGrad.addColorStop(1, '#cfa97a');
  box(baseGrad, x - 72, y - 24, 144, 30, 3);
  box('#4a2612', x - 14, y - 20, 28, 26, 13);
  glow(x, y - 115, 22, '255,214,90', 0.45);
  disc('#ffd23f', x, y - 114, 7.5, 10.5);
  disc('#fff6cc', x - 2, y - 117, 2.5, 4);
}
