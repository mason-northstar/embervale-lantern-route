// Embervale — The Lantern Route. Original open-world game, all art and sound drawn
// and synthesised in code. Tuning numbers, colours and the fixed landmark layout.
export const VIEW = { width: 1280, height: 720 };
export const WORLD = { width: 3600, height: 2600 };
export const STEP = 1 / 60;

export const PLAYER = {
  radius: 16,
  walkSpeed: 210,
  sprintSpeed: 300,
  horseSpeed: 460,
  horseSprint: 560,
  maxHp: 100,
  maxStamina: 100,
  sprintDrain: 22,
  regen: 6,
  invulnerable: 1.0,
};

export const WOLF = { radius: 15, speed: 165, damage: 12, chase: 240, attackCooldown: 1.1 };

// The Lantern Route: seven stops, in order. Each ember shrine is a quest step;
// the last stop lights the lighthouse beacon and completes the game.
export const QUEST = [
  { id: 'elder', name: 'Talk to Elder Mara', place: 'Emberbrook Village', x: 560, y: 1180, kind: 'talk' },
  { id: 'mill', name: 'Light the Mill Ember', place: 'Old Windmill', x: 380, y: 640, kind: 'ember' },
  { id: 'pine', name: 'Light the Pinewood Ember', place: 'Pinewood Shrine', x: 980, y: 420, kind: 'ember' },
  { id: 'lake', name: 'Light the Mirror Lake Ember', place: 'Mirror Lake', x: 2400, y: 1300, kind: 'ember' },
  { id: 'ruins', name: 'Light the Sunken Ruins Ember', place: 'Sunken Ruins', x: 1780, y: 1760, kind: 'ember' },
  { id: 'dunes', name: 'Light the Dune Ember', place: 'Sunken Dunes', x: 3100, y: 2050, kind: 'ember' },
  { id: 'snow', name: 'Light the Snowfield Ember', place: 'Snowfield Shrine', x: 2960, y: 380, kind: 'ember' },
  { id: 'beacon', name: 'Light the Lighthouse Beacon', place: 'Southlight Lighthouse', x: 1820, y: 2340, kind: 'beacon' },
];

export const LANDMARKS = [
  { name: 'Emberbrook Village', x: 560, y: 1180, icon: 'village' },
  { name: 'Old Windmill', x: 380, y: 640, icon: 'mill' },
  { name: 'Pinewood', x: 980, y: 420, icon: 'forest' },
  { name: 'Mirror Lake', x: 2480, y: 820, icon: 'lake' },
  { name: 'Sunken Ruins', x: 1780, y: 1760, icon: 'ruins' },
  { name: 'Sunken Dunes', x: 3100, y: 2050, icon: 'sand' },
  { name: 'Snowfield', x: 2960, y: 380, icon: 'snow' },
  { name: 'Southlight Lighthouse', x: 1820, y: 2340, icon: 'light' },
  { name: 'Horse Stable', x: 700, y: 1300, icon: 'stable' },
  { name: 'Old Stone Bridge', x: 2050, y: 1080, icon: 'bridge' },
  { name: 'Campfire Rest', x: 1450, y: 1250, icon: 'fire' },
];

export const NPCS = [
  { name: 'Elder Mara', x: 520, y: 1140, color: '#e8b4d8', line: 'The beacon went dark. Carry the lantern embers along the old route — mill, pinewood, lake, ruins, snowfield — and light Southlight again.' },
  { name: 'Miller Bram', x: 430, y: 690, color: '#d8c49a', line: 'The mill still turns. Take the Mill Ember, and mind the wolves in the pines.' },
  { name: 'Fisher Nia', x: 2220, y: 1250, color: '#9ad8e8', line: 'The lake is calm today. The ember shrine stands on the south shore, past the old bridge.' },
  { name: 'Keeper Odo', x: 1720, y: 1700, color: '#c9c9c9', line: 'These stones remember every lantern. The ruins ember burns cold — warm your hands at the campfire first.' },
  { name: 'Hermit Sable', x: 2900, y: 450, color: '#b8c8ff', line: 'Snow keeps the last ember. Take my horse from the village stable if your legs grow tired.' },
];

export const PALETTE = {
  meadow: '#7fae5a', meadow2: '#8fbc68', forest: '#4e7d3a', forestFloor: '#5d8a44',
  lake: '#4a90b8', lakeDeep: '#35779e', sand: '#d8c08a', snow: '#e8eef2',
  snow2: '#dde6ec', ruins: '#9a938a', path: '#c9b078', pathEdge: '#a68d5e',
  rock: '#8a8a86', village: '#b98a5a', text: '#f4efe4', muted: '#cfd4c2',
  panel: 'rgba(20, 26, 20, 0.88)', gold: '#f2c94c', ember: '#ff9a3c',
  hp: '#e5534b', stamina: '#7fc94c', water: '#3f7ea6',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'embervale.best';
