// Pick-up items: what they do, how they look in the HUD, and their rarity.
export const ITEMS = {
  pepper: { id: 'pepper', name: 'TURBO PEPPER', icon: '🌶', color: '#ff5d3c',
    desc: 'Instant flame boost for 2.2 seconds.' },
  bubble: { id: 'bubble', name: 'BUBBLE SHIELD', icon: '◎', color: '#3fe0c5',
    desc: 'A soap bubble that eats one hit or bump.' },
  coconut: { id: 'coconut', name: 'COCONUT SHOT', icon: '●', color: '#a9713f',
    desc: 'Fire a coconut at the kart ahead of you.' },
  star: { id: 'star', name: 'MAGNET STAR', icon: '★', color: '#ffc93c',
    desc: 'Pulls pearl coins in and shrugs off slowdowns.' },
};
export const ITEM_ROLL = ['pepper', 'pepper', 'bubble', 'coconut', 'coconut', 'star'];
export function rollItem(rng, position) {
  // Racers further back get kinder rolls — classic catch-up balancing.
  if (position >= 6 && rng() < 0.45) return 'pepper';
  if (position === 1 && rng() < 0.5) return 'bubble';
  return ITEM_ROLL[Math.floor(rng() * ITEM_ROLL.length) % ITEM_ROLL.length];
}
