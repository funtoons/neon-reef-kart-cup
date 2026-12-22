// Road renderer: projected segments, scenery, rival karts and the player.
import { VIEW_W, VIEW_H, SEG_LEN, ROAD_W, DRAW_DIST, PLAYER_Z, CAM_H, COLORS, clamp, lerp } from './config.js';
import { project, findSegment } from './road.js';
import { drawSky } from './sky.js';
import { drawSprite, drawArch } from './scenery.js';
import { drawKart } from './sprites.js';

function polygon(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4);
  ctx.closePath(); ctx.fill();
}
function groundColors(track, alt) {
  if (track.ground === 'sand') return alt ? COLORS.sandB : COLORS.sandA;
  if (track.ground === 'ash') return alt ? '#4a3348' : '#543a50';
  return alt ? COLORS.grassB : COLORS.grassA;
}
export function renderRace(ctx, state, time, fx) {
  drawSky(ctx, state.track, state.skyOffset, time);
  const baseSegment = findSegment(state.segments, state.position);
  const basePercent = (state.position % SEG_LEN) / SEG_LEN;
  const playerSegment = findSegment(state.segments, state.position + PLAYER_Z);
  const playerPercent = ((state.position + PLAYER_Z) % SEG_LEN) / SEG_LEN;
  const playerY = lerp(playerSegment.p1.world.y, playerSegment.p2.world.y, playerPercent);
  let maxY = VIEW_H, x = 0, dx = -(baseSegment.curve * basePercent);
  const drawn = [];
  for (let n = 0; n < DRAW_DIST; n++) {
    const seg = state.segments[(baseSegment.index + n) % state.segments.length];
    seg.looped = seg.index < baseSegment.index;
    seg.fog = Math.pow(n / DRAW_DIST, 2) * 0.55;
    seg.clip = maxY;
    const camZ = state.position - (seg.looped ? state.trackLength : 0);
    project(seg.p1, state.playerX * ROAD_W - x, playerY + CAM_H, camZ);
    project(seg.p2, state.playerX * ROAD_W - x - dx, playerY + CAM_H, camZ);
    x += dx; dx += seg.curve;
    if (seg.p1.camera.z <= PLAYER_Z || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxY) continue;
    renderSegment(ctx, state, seg);
    drawn.push(seg);
    maxY = seg.p1.screen.y;
  }
  // Sprites and karts back-to-front so nearer ones overlap correctly.
  for (let n = drawn.length - 1; n >= 0; n--) {
    const seg = drawn[n];
    for (const spr of seg.sprites) {
      if (spr.taken) continue;
      const scale = seg.p1.screen.scale;
      const sx = seg.p1.screen.x + scale * spr.offset * ROAD_W * VIEW_W / 2;
      const sy = seg.p1.screen.y;
      if (spr.kind === 'arch') {
        if (seg.p1.screen.w > 30) drawArch(ctx, seg.p1.screen.x, sy, seg.p1.screen.w, scale * 900, state.track.name);
      } else {
        drawSprite(ctx, spr, sx, sy, scale * 1050, time);
      }
    }
    for (const rival of seg.cars) {
      const scale = lerp(seg.p1.screen.scale, seg.p2.screen.scale, rival.percent);
      const sx = lerp(seg.p1.screen.x, seg.p2.screen.x, rival.percent)
        + scale * rival.offset * ROAD_W * VIEW_W / 2;
      const sy = lerp(seg.p1.screen.y, seg.p2.screen.y, rival.percent);
      const w = scale * 322000;
      if (w > 6 && sy > 0 && sy < VIEW_H + 80) {
        drawKart(ctx, sx, sy, w, rival, {
          name: rival.name, boost: rival.boostTimer > 0,
          bounce: Math.sin(time * 18 + rival.wobble * 9) * Math.min(3, w * 0.012),
          tilt: rival.spinTimer > 0 ? Math.sin(time * 22) * 0.5 : 0,
        });
      }
    }
    for (const p of state.projectiles) {
      if (findSegment(state.segments, p.z) !== seg) continue;
      const scale = seg.p1.screen.scale;
      const sx = seg.p1.screen.x + scale * p.offset * ROAD_W * VIEW_W / 2;
      ctx.fillStyle = '#6b4423';
      ctx.beginPath(); ctx.arc(sx, seg.p1.screen.y - scale * 26000, Math.max(3, scale * 15000), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath(); ctx.arc(sx - scale * 5000, seg.p1.screen.y - scale * 30000, Math.max(2, scale * 6000), 0, Math.PI * 2); ctx.fill();
    }
    if (seg.fog > 0.03) {
      ctx.fillStyle = `rgba(255,160,110,${seg.fog * 0.5})`;
      ctx.fillRect(0, seg.p2.screen.y, VIEW_W, seg.p1.screen.y - seg.p2.screen.y);
    }
  }
  // Player kart, big and centre-frame, leaning with steering and drift.
  const speedFrac = state.speed / (SEG_LEN * 62);
  const bounce = Math.sin(time * (10 + speedFrac * 22)) * (1 + speedFrac * 2.4) * (state.offroad ? 2.2 : 1);
  const kartW = 300 + fx.kick * 26;
  const kartX = VIEW_W / 2 + fx.x + state.steerVisual * 26;
  const kartY = VIEW_H - 26 + fx.y + bounce * 0.4;
  drawKart(ctx, kartX, kartY, kartW, state.playerKart, {
    steer: clamp(state.steerVisual, -1, 1), boost: state.boostTimer > 0,
    shield: state.shieldTimer > 0, star: state.starTimer > 0,
    tilt: fx.lean * 8 + (state.spinTimer > 0 ? Math.sin(time * 20) * 0.6 : 0),
  });
  if (state.boostTimer > 0) { // speed lines
    ctx.strokeStyle = 'rgba(255,246,229,0.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + time * 2;
      const r1 = 330 + (i % 3) * 60, r2 = r1 + 90;
      ctx.beginPath();
      ctx.moveTo(640 + Math.cos(a) * r1, 400 + Math.sin(a) * r1 * 0.62);
      ctx.lineTo(640 + Math.cos(a) * r2, 400 + Math.sin(a) * r2 * 0.62);
      ctx.stroke();
    }
  }
}
function renderSegment(ctx, state, seg) {
  const { p1, p2 } = seg;
  const alt = seg.color === 1;
  ctx.fillStyle = groundColors(state.track, alt);
  ctx.fillRect(0, p2.screen.y, VIEW_W, p1.screen.y - p2.screen.y);
  // Sea glints on the sand tracks at the far edges.
  if (state.track.ground === 'sand' && alt) {
    ctx.fillStyle = 'rgba(20,107,138,0.35)';
    ctx.fillRect(0, p2.screen.y, VIEW_W * 0.1, p1.screen.y - p2.screen.y);
    ctx.fillRect(VIEW_W * 0.9, p2.screen.y, VIEW_W * 0.1, p1.screen.y - p2.screen.y);
  }
  const r1 = p1.screen.w / 7, r2 = p2.screen.w / 7;
  polygon(ctx, p1.screen.x - p1.screen.w - r1, p1.screen.y, p1.screen.x - p1.screen.w, p1.screen.y,
    p2.screen.x - p2.screen.w, p2.screen.y, p2.screen.x - p2.screen.w - r2, p2.screen.y,
    alt ? COLORS.rumbleB : COLORS.rumbleA);
  polygon(ctx, p1.screen.x + p1.screen.w + r1, p1.screen.y, p1.screen.x + p1.screen.w, p1.screen.y,
    p2.screen.x + p2.screen.w, p2.screen.y, p2.screen.x + p2.screen.w + r2, p2.screen.y,
    alt ? COLORS.rumbleB : COLORS.rumbleA);
  polygon(ctx, p1.screen.x - p1.screen.w, p1.screen.y, p1.screen.x + p1.screen.w, p1.screen.y,
    p2.screen.x + p2.screen.w, p2.screen.y, p2.screen.x - p2.screen.w, p2.screen.y,
    seg.color === 2 ? '#33333f' : alt ? COLORS.roadB : COLORS.roadA);
  if (seg.color === 2) { // chequered start/finish band
    const cells = 8;
    for (let i = 0; i < cells; i++) {
      if (i % 2) continue;
      const xa1 = p1.screen.x - p1.screen.w + (2 * p1.screen.w * i) / cells;
      const xa2 = p1.screen.x - p1.screen.w + (2 * p1.screen.w * (i + 1)) / cells;
      const xb1 = p2.screen.x - p2.screen.w + (2 * p2.screen.w * i) / cells;
      const xb2 = p2.screen.x - p2.screen.w + (2 * p2.screen.w * (i + 1)) / cells;
      polygon(ctx, xa1, p1.screen.y, xa2, p1.screen.y, xb2, p2.screen.y, xb1, p2.screen.y, '#fff6e5');
    }
  } else if (alt) { // lane dashes
    for (const laneX of [-1 / 3, 1 / 3]) {
      const lw1 = p1.screen.w / 42, lw2 = p2.screen.w / 42;
      polygon(ctx, p1.screen.x + laneX * p1.screen.w - lw1, p1.screen.y,
        p1.screen.x + laneX * p1.screen.w + lw1, p1.screen.y,
        p2.screen.x + laneX * p2.screen.w + lw2, p2.screen.y,
        p2.screen.x + laneX * p2.screen.w - lw2, p2.screen.y, COLORS.lane);
    }
  }
}
