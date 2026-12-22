// Deterministic screenshot scenes (?shot=cover|grid|menu|results&seed=1).
import { SEG_LEN, MAX_SPEED } from './config.js';
import { createRace, refreshDerived } from './race.js';

export function shotFromQuery() {
  const q = new URLSearchParams(location.search);
  return q.get('shot');
}
export function setupShot(name, save) {
  const state = createRace(save, 1);
  if (name === 'grid') {
    state.countdown = 2.4; state.started = false; state.place = 8;
    state.position = 2 * SEG_LEN; state.playerX = 0.1;
    refreshDerived(state);
    return { screen: 'race', state };
  }
  if (name === 'cover') {
    // Mid-race hero moment: lap 2, chasing two rivals under the finish arch,
    // item boxes and pearl coins on the road, Turbo Pepper in hand.
    state.started = true; state.countdown = 0;
    state.lap = 2; state.raceTime = 74.6; state.lapTime = 31.2; state.bestLap = 43.4;
    state.position = state.trackLength - 36 * SEG_LEN;
    state.playerX = -0.18; state.speed = MAX_SPEED * 0.86;
    state.coins = 17; state.item = 'pepper'; state.boostTimer = 0.9;
    const ahead = [[11, -0.45, 2], [17, 0.42, 2], [25, -0.2, 2], [31, 0.5, 2]];
    const behind = [[-34, 0.45, 1], [-58, -0.5, 1], [-86, 0.1, 1]];
    state.rivals.forEach((rival, i) => {
      const spot = i < ahead.length ? ahead[i] : behind[i - ahead.length];
      rival.z = (state.position + spot[0] * SEG_LEN + state.trackLength) % state.trackLength;
      rival.offset = spot[1]; rival.lap = spot[2];
      rival.speed = MAX_SPEED * rival.skill * 0.92;
      rival.boostTimer = i === 0 ? 1.2 : 0;
    });
    // Guarantee pickups in frame on the run to the arch.
    for (const [segOff, kind, off] of [[19, 'itembox', -0.72], [19, 'itembox', 0.72],
      [13, 'coin', 0.68], [27, 'coin', -0.35], [29, 'coin', 0.1]]) {
      const seg = state.segments[Math.floor(state.position / SEG_LEN) + segOff];
      if (seg) seg.sprites.push({ kind, offset: off, taken: false });
    }
    state.message = 'FINAL LAP NEXT!'; state.messageTimer = 2;
    refreshDerived(state);
    return { screen: 'race', state };
  }
  if (name === 'results') {
    state.started = true; state.finished = true; state.finishTime = 128.4;
    state.raceTime = 128.4; state.bestLap = 41.8; state.lap = 3;
    state.coins = 23; state.coinsEarned = 23 + 60; state.starsEarned = 3;
    state.itemsUsed = 5; state.topKmh = 171;
    state.rivals.forEach((rival, i) => {
      rival.finished = true; rival.lap = 3;
      rival.finishTime = 130.1 + i * 2.7;
      rival.z = state.trackLength - (i + 2) * 30 * SEG_LEN;
    });
    state.position = 6 * SEG_LEN;
    refreshDerived(state);
    state.place = 1;
    // Force the player to the top of the classification for the podium shot.
    state.standings.sort((a, b) => (a.isPlayer ? -1 : b.isPlayer ? 1 : a.place - b.place));
    state.standings.forEach((row, i) => { row.place = i + 1; });
    return { screen: 'results', state };
  }
  return { screen: 'menu', state: null };
}
