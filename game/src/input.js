// Keyboard + mouse input: arrows/WASD drive, Shift drifts, Space fires items.
export const keys = {};
export const mouse = { x: 0, y: 0, down: false, clicked: false };
let itemQueued = false;
export function installInput(canvas, onAnyKey) {
  addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!keys[e.code] && onAnyKey) onAnyKey(e.code);
    keys[e.code] = true;
    if (e.code === 'Space' || e.code === 'KeyE') itemQueued = true;
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  canvas.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', () => { mouse.down = true; mouse.clicked = true; });
  addEventListener('mouseup', () => { mouse.down = false; });
  canvas.addEventListener('touchstart', e => {
    const t = e.touches[0], r = canvas.getBoundingClientRect();
    mouse.x = (t.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (t.clientY - r.top) * (canvas.height / r.height);
    mouse.clicked = true; mouse.down = true;
  }, { passive: true });
  canvas.addEventListener('touchend', () => { mouse.down = false; });
}
export function driveInput() {
  return {
    left: !!(keys.ArrowLeft || keys.KeyA),
    right: !!(keys.ArrowRight || keys.KeyD),
    up: !!(keys.ArrowUp || keys.KeyW),
    down: !!(keys.ArrowDown || keys.KeyS),
    drift: !!(keys.ShiftLeft || keys.ShiftRight || keys.KeyK),
  };
}
export function takeItemPress() { const v = itemQueued; itemQueued = false; return v; }
export function takeClick() { const v = mouse.clicked; mouse.clicked = false; return v; }
export function inRect(x, y, w, h) {
  return mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
}
