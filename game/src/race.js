// Race state factory plus lap, position and finish bookkeeping.
import { SEG_LEN, PLAYER_Z, TOTAL_LAPS } from './config.js';
import { buildTrack, findSegment } from './road.js';
import { RIVALS, kartById } from './karts-data.js';
import { trackById } from './tracks.js';
import { makeRng } from './random.js';
import { traceOutline } from './minimap.js';
import { raceStandings } from './ai.js';

export function createRace(save, seed = 7) {
  const track = trackById(save.track);
  const { segments, length } = buildTrack(track);
  const rng = makeRng(seed * 131 + track.id.length);
  const rivals = RIVALS.map((r, i) => {
    // Staggered starting grid ahead of the player: two columns, four rows.
    const row = Math.floor(i / 2), col = i % 2;
    return { ...r, z: (14 + row * 7) * SEG_LEN, offset: col === 0 ? -0.42 : 0.42,
      speed: 0, lap: 1, finished: false, finishTime: null, boostTimer: 0, spinTimer: 0,
      wobble: rng() * 6.28, wobbleSpeed: 0.25 + rng() * 0.3, itemClock: 6 + rng() * 8, percent: 0 };
  });
  const state = {
    track, segments, trackLength: length, outline: traceOutline(segments), rng,
    playerKart: kartById(save.kart), rivals, projectiles: [],
    position: 4 * SEG_LEN, playerX: 0, speed: 0, steer: 0, steerVisual: 0,
    lap: 1, totalLaps: TOTAL_LAPS, raceTime: 0, lapTime: 0, bestLap: null,
    place: 8, standings: [], coins: 0, item: null, itemsUsed: 0,
    boostTimer: 0, shieldTimer: 0, starTimer: 0, spinTimer: 0,
    drifting: false, driftCharge: 0, driftDir: 0, offroad: false,
    countdown: 3.6, started: false, finished: false, finishTime: null,
    message: '', messageTimer: 0, crossedLine: false, skyOffset: 0,
    topKmh: 0, coinsEarned: 0, starsEarned: 0, wrongWay: false, paused: false,
  };
  refreshDerived(state);
  return state;
}
export function refreshDerived(state) {
  const playerZ = state.position + PLAYER_Z;
  state.playerSegment = findSegment(state.segments, playerZ);
  for (const seg of state.segments) seg.cars.length = 0;
  for (const rival of state.rivals) {
    rival.percent = (rival.z % SEG_LEN) / SEG_LEN;
    findSegment(state.segments, rival.z).cars.push(rival);
  }
  state.standings = raceStandings(state);
  const me = state.standings.find(r => r.isPlayer);
  state.place = me ? me.place : 8;
}
export function updateLapLogic(state, dt, events) {
  if (!state.started || state.finished) return;
  state.raceTime += dt; state.lapTime += dt;
  state.topKmh = Math.max(state.topKmh, Math.round(state.speed / (SEG_LEN * 62) * 168));
  if (state.crossedLine) {
    state.crossedLine = false;
    if (state.raceTime > 8) { // ignore the grid roll-out over the line
      if (!state.bestLap || state.lapTime < state.bestLap) state.bestLap = state.lapTime;
      state.lapTime = 0;
      if (state.lap >= state.totalLaps) {
        state.finished = true; state.finishTime = state.raceTime;
        events.onFinish();
      } else {
        state.lap += 1;
        state.message = state.lap === state.totalLaps ? 'FINAL LAP!' : 'LAP ' + state.lap + '!';
        state.messageTimer = 1.6;
        events.onLap();
      }
    }
  }
}
