// Title / cup / garage screen: pick a circuit and kart, see budget and stars.
import { VIEW_W } from './config.js';
import { TRACKS, CUP_NAME } from './tracks.js';
import { GARAGE } from './karts-data.js';
import { drawKartSide } from './sprites.js';
import { totalStars } from './save.js';
import { inRect, mouse } from './input.js';

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
export const menuButtons = [];
export function drawMenu(ctx, save, time) {
  menuButtons.length = 0;
  // Sunset backdrop with sea and a chequered strip.
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#2b1b5e'); grad.addColorStop(0.5, '#8a2d7b'); grad.addColorStop(0.78, '#ff7e47');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW_W, 720);
  ctx.fillStyle = '#ffd66e'; ctx.beginPath(); ctx.arc(1090, 150, 66, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,126,71,0.6)';
  for (let i = 0; i < 3; i++) ctx.fillRect(1024, 162 + i * 20, 132, 7);
  ctx.fillStyle = '#146b8a'; ctx.fillRect(0, 678, VIEW_W, 42);
  ctx.fillStyle = 'rgba(255,214,110,0.5)';
  for (let i = 0; i < 26; i++) ctx.fillRect((i * 97 + Math.sin(time * 2 + i) * 14) % VIEW_W, 688 + (i % 3) * 11, 52, 4);
  for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 2 ? '#191430' : '#fff6e5'; ctx.fillRect(i * 32, 666, 32, 12); }
  // Title block
  ctx.textAlign = 'left';
  ctx.fillStyle = '#3fe0c5'; ctx.font = '900 24px system-ui';
  ctx.fillText('★ ' + CUP_NAME + ' · 4 CIRCUITS · 8 RACERS ★', 54, 62);
  ctx.font = '900 84px system-ui'; ctx.lineWidth = 14; ctx.strokeStyle = '#191430';
  ctx.strokeText('NEON REEF', 50, 142); ctx.fillStyle = '#fff6e5'; ctx.fillText('NEON REEF', 50, 142);
  ctx.strokeText('KART CUP', 50, 224); ctx.fillStyle = '#ffd66e'; ctx.fillText('KART CUP', 50, 224);
  ctx.font = '700 20px system-ui'; ctx.fillStyle = '#fff6e5';
  ctx.fillText('Drift the palm hairpins, grab Turbo Peppers, beat 7 rivals to the arch.', 54, 262);
  // Budget / stars / record chips
  const chips = [
    ['◉ ' + save.coins + ' PEARL COINS', '#ffc93c'],
    ['★ ' + totalStars(save) + ' / 12 CUP STARS', '#ffd66e'],
    ['🏆 ' + save.wins + ' WINS · ' + save.podiums + ' PODIUMS', '#3fe0c5'],
  ];
  let cx = 54;
  ctx.font = '900 17px system-ui';
  for (const [label, color] of chips) {
    const w = ctx.measureText(label).width + 34;
    ctx.fillStyle = 'rgba(20,14,48,0.82)'; rr(ctx, cx, 284, w, 40, 20);
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(cx, 284, w, 40, 20); ctx.stroke();
    ctx.fillStyle = color; ctx.fillText(label, cx + 17, 310);
    cx += w + 14;
  }
  // Track cards
  ctx.fillStyle = '#fff6e5'; ctx.font = '900 19px system-ui';
  ctx.fillText('1 · CHOOSE CIRCUIT', 54, 366);
  TRACKS.forEach((track, i) => {
    const x = 54 + i * 298, y = 382, w = 282, h = 128;
    const selected = save.track === track.id, hover = inRect(x, y, w, h);
    ctx.fillStyle = selected ? 'rgba(63,224,197,0.92)' : hover ? 'rgba(255,246,229,0.92)' : 'rgba(20,14,48,0.84)';
    rr(ctx, x, y, w, h, 18);
    ctx.strokeStyle = selected ? '#fff6e5' : track.accent; ctx.lineWidth = selected ? 4 : 2;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.stroke();
    const ink = selected || hover ? '#191430' : '#fff6e5';
    ctx.fillStyle = ink; ctx.font = '900 20px system-ui';
    ctx.fillText(track.name, x + 18, y + 34);
    ctx.font = '700 15px system-ui'; ctx.globalAlpha = 0.85;
    ctx.fillText(track.place + ' · ' + track.laps + ' laps · ' + track.difficulty, x + 18, y + 58);
    ctx.globalAlpha = 1; ctx.font = '600 13.5px system-ui';
    wrapText(ctx, track.blurb, x + 18, y + 78, w - 36, 17);
    const stars = save.stars[track.id] || 0;
    ctx.font = '900 17px system-ui'; ctx.fillStyle = selected || hover ? '#e08a00' : '#ffc93c';
    ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), x + 18, y + h - 14);
    menuButtons.push({ id: 'track:' + track.id, x, y, w, h });
  });
  // Garage row
  ctx.fillStyle = '#fff6e5'; ctx.font = '900 19px system-ui';
  ctx.fillText('2 · CHOOSE YOUR KART', 54, 540);
  GARAGE.forEach((kart, i) => {
    const x = 54 + i * 238, y = 552, w = 224, h = 106;
    const owned = save.owned.includes(kart.id), selected = save.kart === kart.id, hover = inRect(x, y, w, h);
    ctx.fillStyle = selected ? 'rgba(255,201,60,0.95)' : hover ? 'rgba(255,246,229,0.94)' : 'rgba(20,14,48,0.86)';
    rr(ctx, x, y, w, h, 16);
    ctx.strokeStyle = selected ? '#fff6e5' : kart.body; ctx.lineWidth = selected ? 4 : 2;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.stroke();
    drawKartSide(ctx, x + 58, y + 70, 98, kart);
    const ink = selected || hover ? '#191430' : '#fff6e5';
    ctx.fillStyle = ink; ctx.font = '900 16px system-ui';
    ctx.fillText(kart.name, x + 116, y + 30);
    ctx.font = '700 12px system-ui';
    [['SPD', kart.speed], ['ACC', kart.accel], ['GRP', kart.grip]].forEach(([label, val], r) => {
      ctx.fillStyle = ink; ctx.fillText(label, x + 116, y + 52 + r * 18);
      for (let b = 0; b < 5; b++) {
        ctx.fillStyle = b < val ? '#ff5d73' : 'rgba(128,128,150,0.45)';
        ctx.fillRect(x + 148 + b * 13, y + 43 + r * 18, 10, 9);
      }
    });
    ctx.font = '800 13px system-ui';
    ctx.fillStyle = owned ? (selected || hover ? '#1e7a52' : '#3fe0c5') : '#ffc93c';
    ctx.fillText(owned ? (selected ? '✓ SELECTED' : 'OWNED') : '◉ ' + kart.price + ' to buy', x + 16, y + h - 12);
    menuButtons.push({ id: 'kart:' + kart.id, x, y, w, h });
  });
  // Start button
  const bx = 1032, by = 552, bw = 196, bh = 106, hover = inRect(bx, by, bw, bh);
  ctx.fillStyle = hover ? '#3fe0c5' : '#ff5d73'; rr(ctx, bx, by, bw, bh, 20);
  ctx.strokeStyle = '#fff6e5'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 20); ctx.stroke();
  ctx.fillStyle = '#191430'; ctx.textAlign = 'center'; ctx.font = '900 34px system-ui';
  ctx.fillText('START', bx + bw / 2, by + 52);
  ctx.font = '900 22px system-ui'; ctx.fillText('RACE ▸', bx + bw / 2, by + 86);
  ctx.textAlign = 'left';
  menuButtons.push({ id: 'start', x: bx, y: by, w: bw, h: bh });
  void mouse;
}
function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) { ctx.fillText(line.trim(), x, yy); line = ''; yy += lineH; }
    line += word + ' ';
  }
  if (line.trim()) ctx.fillText(line.trim(), x, yy);
}
