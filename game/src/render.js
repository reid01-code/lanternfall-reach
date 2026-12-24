// Lanternfall Reach — rendering: painterly top-down valley drawn with plain
// canvas paths (no images, no network). Terrain zones, roads, the lake, then
// scenery and actors sorted by depth, a golden quest route, and the minimap.

import { WORLD, LANDMARKS, LAKE, RIVER, ROADS, HOUSES, WINDMILL, LIGHTHOUSE, BEACONS } from './world.js';

function blob(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function polyline(ctx, pts, width, color, dash) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.setLineDash(dash || []);
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
  ctx.setLineDash([]);
}

// The ground itself: meadow base, then a coloured wash per landmark region.
export function drawTerrain(ctx, cam, view, t) {
  ctx.fillStyle = '#6fae4e';
  ctx.fillRect(cam.x - 20, cam.y - 20, view.w + 40, view.h + 40);
  blob(ctx, 1180, 1080, 780, 560, '#c9b458');          // Golden Fields
  blob(ctx, 1180, 1080, 560, 400, '#d9c25e');
  blob(ctx, 1150, 1980, 760, 560, '#3e7d46');          // Pinewatch Forest
  blob(ctx, 1150, 1980, 540, 390, '#35703f');
  blob(ctx, 2550, 620, 720, 540, '#8d8578');           // Ember Peak ash
  blob(ctx, 2550, 560, 470, 360, '#7a7264');
  blob(ctx, 2550, 470, 280, 210, '#665e52');
  blob(ctx, 3250, 1750, 640, 560, '#7fb069');          // Cape grass
  blob(ctx, 520, 1500, 560, 460, '#7cb75a');           // Bramblewick green
  blob(ctx, 2050, 1500, 640, 470, '#e6d29a');          // lake sand shore
  // mown stripes in the wheat
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#fff3b0';
  for (let i = 0; i < 9; i++) ctx.fillRect(560 + i * 150, 560, 62, 1050);
  ctx.restore();
  // river then lake, with a slow sparkle
  polyline(ctx, RIVER, 96, '#e6d29a');
  polyline(ctx, RIVER, 78, '#3d8bfd');
  polyline(ctx, RIVER, 44, '#5aa9e6');
  blob(ctx, LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, '#3d8bfd');
  blob(ctx, LAKE.x - 40, LAKE.y - 30, LAKE.rx * 0.82, LAKE.ry * 0.8, '#4f9be0');
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const a = i * 2.399 + Math.sin(t * 0.7 + i) * 0.05;
    const r = 0.25 + (i % 5) * 0.14;
    const x = LAKE.x + Math.cos(a) * LAKE.rx * r;
    const y = LAKE.y + Math.sin(a) * LAKE.ry * r;
    ctx.beginPath();
    ctx.moveTo(x - 26, y);
    ctx.quadraticCurveTo(x, y - 7, x + 26, y);
    ctx.stroke();
  }
  ctx.restore();
  // roads: pale dirt with a darker worn centre
  for (const road of ROADS) {
    polyline(ctx, road, 52, '#cbb27d');
    polyline(ctx, road, 40, '#dcc491');
    polyline(ctx, road, 5, 'rgba(140,110,60,.55)', [26, 30]);
  }
  // town plaza
  blob(ctx, 520, 1500, 190, 150, '#dcc491');
  blob(ctx, 520, 1500, 120, 92, '#e8d5a8');
}

// One cottage: cream walls, coloured roof, door and a warm window.
function drawHouse(ctx, h) {
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  ctx.beginPath(); ctx.ellipse(h.x, h.y + h.h * 0.62, h.w * 0.62, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7ead2';
  ctx.fillRect(h.x - h.w / 2, h.y - h.h / 2, h.w, h.h);
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(h.x - h.w / 2 - 12, h.y - h.h / 2 + 6);
  ctx.lineTo(h.x, h.y - h.h / 2 - 44);
  ctx.lineTo(h.x + h.w / 2 + 12, h.y - h.h / 2 + 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e3b16';
  ctx.fillRect(h.x - 11, h.y + 4, 22, h.h / 2 - 4);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(h.x - h.w / 2 + 14, h.y - 12, 20, 20);
  ctx.fillRect(h.x + h.w / 2 - 34, h.y - 12, 20, 20);
  ctx.strokeStyle = '#6e3b16'; ctx.lineWidth = 3;
  ctx.strokeRect(h.x - h.w / 2 + 14, h.y - 12, 20, 20);
  ctx.strokeRect(h.x + h.w / 2 - 34, h.y - 12, 20, 20);
}

// The Golden Fields windmill, sails turning over the wheat.
function drawWindmill(ctx, t) {
  const { x, y } = WINDMILL;
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  ctx.beginPath(); ctx.ellipse(x, y + 78, 66, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9dcc3';
  ctx.beginPath();
  ctx.moveTo(x - 42, y + 78); ctx.lineTo(x - 24, y - 70);
  ctx.lineTo(x + 24, y - 70); ctx.lineTo(x + 42, y + 78);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#935116';
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 66); ctx.lineTo(x, y - 112); ctx.lineTo(x + 34, y - 66);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e3b16';
  ctx.fillRect(x - 12, y + 30, 24, 48);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(x - 10, y - 34, 20, 20);
  ctx.save();
  ctx.translate(x, y - 62);
  ctx.rotate(t * 0.55);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#fff7e6';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(16, -14); ctx.lineTo(108, -26); ctx.lineTo(108, 6);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.fillStyle = '#6e3b16';
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Cape Lantern lighthouse; when lit, its beam sweeps the water.
function drawLighthouse(ctx, t, lit) {
  const { x, y } = LIGHTHOUSE;
  if (lit) {
    const a = t * 0.5;
    const grad = ctx.createRadialGradient(x, y - 150, 10, x, y - 150, 620);
    grad.addColorStop(0, 'rgba(255,220,120,.55)');
    grad.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, y - 150);
    ctx.arc(x, y - 150, 620, a - 0.16, a + 0.16);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath(); ctx.ellipse(x, y + 96, 74, 18, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#f4f1ea' : '#c0392b';
    const wTop = 34 - i * 3, wBot = 40 - i * 3, yTop = y + 92 - (i + 1) * 46;
    ctx.beginPath();
    ctx.moveTo(x - wBot, yTop + 46); ctx.lineTo(x - wTop, yTop);
    ctx.lineTo(x + wTop, yTop); ctx.lineTo(x + wBot, yTop + 46);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#2e4053';
  ctx.fillRect(x - 30, y - 168, 60, 34);
  ctx.fillStyle = lit ? '#ffe66d' : '#5d6d7e';
  ctx.fillRect(x - 22, y - 162, 44, 22);
  if (lit) {
    const glow = ctx.createRadialGradient(x, y - 151, 4, x, y - 151, 120);
    glow.addColorStop(0, 'rgba(255,230,109,.9)');
    glow.addColorStop(1, 'rgba(255,230,109,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y - 151, 120, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#1b2631';
  ctx.beginPath();
  ctx.moveTo(x - 38, y - 168); ctx.lineTo(x, y - 206); ctx.lineTo(x + 38, y - 168);
  ctx.closePath(); ctx.fill();
}

// A beacon pyre: stone ring, timber stack, flame and smoke once lit.
export function drawBeacon(ctx, b, lit, t) {
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath(); ctx.ellipse(b.x, b.y + 30, 58, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7f8c8d';
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(b.x + Math.cos(a) * 44, b.y + 22 + Math.sin(a) * 13, 13, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#6e3b16';
  ctx.lineWidth = 11; ctx.lineCap = 'round';
  for (const dx of [-30, -12, 8, 28]) {
    ctx.beginPath();
    ctx.moveTo(b.x + dx, b.y + 26);
    ctx.lineTo(b.x + dx * 0.25, b.y - 52);
    ctx.stroke();
  }
  if (lit) {
    const flick = Math.sin(t * 9 + b.x) * 6;
    const flame = ctx.createRadialGradient(b.x, b.y - 34, 4, b.x, b.y - 34, 92);
    flame.addColorStop(0, 'rgba(255,240,170,.95)');
    flame.addColorStop(0.45, 'rgba(255,150,40,.75)');
    flame.addColorStop(1, 'rgba(255,90,0,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(b.x - 30, b.y + 8);
    ctx.quadraticCurveTo(b.x - 34, b.y - 52, b.x + flick, b.y - 96);
    ctx.quadraticCurveTo(b.x + 34, b.y - 52, b.x + 30, b.y + 8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(240,240,240,.5)';
    for (let i = 0; i < 3; i++) {
      const yy = b.y - 110 - ((t * 26 + i * 34) % 96);
      ctx.beginPath();
      ctx.arc(b.x + Math.sin(t + i * 2) * 12, yy, 11 + i * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // name plate so screenshots read the landmark at a glance
  ctx.font = '700 21px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  const label = (lit ? '🔥 ' : '○ ') + b.name;
  const w = ctx.measureText(label).width + 24;
  ctx.fillStyle = 'rgba(16,24,43,.78)';
  ctx.beginPath(); ctx.roundRect(b.x - w / 2, b.y - 148, w, 32, 9); ctx.fill();
  ctx.fillStyle = lit ? '#ffd98a' : '#dbe6ff';
  ctx.fillText(label, b.x, b.y - 125);
}

// Trees, rocks, wheat and flowers — only what the camera can see.
export function drawScenery(ctx, scenery, cam, view, t) {
  const seen = (x, y, m) => x > cam.x - m && x < cam.x + view.w + m &&
                            y > cam.y - m && y < cam.y + view.h + m;
  for (const f of scenery.flowers) {
    if (!seen(f.x, f.y, 30)) continue;
    ctx.fillStyle = f.c;
    ctx.beginPath(); ctx.arc(f.x, f.y, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const tuft of scenery.tufts) {
    if (!seen(tuft.x, tuft.y, 30)) continue;
    const sway = Math.sin(t * 1.6 + tuft.x * 0.02) * 4;
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(tuft.x + dx, tuft.y);
      ctx.quadraticCurveTo(tuft.x + dx + sway, tuft.y - 16 * tuft.s,
                           tuft.x + dx + sway * 1.6, tuft.y - 28 * tuft.s);
      ctx.stroke();
    }
  }
  for (const rock of scenery.rocks) {
    if (!seen(rock.x, rock.y, 60)) continue;
    ctx.fillStyle = '#95a5a6';
    ctx.beginPath();
    ctx.ellipse(rock.x, rock.y, 17 * rock.s, 12 * rock.s, rock.a, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b8c6c7';
    ctx.beginPath();
    ctx.ellipse(rock.x - 5 * rock.s, rock.y - 5 * rock.s, 9 * rock.s, 6 * rock.s, rock.a, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const tree of scenery.trees) {
    if (!seen(tree.x, tree.y, 90)) continue;
    const s = tree.s;
    ctx.fillStyle = 'rgba(0,0,0,.2)';
    ctx.beginPath(); ctx.ellipse(tree.x, tree.y + 6, 30 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6e3b16';
    ctx.fillRect(tree.x - 5 * s, tree.y - 26 * s, 10 * s, 30 * s);
    if (tree.pine) {
      const greens = ['#1e6b3a', '#257a42', '#2e8b4f'];
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = greens[i];
        const w = (46 - i * 11) * s, yBase = tree.y - (18 + i * 30) * s;
        ctx.beginPath();
        ctx.moveTo(tree.x - w, yBase);
        ctx.lineTo(tree.x, yBase - 52 * s);
        ctx.lineTo(tree.x + w, yBase);
        ctx.closePath(); ctx.fill();
      }
    } else {
      const greens = ['#2e8b4f', '#3aa655', '#57b96a'];
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = greens[i];
        ctx.beginPath();
        ctx.arc(tree.x + (i - 1) * 20 * s, tree.y - (52 + (i === 1 ? 16 : 0)) * s,
                (30 - (i === 1 ? 4 : 8)) * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,209,102,.85)';
      ctx.beginPath(); ctx.arc(tree.x - 12 * s, tree.y - 58 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(tree.x + 14 * s, tree.y - 46 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// Buildings and the big set pieces, above scenery, below actors.
export function drawBuildings(ctx, t, capeLit) {
  for (const h of HOUSES) drawHouse(ctx, h);
  drawWindmill(ctx, t);
  drawLighthouse(ctx, t, capeLit);
}

// A little hooded keeper (or villager) with a bobbing walk cycle.
export function drawPerson(ctx, p, t, isPlayer) {
  const bob = p.moving ? Math.abs(Math.sin(t * 11 + (p.phase || 0))) * 5 : Math.sin(t * 2 + (p.phase || 0)) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 24, 19, 7, 0, 0, Math.PI * 2); ctx.fill();
  // cloak
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.moveTo(p.x - 16, p.y + 22 - bob);
  ctx.quadraticCurveTo(p.x - 19, p.y - 16 - bob, p.x, p.y - 22 - bob);
  ctx.quadraticCurveTo(p.x + 19, p.y - 16 - bob, p.x + 16, p.y + 22 - bob);
  ctx.closePath(); ctx.fill();
  // face + hood
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(p.x, p.y - 26 - bob, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = p.hat;
  ctx.beginPath(); ctx.arc(p.x, p.y - 31 - bob, 14.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(p.x - 15, p.y - 34 - bob, 30, 6);
  ctx.fillStyle = '#263238';
  const look = p.facing || 1;
  ctx.beginPath(); ctx.arc(p.x + look * 4 - 4, p.y - 25 - bob, 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(p.x + look * 4 + 5, p.y - 25 - bob, 2.1, 0, Math.PI * 2); ctx.fill();
  if (isPlayer) {
    // the keeper's lantern, swinging at her side with a real glow
    const lx = p.x + look * 24, ly = p.y - 2 - bob + Math.sin(t * 3.2) * 3;
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 66);
    glow.addColorStop(0, 'rgba(255,220,120,.85)');
    glow.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, ly, 66, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a2f10'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(p.x + look * 12, p.y - 12 - bob); ctx.lineTo(lx, ly - 12); ctx.stroke();
    ctx.fillStyle = '#3a2a12';
    ctx.fillRect(lx - 8, ly - 12, 16, 22);
    ctx.fillStyle = '#ffe66d';
    ctx.fillRect(lx - 5, ly - 8, 10, 14);
    // golden ring so the eye finds the hero in any screenshot
    ctx.strokeStyle = 'rgba(255,209,102,.95)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 24, 26, 10, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

// Horse-cart and sailboat, drawn along their heading.
export function drawVehicle(ctx, v, t) {
  ctx.save();
  ctx.translate(v.x, v.y);
  ctx.rotate(v.angle);
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath(); ctx.ellipse(0, 16, 62, 16, 0, 0, Math.PI * 2); ctx.fill();
  if (v.kind === 'cart') {
    // horse
    const trot = v.moving ? Math.sin(t * 13) * 7 : 0;
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath(); ctx.ellipse(52, 0, 30, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(84, -8, 15, 10, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(66, -22, 26, 9);
    ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const [lx, ly, ph] of [[36, 12, 0], [36, -12, 3], [66, 12, 3], [66, -12, 0]]) {
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + Math.sin(t * 13 + ph) * (v.moving ? 11 : 0) + trot * 0.2, ly + (ly > 0 ? 15 : -15));
      ctx.stroke();
    }
    ctx.strokeStyle = '#4a2f10'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(24, -10); ctx.lineTo(-6, -14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, 10); ctx.lineTo(-6, 14); ctx.stroke();
    // cart bed, barrels and big spoked wheels
    ctx.fillStyle = '#a9713d';
    ctx.fillRect(-58, -30, 62, 60);
    ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 4;
    ctx.strokeRect(-58, -30, 62, 60);
    ctx.fillStyle = '#c98d4e';
    ctx.beginPath(); ctx.arc(-42, -13, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-42, 14, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7fb069';
    ctx.beginPath(); ctx.arc(-16, 0, 15, 0, Math.PI * 2); ctx.fill();
    for (const wy of [-36, 36]) {
      ctx.save(); ctx.translate(-30, wy); ctx.rotate(v.wheel || 0);
      ctx.strokeStyle = '#4a2f10'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.stroke();
      }
      ctx.restore();
    }
  } else {
    // hull, mast and a cream sail catching the lake breeze
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 4;
    if (v.moving) {
      ctx.beginPath(); ctx.moveTo(-52, -14); ctx.quadraticCurveTo(-96, -22, -128, -8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-52, 14); ctx.quadraticCurveTo(-96, 22, -128, 8); ctx.stroke();
    }
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    ctx.moveTo(-56, -22); ctx.lineTo(38, -22); ctx.lineTo(66, 0);
    ctx.lineTo(38, 22); ctx.lineTo(-56, 22); ctx.lineTo(-66, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a9713d';
    ctx.beginPath();
    ctx.moveTo(-46, -15); ctx.lineTo(32, -15); ctx.lineTo(50, 0);
    ctx.lineTo(32, 15); ctx.lineTo(-46, 15); ctx.lineTo(-54, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d3a1a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(6, -86); ctx.stroke();
    const billow = 16 + Math.sin(t * 2.4) * 5;
    ctx.fillStyle = '#fff7e6';
    ctx.beginPath();
    ctx.moveTo(8, -84);
    ctx.quadraticCurveTo(8 + billow + 30, -46, 8, -8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c9b458'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(6, -86); ctx.lineTo(34, -78); ctx.lineTo(6, -70);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // name plate
  ctx.font = '700 19px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  const label = (v.kind === 'cart' ? '🐴 ' : '⛵ ') + v.name;
  const w = ctx.measureText(label).width + 22;
  ctx.fillStyle = 'rgba(16,24,43,.72)';
  ctx.beginPath(); ctx.roundRect(v.x - w / 2, v.y - 104, w, 30, 9); ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.fillText(label, v.x, v.y - 83);
}

// A bramble sprite: a spiky shadow puff with two amber eyes.
export function drawSprite(ctx, s, t) {
  const hop = Math.abs(Math.sin(t * 6 + s.phase)) * 9;
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath(); ctx.ellipse(s.x, s.y + 18, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = s.flash > 0 ? '#9b59b6' : '#2c2140';
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = i % 2 ? 17 : 27;
    const x = s.x + Math.cos(a) * r, y = s.y - hop + Math.sin(a) * r * 0.9;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffb340';
  ctx.beginPath(); ctx.arc(s.x - 7, s.y - 4 - hop, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(s.x + 7, s.y - 4 - hop, 3.6, 0, Math.PI * 2); ctx.fill();
}

// The golden route: dotted path from the player to the quest target,
// with a bouncing diamond over the goal.
export function drawRoute(ctx, from, to, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,190,60,.95)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.setLineDash([2, 26]);
  ctx.lineDashOffset = -t * 90;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  const mx = (from.x + to.x) / 2, my = Math.min(from.y, to.y) - 90;
  ctx.quadraticCurveTo(mx, my, to.x, to.y);
  ctx.stroke();
  ctx.setLineDash([]);
  const bounce = Math.sin(t * 4) * 9;
  ctx.translate(to.x, to.y - 86 + bounce);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#ffd166';
  ctx.strokeStyle = '#8a5410'; ctx.lineWidth = 3;
  ctx.fillRect(-15, -15, 30, 30);
  ctx.strokeRect(-15, -15, 30, 30);
  ctx.restore();
}

// The minimap: whole valley, roads, landmarks, beacons, route and player.
export function drawMinimap(ctx, state, t, big) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const sx = W / WORLD.w, sy = H / WORLD.h;
  const X = (x) => x * sx, Y = (y) => y * sy;
  ctx.fillStyle = '#5d9c46';
  ctx.fillRect(0, 0, W, H);
  const zone = (x, y, rx, ry, c) => {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(X(x), Y(y), rx * sx, ry * sy, 0, 0, Math.PI * 2); ctx.fill();
  };
  zone(1180, 1080, 780, 560, '#c9b458');
  zone(1150, 1980, 760, 560, '#35703f');
  zone(2550, 620, 720, 540, '#8d8578');
  zone(3250, 1750, 640, 560, '#7fb069');
  zone(LAKE.x, LAKE.y, LAKE.rx + 60, LAKE.ry + 50, '#e6d29a');
  zone(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, '#3d8bfd');
  ctx.strokeStyle = '#f2e3b3';
  ctx.lineWidth = big ? 5 : 3;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const road of ROADS) {
    ctx.beginPath();
    ctx.moveTo(X(road[0].x), Y(road[0].y));
    for (const p of road) ctx.lineTo(X(p.x), Y(p.y));
    ctx.stroke();
  }
  // golden quest route on the map
  if (state.target) {
    ctx.strokeStyle = '#ffbe3c';
    ctx.lineWidth = big ? 6 : 4;
    ctx.setLineDash([1, big ? 16 : 10]);
    ctx.lineDashOffset = -t * 60;
    ctx.beginPath();
    ctx.moveTo(X(state.player.x), Y(state.player.y));
    ctx.lineTo(X(state.target.x), Y(state.target.y));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.textAlign = 'center';
  for (const lm of LANDMARKS) {
    ctx.fillStyle = '#fff7e6';
    ctx.beginPath(); ctx.arc(X(lm.x), Y(lm.y), big ? 6 : 4, 0, Math.PI * 2); ctx.fill();
    ctx.font = `700 ${big ? 21 : 12}px "Trebuchet MS", sans-serif`;
    ctx.fillStyle = 'rgba(16,24,43,.85)';
    const short = { town: 'Bramblewick', fields: 'Fields', forest: 'Pinewatch',
                    lake: 'Mirror Lake', peak: 'Ember Peak', cape: 'Cape' };
    const label = short[lm.id] || lm.name;
    const w = ctx.measureText(label).width + 10;
    const lx = Math.max(w / 2 + 3, Math.min(W - w / 2 - 3, X(lm.x)));
    ctx.beginPath(); ctx.roundRect(lx - w / 2, Y(lm.y) - (big ? 34 : 24), w, big ? 26 : 17, 6); ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.fillText(label, lx, Y(lm.y) - (big ? 15 : 11));
  }
  for (const b of BEACONS) {
    const lit = state.lit.has(b.id);
    ctx.font = `${big ? 26 : 16}px sans-serif`;
    ctx.fillText(lit ? '🔥' : '○', X(b.x), Y(b.y) + (big ? 9 : 6));
  }
  for (const v of state.vehicles) {
    ctx.font = `${big ? 24 : 15}px sans-serif`;
    ctx.fillText(v.kind === 'cart' ? '🐴' : '⛵', X(v.x), Y(v.y) + 6);
  }
  // player arrow
  ctx.save();
  ctx.translate(X(state.player.x), Y(state.player.y));
  ctx.rotate(state.player.angle + Math.PI / 2);
  ctx.fillStyle = '#ff4757';
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, big ? -15 : -10); ctx.lineTo(big ? 10 : 7, big ? 11 : 8);
  ctx.lineTo(0, big ? 5 : 4); ctx.lineTo(big ? -10 : -7, big ? 11 : 8);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  if (state.target) {
    const bounce = Math.sin(t * 4) * 4;
    ctx.save();
    ctx.translate(X(state.target.x), Y(state.target.y) - 14 + bounce);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = '#8a5410'; ctx.lineWidth = 2;
    const s = big ? 11 : 8;
    ctx.fillRect(-s, -s, s * 2, s * 2);
    ctx.strokeRect(-s, -s, s * 2, s * 2);
    ctx.restore();
  }
}
