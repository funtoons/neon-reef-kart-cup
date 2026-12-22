// Screen-space particles: drift smoke, boost sparks, coin bursts, confetti.
const pool = [];
export function spawn(x, y, opts = {}) {
  pool.push({ x, y, vx: opts.vx ?? (Math.random() - 0.5) * 160, vy: opts.vy ?? -Math.random() * 140,
    life: opts.life ?? 0.7, age: 0, size: opts.size ?? 7, color: opts.color ?? '#fff6e5',
    gravity: opts.gravity ?? 220, shape: opts.shape ?? 'circle' });
  if (pool.length > 420) pool.splice(0, pool.length - 420);
}
export function burst(x, y, color, count = 16, speed = 260) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, v = speed * (0.35 + Math.random() * 0.65);
    spawn(x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, color, size: 4 + Math.random() * 6, life: 0.55 + Math.random() * 0.5 });
  }
}
export function confettiRain(width) {
  const colors = ['#ff5d73', '#ffc93c', '#3fe0c5', '#3f8cff', '#ff7eb6'];
  for (let i = 0; i < 5; i++) {
    spawn(Math.random() * width, -12, { vx: (Math.random() - 0.5) * 60, vy: 90 + Math.random() * 90,
      color: colors[i % colors.length], size: 6 + Math.random() * 6, life: 3.4, gravity: 26, shape: 'rect' });
  }
}
export function updateParticles(dt) {
  for (let i = pool.length - 1; i >= 0; i--) {
    const p = pool[i]; p.age += dt;
    if (p.age >= p.life) { pool.splice(i, 1); continue; }
    p.vy += p.gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt;
  }
}
export function drawParticles(ctx) {
  for (const p of pool) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    if (p.shape === 'rect') {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.age * 6);
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); ctx.restore();
    } else {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 - p.age / p.life * 0.5), 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
export function clearParticles() { pool.length = 0; }
