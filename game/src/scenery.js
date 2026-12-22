// Trackside scenery sprites: palms, grandstands, billboards, arch, pickups.
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
export function drawSprite(ctx, spr, x, y, scale, time) {
  const s = scale; // pixels per world unit-ish, already includes sprite size
  ctx.save(); ctx.translate(x, y);
  switch (spr.kind) {
    case 'palm': {
      const h = 340 * s;
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = Math.max(2, 16 * s); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo((spr.lean || 0) * h, -h * 0.6, (spr.lean || 0) * h * 1.7, -h); ctx.stroke();
      const tx = (spr.lean || 0) * h * 1.7, ty = -h;
      ctx.strokeStyle = '#1e9e6a'; ctx.lineWidth = Math.max(2, 11 * s);
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.05 + i * 0.15);
        ctx.beginPath(); ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(tx + Math.cos(a) * h * 0.34, ty - Math.sin(a) * h * 0.3,
          tx + Math.cos(a) * h * 0.52, ty - Math.sin(a) * h * 0.34 + h * 0.16); ctx.stroke();
      }
      ctx.fillStyle = '#8a5a2b';
      for (const dx of [-0.05, 0.05]) { ctx.beginPath(); ctx.arc(tx + dx * h, ty + h * 0.05, Math.max(2, 17 * s), 0, Math.PI * 2); ctx.fill(); }
      break;
    }
    case 'umbrella': {
      const h = 210 * s;
      ctx.strokeStyle = '#f4f1e6'; ctx.lineWidth = Math.max(2, 8 * s);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? '#ff5d73' : '#fff6e5';
        ctx.beginPath(); ctx.moveTo(0, -h);
        ctx.arc(0, -h, h * 0.62, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6);
        ctx.closePath(); ctx.fill();
      }
      break;
    }
    case 'rock': {
      ctx.fillStyle = '#6b6f85';
      ctx.beginPath(); ctx.moveTo(-90 * s, 0); ctx.lineTo(-50 * s, -95 * s); ctx.lineTo(25 * s, -130 * s);
      ctx.lineTo(95 * s, -45 * s); ctx.lineTo(90 * s, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.moveTo(-50 * s, -95 * s); ctx.lineTo(25 * s, -130 * s); ctx.lineTo(40 * s, -60 * s); ctx.closePath(); ctx.fill();
      break;
    }
    case 'bush': {
      for (const [dx, dy, r, c] of [[-45, -35, 52, '#1e7a52'], [35, -42, 60, '#27875c'], [0, -70, 55, '#2e9e6b']]) {
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ff7eb6';
      for (const [dx, dy] of [[-30, -70], [25, -95], [55, -50]]) {
        ctx.beginPath(); ctx.arc(dx * s, dy * s, Math.max(1.5, 9 * s), 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'stand': {
      const w = 900 * s, h = 430 * s;
      ctx.fillStyle = '#3a2d6e'; rr(ctx, -w / 2, -h, w, h, 8 * s);
      const crowd = ['#ff5d73', '#ffc93c', '#3fe0c5', '#fff6e5', '#3f8cff', '#ff7eb6'];
      for (let row = 0; row < 6; row++) for (let i = 0; i < 22; i++) {
        ctx.fillStyle = crowd[(i * 7 + row * 3) % crowd.length];
        ctx.beginPath(); ctx.arc(-w / 2 + (i + 0.5) * w / 22, -h + (row + 0.9) * h / 8.5, Math.max(1.5, 13 * s), 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#e33e5a'; rr(ctx, -w / 2 - 14 * s, -h - 56 * s, w + 28 * s, 58 * s, 10 * s);
      ctx.fillStyle = '#fff6e5'; ctx.font = `900 ${Math.round(40 * s)}px system-ui`; ctx.textAlign = 'center';
      if (s > 0.14) ctx.fillText('NEON REEF GRAND PRIX', 0, -h - 14 * s);
      break;
    }
    case 'billboard': {
      const w = 620 * s, h = 300 * s;
      ctx.fillStyle = '#241d3d'; rr(ctx, -14 * s, -h * 0.55, 28 * s, h * 0.55, 4);
      ctx.fillStyle = '#123a6e'; rr(ctx, -w / 2, -h - 120 * s, w, h, 16 * s);
      ctx.strokeStyle = '#3fe0c5'; ctx.lineWidth = Math.max(2, 10 * s);
      ctx.beginPath(); ctx.roundRect(-w / 2, -h - 120 * s, w, h, 16 * s); ctx.stroke();
      ctx.fillStyle = '#ffd66e'; ctx.font = `900 ${Math.round(74 * s)}px system-ui`; ctx.textAlign = 'center';
      if (s > 0.1) {
        const words = (spr.text || 'GO!').split(' ');
        words.forEach((word, i) => ctx.fillText(word, 0, -h - 10 * s + i * 86 * s));
      }
      break;
    }
    case 'lighthouse': {
      const h = 760 * s;
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#e33e5a' : '#fff6e5';
        const wBot = (150 - i * 14) * s, wTop = (150 - (i + 1) * 14) * s;
        ctx.beginPath(); ctx.moveTo(-wBot, -h * i / 5); ctx.lineTo(wBot, -h * i / 5);
        ctx.lineTo(wTop, -h * (i + 1) / 5); ctx.lineTo(-wTop, -h * (i + 1) / 5); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#241d3d'; rr(ctx, -62 * s, -h - 92 * s, 124 * s, 96 * s, 10 * s);
      ctx.fillStyle = '#ffd66e'; ctx.beginPath(); ctx.arc(0, -h - 44 * s, 34 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,214,110,0.22)';
      ctx.beginPath(); ctx.moveTo(0, -h - 44 * s); ctx.lineTo(620 * s, -h - 150 * s); ctx.lineTo(620 * s, -h + 60 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e33e5a';
      ctx.beginPath(); ctx.moveTo(-78 * s, -h - 92 * s); ctx.lineTo(0, -h - 185 * s); ctx.lineTo(78 * s, -h - 92 * s); ctx.closePath(); ctx.fill();
      break;
    }
    case 'itembox': {
      const bob = Math.sin(time * 3 + x * 0.01) * 14 * s, w = 150 * s;
      ctx.translate(0, -95 * s + bob);
      ctx.fillStyle = 'rgba(63,224,197,0.28)';
      ctx.beginPath(); ctx.arc(0, 0, w * 0.85, 0, Math.PI * 2); ctx.fill();
      const grad = ctx.createLinearGradient(-w / 2, -w / 2, w / 2, w / 2);
      grad.addColorStop(0, '#7ff5e2'); grad.addColorStop(0.5, '#1fbfa8'); grad.addColorStop(1, '#8a2d7b');
      ctx.fillStyle = grad; rr(ctx, -w / 2, -w / 2, w, w, w * 0.2);
      ctx.strokeStyle = '#fff6e5'; ctx.lineWidth = Math.max(2, 8 * s);
      ctx.beginPath(); ctx.roundRect(-w / 2, -w / 2, w, w, w * 0.2); ctx.stroke();
      ctx.fillStyle = '#fff6e5'; ctx.font = `900 ${Math.round(w * 0.72)}px system-ui`; ctx.textAlign = 'center';
      ctx.fillText('?', 0, w * 0.27);
      break;
    }
    case 'coin': {
      const bob = Math.sin(time * 4 + x * 0.02) * 10 * s, r = 52 * s;
      const squash = Math.abs(Math.cos(time * 3 + x * 0.01)) * 0.55 + 0.45;
      ctx.translate(0, -80 * s + bob); ctx.scale(squash, 1);
      ctx.fillStyle = '#ffc93c'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e08a00'; ctx.lineWidth = Math.max(2, 9 * s); ctx.stroke();
      ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.35, r * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e08a00'; ctx.font = `900 ${Math.round(r * 1.05)}px system-ui`; ctx.textAlign = 'center';
      ctx.fillText('P', 0, r * 0.38);
      break;
    }
  }
  ctx.restore();
}
export function drawArch(ctx, x, y, roadHalfW, scale, trackName) {
  // Finish gantry spanning the road: posts, banner, flags and checkers.
  const postW = Math.max(6, 90 * scale), top = y - 560 * scale;
  ctx.save();
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#241d3d'; rr(ctx, x + s * roadHalfW * 1.08 - postW / 2, top, postW, y - top, 6);
    ctx.fillStyle = '#e33e5a'; rr(ctx, x + s * roadHalfW * 1.08 - postW / 2, top + (y - top) * 0.32, postW, (y - top) * 0.12, 4);
    ctx.fillStyle = '#3fe0c5'; rr(ctx, x + s * roadHalfW * 1.08 - postW / 2, top + (y - top) * 0.62, postW, (y - top) * 0.12, 4);
  }
  const bw = roadHalfW * 2.3, bh = Math.max(26, 150 * scale);
  ctx.fillStyle = '#191430'; rr(ctx, x - bw / 2, top - bh * 0.4, bw, bh, 14);
  ctx.strokeStyle = '#ffc93c'; ctx.lineWidth = Math.max(2, 7 * scale);
  ctx.beginPath(); ctx.roundRect(x - bw / 2, top - bh * 0.4, bw, bh, 14); ctx.stroke();
  const sq = bh * 0.22;
  for (let i = 0; i < Math.floor(bw / sq); i++) {
    ctx.fillStyle = i % 2 ? '#191430' : '#fff6e5';
    ctx.fillRect(x - bw / 2 + i * sq, top - bh * 0.4 + bh - sq, sq, sq);
  }
  ctx.fillStyle = '#ffd66e'; ctx.textAlign = 'center';
  ctx.font = `900 ${Math.round(bh * 0.42)}px system-ui`;
  ctx.fillText('★ ' + trackName.toUpperCase() + ' ★', x, top - bh * 0.4 + bh * 0.52);
  for (let i = 0; i < 9; i++) {
    const fx = x - bw / 2 + (i + 0.5) * bw / 9;
    ctx.fillStyle = ['#ff5d73', '#ffc93c', '#3fe0c5'][i % 3];
    ctx.beginPath(); ctx.moveTo(fx - bh * 0.16, top - bh * 0.4); ctx.lineTo(fx + bh * 0.16, top - bh * 0.4);
    ctx.lineTo(fx, top - bh * 0.4 - bh * 0.34); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
