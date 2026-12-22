// Garage karts the player can pick, and the seven rival drivers on the grid.
export const GARAGE = [
  { id: 'coral', name: 'Coral Comet', body: '#ff5d73', accent: '#ffd66e', helmet: '#fff6e5',
    speed: 4, accel: 4, grip: 4, price: 0, note: 'Balanced all-rounder' },
  { id: 'mint', name: 'Mint Manta', body: '#1fbfa8', accent: '#123a6e', helmet: '#ffc93c',
    speed: 3, accel: 5, grip: 5, price: 120, note: 'Drift-happy cornering' },
  { id: 'violet', name: 'Violet Viper', body: '#7b3fe0', accent: '#3fe0c5', helmet: '#ff5d73',
    speed: 5, accel: 3, grip: 3, price: 260, note: 'Top-speed rocket' },
  { id: 'gold', name: 'Golden Gull', body: '#ffb703', accent: '#8a2d7b', helmet: '#2b1b5e',
    speed: 5, accel: 5, grip: 4, price: 480, note: 'Cup champion machine' },
];
export const RIVALS = [
  { name: 'MIRA', body: '#3f8cff', accent: '#fff6e5', helmet: '#ff5d73', skill: 0.97 },
  { name: 'KOBO', body: '#37c978', accent: '#ffd66e', helmet: '#123a6e', skill: 0.94 },
  { name: 'ZELDA-9', body: '#b388ff', accent: '#191430', helmet: '#3fe0c5', skill: 0.99 },
  { name: 'PIP', body: '#ff9a3c', accent: '#7b1e3a', helmet: '#fff6e5', skill: 0.90 },
  { name: 'NOVA', body: '#f4f1e6', accent: '#e33e5a', helmet: '#2b1b5e', skill: 0.96 },
  { name: 'BRAM', body: '#5a6b7a', accent: '#ffc93c', helmet: '#37c978', skill: 0.92 },
  { name: 'SUKI', body: '#ff7eb6', accent: '#123a6e', helmet: '#ffd66e', skill: 0.95 },
];
export function kartById(id) { return GARAGE.find(k => k.id === id) || GARAGE[0]; }
