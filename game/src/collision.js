// Kart-to-kart bumps and trackside sprite collisions.
import { MAX_SPEED, overlap } from './config.js';
import { addShake } from './camera.js';
import { burst } from './particles.js';
import { sfx } from './audio.js';

export function checkKartCollisions(state) {
  const seg = state.playerSegment;
  for (const rival of seg.cars) {
    if (state.speed <= rival.speed * 0.92) continue;
    if (!overlap(state.playerX, 0.62, rival.offset, 0.62, 0.85)) continue;
    if (state.starTimer > 0) {
      rival.spinTimer = 1.6; rival.speed *= 0.35;
      state.message = rival.name + ' SPUN OUT!'; state.messageTimer = 1.2; sfx.hit();
      continue;
    }
    if (state.shieldTimer > 0) {
      state.shieldTimer = 0; rival.speed *= 0.55;
      state.message = 'BUBBLE POPPED!'; state.messageTimer = 1.1; sfx.hit();
      burst(640, 560, '#7ff5e2', 22, 320);
      continue;
    }
    state.speed = rival.speed * (rival.speed / MAX_SPEED);
    state.playerX += state.playerX < rival.offset ? -0.16 : 0.16;
    addShake(7); sfx.hit();
    burst(640, 590, '#ffd66e', 12, 220);
  }
}
export function checkSpriteCollisions(state) {
  if (Math.abs(state.playerX) < 1.05) return;
  const seg = state.playerSegment;
  for (const spr of seg.sprites) {
    if (spr.kind === 'itembox' || spr.kind === 'coin' || spr.kind === 'arch') continue;
    if (!overlap(state.playerX, 0.6, spr.offset, 0.7, 0.8)) continue;
    if (state.speed > MAX_SPEED * 0.18) { addShake(9); sfx.hit(); burst(640, 600, '#e8c98a', 14, 240); }
    state.speed = Math.min(state.speed, MAX_SPEED * 0.16);
  }
}
