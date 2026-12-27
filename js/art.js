// Original vector artwork drawn with Canvas primitives (HiDPI scaled to 640x480 logical space).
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
  c.strokeStyle = '#3b1f0b';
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
  c.rotate(t * 0.08);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const spread = Math.PI / count * 0.48;
    shape(
      colour,
      Math.cos(a - spread) * innerR, Math.sin(a - spread) * innerR,
      Math.cos(a - spread * 1.4) * outerR, Math.sin(a - spread * 1.4) * outerR,
      Math.cos(a + spread * 1.4) * outerR, Math.sin(a + spread * 1.4) * outerR,
      Math.cos(a + spread) * innerR, Math.sin(a + spread) * innerR
    );
  }
  c.restore();
}
function person(x, y, cloth, t = 0, hair = '#22130c') {
  const step = Math.sin(t * 9) * 4;
  disc('rgba(0,0,0,.28)', x, y + 18, 15, 5);
  line('#8a5532', 5, x - 5, y + 4, x - 5 - step, y + 17);
  line('#8a5532', 5, x + 5, y + 4, x + 5 + step, y + 17);
  shape(cloth, x - 9, y - 14, x + 9, y - 14, x + 14, y + 9, x - 14, y + 9);
  line('#ffd23f', 3, x - 13, y + 7, x + 13, y + 7);
  line('#b9784a', 4, x - 9, y - 11, x - 16, y + step / 2);
  line('#b9784a', 4, x + 9, y - 11, x + 16, y - step / 2);
  disc(hair, x, y - 24, 11);
  disc('#c68658', x, y - 21, 8.5, 9);
  disc('#22130c', x - 3, y - 22, 1.3);
  disc('#22130c', x + 3, y - 22, 1.3);
}
function pot(x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  disc('rgba(0,0,0,.32)', 0, 22, 24, 6);
  const body = c.createRadialGradient(-7, -3, 3, 0, 4, 26);
  body.addColorStop(0, '#d87645');
  body.addColorStop(0.65, '#b5582f');
  body.addColorStop(1, '#7c3417');
  disc(body, 0, 4, 23, 20);
  box('#9a4522', -15, -22, 30, 10, 4);
  line('#fff4d6', 2.2, -20, -2, -10, 6, 0, -2, 10, 6, 20, -2);
  line('#f2b01e', 4, -15, -14, 15, -14);
  disc('#3f8f3a', -15, -13, 4, 9, 0.8);
  disc('#3f8f3a', 15, -13, 4, 9, -0.8);
  disc('#ffd23f', 0, -14, 3.2);
  c.restore();
}
// One plant or gift, centred on (x, y).
function crop(name, x, y, t, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const sway = Math.sin(t * 2 + x) * 3;
  disc('rgba(0,0,0,.22)', 0, 14, 22, 6);
  if (name === 'Milk') {
    box('#c9d2d8', -13, -12, 26, 26, 7);
    box('#eef3f5', -9, -19, 18, 8, 3);
    line('#8796a0', 2, -13, -2, 13, -2);
    disc('rgba(255,255,255,.7)', -6, -4, 3, 7);
  } else for (let i = -2; i <= 2; i++) {
    const bx = i * 9, top = -24 + Math.abs(i) * 4;
    line(name === 'Sugarcane' ? '#7b3f6b' : '#4f8f32', name === 'Sugarcane' ? 5 : 2.2, bx, 12, bx + sway, top);
    disc('#69a83c', bx + sway + 6, top + 8, 9, 3, -0.6);
    if (name === 'Rice') disc('#f4cf4f', bx + sway, top, 4, 8, i / 4);
    if (name === 'Flowers') { disc(i % 2 ? '#ff8a1f' : '#ffd23f', bx + sway, top, 7); disc('#8a3b12', bx + sway, top, 2); }
    if (name === 'Turmeric' || name === 'Ginger') disc(name === 'Ginger' ? '#d9b27c' : '#e8860c', bx, 12, 7, 5);
  }
  c.restore();
}
function house(x, y, wall, roof) {
  box('rgba(0,0,0,.2)', x - 40, y + 2, 88, 10, 5);
  box(wall, x - 36, y - 48, 72, 52);
  shape(roof, x - 48, y - 45, x - 28, y - 76, x + 28, y - 76, x + 48, y - 45);
  for (let i = -36; i <= 36; i += 12) line('rgba(0,0,0,.2)', 2, x + i * 0.75, y - 74, x + i, y - 46);
  box('#5a3018', x - 9, y - 28, 18, 32, 8);
  line('#3f8f3a', 3, x - 12, y - 33, x, y - 28, x + 12, y - 33);
  box('#2d6a73', x - 29, y - 30, 12, 13, 2);
  box('#2d6a73', x + 17, y - 30, 12, 13, 2);
}
function temple(x, y) {
  const tiers = ['#d9704a', '#e8a317', '#2d8a84', '#d9704a', '#e8a317'];
  tiers.forEach((colour, i) => {
    const w = 66 - i * 11, top = y - 24 - (i + 1) * 17;
    shape(colour, x - w, top + 17, x - w + 6, top, x + w - 6, top, x + w, top + 17);
    for (let k = -w + 14; k < w - 8; k += 14) box('rgba(60,25,10,.5)', x + k, top + 5, 5, 12, 2);
  });
  box('#f3dfb0', x - 70, y - 24, 140, 30);
  box('#5a3018', x - 13, y - 20, 26, 26, 12);
  disc('#ffd23f', x, y - 114, 7, 10);
}
