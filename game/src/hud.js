// Race HUD: lap, position, timer, speedometer, item slot and standings.
import { VIEW_W, MAX_SPEED, fmtTime, ordinal } from './config.js';
import { ITEMS } from './items-data.js';
import { drawMinimap } from './minimap.js';

function panel(ctx, x, y, w, h, r = 16) {
  ctx.fillStyle = 'rgba(20,14,48,0.78)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,246,229,0.32)'; ctx.lineWidth = 2; ctx.stroke();
}
export function drawHud(ctx, state) {
  // Top-left: lap + race clock
  panel(ctx, 22, 20, 252, 96);
  ctx.fillStyle = '#3fe0c5'; ctx.font = '900 15px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('LAP', 42, 50);
  ctx.fillStyle = '#fff6e5'; ctx.font = '900 44px system-ui';
  ctx.fillText(Math.min(state.lap, state.totalLaps) + '/' + state.totalLaps, 42, 96);
  ctx.fillStyle = '#ffd66e'; ctx.font = '800 21px system-ui'; ctx.textAlign = 'right';
  ctx.fillText(fmtTime(state.raceTime), 256, 62);
  ctx.fillStyle = 'rgba(255,246,229,0.75)'; ctx.font = '700 14px system-ui';
  ctx.fillText('BEST ' + fmtTime(state.bestLap), 256, 88);
  // Top-center: position banner
  panel(ctx, VIEW_W / 2 - 118, 18, 236, 84, 20);
  ctx.textAlign = 'center';
  ctx.fillStyle = state.place <= 3 ? '#ffc93c' : '#fff6e5'; ctx.font = '900 52px system-ui';
  ctx.fillText(ordinal(state.place), VIEW_W / 2 - 34, 78);
  ctx.fillStyle = 'rgba(255,246,229,0.8)'; ctx.font = '800 19px system-ui';
  ctx.fillText('/ 8', VIEW_W / 2 + 52, 78);
  // Top-right: coins + item slot
  panel(ctx, VIEW_W - 274, 20, 252, 96);
  ctx.fillStyle = '#ffc93c'; ctx.beginPath(); ctx.arc(VIEW_W - 238, 52, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e08a00'; ctx.font = '900 17px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('P', VIEW_W - 238, 58);
  ctx.fillStyle = '#fff6e5'; ctx.font = '900 28px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('× ' + state.coins, VIEW_W - 214, 62);
  ctx.fillStyle = 'rgba(255,246,229,0.75)'; ctx.font = '700 13px system-ui';
  ctx.fillText('PEARL COINS', VIEW_W - 214, 84);
  const item = state.item ? ITEMS[state.item] : null;
  ctx.fillStyle = item ? item.color : 'rgba(255,246,229,0.14)';
  ctx.beginPath(); ctx.roundRect(VIEW_W - 104, 34, 66, 66, 14); ctx.fill();
  ctx.strokeStyle = '#fff6e5'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#191430'; ctx.font = '900 34px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(item ? item.icon : '·', VIEW_W - 71, 80);
  ctx.fillStyle = '#fff6e5'; ctx.font = '800 12px system-ui';
  ctx.fillText(item ? 'SPACE!' : 'ITEM', VIEW_W - 71, 112);
  // Bottom-right: speedometer arc
  const kmh = Math.round(state.speed / MAX_SPEED * 168);
  panel(ctx, VIEW_W - 252, 556, 230, 142, 20);
  ctx.strokeStyle = 'rgba(255,246,229,0.25)'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(VIEW_W - 137, 668, 76, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();
  ctx.strokeStyle = state.boostTimer > 0 ? '#ff5d3c' : '#3fe0c5';
  ctx.beginPath(); ctx.arc(VIEW_W - 137, 668, 76, Math.PI * 0.85,
    Math.PI * 0.85 + Math.PI * 1.3 * Math.min(1, state.speed / (MAX_SPEED * 1.42))); ctx.stroke();
  ctx.fillStyle = '#fff6e5'; ctx.font = '900 54px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(String(kmh), VIEW_W - 137, 672);
  ctx.fillStyle = 'rgba(255,246,229,0.8)'; ctx.font = '800 14px system-ui';
  ctx.fillText('KM/H', VIEW_W - 137, 694);
  if (state.drifting) {
    ctx.fillStyle = state.driftCharge > 0.85 ? '#3fe0c5' : '#ffd66e';
    ctx.font = '900 17px system-ui';
    ctx.fillText(state.driftCharge > 0.85 ? 'BOOST READY!' : 'DRIFTING…', VIEW_W - 137, 582);
  }
  // Bottom-left: minimap + live standings strip
  drawMinimap(ctx, state, 22, 468, 218, 178);
  panel(ctx, 252, 560, 196, 138, 16);
  ctx.textAlign = 'left'; ctx.font = '800 15px system-ui';
  state.standings.slice(0, 5).forEach((row, i) => {
    ctx.fillStyle = row.isPlayer ? '#ffc93c' : 'rgba(255,246,229,0.9)';
    ctx.fillText(row.place + '. ' + row.name, 270, 592 + i * 24);
  });
  ctx.fillStyle = 'rgba(255,246,229,0.65)'; ctx.font = '700 12px system-ui';
  ctx.textAlign = 'center'; ctx.fillText('SHIFT drift · SPACE item · P pause', 640, 712); ctx.textAlign = 'left';
  // Center message + final-lap banner
  if (state.messageTimer > 0 && state.message) {
    ctx.save(); ctx.textAlign = 'center';
    ctx.font = '900 46px system-ui';
    ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(25,20,48,0.9)';
    ctx.strokeText(state.message, VIEW_W / 2, 196);
    ctx.fillStyle = '#ffd66e'; ctx.fillText(state.message, VIEW_W / 2, 196);
    ctx.restore();
  }
  if (state.wrongWay) {
    ctx.fillStyle = '#ff5d73'; ctx.font = '900 34px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('⚠ WRONG WAY ⚠', VIEW_W / 2, 250);
  }
}
export function drawCountdown(ctx, state) {
  const n = Math.ceil(state.countdown);
  ctx.save(); ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(20,14,48,0.35)'; ctx.fillRect(0, 0, VIEW_W, 720);
  ctx.font = '900 150px system-ui'; ctx.lineWidth = 16; ctx.strokeStyle = '#191430';
  const label = state.countdown <= 0 ? 'GO!' : String(n);
  ctx.strokeText(label, VIEW_W / 2, 330);
  ctx.fillStyle = state.countdown <= 0 ? '#3fe0c5' : '#ffd66e';
  ctx.fillText(label, VIEW_W / 2, 330);
  ctx.fillStyle = 'rgba(20,14,48,0.82)';
  ctx.beginPath(); ctx.roundRect(VIEW_W / 2 - 360, 352, 720, 84, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,246,229,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = '800 24px system-ui'; ctx.fillStyle = '#fff6e5';
  ctx.fillText(state.track.name + ' · ' + state.totalLaps + ' laps · finish 1st of 8!', VIEW_W / 2, 386);
  ctx.font = '700 18px system-ui'; ctx.fillStyle = 'rgba(255,246,229,0.85)';
  ctx.fillText('Hold W to launch · A/D steer · SHIFT drift · SPACE item', VIEW_W / 2, 420);
  ctx.restore();
}
