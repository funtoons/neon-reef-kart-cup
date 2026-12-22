// Pseudo-3D road: a loop of curved, hilly segments with scenery and pickups.
import { SEG_LEN, RUMBLE, ROAD_W, CAM_H, CAM_DEPTH, VIEW_W, VIEW_H } from './config.js';
import { makeRng } from './random.js';

export function lastY(segments) {
  return segments.length === 0 ? 0 : segments[segments.length - 1].p2.world.y;
}
function addSegment(segments, curve, y) {
  const n = segments.length;
  segments.push({
    index: n, curve,
    p1: { world: { y: lastY(segments), z: n * SEG_LEN }, camera: {}, screen: {} },
    p2: { world: { y, z: (n + 1) * SEG_LEN }, camera: {}, screen: {} },
    sprites: [], cars: [], fog: 0, clip: 0,
    color: Math.floor(n / RUMBLE) % 2,
  });
}
function addRoad(segments, enter, hold, leave, curve, y) {
  const startY = lastY(segments), endY = startY + y * SEG_LEN, total = enter + hold + leave;
  for (let n = 0; n < enter; n++) addSegment(segments, curve * (n / enter), startY + (endY - startY) * (n / total));
  for (let n = 0; n < hold; n++) addSegment(segments, curve, startY + (endY - startY) * ((enter + n) / total));
  for (let n = 0; n < leave; n++) addSegment(segments, curve * (1 - n / leave), startY + (endY - startY) * ((enter + hold + n) / total));
}
export function buildTrack(track) {
  const segments = [];
  const rng = makeRng(track.id.length * 977 + 13);
  // Start straight under the finish arch, then a tour of the island.
  addRoad(segments, 25, 25, 25, 0, 0);
  addRoad(segments, 40, 40, 40, 2, 10);
  addRoad(segments, 30, 30, 30, -3, -6);
  addRoad(segments, 45, 45, 45, 4, 18);
  addRoad(segments, 35, 35, 35, 0, -14);
  addRoad(segments, 40, 40, 40, -5, 8);      // palm hairpin
  addRoad(segments, 30, 30, 30, 3, 22);       // lighthouse climb
  addRoad(segments, 50, 50, 50, -2, -20);     // lagoon sweeper downhill
  addRoad(segments, 35, 35, 35, 5, 6);
  addRoad(segments, 40, 40, 40, -4, -4);
  addRoad(segments, 30, 30, 30, 0, 12);
  addRoad(segments, 45, 45, 45, 3, -18);
  addRoad(segments, 60, 60, 60, -1, 0);       // final straight home
  // Close the loop smoothly back to y=0.
  const drop = lastY(segments) / SEG_LEN;
  addRoad(segments, 30, 30, 30, 0, -drop);
  decorate(segments, rng, track);
  return { segments, length: segments.length * SEG_LEN };
}
function decorate(segments, rng, track) {
  const n = segments.length;
  const billboards = ['NEON REEF', 'TURBO PEPPER', 'PEARL COINS', 'SUNSET CUP', 'DRIFT!', 'LAGOON POP'];
  for (let i = 8; i < n; i += 2) {
    const seg = segments[i];
    if (i % 46 === 8) seg.sprites.push({ kind: 'stand', offset: -3.4 });
    else if (i % 38 === 12) seg.sprites.push({ kind: 'billboard', offset: 3.1, text: billboards[Math.floor(rng() * billboards.length)] });
    else if (i % 26 === 6) seg.sprites.push({ kind: 'lighthouse', offset: -4.6 });
    else if (rng() < 0.72) seg.sprites.push({ kind: rng() < 0.78 ? 'palm' : 'umbrella', offset: (rng() < 0.5 ? -1 : 1) * (2.3 + rng() * 2.6), lean: rng() * 0.5 - 0.25 });
    if (rng() < 0.4) seg.sprites.push({ kind: rng() < 0.6 ? 'rock' : 'bush', offset: (rng() < 0.5 ? -1 : 1) * (1.9 + rng() * 3.4) });
  }
  // Item-box rows across the road and pearl-coin arcs on the racing line.
  for (let i = 90; i < n; i += 150) {
    for (const off of [-0.55, 0, 0.55]) segments[i].sprites.push({ kind: 'itembox', offset: off, taken: false });
  }
  for (let i = 60; i < n; i += 110) {
    for (let k = 0; k < 5; k++) {
      segments[(i + k * 3) % n].sprites.push({ kind: 'coin', offset: Math.sin(k * 0.9) * 0.55, taken: false });
    }
  }
  segments[2].sprites.push({ kind: 'arch', offset: 0 });
  segments[3].color = 2; segments[4].color = 2; // chequered start/finish band
  void track;
}
export function findSegment(segments, z) {
  return segments[Math.floor(z / SEG_LEN) % segments.length];
}
export function project(p, cameraX, cameraY, cameraZ, width = VIEW_W, height = VIEW_H) {
  p.camera.x = (p.world.x || 0) - cameraX;
  p.camera.y = (p.world.y || 0) - cameraY;
  p.camera.z = (p.world.z || 0) - cameraZ;
  p.screen.scale = CAM_DEPTH / Math.max(1, p.camera.z);
  p.screen.x = Math.round(width / 2 + p.screen.scale * p.camera.x * width / 2);
  p.screen.y = Math.round(height / 2 - p.screen.scale * p.camera.y * height / 2);
  p.screen.w = Math.round(p.screen.scale * ROAD_W * width / 2);
}
export { CAM_H };
