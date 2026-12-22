// The Sunset Cup: four original island circuits the player unlocks in order.
export const TRACKS = [
  { id: 'reef', name: 'Neon Reef Circuit', place: 'Coral Bay', laps: 3, difficulty: '★☆☆',
    blurb: 'Sunset straights, palm hairpins and a lighthouse finish arch.',
    ground: 'sand', sky: ['#2b1b5e', '#8a2d7b', '#ff7e47'], accent: '#3fe0c5' },
  { id: 'lagoon', name: 'Lagoon Loop', place: 'Turtle Shallows', laps: 3, difficulty: '★★☆',
    blurb: 'Banked sweepers over turquoise water and pearl-coin slaloms.',
    ground: 'grass', sky: ['#123a6e', '#1f7a9e', '#7fe0d4'], accent: '#ffc93c' },
  { id: 'volcano', name: 'Ember Volcano Ring', place: 'Ashfall Island', laps: 3, difficulty: '★★★',
    blurb: 'Steep climbs, ember drifts and coconut cannons on the rim.',
    ground: 'ash', sky: ['#2a0f1e', '#7b1e3a', '#ff9a3c'], accent: '#ff5d73' },
  { id: 'aurora', name: 'Aurora Harbor GP', place: 'Lantern Port', laps: 3, difficulty: '★★★',
    blurb: 'Night harbor, lantern bridges and the fastest final straight.',
    ground: 'grass', sky: ['#0b1035', '#27407e', '#3fe0c5'], accent: '#b388ff' },
];
export const CUP_NAME = 'SUNSET CUP';
export function trackById(id) { return TRACKS.find(t => t.id === id) || TRACKS[0]; }
