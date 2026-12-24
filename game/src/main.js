// Lanternfall Reach — game logic: walk, sprint, ride the cart, sail the
// boat, talk, gather, shoo sprites with a lantern swing, and light the five
// beacons in order. Keyboard + mouse, synthesized sound, no network.

import { WORLD, BEACONS, NPCS, VEHICLES, FIREFLIES, RESIN, scatterScenery,
         placeAt, isWater, roadDistance, seededRandom } from './world.js';
import { drawTerrain, drawScenery, drawBuildings, drawBeacon, drawPerson,
         drawVehicle, drawSprite, drawRoute, drawMinimap } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const mini = document.getElementById('minimap');
const miniCtx = mini.getContext('2d');
const $ = (id) => document.getElementById(id);

const scenery = scatterScenery();
const rand = seededRandom(777);

// ---- state ---------------------------------------------------------------
const player = { x: 520, y: 1560, angle: -Math.PI / 2, facing: 1, moving: false,
                 color: '#c0392b', hat: '#7b241c', phase: 0, speed: 0 };
const state = {
  started: false, won: false, bigMap: false, t: 0, startTime: 0,
  player, vehicles: VEHICLES.map(v => ({ ...v, moving: false, wheel: 0 })),
  riding: null, lit: new Set(), quest: 0, stage: 'talk',
  hearts: 5, oil: 100, stamina: 100, resin: 0, fireflies: 0,
  target: { x: 560, y: 1460 }, prompt: '', toastUntil: 0,
  swing: 0, hurtAt: -9, dialog: null,
};
const npcs = NPCS.map(n => ({ ...n, moving: false, facing: 1, phase: rand() * 6,
                              homeX: n.x, homeY: n.y, wanderAt: 0 }));
const fireflies = FIREFLIES.map(f => ({ ...f, taken: false, phase: rand() * 6 }));
const resinLumps = RESIN.map(r => ({ ...r, taken: false }));
const sprites = [];
for (let i = 0; i < 14; i++) {
  const zones = [[1150, 1980], [2550, 620], [1500, 1500], [2900, 1200]];
  const [zx, zy] = zones[i % zones.length];
  sprites.push({ x: zx + (rand() - 0.5) * 700, y: zy + (rand() - 0.5) * 500,
                 hp: 2, flash: 0, phase: rand() * 6, vx: 0, vy: 0 });
}
const fireworks = [];

// Quest script: stage machine, one clear job at a time.
const QUESTS = [
  { stage: 'talk',   title: 'The Festival of First Light',
    text: 'Talk to Elder Marla in Bramblewick Town (walk up, press E).',
    target: () => ({ x: 560, y: 1460 }) },
  { stage: 'oil',    title: 'Oil for the Fields Beacon',
    text: 'Ride the horse-cart east to the Golden Fields windmill and ask Tobin for lantern oil.',
    target: () => ({ x: 1120, y: 1010 }) },
  { stage: 'beacon', title: 'Light the Fields Beacon',
    text: 'Carry the oil north of the windmill and light the Fields Beacon (E).',
    target: () => BEACONS[0] },
  { stage: 'resin',  title: 'Resin for Pinewatch',
    text: 'Gather 3 glowing pine-resin lumps in Pinewatch Forest, south-west of the lake.',
    target: () => resinLumps.find(r => !r.taken) || BEACONS[1] },
  { stage: 'beacon', title: 'Light the Pinewatch Beacon',
    text: 'Take the resin deep into the pines and light the Pinewatch Beacon (E).',
    target: () => BEACONS[1] },
  { stage: 'sail',   title: 'Across Mirror Lake',
    text: 'Board Sella\'s sailboat on the west shore (E) and sail east across Mirror Lake.',
    target: () => state.riding?.kind === 'boat' ? BEACONS[2]
                   : state.vehicles.find(v => v.kind === 'boat') },
  { stage: 'beacon', title: 'Light the Lake Beacon',
    text: 'Beach the boat on the far shore and light the Lake Beacon (E).',
    target: () => BEACONS[2] },
  { stage: 'beacon', title: 'Light the Ember Beacon',
    text: 'Climb the switchback road to Ember Peak. Swing your lantern (click) at the sprites!',
    target: () => BEACONS[3] },
  { stage: 'beacon', title: 'The Great Light',
    text: 'Follow the coast road east to Cape Lantern and light the great lighthouse (E).',
    target: () => BEACONS[4] },
  { stage: 'done',   title: 'First Light!',
    text: 'Every beacon burns. The Reach is yours — free roam, catch the fireflies!',
    target: () => null },
];

// ---- tiny synthesized sound (WebAudio, created on first click) -----------
let audio = null;
function beep(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (!audio) return;
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), audio.currentTime + dur);
  g.gain.setValueAtTime(gain, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
  o.connect(g).connect(audio.destination);
  o.start(); o.stop(audio.currentTime + dur);
}
const sfx = {
  talk: () => beep(660, 0.12, 'triangle'),
  pickup: () => { beep(880, 0.12, 'sine'); setTimeout(() => beep(1320, 0.16, 'sine'), 90); },
  light: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.35, 'triangle', 0.1), i * 110)); },
  swing: () => beep(300, 0.14, 'sawtooth', 0.03, 500),
  hurt: () => beep(180, 0.25, 'square', 0.06, -90),
  board: () => beep(440, 0.15, 'triangle'),
  win: () => { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => setTimeout(() => beep(f, 0.5, 'triangle', 0.11), i * 140)); },
};

// ---- input ---------------------------------------------------------------
const keys = new Set();
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys.add(k);
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === 'e') interact();
  if (k === 'm') toggleMap();
  if (k === 'r') location.reload();
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
let mouse = { x: 640, y: 360 };
canvas.addEventListener('mousemove', (e) => { mouse = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('mousedown', () => swingLantern());

function toggleMap() {
  state.bigMap = !state.bigMap;
  mini.width = state.bigMap ? 860 : 252;
  mini.height = state.bigMap ? 622 : 182;
  $('mapCard').style.zIndex = state.bigMap ? 4 : '';
  if (state.bigMap) {
    $('mapCard').style.top = '50%'; $('mapCard').style.right = '50%';
    $('mapCard').style.transform = 'translate(50%, -50%)';
  } else {
    $('mapCard').style.top = '16px'; $('mapCard').style.right = '16px';
    $('mapCard').style.transform = '';
  }
}

// ---- helpers -------------------------------------------------------------
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function toast(msg, secs = 3.2) {
  $('toast').textContent = msg;
  $('toast').style.display = 'block';
  state.toastUntil = state.t + secs;
}
function advanceQuest() {
  state.quest = Math.min(state.quest + 1, QUESTS.length - 1);
  state.stage = QUESTS[state.quest].stage;
  refreshQuestCard();
}
function refreshQuestCard() {
  const q = QUESTS[state.quest];
  $('qTitle').textContent = q.title;
  $('qText').textContent = q.text;
}
function nearest(list, maxD) {
  let best = null, bestD = maxD;
  for (const item of list) {
    const d = dist(player, item);
    if (d < bestD) { bestD = d; best = item; }
  }
  return best;
}

// What E does right now, in priority order.
function currentAction() {
  if (state.riding) return { kind: 'exit', label: `E — hop off the ${state.riding.name}` };
  const beacon = nearest(BEACONS.filter(b => !state.lit.has(b.id)), 105);
  if (beacon) return { kind: 'beacon', item: beacon, label: `E — light the ${beacon.name} 🔥` };
  const npc = nearest(npcs, 92);
  if (npc) return { kind: 'npc', item: npc, label: `E — talk to ${npc.name}` };
  const vehicle = nearest(state.vehicles, 105);
  if (vehicle) return { kind: 'board', item: vehicle,
                        label: `E — ride the ${vehicle.name} ${vehicle.kind === 'cart' ? '🐴' : '⛵'}` };
  return null;
}

function interact() {
  if (!state.started) return;
  const action = currentAction();
  if (!action) return;
  if (action.kind === 'exit') {
    const v = state.riding;
    state.riding = null;
    player.x = v.x + Math.cos(v.angle + Math.PI / 2) * 64;
    player.y = v.y + Math.sin(v.angle + Math.PI / 2) * 64;
    if (isWater(player.x, player.y)) { player.x = v.x; player.y = v.y + 70; }
    sfx.board();
    toast(`You hop off the ${v.name}.`);
    return;
  }
  if (action.kind === 'board') {
    state.riding = action.item;
    sfx.board();
    toast(action.item.kind === 'cart'
      ? '🐴 Giddy-up! The cart flies on roads — WASD to drive.'
      : '⛵ Sails up! WASD to sail Mirror Lake.');
    if (QUESTS[state.quest].stage === 'sail' && action.item.kind === 'boat') refreshQuestCard();
    return;
  }
  if (action.kind === 'npc') {
    const npc = action.item;
    sfx.talk();
    toast(`${npc.name}: “${npc.lines[Math.floor(rand() * npc.lines.length)]}”`, 4.2);
    if (npc.id === 'marla' && QUESTS[state.quest].stage === 'talk') {
      advanceQuest();
      toast('Elder Marla: “Fields first, Wren. Tobin at the windmill has the oil.”', 4.5);
    }
    if (npc.id === 'tobin' && QUESTS[state.quest].stage === 'oil') {
      state.oil = 100;
      advanceQuest();
      toast('🏮 Tobin hands you a full flask of lantern oil!', 4);
      sfx.pickup();
    }
    return;
  }
  if (action.kind === 'beacon') {
    const b = action.item;
    const expected = BEACONS[state.lit.size];
    if (b !== expected) {
      toast(`The ${b.name} waits its turn — light the ${expected.name} first.`, 3.6);
      return;
    }
    if (b.id === 'fields' && QUESTS[state.quest].stage === 'oil') {
      toast('No oil yet — Tobin at the windmill has a flask for you.', 3.6);
      return;
    }
    if (b.id === 'forest' && state.resin < 3) {
      toast(`You need 3 pine-resin lumps (you have ${state.resin}). They glow amber in the pines.`, 3.8);
      return;
    }
    state.lit.add(b.id);
    state.oil = Math.max(20, state.oil - 18);
    sfx.light();
    toast(`🔥 The ${b.name} is lit! (${state.lit.size} / 5 beacons)`, 4.2);
    burst(b.x, b.y - 60, 42);
    if (b.id === 'cape') winGame();
    else advanceQuest();
  }
}

function swingLantern() {
  if (!state.started || state.riding) return;
  state.swing = 0.28;
  sfx.swing();
  const cam = camera();
  const wx = mouse.x + cam.x, wy = mouse.y + cam.y;
  player.facing = wx >= player.x ? 1 : -1;
  for (const s of sprites) {
    if (dist(player, s) < 150) {
      s.hp -= 1; s.flash = 0.25;
      const a = Math.atan2(s.y - player.y, s.x - player.x);
      s.vx += Math.cos(a) * 340; s.vy += Math.sin(a) * 340;
      if (s.hp <= 0) { burst(s.x, s.y, 18); s.x = -400; s.y = -400; s.hp = 2;
                       setTimeout(() => respawnSprite(s), 9000); toast('✨ Sprite shooed away!', 1.8); }
    }
  }
}
function respawnSprite(s) {
  const zones = [[1150, 1980], [2550, 620], [2900, 1200]];
  const [zx, zy] = zones[Math.floor(rand() * zones.length)];
  s.x = zx + (rand() - 0.5) * 600; s.y = zy + (rand() - 0.5) * 420;
}
function burst(x, y, n) {
  for (let i = 0; i < n; i++) {
    fireworks.push({ x, y, vx: (rand() - 0.5) * 360, vy: -rand() * 330 - 60,
                     life: 1.4 + rand(), hue: [45, 15, 200, 320, 120][i % 5] });
  }
}
function winGame() {
  state.won = true;
  advanceQuest();
  sfx.win();
  const mins = Math.floor((state.t - state.startTime) / 60);
  const secs = Math.floor((state.t - state.startTime) % 60);
  $('winStats').innerHTML =
    `⏱ Beacon run: ${mins}m ${String(secs).padStart(2, '0')}s<br>` +
    `✨ Fireflies: ${state.fireflies} / 12 · ❤️ Hearts left: ${state.hearts}`;
  setTimeout(() => { $('winOverlay').style.display = 'flex'; }, 1400);
  for (let i = 0; i < 6; i++) {
    setTimeout(() => burst(player.x + (rand() - 0.5) * 700, player.y - 260 - rand() * 160, 46), i * 420);
  }
}

// ---- movement ------------------------------------------------------------
function moveVector() {
  let dx = 0, dy = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;
  const len = Math.hypot(dx, dy);
  return len ? { x: dx / len, y: dy / len } : { x: 0, y: 0 };
}

function update(dt) {
  state.t += dt;
  const mv = moveVector();
  const sprinting = (keys.has('shift')) && state.stamina > 2 && !state.riding;
  if (state.riding) {
    const v = state.riding;
    const onRoad = v.kind === 'cart' && roadDistance(v.x, v.y) < 46;
    const top = v.kind === 'cart' ? (onRoad ? 560 : 330) : 430;
    const targetSpeed = (mv.x || mv.y) ? top : 0;
    v.speed = (v.speed || 0) + (targetSpeed - (v.speed || 0)) * Math.min(1, dt * 2.2);
    if (mv.x || mv.y) {
      const want = Math.atan2(mv.y, mv.x);
      let diff = want - v.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      v.angle += diff * Math.min(1, dt * 4.5);
    }
    const nx = v.x + Math.cos(v.angle) * v.speed * dt;
    const ny = v.y + Math.sin(v.angle) * v.speed * dt;
    // cart stays out of deep water; the boat grounds on the shore, so hop
    // off with E when the hull kisses the sand
    const blocked = v.kind === 'cart' ? isWater(nx, ny) : !isWater(nx, ny);
    if (!blocked) { v.x = nx; v.y = ny; }
    else v.speed *= 0.4;
    v.x = Math.max(50, Math.min(WORLD.w - 50, v.x));
    v.y = Math.max(50, Math.min(WORLD.h - 50, v.y));
    v.moving = v.speed > 24;
    v.wheel = (v.wheel || 0) + v.speed * dt / 21;
    player.x = v.x; player.y = v.y;
    player.angle = v.angle;
    player.facing = Math.cos(v.angle) >= 0 ? 1 : -1;
    player.moving = false;
    player.speed = v.speed;
    if (v.kind === 'boat' && QUESTS[state.quest].stage === 'sail' && v.x > 2150) {
      advanceQuest();
      toast('⛵ Far shore! Beach the boat and light the Lake Beacon.', 4);
    }
  } else {
    const speed = sprinting ? 385 : 248;
    let nx = player.x + mv.x * speed * dt;
    let ny = player.y + mv.y * speed * dt;
    if (isWater(nx, ny)) { // wading is slow, deep water turns you back
      nx = player.x + mv.x * speed * 0.32 * dt;
      ny = player.y + mv.y * speed * 0.32 * dt;
    }
    player.x = Math.max(36, Math.min(WORLD.w - 36, nx));
    player.y = Math.max(36, Math.min(WORLD.h - 36, ny));
    player.moving = !!(mv.x || mv.y);
    player.speed = player.moving ? speed : 0;
    if (mv.x) player.facing = mv.x > 0 ? 1 : -1;
    if (player.moving) player.angle = Math.atan2(mv.y, mv.x);
    if (sprinting && player.moving) state.stamina = Math.max(0, state.stamina - dt * 26);
    else state.stamina = Math.min(100, state.stamina + dt * 17);
  }
  state.swing = Math.max(0, state.swing - dt);

  // villagers amble around their homes
  for (const npc of npcs) {
    if (state.t > npc.wanderAt) {
      npc.wanderAt = state.t + 2.5 + rand() * 3;
      npc.tx = npc.homeX + (rand() - 0.5) * 190;
      npc.ty = npc.homeY + (rand() - 0.5) * 150;
    }
    const d = Math.hypot((npc.tx ?? npc.x) - npc.x, (npc.ty ?? npc.y) - npc.y);
    npc.moving = d > 8;
    if (npc.moving) {
      npc.x += ((npc.tx - npc.x) / d) * 52 * dt;
      npc.y += ((npc.ty - npc.y) / d) * 52 * dt;
      npc.facing = npc.tx >= npc.x ? 1 : -1;
    }
  }
  // sprites drift toward the lantern, then bounce off it
  for (const s of sprites) {
    s.flash = Math.max(0, s.flash - dt);
    const d = dist(player, s);
    if (d < 430 && d > 46 && !state.riding) {
      s.vx += ((player.x - s.x) / d) * 150 * dt;
      s.vy += ((player.y - s.y) / d) * 150 * dt;
    }
    s.vx *= 0.92; s.vy *= 0.92;
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (d < 52 && !state.riding && state.t - state.hurtAt > 1.1) {
      state.hurtAt = state.t;
      state.hearts -= 1;
      sfx.hurt();
      const a = Math.atan2(player.y - s.y, player.x - s.x);
      player.x += Math.cos(a) * 64; player.y += Math.sin(a) * 64;
      toast(state.hearts > 0 ? '👻 Ouch! A bramble sprite singed you — click to swing!'
                             : '💫 The sprites overwhelm you… Elder Marla drags you home.', 3);
      if (state.hearts <= 0) {
        state.hearts = 5; player.x = 520; player.y = 1560; state.riding = null;
      }
    }
  }
  // pickups
  for (const f of fireflies) {
    if (!f.taken && dist(player, f) < 52) {
      f.taken = true; state.fireflies += 1; sfx.pickup();
      toast(`✨ Firefly caught! (${state.fireflies} / 12)`, 2.2);
    }
  }
  for (const r of resinLumps) {
    if (!r.taken && dist(player, r) < 54) {
      r.taken = true; state.resin += 1; sfx.pickup();
      toast(`🟠 Pine resin gathered (${Math.min(state.resin, 3)} / 3)`, 2.4);
      if (QUESTS[state.quest].stage === 'resin' && state.resin >= 3) advanceQuest();
    }
  }
  for (const p of fireworks) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt;
  }
  for (let i = fireworks.length - 1; i >= 0; i--) {
    if (fireworks[i].life <= 0) fireworks.splice(i, 1);
  }
  state.target = QUESTS[state.quest].target();
  refreshHud();
}

// ---- HUD -----------------------------------------------------------------
function refreshHud() {
  const place = placeAt(player.x, player.y);
  if ($('placeName').textContent !== place.name) {
    $('placeName').textContent = place.name;
    $('placeSub').textContent = place.sub;
  }
  $('hearts').textContent = '❤️'.repeat(Math.max(0, state.hearts)) +
                            '🖤'.repeat(Math.max(0, 5 - state.hearts));
  $('oilText').textContent = Math.round(state.oil);
  $('oilFill').style.width = state.oil + '%';
  $('stamFill').style.width = state.stamina + '%';
  $('flyText').textContent = `${state.fireflies} / 12`;
  $('beaconText').textContent = `${state.lit.size} / 5`;
  const action = state.started ? currentAction() : null;
  $('prompt').style.display = action ? 'block' : 'none';
  if (action) $('prompt').textContent = action.label;
  if (state.t > state.toastUntil) $('toast').style.display = 'none';
  $('speedCard').style.display = state.riding ? 'block' : 'none';
  if (state.riding) $('speedV').textContent = Math.round(player.speed * 0.09);
  if (state.target) {
    const metres = Math.round(dist(player, state.target) / 6);
    $('qMeta').textContent = `◆ ${metres} m · follow the golden route`;
  } else {
    $('qMeta').textContent = '◆ free roam — press M for the big map';
  }
}

// ---- drawing -------------------------------------------------------------
function camera() {
  const view = { w: canvas.width, h: canvas.height };
  return {
    x: Math.max(0, Math.min(WORLD.w - view.w, player.x - view.w / 2)),
    y: Math.max(0, Math.min(WORLD.h - view.h, player.y - view.h / 2)),
    view,
  };
}

function draw() {
  const cam = camera();
  const t = state.t;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawTerrain(ctx, cam, cam.view, t);
  drawScenery(ctx, scenery, cam, cam.view, t);
  drawBuildings(ctx, t, state.lit.has('cape'));
  for (const b of BEACONS) {
    if (b.id !== 'cape') drawBeacon(ctx, b, state.lit.has(b.id), t);
  }
  // resin + fireflies glow over the ground
  for (const r of resinLumps) {
    if (r.taken) continue;
    const pulse = 1 + Math.sin(t * 4 + r.x) * 0.18;
    const glow = ctx.createRadialGradient(r.x, r.y, 2, r.x, r.y, 44 * pulse);
    glow.addColorStop(0, 'rgba(255,180,60,.9)');
    glow.addColorStop(1, 'rgba(255,140,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(r.x, r.y, 44 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e67e22';
    ctx.beginPath(); ctx.arc(r.x, r.y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f5b041';
    ctx.beginPath(); ctx.arc(r.x - 3, r.y - 3, 5, 0, Math.PI * 2); ctx.fill();
  }
  for (const f of fireflies) {
    if (f.taken) continue;
    const fx = f.x + Math.sin(t * 1.7 + f.phase) * 22;
    const fy = f.y + Math.cos(t * 2.3 + f.phase) * 16;
    const glow = ctx.createRadialGradient(fx, fy, 1, fx, fy, 30);
    glow.addColorStop(0, 'rgba(255,255,170,.95)');
    glow.addColorStop(1, 'rgba(255,255,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(fx, fy, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff9c4';
    ctx.beginPath(); ctx.arc(fx, fy, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  if (state.target && state.started) drawRoute(ctx, player, state.target, t);
  // actors in depth order
  const actors = [
    ...state.vehicles.map(v => ({ y: v.y, draw: () => drawVehicle(ctx, v, t) })),
    ...npcs.map(n => ({ y: n.y, draw: () => {
      drawPerson(ctx, n, t, false);
      ctx.font = '700 18px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      const w = ctx.measureText(n.name).width + 20;
      ctx.fillStyle = 'rgba(16,24,43,.72)';
      ctx.beginPath(); ctx.roundRect(n.x - w / 2, n.y - 82, w, 28, 8); ctx.fill();
      ctx.fillStyle = '#fff3d6';
      ctx.fillText(n.name, n.x, n.y - 62);
    } })),
    ...sprites.filter(s => s.x > 0).map(s => ({ y: s.y, draw: () => drawSprite(ctx, s, t) })),
    { y: player.y + 4, draw: () => { if (!state.riding) drawPerson(ctx, player, t, true); } },
  ].sort((a, b) => a.y - b.y);
  for (const a of actors) a.draw();
  if (state.riding) drawPerson(ctx, { ...player, x: state.riding.x - 18, y: state.riding.y - 16, moving: false }, t, true);
  // lantern swing arc
  if (state.swing > 0) {
    ctx.save();
    ctx.translate(player.x, player.y - 8);
    ctx.rotate((player.facing > 0 ? 0 : Math.PI) + (0.28 - state.swing) * 7 - 1);
    ctx.strokeStyle = 'rgba(255,220,120,.9)';
    ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 92, -0.7, 0.7); ctx.stroke();
    ctx.restore();
  }
  for (const p of fireworks) {
    ctx.fillStyle = `hsla(${p.hue}, 95%, 65%, ${Math.min(1, p.life)})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // gentle dusk vignette so lanterns and beacons glow against the land
  const vig = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2,
    canvas.height * 0.42, canvas.width / 2, canvas.height / 2, canvas.height * 0.95);
  vig.addColorStop(0, 'rgba(20,26,60,0)');
  vig.addColorStop(1, 'rgba(20,26,60,.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawMinimap(miniCtx, state, t, state.bigMap);
}

// ---- boot, resize, screenshot start points -------------------------------
function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
addEventListener('resize', resize);
resize();

function startGame() {
  if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { audio = null; } }
  state.started = true;
  state.startTime = state.t;
  $('startOverlay').style.display = 'none';
  refreshQuestCard();
  if (!new URLSearchParams(location.search).get('shot')) {
    toast('🏮 Elder Marla is waiting by the plaza — follow the golden route!', 4);
  }
}
$('startBtn').addEventListener('click', startGame);
$('againBtn').addEventListener('click', () => { $('winOverlay').style.display = 'none'; });

// ?shot=town|cart|boat|peak starts mid-journey so a screenshot can show a
// later landmark without replaying the whole run; normal play ignores it.
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  const jump = (x, y, quest, litIds, rideKind) => {
    player.x = x; player.y = y;
    state.quest = quest;
    state.stage = QUESTS[quest].stage;
    for (const id of litIds) state.lit.add(id);
    if (rideKind) {
      const v = state.vehicles.find(vv => vv.kind === rideKind);
      v.x = x; v.y = y; v.angle = -0.5; v.speed = 420;
      state.riding = v;
    }
    startGame();
  };
  if (shot === 'town') jump(520, 1560, 0, []);
  if (shot === 'cart') jump(1010, 1200, 1, [], 'cart');
  if (shot === 'boat') jump(1860, 1540, 5, ['fields', 'forest'], 'boat');
  if (shot === 'peak') jump(2520, 820, 7, ['fields', 'forest', 'lake']);
  if (shot === 'cape') jump(2960, 1680, 8, ['fields', 'forest', 'lake', 'peak']);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.started) update(dt);
  else { state.t += dt; state.target = QUESTS[0].target(); refreshHud(); }
  draw();
  requestAnimationFrame(frame);
}
refreshQuestCard();
requestAnimationFrame(frame);
