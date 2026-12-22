// Minimap: the circuit outline traced from segment curves, with live dots.
export function traceOutline(segments) {
  // Stylised circuit loop (start straight, hairpin, lagoon sweeper, climb)
  // sampled evenly so a racer's progress fraction maps to a point on it.
  void segments;
  const ctrl = [
    [0.18, 0.86], [0.1, 0.55], [0.22, 0.3], [0.45, 0.34], [0.52, 0.12],
    [0.78, 0.16], [0.9, 0.4], [0.72, 0.52], [0.86, 0.78], [0.6, 0.92],
    [0.38, 0.78], [0.3, 0.94],
  ];
  const pts = [];
  const per = 20;
  for (let i = 0; i < ctrl.length; i++) {
    const p0 = ctrl[(i - 1 + ctrl.length) % ctrl.length], p1 = ctrl[i];
    const p2 = ctrl[(i + 1) % ctrl.length], p3 = ctrl[(i + 2) % ctrl.length];
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      const cat = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t
        + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      pts.push({ x: cat(p0[0], p1[0], p2[0], p3[0]), y: cat(p0[1], p1[1], p2[1], p3[1]) });
    }
  }
  return pts;
}
export function drawMinimap(ctx, state, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,14,48,0.72)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,246,229,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  const pad = 16, iw = w - pad * 2, ih = h - pad * 2 - 14;
  const px = p => x + pad + p.x * iw, py = p => y + pad + 12 + p.y * ih;
  ctx.strokeStyle = '#fff6e5'; ctx.lineWidth = 7; ctx.lineJoin = 'round';
  ctx.beginPath();
  state.outline.forEach((p, i) => { if (i === 0) ctx.moveTo(px(p), py(p)); else ctx.lineTo(px(p), py(p)); });
  ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = '#4a4a58'; ctx.lineWidth = 4; ctx.stroke();
  // Start/finish tick
  const start = state.outline[2];
  ctx.fillStyle = '#ffc93c'; ctx.fillRect(px(start) - 5, py(start) - 5, 10, 10);
  const dot = (z, color, r) => {
    const idx = Math.floor((z / state.trackLength) * state.outline.length) % state.outline.length;
    const p = state.outline[Math.max(0, idx)];
    ctx.fillStyle = color; ctx.strokeStyle = '#191430'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(px(p), py(p), r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  };
  for (const rival of state.rivals) dot(rival.z, rival.body, 5);
  dot(state.position, '#ffd66e', 7.5);
  ctx.fillStyle = '#fff6e5'; ctx.font = '800 12px system-ui'; ctx.textAlign = 'left';
  ctx.fillText(state.track.name.toUpperCase(), x + 14, y + 18);
  ctx.restore();
}
