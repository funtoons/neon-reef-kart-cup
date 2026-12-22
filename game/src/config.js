// Neon Reef Kart Cup — shared tuning constants for the whole game.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SEG_LEN = 200;          // world units per road segment
export const RUMBLE = 3;             // segments per rumble-strip alternation
export const ROAD_W = 2100;          // half-width of the asphalt in world units
export const LANES = 3;
export const DRAW_DIST = 110;        // segments drawn ahead of the camera
export const CAM_H = 1150;           // camera height above the road
export const CAM_DEPTH = 0.84;       // projection depth (field of view)
export const PLAYER_Z = CAM_H * CAM_DEPTH;
export const MAX_SPEED = SEG_LEN * 62;
export const ACCEL = MAX_SPEED / 4.2;
export const BRAKE = -MAX_SPEED * 0.9;
export const DECEL = -MAX_SPEED / 6;
export const OFFROAD_DECEL = -MAX_SPEED * 0.85;
export const OFFROAD_LIMIT = MAX_SPEED / 3.4;
export const CENTRIFUGAL = 0.31;
export const TOTAL_LAPS = 3;
export const RACER_COUNT = 8;
export const COLORS = {
  skyTop: '#2b1b5e', skyMid: '#8a2d7b', skyLow: '#ff7e47', sun: '#ffd66e',
  sea: '#146b8a', sandA: '#e8c98a', sandB: '#dfc07e',
  grassA: '#2e9e6b', grassB: '#27875c',
  roadA: '#4a4a58', roadB: '#454552', rumbleA: '#f4f1e6', rumbleB: '#e33e5a',
  lane: '#ffe9a8', ink: '#191430', panel: 'rgba(20,14,48,0.82)',
  gold: '#ffc93c', mint: '#3fe0c5', coral: '#ff5d73', cream: '#fff6e5',
};
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function overlap(x1, w1, x2, w2, pct = 1) {
  const half = pct / 2;
  return !(x1 + w1 * half < x2 - w2 * half || x1 - w1 * half > x2 + w2 * half);
}
export function fmtTime(sec) {
  if (!isFinite(sec) || sec == null) return '--:--.-';
  const m = Math.floor(sec / 60), s = sec - m * 60;
  return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1);
}
export function ordinal(n) { return n + (['th', 'st', 'nd', 'rd'][((n % 100) > 10 && (n % 100) < 14) ? 0 : Math.min(n % 10, 4)] || 'th'); }
