// Player kart physics: acceleration, steering, drift charge and off-road drag.
import { MAX_SPEED, ACCEL, BRAKE, DECEL, OFFROAD_DECEL, OFFROAD_LIMIT, CENTRIFUGAL, clamp } from './config.js';
import { spawn } from './particles.js';

export function updatePlayer(state, input, dt) {
  const seg = state.playerSegment;
  const speedFrac = state.speed / MAX_SPEED;
  const kart = state.playerKart;
  const topSpeed = MAX_SPEED * (0.92 + kart.speed * 0.025) * (state.boostTimer > 0 ? 1.42 : 1);
  const dx = dt * 2.1 * speedFrac * (0.85 + kart.grip * 0.05);
  const startX = state.playerX;
  state.steer = (input.left ? -1 : 0) + (input.right ? 1 : 0);
  // Drift: hold Shift while steering at speed to charge a mini-turbo.
  const wantDrift = input.drift && state.steer !== 0 && speedFrac > 0.42;
  if (wantDrift && !state.drifting) { state.drifting = true; state.driftCharge = 0; state.driftDir = state.steer; }
  if (state.drifting) {
    if (!input.drift || speedFrac < 0.3) {
      if (state.driftCharge > 0.85) { state.boostTimer = Math.max(state.boostTimer, 1.15); state.message = 'DRIFT BOOST!'; state.messageTimer = 1.1; }
      state.drifting = false; state.driftCharge = 0;
    } else {
      state.driftCharge = Math.min(1.4, state.driftCharge + dt);
      state.playerX += state.driftDir * dx * 1.25;
      if (Math.random() < 0.75) {
        spawn(640 + (Math.random() - 0.5) * 190, 648, { vx: -state.driftDir * 130, vy: -46,
          color: state.driftCharge > 0.85 ? '#3fe0c5' : 'rgba(240,240,255,0.85)', size: 9, life: 0.5, gravity: -30 });
      }
    }
  }
  if (!state.drifting) state.playerX += state.steer * dx;
  state.playerX -= dx * speedFrac * seg.curve * CENTRIFUGAL; // centrifugal push
  state.playerX = clamp(state.playerX, -2.6, 2.6);
  state.steerVisual += ((state.playerX - startX) * 14 - state.steerVisual) * Math.min(1, dt * 9);
  const offroad = Math.abs(state.playerX) > 1;
  if (input.up) state.speed += ACCEL * (0.8 + kart.accel * 0.07) * dt * (state.speed < topSpeed ? 1 : 0.25);
  else if (input.down) state.speed += BRAKE * dt;
  else state.speed += DECEL * dt;
  if (offroad && state.speed > OFFROAD_LIMIT && state.starTimer <= 0) {
    state.speed += OFFROAD_DECEL * dt;
    if (Math.random() < 0.5) spawn(640 + (Math.random() - 0.5) * 220, 656, { vy: -70, color: '#e8c98a', size: 7, life: 0.45 });
  }
  if (state.spinTimer > 0) { state.spinTimer -= dt; state.speed = Math.max(0, state.speed - MAX_SPEED * dt * 1.4); }
  state.speed = clamp(state.speed, 0, topSpeed * 1.05);
  if (state.boostTimer > 0) {
    state.boostTimer -= dt;
    if (Math.random() < 0.8) spawn(640 + (Math.random() - 0.5) * 150, 660, { vy: 130, vx: 0, color: '#ff9a3c', size: 8, life: 0.32, gravity: 0 });
  }
  state.shieldTimer = Math.max(0, state.shieldTimer - dt);
  state.starTimer = Math.max(0, state.starTimer - dt);
  state.position += state.speed * dt;
  while (state.position >= state.trackLength) { state.position -= state.trackLength; state.crossedLine = true; }
  while (state.position < 0) state.position += state.trackLength;
  state.offroad = offroad;
}
