// Saved progress: pearl-coin budget, cup stars, unlocked karts and best laps.
const KEY = 'neon-reef-kart-cup-save-v1';
const DEFAULTS = { coins: 340, stars: { reef: 2, lagoon: 1 }, owned: ['coral', 'mint'],
  kart: 'coral', track: 'reef', bestLap: {}, races: 7, wins: 2, podiums: 5 };
export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULTS);
    return { ...structuredClone(DEFAULTS), ...JSON.parse(raw) };
  } catch { return structuredClone(DEFAULTS); }
}
export function storeSave(save) {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode */ }
}
export function totalStars(save) {
  return Object.values(save.stars || {}).reduce((a, b) => a + b, 0);
}
export function awardRace(save, trackId, position, coinsEarned, bestLap) {
  save.coins += coinsEarned;
  save.races += 1;
  if (position === 1) save.wins += 1;
  if (position <= 3) save.podiums += 1;
  const stars = position === 1 ? 3 : position <= 3 ? 2 : position <= 5 ? 1 : 0;
  save.stars[trackId] = Math.max(save.stars[trackId] || 0, stars);
  if (bestLap && (!save.bestLap[trackId] || bestLap < save.bestLap[trackId])) {
    save.bestLap[trackId] = bestLap;
  }
  storeSave(save);
  return stars;
}
