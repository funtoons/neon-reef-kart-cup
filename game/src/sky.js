// Sunset sky, sun, clouds, mountain silhouettes and hot-air balloons.
import { VIEW_W, VIEW_H } from './config.js';
export function drawSky(ctx, track, skyOffset, time) {
  const [top, mid, low] = track.sky;
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H * 0.62);
  grad.addColorStop(0, top); grad.addColorStop(0.55, mid); grad.addColorStop(1, low);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Low sun with a soft halo, drifting slowly against the curves.
  const sunX = VIEW_W * 0.72 - (skyOffset % VIEW_W) * 0.12, sunY = VIEW_H * 0.34;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 260);
  halo.addColorStop(0, 'rgba(255,214,110,0.85)'); halo.addColorStop(1, 'rgba(255,126,71,0)');
  ctx.fillStyle = halo; ctx.fillRect(sunX - 260, sunY - 260, 520, 520);
  ctx.fillStyle = '#ffd66e'; ctx.beginPath(); ctx.arc(sunX, sunY, 62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,126,71,0.55)';
  for (let i = 0; i < 3; i++) ctx.fillRect(sunX - 62, sunY + 8 + i * 18, 124, 6);
  // Layered clouds.
  ctx.fillStyle = 'rgba(255,220,230,0.5)';
  for (let i = 0; i < 9; i++) {
    const cx = ((i * 173 + time * (4 + i)) % (VIEW_W + 240)) - 120;
    const cy = 46 + (i * 37) % 150, cw = 90 + (i % 3) * 46;
    for (const [dx, dy, r] of [[0, 0, 0.32], [-0.3, 0.08, 0.24], [0.3, 0.08, 0.26]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx * cw, cy + dy * cw, cw * r, cw * r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Balloons over the bay.
  for (const [bx, by, c1, c2] of [[348, 104, '#ff5d73', '#ffd66e'], [948, 84, '#3fe0c5', '#8a2d7b']]) {
    const bob = Math.sin(time * 0.7 + bx) * 7;
    ctx.save(); ctx.translate(bx - (skyOffset % 300) * 0.2, by + bob);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? c1 : c2;
      ctx.beginPath(); ctx.ellipse(0, 0, 34 - Math.abs(i - 2) * 7, 42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.rect(-36 + i * 14.4, -44, 14.4, 88); ctx.clip();
      ctx.fillStyle = i % 2 ? c2 : c1;
      ctx.beginPath(); ctx.ellipse(0, 0, 34, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.strokeStyle = 'rgba(25,20,48,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-16, 34); ctx.lineTo(-9, 56); ctx.moveTo(16, 34); ctx.lineTo(9, 56); ctx.stroke();
    ctx.fillStyle = '#7a5230'; ctx.fillRect(-11, 56, 22, 15);
    ctx.restore();
  }
  // Mountain + island silhouettes on the horizon.
  ctx.fillStyle = 'rgba(43,27,94,0.75)';
  ctx.beginPath(); ctx.moveTo(0, VIEW_H * 0.52);
  const peaks = [0.44, 0.36, 0.46, 0.33, 0.43, 0.38, 0.47, 0.4, 0.5];
  peaks.forEach((p, i) => ctx.lineTo((i + 0.5) * VIEW_W / peaks.length, VIEW_H * p));
  ctx.lineTo(VIEW_W, VIEW_H * 0.52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(25,20,48,0.9)';
  ctx.beginPath(); ctx.moveTo(0, VIEW_H * 0.56);
  for (let i = 0; i <= 8; i++) ctx.lineTo(i * VIEW_W / 8, VIEW_H * (0.5 + ((i * 29) % 7) * 0.012));
  ctx.lineTo(VIEW_W, VIEW_H * 0.56); ctx.closePath(); ctx.fill();
}
