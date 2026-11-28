// The renderer: sky, sun, clouds, hills, ground and stage scenery, then the world
// itself in one careful order — background, road items, the turkey, the farmer, the
// hiding cover over a hidden turkey, the knives, and the floating message. The field
// is always 1280x720 logical pixels; the canvas scales it to the window.

import { FIELD, PALETTE } from './config.js';
import { stageFor } from './farmyard-stages.js';
import { ovenFlaming } from './oven-hazard.js';
import { pickupBob } from './corn-pickup.js';
import {
  drawTurkey,
  drawFarmer,
  drawOven,
  drawKnife,
  drawCorn,
  drawChili,
  drawFeather,
  drawFence,
  drawBale,
  drawCover,
  drawPumpkin,
  drawPuddle,
} from './turkey-art.js';

const CLOUDS = [
  { x: 120, y: 70, scale: 1.0, speed: 6 },
  { x: 480, y: 110, scale: 0.7, speed: 9 },
  { x: 820, y: 60, scale: 1.2, speed: 5 },
  { x: 1080, y: 130, scale: 0.8, speed: 8 },
];

function drawSky(ctx, stage, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
  gradient.addColorStop(0, stage.skyTop);
  gradient.addColorStop(0.6, stage.skyMid);
  gradient.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);

  // Sun.
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(1080, 92, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,209,102,0.35)';
  ctx.beginPath();
  ctx.arc(1080, 92, 62, 0, Math.PI * 2);
  ctx.fill();

  // Clouds drift slowly.
  ctx.fillStyle = PALETTE.cloud;
  for (const cloud of CLOUDS) {
    const cx = ((cloud.x + time * cloud.speed) % (FIELD.width + 260)) - 130;
    const cy = cloud.y;
    const s = cloud.scale;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 46 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 28 * s, cy + 6 * s, 26 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30 * s, cy + 6 * s, 28 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHills(ctx, stage, distance) {
  // Two sine hills, scrolling at different rates for depth.
  ctx.fillStyle = stage.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, FIELD.groundY);
  for (let x = 0; x <= FIELD.width; x += 16) {
    const y = FIELD.groundY - 120 - Math.sin((x + distance * 8) * 0.004) * 42;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(FIELD.width, FIELD.groundY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = stage.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, FIELD.groundY);
  for (let x = 0; x <= FIELD.width; x += 16) {
    const y = FIELD.groundY - 60 - Math.sin((x + distance * 18) * 0.006 + 2) * 26;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(FIELD.width, FIELD.groundY);
  ctx.closePath();
  ctx.fill();
}

function drawScenery(ctx, stage, distance, time) {
  if (stage.name === 'BARN') {
    // A big red barn on the far hill.
    const bx = 900 - ((distance * 14) % 1600);
    ctx.fillStyle = PALETTE.barnRed;
    ctx.fillRect(bx, FIELD.groundY - 190, 220, 130);
    ctx.fillStyle = PALETTE.barnRoof;
    ctx.beginPath();
    ctx.moveTo(bx - 12, FIELD.groundY - 190);
    ctx.lineTo(bx + 110, FIELD.groundY - 250);
    ctx.lineTo(bx + 232, FIELD.groundY - 190);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7c2d1e';
    ctx.fillRect(bx + 86, FIELD.groundY - 120, 48, 60);
    ctx.strokeStyle = '#f4f1ea';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx + 86, FIELD.groundY - 120);
    ctx.lineTo(bx + 134, FIELD.groundY - 60);
    ctx.moveTo(bx + 134, FIELD.groundY - 120);
    ctx.lineTo(bx + 86, FIELD.groundY - 60);
    ctx.stroke();
  } else if (stage.name === 'KITCHEN') {
    // The farmhouse wall with a window into the kitchen: hanging pans, a steaming pot.
    const wx = 760 - ((distance * 10) % 1400);
    ctx.fillStyle = PALETTE.kitchenWall;
    ctx.fillRect(wx, FIELD.groundY - 260, 320, 260);
    ctx.fillStyle = '#5d3d24';
    ctx.fillRect(wx, FIELD.groundY - 260, 320, 12);
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(wx + 40, FIELD.groundY - 220, 110, 130);
    ctx.fillStyle = '#f7ede2';
    ctx.fillRect(wx + 50, FIELD.groundY - 210, 90, 110);
    ctx.fillStyle = '#3a3f4a';
    ctx.beginPath();
    ctx.arc(wx + 95, FIELD.groundY - 155, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a93a5';
    ctx.fillRect(wx + 60, FIELD.groundY - 210, 70, 8);
    // A clothesline with an apron, flapping gently.
    ctx.strokeStyle = '#6e5527';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx - 160, FIELD.groundY - 230);
    ctx.lineTo(wx + 40, FIELD.groundY - 230);
    ctx.stroke();
    ctx.fillStyle = '#f4f1ea';
    const flap = Math.sin(time * 3) * 4;
    ctx.fillRect(wx - 120, FIELD.groundY - 230, 46, 52 + flap);
  } else if (stage.name === 'FOREST GATE') {
    // Pines marching past, and the gate itself far ahead.
    for (let i = 0; i < 6; i += 1) {
      const tx = ((i * 260 - distance * 22) % 1560 + 1560) % 1560 - 140;
      ctx.fillStyle = '#5a3a22';
      ctx.fillRect(tx + 22, FIELD.groundY - 90, 14, 90);
      ctx.fillStyle = i % 2 === 0 ? PALETTE.forestMid : PALETTE.forestDark;
      for (let j = 0; j < 3; j += 1) {
        ctx.beginPath();
        ctx.moveTo(tx - 14 + j * 10, FIELD.groundY - 70 - j * 42);
        ctx.lineTo(tx + 29, FIELD.groundY - 118 - j * 42);
        ctx.lineTo(tx + 72 - j * 10, FIELD.groundY - 70 - j * 42);
        ctx.closePath();
        ctx.fill();
      }
    }
    // The forest gate: two posts and a sign that says FREEDOM.
    const gx = 1180 - ((distance * 22) % 2600);
    if (gx > -100 && gx < FIELD.width + 100) {
      ctx.fillStyle = '#5a3a22';
      ctx.fillRect(gx, FIELD.groundY - 150, 14, 150);
      ctx.fillRect(gx + 150, FIELD.groundY - 150, 14, 150);
      ctx.fillStyle = '#a4713a';
      ctx.fillRect(gx - 10, FIELD.groundY - 168, 184, 30);
      ctx.fillStyle = '#fff8ec';
      ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FREEDOM', gx + 82, FIELD.groundY - 146);
    }
  } else {
    // Farmyard: a fence line and a windmill on the horizon.
    ctx.fillStyle = '#8a6d3b';
    for (let x = -((distance * 26) % 90); x < FIELD.width; x += 90) {
      ctx.fillRect(x, FIELD.groundY - 34, 6, 34);
      ctx.fillRect(x + 84, FIELD.groundY - 34, 6, 34);
    }
    ctx.fillRect(0, FIELD.groundY - 30, FIELD.width, 5);
    const mx = 200 - ((distance * 6) % 1500);
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(mx, FIELD.groundY - 60);
    ctx.lineTo(mx, FIELD.groundY - 170);
    ctx.stroke();
    const blade = time * 0.8;
    ctx.save();
    ctx.translate(mx, FIELD.groundY - 170);
    ctx.rotate(blade);
    for (let i = 0; i < 4; i += 1) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#f4f1ea';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(8, -58);
      ctx.lineTo(16, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawGround(ctx, stage, distance) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.fillStyle = stage.name === 'KITCHEN' ? '#8a6d3b' : PALETTE.grass;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = 20; x < FIELD.width; x += 90) {
    ctx.fillRect(x, FIELD.groundY + 24, 40, 4);
  }
  // Grass tufts and fallen autumn leaves, scrolling with the run so the ground
  // never looks bare. Positions are a pure function of distance: deterministic.
  for (let i = 0; i < 26; i += 1) {
    const x = (((i * 173 + 40) - distance * 26) % 1400 + 1400) % 1400 - 60;
    const y = FIELD.groundY + 22 + ((i * 37) % 64);
    if (i % 3 === 0) {
      ctx.fillStyle = '#e8a33c';
      ctx.beginPath();
      ctx.ellipse(x, y, 7, 3, 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(127,174,76,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 3, y - 8);
      ctx.moveTo(x + 3, y);
      ctx.lineTo(x + 6, y - 7);
      ctx.stroke();
    }
  }
}

function drawItem(ctx, item, time) {
  switch (item.kind) {
    case 'fence':
      drawFence(ctx, item);
      break;
    case 'bale':
      drawBale(ctx, item);
      break;
    case 'cover':
      drawCover(ctx, item);
      break;
    case 'oven':
      drawOven(ctx, item, time);
      break;
    case 'knife':
    case 'thrownKnife':
      drawKnife(ctx, item);
      break;
    case 'pumpkin':
      drawPumpkin(ctx, item);
      break;
    case 'puddle':
      drawPuddle(ctx, item);
      break;
    case 'corn':
      drawCorn(ctx, item.x + item.width / 2, item.y + item.height / 2, false, pickupBob(item));
      break;
    case 'goldCorn':
      drawCorn(ctx, item.x + item.width / 2, item.y + item.height / 2, true, pickupBob(item));
      break;
    case 'chili':
      drawChili(ctx, item.x + item.width / 2, item.y + item.height / 2, pickupBob(item));
      break;
    case 'feather':
      drawFeather(ctx, item.x + item.width / 2, item.y + item.height / 2, pickupBob(item));
      break;
    default:
      break;
  }
}

/** Draw the whole scene: scenery, items, turkey, farmer, message. */
export function drawScene(ctx, world) {
  const stage = stageFor(world.distance);
  const time = world.time;
  const turkey = world.turkey;

  drawSky(ctx, stage, time);
  drawHills(ctx, stage, world.distance);
  drawScenery(ctx, stage, world.distance, time);
  drawGround(ctx, stage, world.distance);

  // The turkey's shadow, so jumps read clearly.
  const shadowY = FIELD.groundY + 6;
  const heightAbove = Math.max(0, FIELD.groundY - (turkey.y + 44));
  const shadowScale = Math.max(0.4, 1 - heightAbove / 500);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(turkey.x + 30, shadowY, 26 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Road items, except the cover a hidden turkey is inside and the knives.
  const hiddenCover = turkey.hidden
    ? world.items.find((item) => item.kind === 'cover' && item.active && Math.abs(item.x + item.width / 2 - (turkey.x + 28)) < 90)
    : null;
  for (const item of world.items) {
    if (!item.active) continue;
    if (item === hiddenCover) continue;
    if (item.kind === 'knife' || item.kind === 'thrownKnife') continue;
    drawItem(ctx, item, time);
  }

  drawTurkey(ctx, turkey, time);
  drawFarmer(ctx, world.farmer, time, world.farmer.mode);

  // The hiding cover goes over the turkey; knives fly in front of everything.
  if (hiddenCover) drawCover(ctx, hiddenCover);
  for (const item of world.items) {
    if (!item.active) continue;
    if (item.kind === 'knife' || item.kind === 'thrownKnife') drawKnife(ctx, item);
  }

  // A hot oven warns the player: draw its flame glow above the scene.
  for (const item of world.items) {
    if (item.kind === 'oven' && item.active && ovenFlaming(item)) {
      ctx.fillStyle = 'rgba(255,159,28,0.18)';
      ctx.beginPath();
      ctx.ellipse(item.x + 46, item.y - 20, 70, 60, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Floating message banner. Not on the end screens: the end screen has its own title.
  if (world.message && world.messageT > 0 && !world.over) {
    const alpha = Math.min(1, world.messageT / 0.4);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    const mx = FIELD.width / 2;
    const my = 150;
    const width = ctx.measureText(world.message).width + 48;
    ctx.fillStyle = 'rgba(38,34,28,0.85)';
    ctx.beginPath();
    ctx.roundRect(mx - width / 2, my - 34, width, 48, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.fillText(world.message, mx, my);
    ctx.restore();
  }
}
