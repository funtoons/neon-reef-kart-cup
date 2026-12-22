// Item boxes, pearl coins and firing the item you are holding.
import { MAX_SPEED, overlap } from './config.js';
import { ITEMS, rollItem } from './items-data.js';
import { burst } from './particles.js';
import { sfx } from './audio.js';

export function checkPickups(state) {
  const seg = state.playerSegment;
  for (const spr of seg.sprites) {
    if (spr.taken) continue;
    if (spr.kind === 'coin' && overlap(state.playerX, 0.66, spr.offset, 0.4, 1)) {
      spr.taken = true; state.coins += 1; sfx.coin();
      burst(640, 570, '#ffc93c', 10, 200);
      if (state.coins % 10 === 0) { state.message = state.coins + ' PEARL COINS!'; state.messageTimer = 1.1; }
    }
    if (spr.kind === 'itembox' && overlap(state.playerX, 0.72, spr.offset, 0.5, 1)) {
      spr.taken = true;
      if (!state.item) {
        state.item = rollItem(state.rng, state.place);
        state.message = ITEMS[state.item].name + '!'; state.messageTimer = 1.3; sfx.item();
        burst(640, 520, '#3fe0c5', 20, 300);
      }
    }
  }
  // Magnet star vacuums nearby coins on this segment.
  if (state.starTimer > 0) {
    for (const spr of seg.sprites) {
      if (spr.kind === 'coin' && !spr.taken) { spr.taken = true; state.coins += 1; }
    }
  }
}
export function useItem(state) {
  if (!state.item || state.finished) return;
  const item = state.item; state.item = null;
  if (item === 'pepper') {
    state.boostTimer = 2.2; state.message = 'TURBO PEPPER!'; sfx.boost();
  } else if (item === 'bubble') {
    state.shieldTimer = 14; state.message = 'BUBBLE SHIELD UP!'; sfx.item();
  } else if (item === 'star') {
    state.starTimer = 7; state.boostTimer = Math.max(state.boostTimer, 1.4);
    state.message = 'MAGNET STAR!'; sfx.boost();
  } else if (item === 'coconut') {
    state.projectiles.push({ z: state.position + 900, offset: state.playerX, speed: state.speed + MAX_SPEED * 0.75, life: 4 });
    state.message = 'COCONUT AWAY!'; sfx.item();
  }
  state.messageTimer = 1.25;
}
export function updateProjectiles(state, dt) {
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const p = state.projectiles[i];
    p.z += p.speed * dt; p.life -= dt;
    if (p.z >= state.trackLength) p.z -= state.trackLength;
    let hit = false;
    for (const rival of state.rivals) {
      let dz = rival.z - p.z;
      if (dz < -state.trackLength / 2) dz += state.trackLength;
      if (dz > 0 && dz < 700 && Math.abs(rival.offset - p.offset) < 0.55) {
        rival.spinTimer = 2.1; rival.speed *= 0.3; hit = true;
        state.message = 'COCONUT HIT ' + rival.name + '!'; state.messageTimer = 1.4; sfx.hit();
        break;
      }
    }
    if (hit || p.life <= 0) state.projectiles.splice(i, 1);
  }
}
