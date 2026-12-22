// Camera feel: speed-based shake, drift lean and boost field-of-view kick.
export const cameraFx = { shake: 0, lean: 0, fovKick: 0 };
export function addShake(amount) { cameraFx.shake = Math.min(16, cameraFx.shake + amount); }
export function updateCameraFx(dt, state) {
  cameraFx.shake = Math.max(0, cameraFx.shake - dt * 42);
  const targetLean = state.drifting ? state.steer * 0.012 : state.steer * 0.004;
  cameraFx.lean += (targetLean - cameraFx.lean) * Math.min(1, dt * 7);
  const targetKick = state.boostTimer > 0 ? 1 : 0;
  cameraFx.fovKick += (targetKick - cameraFx.fovKick) * Math.min(1, dt * 5);
}
export function cameraOffset(time) {
  const s = cameraFx.shake;
  return {
    x: s ? (Math.random() - 0.5) * s : 0,
    y: s ? (Math.random() - 0.5) * s * 0.7 : 0,
    lean: cameraFx.lean, kick: cameraFx.fovKick, time,
  };
}
