// Procedural kart art: chunky rear-view karts with drivers, spoilers and flames.
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
export function drawKart(ctx, x, y, w, kart, opts = {}) {
  const h = w * 0.78, steer = opts.steer || 0, bounce = opts.bounce || 0;
  ctx.save(); ctx.translate(x, y + bounce); ctx.rotate((opts.tilt || 0) + steer * 0.04);
  // Ground shadow
  ctx.fillStyle = 'rgba(10,6,30,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 0, w * 0.52, h * 0.13, 0, 0, Math.PI * 2); ctx.fill();
  // Boost flames
  if (opts.boost) {
    for (const fx of [-w * 0.2, w * 0.2]) {
      const fl = h * (0.34 + Math.random() * 0.16);
      const grad = ctx.createLinearGradient(0, -h * 0.16, 0, -h * 0.16 + fl);
      grad.addColorStop(0, '#fff3b0'); grad.addColorStop(0.45, '#ff9a3c'); grad.addColorStop(1, 'rgba(255,60,60,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.moveTo(fx - w * 0.07, -h * 0.18); ctx.lineTo(fx + w * 0.07, -h * 0.18);
      ctx.lineTo(fx, -h * 0.18 + fl); ctx.closePath(); ctx.fill();
    }
  }
  // Rear wheels with hubcaps
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#17141f'; rr(ctx, s * w * 0.5 - w * 0.11, -h * 0.42, w * 0.22, h * 0.42, w * 0.06);
    ctx.fillStyle = '#3a3f52'; rr(ctx, s * w * 0.5 - w * 0.075, -h * 0.36, w * 0.15, h * 0.3, w * 0.05);
    ctx.fillStyle = kart.accent; ctx.beginPath(); ctx.arc(s * w * 0.5, -h * 0.21, w * 0.045, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#17141f'; rr(ctx, s * w * 0.34 - w * 0.07, -h * 0.3, w * 0.14, h * 0.3, w * 0.04);
  }
  // Body shell, nose stripe and side pods
  ctx.fillStyle = kart.body; rr(ctx, -w * 0.42, -h * 0.52, w * 0.84, h * 0.4, w * 0.14);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; rr(ctx, -w * 0.42, -h * 0.52, w * 0.84, h * 0.13, w * 0.1);
  ctx.fillStyle = kart.accent; rr(ctx, -w * 0.09, -h * 0.52, w * 0.18, h * 0.4, w * 0.05);
  for (const s of [-1, 1]) { ctx.fillStyle = kart.accent; rr(ctx, s * w * 0.42 - w * 0.08, -h * 0.44, w * 0.16, h * 0.2, w * 0.05); }
  // Exhaust pipes
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#c9ced9'; rr(ctx, s * w * 0.2 - w * 0.045, -h * 0.24, w * 0.09, h * 0.12, w * 0.03);
    ctx.fillStyle = '#565d73'; ctx.beginPath(); ctx.arc(s * w * 0.2, -h * 0.13, w * 0.032, 0, Math.PI * 2); ctx.fill();
  }
  // Seat, driver torso, arms and helmet
  ctx.fillStyle = '#241d3d'; rr(ctx, -w * 0.24, -h * 0.86, w * 0.48, h * 0.42, w * 0.12);
  ctx.fillStyle = kart.accent; rr(ctx, -w * 0.17, -h * 0.8, w * 0.34, h * 0.34, w * 0.1);
  for (const s of [-1, 1]) {
    ctx.strokeStyle = kart.accent; ctx.lineWidth = w * 0.09; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(s * w * 0.15, -h * 0.72);
    ctx.lineTo(s * w * 0.3 + steer * w * 0.04, -h * 0.55); ctx.stroke();
  }
  ctx.fillStyle = kart.helmet;
  ctx.beginPath(); ctx.arc(steer * w * 0.03, -h * 0.94, w * 0.19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = kart.body;
  ctx.beginPath(); ctx.arc(steer * w * 0.03, -h * 0.94, w * 0.19, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  ctx.fillStyle = 'rgba(20,30,60,0.85)'; rr(ctx, -w * 0.13 + steer * w * 0.03, -h * 1.0, w * 0.26, h * 0.09, w * 0.04);
  // Spoiler on struts
  for (const s of [-1, 1]) { ctx.fillStyle = '#241d3d'; rr(ctx, s * w * 0.3 - w * 0.025, -h * 0.78, w * 0.05, h * 0.3, 2); }
  ctx.fillStyle = kart.body; rr(ctx, -w * 0.48, -h * 0.88, w * 0.96, h * 0.11, w * 0.05);
  ctx.fillStyle = kart.accent; rr(ctx, -w * 0.48, -h * 0.88, w * 0.96, h * 0.045, w * 0.03);
  if (opts.shield) {
    ctx.strokeStyle = 'rgba(120,240,255,0.9)'; ctx.lineWidth = Math.max(2, w * 0.02);
    ctx.fillStyle = 'rgba(120,240,255,0.16)';
    ctx.beginPath(); ctx.ellipse(0, -h * 0.52, w * 0.62, h * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(-w * 0.3, -h * 0.92, w * 0.12, h * 0.06, -0.6, 0, Math.PI * 2); ctx.fill();
  }
  if (opts.star) {
    ctx.fillStyle = '#ffc93c'; ctx.font = `bold ${Math.round(w * 0.3)}px system-ui`;
    ctx.textAlign = 'center'; ctx.fillText('★', 0, -h * 1.28);
  }
  ctx.restore();
  if (opts.name && w > 46) {
    ctx.save(); ctx.font = `800 ${Math.max(11, Math.round(w * 0.14))}px system-ui`;
    ctx.textAlign = 'center';
    const tw = ctx.measureText(opts.name).width + 16;
    ctx.fillStyle = 'rgba(20,14,48,0.72)'; rr(ctx, x - tw / 2, y - h * 1.32 - 16, tw, 20, 9);
    ctx.fillStyle = '#fff6e5'; ctx.fillText(opts.name, x, y - h * 1.32);
    ctx.restore();
  }
}
export function drawKartSide(ctx, x, y, w, kart) {
  // Garage profile view: long nose, big rear wheel, driver leaning in.
  const h = w * 0.42;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(10,6,30,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 0, w * 0.52, h * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  for (const [wx, wr] of [[-w * 0.34, w * 0.2], [w * 0.37, w * 0.15]]) {
    ctx.fillStyle = '#17141f'; ctx.beginPath(); ctx.arc(wx, -wr, wr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a3f52'; ctx.beginPath(); ctx.arc(wx, -wr, wr * 0.58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = kart.accent; ctx.beginPath(); ctx.arc(wx, -wr, wr * 0.24, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = kart.body;
  ctx.beginPath(); ctx.moveTo(-w * 0.46, -h * 0.35); ctx.lineTo(-w * 0.2, -h * 0.62);
  ctx.lineTo(w * 0.18, -h * 0.58); ctx.lineTo(w * 0.52, -h * 0.3); ctx.lineTo(w * 0.52, -h * 0.16);
  ctx.lineTo(-w * 0.46, -h * 0.16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = kart.accent; rr(ctx, -w * 0.05, -h * 0.58, w * 0.34, h * 0.13, 6);
  ctx.fillStyle = kart.body; rr(ctx, -w * 0.52, -h * 0.98, w * 0.3, h * 0.12, 6);
  ctx.fillStyle = '#241d3d'; rr(ctx, -w * 0.34, -h * 0.9, w * 0.05, h * 0.42, 3);
  ctx.fillStyle = kart.accent; rr(ctx, -w * 0.16, -h * 1.02, w * 0.2, h * 0.52, w * 0.06);
  ctx.fillStyle = kart.helmet; ctx.beginPath(); ctx.arc(-w * 0.05, -h * 1.14, w * 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = kart.body; ctx.beginPath(); ctx.arc(-w * 0.05, -h * 1.14, w * 0.1, Math.PI, Math.PI * 2); ctx.fill();
  ctx.restore();
}
