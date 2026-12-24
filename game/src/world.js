// Lanternfall Reach — world data: one wide valley, six named landmarks,
// a road network, five dark beacons and the people who live between them.
// Everything is placed by hand or by a seeded scatter, so the valley is the
// same on every visit and a screenshot always shows the same country.

export const WORLD = { w: 3600, h: 2600 };

// Deterministic scatter: a tiny mulberry32 so trees and rocks never move.
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The six landmarks the route crosses, west town to eastern cape.
export const LANDMARKS = [
  { id: 'town',    name: 'Bramblewick Town',  sub: 'home of the lantern-keepers', x: 520,  y: 1500, r: 430 },
  { id: 'fields',  name: 'Golden Fields',     sub: 'wheat, windmill and the old cart road', x: 1180, y: 1080, r: 520 },
  { id: 'forest',  name: 'Pinewatch Forest',  sub: 'tall pines and bramble sprites', x: 1150, y: 1980, r: 560 },
  { id: 'lake',    name: 'Mirror Lake',       sub: 'still water under the lake beacon', x: 2050, y: 1450, r: 620 },
  { id: 'peak',    name: 'Ember Peak',        sub: 'ash, pine and the high beacon', x: 2550, y: 620,  r: 560 },
  { id: 'cape',    name: 'Cape Lantern',      sub: 'the great light over the water', x: 3250, y: 1750, r: 520 },
];

// Mirror Lake and the river that feeds it from the north.
export const LAKE = { x: 2050, y: 1500, rx: 430, ry: 300 };
export const RIVER = [
  { x: 1900, y: -40 }, { x: 1980, y: 420 }, { x: 1880, y: 820 },
  { x: 1960, y: 1120 }, { x: 2030, y: 1280 },
];

// Roads: polylines the cart loves and the minimap draws as the pale network.
export const ROADS = [
  // Bramblewick -> Golden Fields -> Mirror Lake shore
  [{ x: 520, y: 1500 }, { x: 820, y: 1360 }, { x: 1180, y: 1120 },
   { x: 1500, y: 1220 }, { x: 1720, y: 1420 }],
  // Bramblewick -> Pinewatch -> lake south shore
  [{ x: 520, y: 1580 }, { x: 820, y: 1820 }, { x: 1150, y: 1980 },
   { x: 1520, y: 1960 }, { x: 1850, y: 1820 }],
  // Lake east shore -> Ember Peak switchbacks
  [{ x: 2380, y: 1400 }, { x: 2520, y: 1100 }, { x: 2380, y: 880 },
   { x: 2560, y: 680 }],
  // Lake east shore -> Cape Lantern coast road
  [{ x: 2380, y: 1560 }, { x: 2720, y: 1660 }, { x: 3020, y: 1720 },
   { x: 3220, y: 1760 }],
  // Ember Peak -> Cape Lantern ridge road (the long way home)
  [{ x: 2560, y: 680 }, { x: 2920, y: 900 }, { x: 3120, y: 1300 },
   { x: 3220, y: 1720 }],
];

// The five beacons, in quest order. Each wants a small errand first.
export const BEACONS = [
  { id: 'fields', name: 'Fields Beacon',  x: 1320, y: 920,  errand: 'oil',
    hint: 'Fetch lantern oil from the windmill keeper first.' },
  { id: 'forest', name: 'Pinewatch Beacon', x: 980, y: 2160, errand: 'resin',
    hint: 'Gather 3 pine-resin lumps glowing in the forest.' },
  { id: 'lake',   name: 'Lake Beacon',    x: 2320, y: 1280, errand: 'sail',
    hint: 'Sail the little boat across Mirror Lake to reach it.' },
  { id: 'peak',   name: 'Ember Beacon',   x: 2580, y: 540,  errand: 'climb',
    hint: 'Climb the switchbacks; sprites guard the ash path.' },
  { id: 'cape',   name: 'Cape Lantern',   x: 3280, y: 1720, errand: 'final',
    hint: 'The great light. Light it last, when all four burn.' },
];

// People with something to say (and one with oil to give).
export const NPCS = [
  { id: 'marla', name: 'Elder Marla', x: 560, y: 1460, color: '#8e44ad', hat: '#5b2a86',
    lines: ['Wren! The festival is tonight and every beacon is dark.',
            'Light them in order: Fields, Pinewatch, Lake, Ember, then the Cape.',
            'Take the cart by the gate — the Reach is wide, and so is the day.'] },
  { id: 'tobin', name: 'Tobin the Miller', x: 1120, y: 1010, color: '#b9770e', hat: '#7e5109',
    lines: ['Oil? Aye, a full flask of lantern oil, keeper.',
            'Mind the sprites in Pinewatch — swing that lantern at them!'] },
  { id: 'sella', name: 'Sella the Fisher', x: 1760, y: 1600, color: '#2471a3', hat: '#154360',
    lines: ['The lake beacon sits on the far shore, past deep water.',
            'My sailboat is moored right here. E to board, WASD to sail.'] },
  { id: 'pip', name: 'Pip', x: 700, y: 1620, color: '#229954', hat: '#145a32',
    lines: ['I hid twelve fireflies all over the Reach!',
            'Catch them all and I will be extremely impressed.'] },
  { id: 'odda', name: 'Odda the Hermit', x: 2660, y: 760, color: '#616a6b', hat: '#2e4053',
    lines: ['Ember Peak remembers every keeper who climbed it.',
            'Sprint with Shift, rest when your legs burn. Simple.'] },
];

// Rideable vehicles: the horse-cart on land, the sailboat on water.
export const VEHICLES = [
  { id: 'cart', kind: 'cart', name: 'Horse-cart', x: 400, y: 1620, angle: -0.4 },
  { id: 'boat', kind: 'boat', name: 'Sailboat', x: 1820, y: 1660, angle: 0.2 },
];

// Twelve optional fireflies, one or two per landmark.
export const FIREFLIES = [
  { x: 380, y: 1320 }, { x: 760, y: 1720 }, { x: 1050, y: 860 },
  { x: 1450, y: 1280 }, { x: 900, y: 1900 }, { x: 1300, y: 2220 },
  { x: 2050, y: 1180 }, { x: 2250, y: 1720 }, { x: 2400, y: 760 },
  { x: 2750, y: 480 }, { x: 3050, y: 1500 }, { x: 3320, y: 1980 },
];

// Pine-resin lumps for the Pinewatch errand.
export const RESIN = [
  { x: 1020, y: 1880 }, { x: 1240, y: 2050 }, { x: 1080, y: 2260 },
  { x: 1360, y: 1880 },
];

// Houses of Bramblewick (x, y, w, h, roof colour), drawn as little cottages.
export const HOUSES = [
  { x: 380, y: 1380, w: 110, h: 84, roof: '#a93226' },
  { x: 640, y: 1340, w: 96,  h: 76, roof: '#7d3c98' },
  { x: 350, y: 1560, w: 92,  h: 72, roof: '#1a5276' },
  { x: 660, y: 1580, w: 118, h: 88, roof: '#935116' },
  { x: 500, y: 1260, w: 88,  h: 68, roof: '#196f3d' },
  { x: 760, y: 1460, w: 84,  h: 66, roof: '#a93226' },
];

export const WINDMILL = { x: 1180, y: 960 };
export const LIGHTHOUSE = { x: 3280, y: 1720 };

// Seeded scenery: pines thick in Pinewatch, oaks elsewhere, rocks near the
// peak, wheat tufts in the fields, reeds at the lake edge, flowers in town.
export function scatterScenery() {
  const rand = seededRandom(20261224);
  const trees = [], rocks = [], tufts = [], flowers = [];
  const inLake = (x, y) => {
    const dx = (x - LAKE.x) / (LAKE.rx + 30), dy = (y - LAKE.y) / (LAKE.ry + 30);
    return dx * dx + dy * dy < 1;
  };
  for (let i = 0; i < 900; i++) {
    const x = 60 + rand() * (WORLD.w - 120);
    const y = 60 + rand() * (WORLD.h - 120);
    if (inLake(x, y)) continue;
    const pineBias = Math.hypot(x - 1150, y - 1980) < 620 ||
                     Math.hypot(x - 2550, y - 620) < 520;
    if (rand() < (pineBias ? 0.92 : 0.34)) {
      trees.push({ x, y, s: 0.75 + rand() * 0.8, pine: pineBias || rand() < 0.3,
                   hue: rand() });
    }
  }
  for (let i = 0; i < 260; i++) {
    const x = 60 + rand() * (WORLD.w - 120);
    const y = 60 + rand() * (WORLD.h - 120);
    if (!inLake(x, y)) rocks.push({ x, y, s: 0.5 + rand() * 1.3, a: rand() * 6.28 });
  }
  for (let i = 0; i < 700; i++) {
    const x = 700 + rand() * 1100, y = 620 + rand() * 900;
    if (!inLake(x, y)) tufts.push({ x, y, s: 0.7 + rand() * 0.9 });
  }
  for (let i = 0; i < 320; i++) {
    const x = 120 + rand() * (WORLD.w - 240);
    const y = 120 + rand() * (WORLD.h - 240);
    if (!inLake(x, y)) flowers.push({ x, y, c: ['#ff8fab', '#ffd166', '#c77dff', '#ffffff'][i % 4] });
  }
  trees.sort((a, b) => a.y - b.y);
  return { trees, rocks, tufts, flowers };
}

// Which named place is the player standing in (nearest landmark centre)?
export function placeAt(x, y) {
  let best = LANDMARKS[0], bestD = Infinity;
  for (const lm of LANDMARKS) {
    const d = Math.hypot(x - lm.x, y - lm.y) - lm.r * 0.35;
    if (d < bestD) { bestD = d; best = lm; }
  }
  return best;
}

// Is this point swimmable-deep water (lake or river channel)?
export function isWater(x, y) {
  const dx = (x - LAKE.x) / LAKE.rx, dy = (y - LAKE.y) / LAKE.ry;
  if (dx * dx + dy * dy < 1) return true;
  for (let i = 0; i < RIVER.length - 1; i++) {
    const a = RIVER[i], b = RIVER[i + 1];
    const vx = b.x - a.x, vy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (y - a.y) * vy) / (vx * vx + vy * vy)));
    if (Math.hypot(x - (a.x + vx * t), y - (a.y + vy * t)) < 46) return true;
  }
  return false;
}

// Distance to the nearest road, for the cart's happy fast lane.
export function roadDistance(x, y) {
  let best = Infinity;
  for (const road of ROADS) {
    for (let i = 0; i < road.length - 1; i++) {
      const a = road[i], b = road[i + 1];
      const vx = b.x - a.x, vy = b.y - a.y;
      const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (y - a.y) * vy) / (vx * vx + vy * vy)));
      best = Math.min(best, Math.hypot(x - (a.x + vx * t), y - (a.y + vy * t)));
    }
  }
  return best;
}
