// Neon Reef Kart Cup — entry point: screens, race loop and menu routing.
import { VIEW_W, VIEW_H, MAX_SPEED } from './config.js';
import { loadSave, storeSave, awardRace } from './save.js';
import { installInput, driveInput, takeItemPress, takeClick, inRect, keys } from './input.js';
import { initAudio, setEngine, sfx, toggleMute } from './audio.js';
import { createRace, refreshDerived, updateLapLogic } from './race.js';
import { updatePlayer } from './physics.js';
import { updateRivals } from './ai.js';
import { checkKartCollisions, checkSpriteCollisions } from './collision.js';
import { checkPickups, useItem, updateProjectiles } from './pickups.js';
import { renderRace } from './render.js';
import { drawHud, drawCountdown } from './hud.js';
import { drawMenu, menuButtons } from './menus.js';
import { drawResults, resultButtons } from './results.js';
import { updateParticles, drawParticles, confettiRain, clearParticles } from './particles.js';
import { updateCameraFx, cameraOffset } from './camera.js';
import { shotFromQuery, setupShot } from './shots.js';
import { kartById } from './karts-data.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const save = loadSave();
let screen = 'menu';
let state = null;
let time = 0;
let lastCountBeep = 4;
const shot = shotFromQuery();
if (shot) {
  const setup = setupShot(shot, save);
  screen = setup.screen; state = setup.state; time = 12.5;
}
installInput(canvas, code => {
  initAudio();
  if (code === 'KeyM') toggleMute();
  if (code === 'KeyP' || code === 'Escape') {
    if (screen === 'race' && state && state.started && !state.finished) state.paused = !state.paused;
  }
  if (code === 'Enter' && screen === 'menu') startRace();
  if (code === 'Enter' && screen === 'results') startRace();
});
function startRace() {
  initAudio(); clearParticles();
  state = createRace(save, (Date.now() % 100000) + 1);
  screen = 'race'; lastCountBeep = 4;
}
function finishRace() {
  refreshDerived(state);
  const placeBonus = [60, 45, 35, 25, 18, 12, 8, 5][state.place - 1] || 5;
  state.coinsEarned = state.coins + placeBonus;
  state.starsEarned = awardRace(save, state.track.id, state.place, state.coinsEarned, state.bestLap);
  sfx.fanfare(); setEngine(0, false);
  setTimeout(() => { if (screen === 'race') screen = 'results'; }, 2600);
}
function updateRace(dt) {
  if (state.paused) return;
  if (!state.started) {
    state.countdown -= dt;
    const beep = Math.ceil(state.countdown);
    if (beep !== lastCountBeep && beep >= 1 && beep <= 3) { sfx.count(); lastCountBeep = beep; }
    if (state.countdown <= 0) { state.started = true; state.message = 'GO!'; state.messageTimer = 1; sfx.go(); }
    refreshDerived(state);
    return;
  }
  const input = driveInput();
  if (takeItemPress()) { const before = state.item; useItem(state); if (before) state.itemsUsed += 1; }
  if (!state.finished) updatePlayer(state, input, dt);
  else { state.speed = Math.max(0, state.speed - MAX_SPEED * dt * 0.35); state.position += state.speed * dt; }
  updateRivals(state, dt);
  updateProjectiles(state, dt);
  refreshDerived(state);
  if (!state.finished) { checkKartCollisions(state); checkSpriteCollisions(state); checkPickups(state); }
  updateLapLogic(state, dt, { onLap: () => sfx.lap(), onFinish: finishRace });
  state.skyOffset += state.playerSegment.curve * (state.speed / MAX_SPEED) * dt * 60;
  state.messageTimer = Math.max(0, state.messageTimer - dt);
  updateCameraFx(dt, state);
  setEngine(state.speed / MAX_SPEED, true);
}
function handleMenuClick() {
  if (!takeClick()) return;
  initAudio();
  for (const btn of menuButtons) {
    if (!inRect(btn.x, btn.y, btn.w, btn.h)) continue;
    if (btn.id === 'start') { startRace(); return; }
    if (btn.id.startsWith('track:')) { save.track = btn.id.slice(6); storeSave(save); sfx.item(); return; }
    if (btn.id.startsWith('kart:')) {
      const kart = kartById(btn.id.slice(5));
      if (save.owned.includes(kart.id)) { save.kart = kart.id; sfx.item(); }
      else if (save.coins >= kart.price) {
        save.coins -= kart.price; save.owned.push(kart.id); save.kart = kart.id; sfx.fanfare();
      } else sfx.hit();
      storeSave(save); return;
    }
  }
}
function handleResultsClick() {
  if (!takeClick()) return;
  for (const btn of resultButtons) {
    if (!inRect(btn.x, btn.y, btn.w, btn.h)) continue;
    if (btn.id === 'again') startRace();
    else { screen = 'menu'; setEngine(0, false); }
    return;
  }
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) time += dt;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (screen === 'menu') {
    drawMenu(ctx, save, time);
    if (!shot) handleMenuClick();
  } else if (screen === 'race' && state) {
    if (!shot) updateRace(dt);
    renderRace(ctx, state, time, cameraOffset(time));
    drawParticles(ctx);
    drawHud(ctx, state);
    if (!state.started) drawCountdown(ctx, state);
    if (state.paused) {
      ctx.fillStyle = 'rgba(20,14,48,0.62)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.fillStyle = '#fff6e5'; ctx.font = '900 64px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('PAUSED', VIEW_W / 2, 340);
      ctx.font = '700 22px system-ui';
      ctx.fillText('Press P to resume · M mute', VIEW_W / 2, 392);
    }
    if (state.finished && !shot) confettiRain(VIEW_W);
  } else if (screen === 'results' && state) {
    drawResults(ctx, state, save);
    if (!shot) { confettiRain(VIEW_W); updateParticles(dt); drawParticles(ctx); handleResultsClick(); }
  }
  if (!shot) updateParticles(dt);
  void keys;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
