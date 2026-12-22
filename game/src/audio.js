// Tiny WebAudio synth: engine hum, pickups, boosts and a calypso-ish jingle.
let ctx = null, engineOsc = null, engineGain = null, muted = false;
export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engineOsc = ctx.createOscillator(); engineOsc.type = 'sawtooth';
    engineGain = ctx.createGain(); engineGain.gain.value = 0;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 700;
    engineOsc.connect(filter).connect(engineGain).connect(ctx.destination);
    engineOsc.start();
  } catch { ctx = null; }
}
export function setEngine(speedFrac, racing) {
  if (!ctx || !engineOsc) return;
  const t = ctx.currentTime;
  engineOsc.frequency.setTargetAtTime(55 + speedFrac * 165, t, 0.08);
  engineGain.gain.setTargetAtTime(muted || !racing ? 0 : 0.015 + speedFrac * 0.03, t, 0.1);
}
function blip(freq, dur, type = 'sine', vol = 0.12, slide = 0) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
export const sfx = {
  coin: () => { blip(1180, 0.09, 'sine', 0.1); setTimeout(() => blip(1560, 0.12, 'sine', 0.1), 55); },
  item: () => { blip(660, 0.1, 'triangle', 0.12); setTimeout(() => blip(990, 0.14, 'triangle', 0.12), 80); },
  boost: () => blip(220, 0.5, 'sawtooth', 0.08, 720),
  hit: () => blip(160, 0.25, 'square', 0.12, -90),
  count: () => blip(440, 0.16, 'square', 0.1),
  go: () => blip(880, 0.4, 'square', 0.12),
  lap: () => { blip(784, 0.12, 'triangle', 0.12); setTimeout(() => blip(1046, 0.18, 'triangle', 0.12), 110); },
  fanfare: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.32, 'triangle', 0.13), i * 150)),
};
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
