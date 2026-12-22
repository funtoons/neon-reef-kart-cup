// Rival drivers: racing lines, curve braking, rubber-banding and item chaos.
import { MAX_SPEED, SEG_LEN, clamp } from './config.js';
import { findSegment } from './road.js';

export function updateRivals(state, dt) {
  const playerProgress = state.lap * state.trackLength + state.position;
  for (const rival of state.rivals) {
    if (rival.finished) { rival.speed = Math.max(0, rival.speed - MAX_SPEED * dt * 0.4); }
    const seg = findSegment(state.segments, rival.z);
    const curveSlow = 1 - Math.min(0.34, Math.abs(seg.curve) * 0.055);
    const gap = (rival.lap * state.trackLength + rival.z) - playerProgress;
    const rubber = clamp(1 - gap / (state.trackLength * 0.55), 0.9, 1.1);
    let target = MAX_SPEED * rival.skill * curveSlow * rubber;
    if (rival.boostTimer > 0) { rival.boostTimer -= dt; target *= 1.35; }
    if (rival.spinTimer > 0) { rival.spinTimer -= dt; target = MAX_SPEED * 0.12; }
    rival.speed += clamp(target - rival.speed, -MAX_SPEED * dt * 0.8, MAX_SPEED * dt * 0.32);
    // Wander toward a personal racing line, dodging the kart ahead.
    rival.wobble += dt * rival.wobbleSpeed;
    const line = Math.sin(rival.wobble) * 0.52 - seg.curve * 0.055;
    rival.offset += clamp(line - rival.offset, -dt * 0.85, dt * 0.85);
    rival.offset = clamp(rival.offset, -0.85, 0.85);
    rival.z += rival.speed * dt;
    if (rival.z >= state.trackLength) {
      rival.z -= state.trackLength; rival.lap += 1;
      if (rival.lap > state.totalLaps && !rival.finished) {
        rival.finished = true; rival.finishTime = state.raceTime;
      }
    }
    // Occasional rival item use keeps the pack lively.
    rival.itemClock -= dt;
    if (rival.itemClock <= 0) {
      rival.itemClock = 7 + Math.random() * 9;
      if (Math.random() < 0.55) rival.boostTimer = 1.6;
    }
  }
  // Keep rivals from stacking inside each other.
  const sorted = [...state.rivals].sort((a, b) => (b.lap * state.trackLength + b.z) - (a.lap * state.trackLength + a.z));
  for (let i = 1; i < sorted.length; i++) {
    const ahead = sorted[i - 1], behind = sorted[i];
    const gap = (ahead.lap * state.trackLength + ahead.z) - (behind.lap * state.trackLength + behind.z);
    if (gap < SEG_LEN * 1.6 && Math.abs(ahead.offset - behind.offset) < 0.42) {
      behind.offset += (behind.offset < ahead.offset ? -1 : 1) * dt * 1.6;
      behind.speed = Math.min(behind.speed, ahead.speed * 1.01);
    }
  }
}
export function raceStandings(state) {
  const rows = state.rivals.map(r => ({
    name: r.name, kart: r, isPlayer: false, finished: r.finished,
    progress: r.lap * state.trackLength + r.z, finishTime: r.finishTime,
  }));
  rows.push({ name: 'YOU', kart: null, isPlayer: true, finished: state.finished,
    progress: state.lap * state.trackLength + state.position, finishTime: state.finishTime });
  rows.sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1; if (b.finished) return 1;
    return b.progress - a.progress;
  });
  rows.forEach((row, i) => { row.place = i + 1; });
  return rows;
}
