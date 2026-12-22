// Finish screen: podium, full classification, stars, coins and race report.
import { VIEW_W, fmtTime, ordinal } from './config.js';
import { drawKart } from './sprites.js';
import { inRect } from './input.js';

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
export const resultButtons = [];
export function drawResults(ctx, state, save) {
  resultButtons.length = 0;
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#2b1b5e'); grad.addColorStop(0.55, '#8a2d7b'); grad.addColorStop(1, '#ff7e47');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW_W, 720);
  ctx.fillStyle = '#ffd66e'; ctx.beginPath(); ctx.arc(640, 210, 120, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,126,71,0.55)';
  for (let i = 0; i < 4; i++) ctx.fillRect(520, 226 + i * 26, 240, 9);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#3fe0c5'; ctx.font = '900 21px system-ui';
  ctx.fillText('🏁 ' + state.track.name.toUpperCase() + ' · FINAL RESULTS 🏁', 640, 56);
  ctx.font = '900 64px system-ui'; ctx.lineWidth = 12; ctx.strokeStyle = '#191430';
  const headline = state.place === 1 ? 'YOU WIN!' : state.place <= 3 ? 'PODIUM FINISH!' : 'FINISHED ' + ordinal(state.place).toUpperCase();
  ctx.strokeText(headline, 640, 122); ctx.fillStyle = '#fff6e5'; ctx.fillText(headline, 640, 122);
  // Podium with the top three karts
  const podium = [
    { row: state.standings[1], x: 430, h: 92, label: '2nd', color: '#c9ced9' },
    { row: state.standings[0], x: 640, h: 140, label: '1st', color: '#ffc93c' },
    { row: state.standings[2], x: 850, h: 64, label: '3rd', color: '#e08a4c' },
  ];
  for (const step of podium) {
    if (!step.row) continue;
    const baseY = 470;
    ctx.fillStyle = step.color; rr(ctx, step.x - 104, baseY - step.h, 208, step.h, 10);
    ctx.fillStyle = '#191430'; ctx.font = '900 40px system-ui';
    ctx.fillText(step.label, step.x, baseY - step.h + 52);
    const kart = step.row.isPlayer ? state.playerKart : step.row.kart;
    drawKart(ctx, step.x, baseY - step.h - 6, 168, kart, { boost: step.label === '1st' });
    ctx.font = '900 21px system-ui'; ctx.fillStyle = '#fff6e5';
    ctx.lineWidth = 6; ctx.strokeStyle = '#191430';
    ctx.strokeText(step.row.name, step.x, baseY - step.h - 148);
    ctx.fillText(step.row.name, step.x, baseY - step.h - 148);
  }
  ctx.fillStyle = '#146b8a'; ctx.fillRect(0, 470, VIEW_W, 250);
  for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 2 ? '#191430' : '#fff6e5'; ctx.fillRect(i * 32, 470, 32, 12); }
  // Classification table (left) and race report (right)
  ctx.fillStyle = 'rgba(20,14,48,0.88)'; rr(ctx, 64, 506, 540, 196, 18);
  ctx.strokeStyle = 'rgba(255,246,229,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(64, 506, 540, 196, 18); ctx.stroke();
  ctx.textAlign = 'left'; ctx.font = '800 17px system-ui';
  state.standings.forEach((row, i) => {
    const col = i < 4 ? 0 : 1, r = i % 4;
    ctx.fillStyle = row.isPlayer ? '#ffc93c' : '#fff6e5';
    const gap = row.isPlayer ? fmtTime(state.raceTime) : row.finished ? fmtTime(row.finishTime) : '+' + ((state.standings[0].progress - row.progress) / 900).toFixed(1) + 's';
    ctx.fillText(row.place + '. ' + row.name.padEnd(8) + ' ' + gap, 92 + col * 272, 544 + r * 38);
  });
  ctx.fillStyle = 'rgba(20,14,48,0.88)'; rr(ctx, 632, 506, 400, 196, 18);
  ctx.beginPath(); ctx.roundRect(632, 506, 400, 196, 18); ctx.stroke();
  const stars = state.starsEarned ?? 0;
  ctx.font = '900 26px system-ui'; ctx.fillStyle = '#ffc93c';
  ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars) + '  CUP STARS', 660, 548);
  ctx.font = '800 18px system-ui'; ctx.fillStyle = '#fff6e5';
  ctx.fillText('◉ +' + state.coinsEarned + ' pearl coins  (budget ' + save.coins + ')', 660, 586);
  ctx.fillText('⏱ Best lap ' + fmtTime(state.bestLap) + ' · Race ' + fmtTime(state.raceTime), 660, 620);
  ctx.fillText('🎯 Items used ' + state.itemsUsed + ' · Top speed ' + state.topKmh + ' km/h', 660, 654);
  ctx.fillStyle = 'rgba(255,246,229,0.8)'; ctx.font = '700 15px system-ui';
  ctx.fillText(state.place === 1 ? 'Champion! The Golden Gull gets closer…' :
    state.place <= 3 ? 'So close — one drift boost from the win.' :
    'Tip: hold SHIFT through corners to charge a boost.', 660, 686);
  // Buttons
  for (const [id, label, x] of [['again', '↻ RACE AGAIN', 1060], ['menu', 'CUP MENU', 1060]]) {
    const y = id === 'again' ? 506 : 606, w = 172, h = 84, hover = inRect(x, y, w, h);
    ctx.fillStyle = hover ? '#3fe0c5' : id === 'again' ? '#ff5d73' : '#fff6e5';
    rr(ctx, x, y, w, h, 18);
    ctx.strokeStyle = '#191430'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.stroke();
    ctx.fillStyle = '#191430'; ctx.textAlign = 'center'; ctx.font = '900 21px system-ui';
    ctx.fillText(label, x + w / 2, y + 50); ctx.textAlign = 'left';
    resultButtons.push({ id, x, y, w, h });
  }
}
